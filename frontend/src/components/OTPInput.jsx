import React, { useState, useRef, useEffect } from 'react';
import { gsap } from 'gsap';

const OTPInput = ({ length = 6, onComplete, onResend, email, loading }) => {
    const [otp, setOtp] = useState(new Array(length).fill(''));
    const [resendCooldown, setResendCooldown] = useState(0);
    const inputRefs = useRef([]);
    const containerRef = useRef(null);

    useEffect(() => {
        // Entrance animation
        gsap.from(containerRef.current, {
            scale: 0.9,
            opacity: 0,
            duration: 0.4,
            ease: 'back.out(1.7)'
        });

        // Focus first input
        if (inputRefs.current[0]) {
            inputRefs.current[0].focus();
        }
    }, []);

    useEffect(() => {
        // Cooldown timer
        if (resendCooldown > 0) {
            const timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
            return () => clearTimeout(timer);
        }
    }, [resendCooldown]);

    const handleChange = (index, value) => {
        // Only allow numbers
        if (isNaN(value)) return;

        const newOtp = [...otp];
        newOtp[index] = value.substring(value.length - 1);
        setOtp(newOtp);

        // Auto-focus next input
        if (value && index < length - 1 && inputRefs.current[index + 1]) {
            inputRefs.current[index + 1].focus();
        }

        // Call onComplete when all digits are filled
        const otpString = newOtp.join('');
        if (otpString.length === length) {
            onComplete(otpString);
        }
    };

    const handleKeyDown = (index, e) => {
        // Handle backspace
        if (e.key === 'Backspace' && !otp[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text/plain').slice(0, length);

        if (!/^\d+$/.test(pastedData)) return;

        const newOtp = [...otp];
        pastedData.split('').forEach((char, index) => {
            if (index < length) {
                newOtp[index] = char;
            }
        });
        setOtp(newOtp);

        // Focus last filled input
        const lastFilledIndex = Math.min(pastedData.length, length) - 1;
        if (inputRefs.current[lastFilledIndex]) {
            inputRefs.current[lastFilledIndex].focus();
        }

        // Call onComplete if all digits are filled
        if (pastedData.length === length) {
            onComplete(pastedData);
        }
    };

    const handleResend = () => {
        if (resendCooldown === 0) {
            setResendCooldown(60);
            setOtp(new Array(length).fill(''));
            if (inputRefs.current[0]) {
                inputRefs.current[0].focus();
            }
            onResend();
        }
    };

    return (
        <div ref={containerRef} className="w-full">
            {/* Email Display */}
            <div className="mb-6 text-center">
                <p className="text-gray-600 text-sm mb-2">
                    We've sent a verification code to
                </p>
                <p className="font-semibold text-gray-900">{email}</p>
            </div>

            {/* OTP Input Boxes */}
            <div className="flex justify-center gap-2 md:gap-3 mb-6">
                {otp.map((digit, index) => (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        disabled={loading}
                        className={`w-12 h-12 md:w-14 md:h-14 text-center text-2xl font-bold border-2 rounded-lg transition-all duration-200 ${digit
                                ? 'border-green-500 bg-green-50'
                                : 'border-gray-300 bg-white'
                            } focus:border-green-600 focus:ring-2 focus:ring-green-200 outline-none ${loading ? 'opacity-50 cursor-not-allowed' : ''
                            }`}
                    />
                ))}
            </div>

            {/* Resend OTP */}
            <div className="text-center">
                {resendCooldown > 0 ? (
                    <p className="text-sm text-gray-500">
                        Resend OTP in <span className="font-semibold text-green-600">{resendCooldown}s</span>
                    </p>
                ) : (
                    <button
                        onClick={handleResend}
                        disabled={loading}
                        className="text-sm text-green-600 hover:text-green-700 font-semibold hover:underline transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Didn't receive code? Resend OTP
                    </button>
                )}
            </div>

            {/* Helper Text */}
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-start">
                    <i className="ri-information-line text-blue-600 text-lg mr-2 mt-0.5"></i>
                    <div className="text-sm text-blue-800">
                        <p className="font-semibold mb-1">Check your email</p>
                        <p className="text-blue-700">
                            The OTP is valid for 5 minutes. If you don't see it, check your spam folder.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OTPInput;   
