import React from 'react'

const ConfirmRide = (props) => {
    return (
        <div className='relative confirm-scroll' style={{ paddingBottom: '16px' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .confirm-ride * { font-family: 'Plus Jakarta Sans', sans-serif; }

                /* Hide scrollbar but keep scroll functional */
                .confirm-scroll::-webkit-scrollbar { display: none; }
                .confirm-scroll { -ms-overflow-style: none; scrollbar-width: none; }

                .confirm-row {
                    transition: background 0.2s ease;
                }
                .confirm-row:hover {
                    background: rgba(249,115,22,0.04) !important;
                    border-radius: 12px;
                }

                .confirm-btn {
                    position: relative;
                    overflow: hidden;
                }
                @keyframes confirm-shine {
                    0% { left: -100%; }
                    100% { left: 200%; }
                }
                .confirm-btn::after {
                    content: '';
                    position: absolute;
                    top: 0; left: -100%;
                    width: 60%; height: 100%;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
                    animation: confirm-shine 2.5s infinite;
                }

                .vehicle-img-wrap {
                    position: relative;
                    display: inline-block;
                }
                .vehicle-img-wrap::after {
                    content: '';
                    position: absolute;
                    bottom: -8px;
                    left: 50%;
                    transform: translateX(-50%);
                    width: 70%;
                    height: 10px;
                    background: radial-gradient(ellipse, rgba(0,0,0,0.15), transparent 70%);
                    border-radius: 50%;
                }
            `}</style>

            <div className='confirm-ride'>
                {/* Close handle */}
                <h5 className='p-1 text-center w-full absolute -top-6' onClick={() => {
                    props.setConfirmRidePanel(false)
                }}><i className="text-3xl text-gray-400 ri-arrow-down-wide-line cursor-pointer hover:text-gray-600"></i></h5>

                {/* Header */}
                <div style={{ marginBottom: '12px' }}>
                    <h3 className='text-2xl font-semibold' style={{ fontWeight: 800, color: '#111' }}>
                        Confirm your Ride
                    </h3>
                    <p style={{ fontSize: '0.8rem', color: '#aaa', marginTop: 2 }}>
                        Review your trip details below
                    </p>
                </div>

                <div className='flex gap-2 justify-between flex-col items-center'>

                    {/* Vehicle image with shadow */}
                    <div className='vehicle-img-wrap'>
                        <img className='h-20' src="https://www.pngplay.com/wp-content/uploads/13/White-Car-Side-View-Background-PNG-Image.png" alt="" style={{ height: '60px', objectFit: 'contain' }} />
                    </div>

                    {/* Trip Details Card */}
                    <div className='w-full mt-5'
                        style={{
                            marginTop: '12px',
                            background: '#fafafa',
                            border: '1.5px solid #f0f0f0',
                            borderRadius: '16px',
                            overflow: 'hidden'
                        }}>

                        {/* Pickup */}
                        <div className='confirm-row flex items-center gap-5 p-3 border-b-2'
                            style={{ borderColor: '#f0f0f0', padding: '10px 12px' }}>
                            <div style={{
                                width: 34, height: 34, borderRadius: 10,
                                background: 'rgba(59,130,246,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <i className="ri-map-pin-user-fill text-xl" style={{ color: '#3b82f6' }}></i>
                            </div>
                            <div>
                                <h3 className='text-lg font-medium' style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111' }}>
                                    Pickup
                                </h3>
                                <p className='text-sm -mt-1 text-gray-600' style={{ fontSize: '0.82rem', color: '#888' }}>
                                    {props.pickup}
                                </p>
                            </div>
                        </div>

                        {/* Destination */}
                        <div className='confirm-row flex items-center gap-5 p-3 border-b-2'
                            style={{ borderColor: '#f0f0f0', padding: '10px 12px' }}>
                            <div style={{
                                width: 34, height: 34, borderRadius: 10,
                                background: 'rgba(239,68,68,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <i className="text-xl ri-map-pin-2-fill" style={{ color: '#ef4444' }}></i>
                            </div>
                            <div>
                                <h3 className='text-lg font-medium' style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111' }}>
                                    Destination
                                </h3>
                                <p className='text-sm -mt-1 text-gray-600' style={{ fontSize: '0.82rem', color: '#888' }}>
                                    {props.destination}
                                </p>
                            </div>
                        </div>

                        {/* Fare */}
                        <div className='confirm-row flex items-center gap-5 p-3'
                            style={{ padding: '10px 12px' }}>
                            <div style={{
                                width: 34, height: 34, borderRadius: 10,
                                background: 'rgba(249,115,22,0.1)',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                flexShrink: 0
                            }}>
                                <i className="ri-currency-line text-xl" style={{ color: '#f97316' }}></i>
                            </div>
                            <div>
                                <h3 className='text-lg font-medium' style={{ fontWeight: 800, fontSize: '1.1rem', color: '#f97316' }}>
                                    ₹{props.fare[props.vehicleType]}
                                </h3>
                                <p className='text-sm -mt-1 text-gray-600' style={{ fontSize: '0.82rem', color: '#888' }}>
                                    Cash Payment
                                </p>
                            </div>
                            {/* Cash badge */}
                            <div style={{
                                marginLeft: 'auto',
                                background: 'rgba(34,197,94,0.1)',
                                border: '1px solid rgba(34,197,94,0.25)',
                                borderRadius: 999,
                                padding: '3px 10px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                color: '#16a34a',
                                display: 'flex',
                                alignItems: 'center',
                                gap: 4
                            }}>
                                <i className="ri-shield-check-line"></i>
                                Secure
                            </div>
                        </div>
                    </div>

                    {/* Confirm Button — sticky bottom inside scroll */}
                    <button onClick={() => {
                        props.setVehicleFound(true)
                        props.setConfirmRidePanel(false)
                        props.createRide()
                    }} className='confirm-btn w-full mt-6 bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-4 rounded-xl transition-all active:scale-95 shadow-lg'
                        style={{
                            background: 'linear-gradient(135deg, #f97316, #ea580c)',
                            boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
                            fontWeight: 700,
                            fontSize: '1rem',
                            border: 'none',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            marginTop: '12px',
                            marginBottom: '8px'
                        }}>
                        <i className="ri-checkbox-circle-line" style={{ fontSize: '1.2rem' }}></i>
                        Confirm Ride
                    </button>

                </div>
            </div>
        </div>
    )
}

export default ConfirmRide