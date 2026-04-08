import React from 'react'

const LookingForDriver = (props) => {
    return (
        <div className='relative flex flex-col' style={{ maxHeight: '82dvh', overflow: 'hidden' }}>

            {/* Drag handle / close */}
            <h5
                className='text-center w-full flex-shrink-0'
                style={{ padding: '2px 0 0' }}
                onClick={() => { props.setVehicleFound(false) }}
            >
                <i className="text-3xl text-gray-300 ri-arrow-down-wide-line cursor-pointer hover:text-gray-500 transition-colors"></i>
            </h5>

            {/* Header */}
            <div className='flex-shrink-0 px-1' style={{ paddingBottom: '8px' }}>
                <div className='flex items-center gap-3'>
                    <div className='relative flex-shrink-0' style={{ width: 36, height: 36 }}>
                        <div className='absolute inset-0 rounded-full border-4 border-orange-100'></div>
                        <div
                            className='absolute inset-0 rounded-full border-4 border-transparent border-t-orange-500'
                            style={{ animation: 'spin 1s linear infinite' }}
                        ></div>
                        <div className='absolute inset-0 flex items-center justify-center'>
                            <i className="ri-search-line text-orange-500 text-sm"></i>
                        </div>
                    </div>
                    <div>
                        <h3 className='font-bold text-gray-900 leading-tight' style={{ fontSize: '1.05rem' }}>Looking for a Driver</h3>
                        <p className='text-xs text-gray-400 font-medium mt-0.5'>Matching you with nearby drivers...</p>
                    </div>
                </div>
            </div>

            {/* Scrollable content area */}
            <div className='flex-1 overflow-y-auto' style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>

                {/* Vehicle image */}
                <div className='flex justify-center relative' style={{ marginBottom: '8px' }}>
                    <div
                        className='absolute inset-0 mx-auto rounded-full'
                        style={{
                            width: '80px', height: '80px',
                            background: 'radial-gradient(circle, rgba(249,115,22,0.15) 0%, transparent 70%)',
                            top: '50%', left: '50%',
                            transform: 'translate(-50%, -50%)',
                            animation: 'pulse 2s ease-in-out infinite'
                        }}
                    ></div>
                    <img
                        className='h-20 relative z-10 drop-shadow-md'
                        src="https://www.pngplay.com/wp-content/uploads/13/White-Car-Side-View-Background-PNG-Image.png"
                        alt=""
                        style={{ height: '56px', objectFit: 'contain' }}
                    />
                </div>

                {/* Ride details card */}
                <div
                    className='rounded-2xl overflow-hidden'
                    style={{ border: '1.5px solid #f0f0f0', background: '#fafafa', marginBottom: '8px' }}
                >
                    <div className='flex items-center gap-3' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0' style={{ background: 'rgba(59,130,246,0.1)' }}>
                            <i className="ri-map-pin-user-fill text-blue-500" style={{ fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Pickup</h3>
                            <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>{props.pickup}</p>
                        </div>
                    </div>

                    <div className='flex items-center gap-3' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0' style={{ background: 'rgba(239,68,68,0.1)' }}>
                            <i className="ri-map-pin-2-fill text-red-500" style={{ fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1 min-w-0'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Destination</h3>
                            <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>{props.destination}</p>
                        </div>
                    </div>

                    <div className='flex items-center gap-3' style={{ padding: '10px 12px' }}>
                        <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0' style={{ background: 'rgba(249,115,22,0.1)' }}>
                            <i className="ri-currency-line text-orange-500" style={{ fontSize: '0.9rem' }}></i>
                        </div>
                        <div className='flex-1'>
                            <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Fare</h3>
                            <div className='flex items-baseline gap-2' style={{ marginTop: 1 }}>
                                <p className='text-base font-bold text-gray-900'>₹{props.fare[props.vehicleType]}</p>
                                <span className='text-xs text-gray-400'>Cash Payment</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status banner */}
                <div
                    className='p-3 rounded-xl flex items-center gap-3'
                    style={{
                        background: 'linear-gradient(135deg, rgba(249,115,22,0.08), rgba(251,191,36,0.08))',
                        border: '1px solid rgba(249,115,22,0.15)',
                        marginBottom: '6px'
                    }}
                >
                    <div className='flex gap-1 flex-shrink-0'>
                        {[0, 1, 2].map(i => (
                            <div
                                key={i}
                                className='w-1.5 h-1.5 rounded-full'
                                style={{ background: '#f97316', animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }}
                            ></div>
                        ))}
                    </div>
                    <p className='text-sm font-medium' style={{ color: '#ea580c' }}>
                        Please wait while we find you a driver...
                    </p>
                </div>

            </div>

            {/* Cancel button — pinned, safe-area aware, never hidden */}
            <div
                className='flex-shrink-0'
                style={{
                    borderTop: '1px solid #f5f5f5',
                    paddingTop: '10px',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 16px) + 4px)',
                    background: '#fff',
                }}
            >
                <button
                    onClick={async () => {
                        if (!props.ride?._id) {
                            props.setVehicleFound(false);
                            return;
                        }

                        if (window.confirm('Are you sure you want to cancel this ride request?')) {
                            try {
                                const response = await fetch(`${import.meta.env.VITE_BASE_URL}/rides/cancel-ride`, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'Authorization': `Bearer ${localStorage.getItem('token')}`
                                    },
                                    body: JSON.stringify({ rideId: props.ride._id })
                                });

                                const data = await response.json();

                                if (response.ok) {
                                    props.setVehicleFound(false);
                                    alert('Ride cancelled successfully');
                                } else {
                                    console.error('Cancel failed:', data);
                                    alert(data.message || 'Failed to cancel ride');
                                }
                            } catch (error) {
                                console.error('Error cancelling ride:', error);
                                props.setVehicleFound(false);
                                alert('Ride cancelled');
                            }
                        }
                    }}
                    className='w-full bg-gradient-to-r from-red-500 to-red-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group'
                >
                    <i className="ri-close-circle-line text-xl group-hover:scale-110 transition-transform"></i>
                    <span>Cancel Ride Request</span>
                    <i className="ri-arrow-right-line text-lg group-hover:translate-x-1 transition-transform"></i>
                </button>
            </div>

            <style>{`
                @keyframes spin { to { transform: rotate(360deg); } }
                @keyframes bounce {
                    0%, 100% { transform: translateY(0); opacity: 0.4; }
                    50% { transform: translateY(-4px); opacity: 1; }
                }
            `}</style>
        </div>
    )
}

export default LookingForDriver