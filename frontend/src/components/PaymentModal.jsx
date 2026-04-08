import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { gsap } from 'gsap';

const PaymentModal = ({ isOpen, onClose, rideId, fare, onPaymentSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [selectedMethod, setSelectedMethod] = useState(null);

    const modalRef = useRef(null);
    const overlayRef = useRef(null);

    useEffect(() => {
        if (isOpen) {
            // Entrance animation
            gsap.to(overlayRef.current, {
                opacity: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
            gsap.from(modalRef.current, {
                scale: 0.9,
                opacity: 0,
                y: 50,
                duration: 0.4,
                ease: 'back.out(1.7)'
            });
        }
    }, [isOpen]);

    const handleClose = () => {
        gsap.to(modalRef.current, {
            scale: 0.9,
            opacity: 0,
            y: 50,
            duration: 0.3,
            ease: 'power2.in',
            onComplete: onClose
        });
    };

    const handleKhaltiPayment = async () => {
        setLoading(true);
        setError('');
        setSelectedMethod('khalti');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/payment/khalti/initiate`,
                { rideId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                // Redirect to Khalti payment page
                window.location.href = response.data.paymentUrl;
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to initiate Khalti payment');
            setLoading(false);
        }
    };

    const handleEsewaPayment = async () => {
        setLoading(true);
        setError('');
        setSelectedMethod('esewa');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/payment/esewa/initiate`,
                { rideId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                // Create and submit eSewa form
                const form = document.createElement('form');
                form.method = 'POST';
                form.action = response.data.payment_url;

                Object.keys(response.data.form_data).forEach(key => {
                    const input = document.createElement('input');
                    input.type = 'hidden';
                    input.name = key;
                    input.value = response.data.form_data[key];
                    form.appendChild(input);
                });

                document.body.appendChild(form);
                form.submit();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to initiate eSewa payment');
            setLoading(false);
        }
    };

    const handleCashPayment = async () => {
        setLoading(true);
        setError('');
        setSelectedMethod('cash');

        try {
            const token = localStorage.getItem('token');
            const response = await axios.post(
                `${import.meta.env.VITE_BASE_URL}/payment/cash`,
                { rideId },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                onPaymentSuccess('cash');
                handleClose();
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to record cash payment');
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            ref={overlayRef}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-end md:items-center justify-center z-50 opacity-0"
            onClick={handleClose}
        >
            <div
                ref={modalRef}
                className="bg-white rounded-t-3xl md:rounded-3xl w-full md:max-w-md p-8 max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i className="ri-check-line text-3xl text-green-600"></i>
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Ride Completed! 🎉</h2>
                    <p className="text-gray-600">Choose your payment method</p>
                </div>

                {/* Fare Display */}
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-6 mb-6 text-center">
                    <p className="text-sm text-gray-600 mb-1">Total Fare</p>
                    <p className="text-4xl font-bold text-gray-900">Rs. {fare}</p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm flex items-start">
                        <i className="ri-error-warning-line text-lg mr-2 mt-0.5"></i>
                        <span>{error}</span>
                    </div>
                )}

                {/* Payment Options */}
                <div className="space-y-3 mb-6">
                    {/* Khalti */}
                    <button
                        onClick={handleKhaltiPayment}
                        disabled={loading}
                        className={`w-full p-4 rounded-xl border-2 transition-all duration-300 ${selectedMethod === 'khalti' && loading
                                ? 'border-purple-500 bg-purple-50'
                                : 'border-gray-200 hover:border-purple-500 hover:bg-purple-50'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
                    >
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-purple-600 rounded-xl flex items-center justify-center mr-4">
                                <i className="ri-wallet-3-line text-white text-xl"></i>
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-semibold text-gray-900">Pay with Khalti</p>
                                <p className="text-sm text-gray-600">Digital Wallet • Instant</p>
                            </div>
                            {selectedMethod === 'khalti' && loading ? (
                                <i className="ri-loader-4-line animate-spin text-purple-600 text-xl"></i>
                            ) : (
                                <i className="ri-arrow-right-line text-gray-400"></i>
                            )}
                        </div>
                    </button>

                    {/* eSewa */}
                    <button
                        onClick={handleEsewaPayment}
                        disabled={loading}
                        className={`w-full p-4 rounded-xl border-2 transition-all duration-300 ${selectedMethod === 'esewa' && loading
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-200 hover:border-green-500 hover:bg-green-50'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
                    >
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-green-600 rounded-xl flex items-center justify-center mr-4">
                                <i className="ri-bank-card-line text-white text-xl"></i>
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-semibold text-gray-900">Pay with eSewa</p>
                                <p className="text-sm text-gray-600">Digital Wallet • Secure</p>
                            </div>
                            {selectedMethod === 'esewa' && loading ? (
                                <i className="ri-loader-4-line animate-spin text-green-600 text-xl"></i>
                            ) : (
                                <i className="ri-arrow-right-line text-gray-400"></i>
                            )}
                        </div>
                    </button>

                    {/* Cash */}
                    <button
                        onClick={handleCashPayment}
                        disabled={loading}
                        className={`w-full p-4 rounded-xl border-2 transition-all duration-300 ${selectedMethod === 'cash' && loading
                                ? 'border-gray-500 bg-gray-50'
                                : 'border-gray-200 hover:border-gray-500 hover:bg-gray-50'
                            } ${loading ? 'opacity-50 cursor-not-allowed' : 'active:scale-95'}`}
                    >
                        <div className="flex items-center">
                            <div className="w-12 h-12 bg-gray-600 rounded-xl flex items-center justify-center mr-4">
                                <i className="ri-money-dollar-circle-line text-white text-xl"></i>
                            </div>
                            <div className="flex-1 text-left">
                                <p className="font-semibold text-gray-900">Pay with Cash</p>
                                <p className="text-sm text-gray-600">Pay driver directly</p>
                            </div>
                            {selectedMethod === 'cash' && loading ? (
                                <i className="ri-loader-4-line animate-spin text-gray-600 text-xl"></i>
                            ) : (
                                <i className="ri-arrow-right-line text-gray-400"></i>
                            )}
                        </div>
                    </button>
                </div>

                {/* Close Button */}
                <button
                    onClick={handleClose}
                    disabled={loading}
                    className="w-full py-3 text-gray-600 hover:text-gray-800 font-medium transition-colors disabled:opacity-50"
                >
                    Cancel
                </button>
            </div>
        </div>
    );
};

export default PaymentModal;
