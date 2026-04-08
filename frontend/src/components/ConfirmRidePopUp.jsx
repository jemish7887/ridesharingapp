import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const ConfirmRidePopUp = (props) => {
    const [otp, setOtp] = useState('')
    const navigate = useNavigate()

    const submitHander = async (e) => {
        e.preventDefault()

        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/rides/start-ride`, {
            params: {
                rideId: props.ride._id,
                otp: otp
            },
            headers: {
                Authorization: `Bearer ${localStorage.getItem('captain-token')}`
            }
        })

        if (response.status === 200) {
            props.setConfirmRidePopupPanel(false)
            props.setRidePopupPanel(false)
            navigate('/captain-riding', { state: { ride: props.ride } })
        }
    }

    return (
        <div className='relative flex flex-col' style={{ height: '88dvh', overflow: 'hidden', padding: '0 24px' }}>

            {/* Close arrow — collapses panel to reveal map */}
            <h5
                className='text-center w-full flex-shrink-0 cursor-pointer'
                style={{ padding: '6px 0 0' }}
                onClick={() => props.setConfirmRidePopupPanel(false)}
            >
                <i className="text-3xl text-gray-300 ri-arrow-down-wide-line hover:text-gray-500 transition-colors"></i>
            </h5>

            {/* Scrollable content */}
            <div className='flex-1 overflow-y-auto' style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>

                {/* Header */}
                <div className='flex items-center gap-3 pt-4 mb-4'>
                    <div className='w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0'
                        style={{ background: 'rgba(249,115,22,0.1)' }}>
                        <i className="ri-checkbox-circle-fill text-xl" style={{ color: '#f97316' }}></i>
                    </div>
                    <div>
                        <h3 className='text-lg font-bold text-gray-900' style={{ fontWeight: 800 }}>
                            Confirm this Ride
                        </h3>
                        <p className='text-xs text-gray-400'>Enter OTP to start the ride</p>
                    </div>
                </div>

                {/* Rider Info Card */}
                <div className='flex items-center justify-between p-4 rounded-2xl mb-4'
                    style={{ border: '2px solid rgba(249,115,22,0.25)', background: 'rgba(249,115,22,0.04)' }}>
                    <div className='flex items-center gap-3'>
                        <img
                            className='h-12 rounded-full object-cover w-12 border-2 border-white shadow-md'
                            src="https://i.pinimg.com/236x/af/26/28/af26280b0ca305be47df0b799ed1b12b.jpg"
                            alt=""
                        />
                        <div>
                            <h2 className='text-base font-bold capitalize text-gray-900'>
                                {props.ride?.user?.fullname?.firstname}
                            </h2>
                            <p className='text-xs text-gray-400'>Rider</p>
                        </div>
                    </div>
                    <div className='text-right'>
                        <p className='text-xs text-gray-400 uppercase tracking-wider'>Distance</p>
                        <h5 className='text-lg font-bold' style={{ color: '#f97316' }}>
                            {(props.ride?.distance / 1000).toFixed(1)} KM
                        </h5>
                    </div>
                </div>

                {/* Ride Details Card */}
                <div className='rounded-2xl overflow-hidden mb-4'
                    style={{ border: '1.5px solid #f0f0f0', background: '#fafafa' }}>

                    <div className='flex items-center gap-4' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
                            style={{ background: 'rgba(34,197,94,0.1)' }}>
                            <i className="ri-map-pin-user-fill" style={{ color: '#16a34a', fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Pickup</h3>
                            <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>
                                {props.ride?.pickup}
                            </p>
                        </div>
                    </div>

                    <div className='flex items-center gap-4' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
                            style={{ background: 'rgba(239,68,68,0.1)' }}>
                            <i className="ri-map-pin-2-fill" style={{ color: '#ef4444', fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Destination</h3>
                            <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>
                                {props.ride?.destination}
                            </p>
                        </div>
                    </div>

                    <div className='flex items-center gap-4' style={{ padding: '10px 12px' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
                            style={{ background: 'rgba(249,115,22,0.1)' }}>
                            <i className="ri-currency-line" style={{ color: '#f97316', fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Fare</h3>
                            <div className='flex items-baseline gap-2' style={{ marginTop: 1 }}>
                                <p className='text-base font-bold text-gray-900'>₹{props.ride?.fare}</p>
                                <span className='text-xs text-gray-400'>Cash</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Chat Button */}
                <button
                    type="button"
                    onClick={() => props.setIsChatOpen(true)}
                    className='w-full text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group mb-4'
                    style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', boxShadow: '0 4px 16px rgba(249,115,22,0.3)' }}
                >
                    <i className="ri-chat-3-line text-xl group-hover:scale-110 transition-transform"></i>
                    <span>Chat with Rider</span>
                    <i className="ri-arrow-right-line text-lg group-hover:translate-x-1 transition-transform"></i>
                </button>

                {/* OTP Input */}
                <div className='mb-2'>
                    <p className='text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2'>Enter OTP to Start</p>
                    <input
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        type="text"
                        className='bg-[#eee] px-6 py-4 font-mono text-lg rounded-xl w-full'
                        placeholder='Enter OTP'
                        style={{ letterSpacing: '0.2em', fontSize: '1.4rem', textAlign: 'center', fontWeight: 700 }}
                    />
                </div>

            </div>

            {/* Pinned action buttons */}
            <div
                className='flex-shrink-0 flex flex-col gap-2'
                style={{
                    borderTop: '1px solid #f5f5f5',
                    paddingTop: '10px',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
                    background: '#fff',
                    marginLeft: '-24px',
                    marginRight: '-24px',
                    paddingLeft: '24px',
                    paddingRight: '24px',
                }}
            >
                <form onSubmit={submitHander} style={{ display: 'contents' }}>
                    <button
                        type="submit"
                        className='w-full text-lg flex justify-center items-center gap-2 text-white font-bold py-3 rounded-xl transition-all active:scale-95 shadow-lg'
                        style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', boxShadow: '0 4px 16px rgba(22,163,74,0.3)' }}
                    >
                        <i className="ri-checkbox-circle-line text-xl"></i>
                        Confirm & Start Ride
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            props.setConfirmRidePopupPanel(false)
                            props.setRidePopupPanel(true)
                        }}
                        className='w-full text-lg text-white font-semibold py-3 rounded-xl transition-all active:scale-95'
                        style={{ background: 'linear-gradient(135deg, #ef4444, #dc2626)' }}
                    >
                        Cancel
                    </button>
                </form>
            </div>

        </div>
    )
}

export default ConfirmRidePopUp