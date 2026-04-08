import React, { useState, useEffect, useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SocketContext } from '../context/SocketContext'
import { useNavigate } from 'react-router-dom'
import LiveTracking from '../components/LiveTracking'
import { UserDataContext } from '../context/UserContext'
import Chat from '../components/Chat'
import PaymentModal from '../components/PaymentModal'
import axios from 'axios'

const Riding = () => {
    const location = useLocation()
    const { ride } = location.state || {}
    const { socket } = useContext(SocketContext)
    const { user } = useContext(UserDataContext)
    const navigate = useNavigate()

    const [riderLocation, setRiderLocation] = useState(null)
    const [captainLocation, setCaptainLocation] = useState(null)
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [eta, setEta] = useState({ distance: '', duration: '' })
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
    const [rideCompleted, setRideCompleted] = useState(false)

    useEffect(() => {
        socket.on("ride-ended", () => {
            setRideCompleted(true)
            setIsPaymentModalOpen(true)
        })

        socket.on('update-location-captain', (data) => {
            console.log('RIDER RECEIVED CAPTAIN LOCATION:', data.location)
            const newLocation = {
                lat: data.location.ltd,
                lng: data.location.lng
            };
            setCaptainLocation(newLocation)
            fetchETA(newLocation);
        })

        const fetchETA = async (location) => {
            try {
                const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-distance-time`, {
                    params: {
                        origin: JSON.stringify({ lat: location.lat, lng: location.lng }),
                        destination: ride.destination
                    },
                    headers: {
                        Authorization: `Bearer ${localStorage.getItem('token')}`
                    }
                });
                setEta({
                    distance: response.data.distance.text,
                    duration: response.data.duration.text
                });
            } catch (err) {
                console.error('Error fetching ETA:', err);
            }
        };

        const broadcastLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    const coords = {
                        ltd: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    console.log('RIDER BROADCASTING:', coords);
                    setRiderLocation({
                        lat: coords.ltd,
                        lng: coords.lng
                    });
                    socket.emit('update-location-user', {
                        userId: user._id,
                        location: coords
                    })
                }, (err) => {
                    console.error('Rider Geolocation Error:', err);
                }, {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                })
            }
        }

        const etaIntervalId = setInterval(() => {
            if (captainLocation) fetchETA(captainLocation);
        }, 30000);

        const intervalId = setInterval(() => {
            if (!rideCompleted) {
                broadcastLocation();
            } else {
                clearInterval(intervalId);
            }
        }, 3000)

        if (!rideCompleted) {
            broadcastLocation()
        }

        return () => {
            socket.off('ride-ended')
            socket.off('update-location-captain')
            clearInterval(intervalId)
            clearInterval(etaIntervalId)
        }
    }, [socket, user, navigate, captainLocation, ride])

    return (
        <div className='h-screen bg-gray-50'>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .riding-page * { font-family: 'Plus Jakarta Sans', sans-serif; }

                .riding-topbar {
                    background: rgba(255,255,255,0.97) !important;
                    border-bottom: 1px solid rgba(249,115,22,0.15) !important;
                    box-shadow: 0 2px 16px rgba(0,0,0,0.08) !important;
                }

                .riding-logo {
                    font-family: 'Plus Jakarta Sans', sans-serif !important;
                    font-weight: 800 !important;
                    font-size: 1.6rem !important;
                    background: linear-gradient(135deg, #f97316, #fbbf24) !important;
                    -webkit-background-clip: text !important;
                    -webkit-text-fill-color: transparent !important;
                    background-clip: text !important;
                    letter-spacing: -0.5px !important;
                }

                .riding-icon-btn {
                    transition: all 0.2s ease !important;
                }
                .riding-icon-btn:hover {
                    background: rgba(249,115,22,0.1) !important;
                    box-shadow: 0 0 0 2px rgba(249,115,22,0.2) !important;
                }

                /* ETA card */
                .riding-eta-card {
                    background: rgba(255,255,255,0.98) !important;
                    border: 1px solid rgba(249,115,22,0.2) !important;
                    box-shadow: 0 4px 24px rgba(0,0,0,0.1) !important;
                    border-radius: 20px !important;
                }

                /* Bottom panel */
                .riding-bottom {
                    background: #fff !important;
                    border-top: 3px solid #f97316 !important;
                    box-shadow: 0 -8px 40px rgba(0,0,0,0.12) !important;
                }

                /* Captain info border */
                .riding-captain-border {
                    border-bottom: 1px solid #f5f5f5 !important;
                }

                /* Vehicle card */
                .riding-vehicle-card {
                    background: linear-gradient(135deg, #fff7f0, #fff) !important;
                    border: 1.5px solid rgba(249,115,22,0.15) !important;
                    border-radius: 14px !important;
                }

                /* Plate card */
                .riding-plate-card {
                    background: linear-gradient(135deg, #f5f0ff, #fff) !important;
                    border: 1.5px solid rgba(139,92,246,0.15) !important;
                    border-radius: 14px !important;
                }

                /* Message button */
                .riding-msg-btn {
                    transition: all 0.2s ease !important;
                }
                .riding-msg-btn:hover {
                    background: rgba(249,115,22,0.1) !important;
                    border-color: rgba(249,115,22,0.3) !important;
                }

                /* Pay button shine */
                @keyframes riding-shine {
                    0% { left: -100%; }
                    100% { left: 200%; }
                }
                .riding-pay-btn {
                    position: relative !important;
                    overflow: hidden !important;
                }
                .riding-pay-btn::after {
                    content: '' !important;
                    position: absolute !important;
                    top: 0; left: -100% !important;
                    width: 60%; height: 100% !important;
                    background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent) !important;
                    animation: riding-shine 2.5s infinite !important;
                }

                /* Safety banner */
                .riding-safety {
                    background: linear-gradient(135deg, #f0fdf4, #dcfce7) !important;
                    border: 1px solid rgba(34,197,94,0.25) !important;
                    border-radius: 12px !important;
                }

                /* Scrollable bottom */
                .riding-scroll::-webkit-scrollbar { display: none; }
                .riding-scroll { -ms-overflow-style: none; scrollbar-width: none; }

                /* Live badge animation */
                @keyframes live-pulse {
                    0%, 100% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.7; transform: scale(1.15); }
                }
                .live-dot { animation: live-pulse 1.5s ease-in-out infinite; }
            `}</style>

            <div className='riding-page h-screen bg-gray-50'>

                {/* Header */}
                <div className='fixed p-4 top-0 flex items-center justify-between w-screen z-20 bg-white shadow-sm riding-topbar'>
                    {/* UI: Uber logo → Yatri text */}
                    <span className='riding-logo'>Yatri</span>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => setIsChatOpen(true)}
                            className='h-10 w-10 bg-gray-100 flex items-center justify-center rounded-full hover:bg-gray-200 transition shadow-sm riding-icon-btn'
                        >
                            <i className="text-lg font-medium ri-chat-3-line text-gray-700"></i>
                        </button>
                        <Link to='/home' className='h-10 w-10 bg-gray-100 flex items-center justify-center rounded-full hover:bg-gray-200 transition shadow-sm riding-icon-btn'>
                            <i className="text-lg font-medium ri-home-5-line text-gray-700"></i>
                        </Link>
                    </div>
                </div>

                {/* Map */}
                <div className='h-screen fixed w-screen top-0 z-0 pt-16'>
                    <LiveTracking
                        riderPosition={riderLocation}
                        captainPosition={captainLocation}
                        destinationPosition={ride?.destinationCoords ? { lat: ride.destinationCoords.ltd, lng: ride.destinationCoords.lng } : null}
                        route={ride?.route}
                    />
                </div>

                {/* Ride in Progress banner */}
                <div className='absolute top-20 left-4 right-4 bg-white rounded-2xl shadow-lg p-4 z-10 border border-gray-100 riding-eta-card'
                    style={{
                        padding: '12px 16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        background: 'rgba(255,255,255,0.98)',
                        border: '1.5px solid rgba(249,115,22,0.2)',
                        borderRadius: 18,
                        boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                    }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className='live-dot' style={{
                            width: 10, height: 10, borderRadius: '50%',
                            background: '#22c55e',
                            boxShadow: '0 0 0 3px rgba(34,197,94,0.2)'
                        }}></div>
                        <div>
                            <p style={{ fontSize: '0.68rem', color: '#aaa', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Ride in Progress
                            </p>
                            <p style={{ fontSize: '0.95rem', fontWeight: 800, color: '#111', marginTop: 1 }}>
                                On the way to destination
                            </p>
                        </div>
                    </div>
                    <div style={{
                        background: 'linear-gradient(135deg, rgba(249,115,22,0.12), rgba(251,191,36,0.08))',
                        width: 44, height: 44, borderRadius: 12,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}>
                        <i className="ri-car-fill" style={{ color: '#f97316', fontSize: '1.3rem' }}></i>
                    </div>
                </div>

                {/* Bottom Section */}
                <div className='absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl z-10 riding-bottom riding-scroll'
                    style={{ maxHeight: '65vh', overflowY: 'auto' }}>
                    <div className='p-6'>

                        {/* Captain Info */}
                        <div className='flex items-start justify-between mb-6 pb-6 border-b border-gray-200 riding-captain-border'>
                            <div className='flex items-start gap-4'>
                                <div style={{ position: 'relative' }}>
                                    <img
                                        className='h-16 w-16 rounded-full bg-gray-200 object-cover'
                                        src="https://api.dicebear.com/7.x/avataaars/svg?seed=captain"
                                        alt="Captain"
                                        style={{ border: '2px solid #f97316' }}
                                    />
                                    {/* Online dot */}
                                    <div style={{
                                        position: 'absolute', bottom: 2, right: 2,
                                        width: 12, height: 12, borderRadius: '50%',
                                        background: '#22c55e',
                                        border: '2px solid white'
                                    }}></div>
                                </div>
                                <div>
                                    <h2 className='text-xl font-bold text-gray-900 capitalize'
                                        style={{ fontWeight: 800, fontSize: '1.05rem', color: '#111' }}>
                                        {ride?.captain.fullname.firstname} {ride?.captain.fullname.lastname}
                                    </h2>
                                    <div className='flex items-center gap-1 mt-1'>
                                        <i className="ri-star-fill text-yellow-400" style={{ color: '#f97316' }}></i>
                                        <span className='text-sm font-semibold text-gray-700' style={{ fontWeight: 700 }}>4.8</span>
                                        <span className='text-xs text-gray-500'>(245 rides)</span>
                                    </div>
                                    <p className='text-xs text-gray-600 mt-2' style={{ color: '#aaa' }}>
                                        Professional driver since 2021
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Vehicle & Plate */}
                        <div className='grid grid-cols-2 gap-4 mb-6'>
                            <div className='bg-blue-50 rounded-xl p-4 border border-blue-100 riding-vehicle-card'>
                                <p className='text-xs text-gray-600 font-medium uppercase mb-1'
                                    style={{ color: '#aaa', fontSize: '0.65rem', fontWeight: 700 }}>Vehicle</p>
                                <p className='text-lg font-bold text-gray-900'
                                    style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111' }}>
                                    Maruti Suzuki Alto
                                </p>
                                <p className='text-xs text-gray-600 mt-1' style={{ color: '#aaa' }}>5-seater sedan</p>
                            </div>
                            <div className='bg-purple-50 rounded-xl p-4 border border-purple-100 riding-plate-card'>
                                <p className='text-xs text-gray-600 font-medium uppercase mb-1'
                                    style={{ color: '#aaa', fontSize: '0.65rem', fontWeight: 700 }}>License Plate</p>
                                <p className='text-lg font-bold text-gray-900'
                                    style={{ fontWeight: 800, fontSize: '0.95rem', color: '#111' }}>
                                    {ride?.captain.vehicle.plate}
                                </p>
                                <p className='text-xs text-gray-600 mt-1' style={{ color: '#aaa' }}>Verified & insured</p>
                            </div>
                        </div>

                        {/* Ride Details */}
                        <div className='space-y-4 mb-6'
                            style={{
                                background: '#fafafa',
                                border: '1.5px solid #f0f0f0',
                                borderRadius: 16,
                                padding: '14px',
                                marginBottom: 16
                            }}>
                            {/* Destination */}
                            <div className='flex items-start gap-4'>
                                <div className='w-8 h-8 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0 mt-1'
                                    style={{ background: 'rgba(239,68,68,0.1)', borderRadius: 10, width: 36, height: 36 }}>
                                    <i className="ri-map-pin-fill text-red-600" style={{ color: '#ef4444' }}></i>
                                </div>
                                <div className='flex-1'>
                                    <p className='text-xs text-gray-500 uppercase font-medium'
                                        style={{ color: '#aaa', fontSize: '0.65rem', fontWeight: 700 }}>Destination</p>
                                    <h3 className='text-base font-semibold text-gray-900'
                                        style={{ fontWeight: 700, color: '#111', fontSize: '0.9rem' }}>
                                        {ride?.destination}
                                    </h3>
                                </div>
                            </div>

                            <div style={{ height: 1, background: '#f0f0f0' }}></div>

                            {/* Fare */}
                            <div className='flex items-start gap-4'>
                                <div className='w-8 h-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0 mt-1'
                                    style={{ background: 'rgba(249,115,22,0.1)', borderRadius: 10, width: 36, height: 36 }}>
                                    <i className="ri-money-rupee-circle-fill text-green-600" style={{ color: '#f97316' }}></i>
                                </div>
                                <div className='flex-1'>
                                    <p className='text-xs text-gray-500 uppercase font-medium'
                                        style={{ color: '#aaa', fontSize: '0.65rem', fontWeight: 700 }}>Total Fare</p>
                                    <div className='flex items-baseline gap-2'>
                                        <h3 className='text-2xl font-bold text-gray-900'
                                            style={{ fontWeight: 800, color: '#f97316', fontSize: '1.3rem' }}>
                                            ₹{ride?.fare}
                                        </h3>
                                        <span className='text-sm text-gray-600' style={{ color: '#aaa', fontSize: '0.78rem' }}>
                                            Cash payment
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons — Call Driver removed, Message takes full width */}
                        <div className='mb-4'>
                            <button
                                onClick={() => setIsChatOpen(true)}
                                className='riding-msg-btn flex items-center justify-center gap-2 py-3 bg-gray-100 rounded-xl hover:bg-gray-200 transition font-semibold text-gray-900'
                                style={{
                                    width: '100%',
                                    background: 'rgba(249,115,22,0.06)',
                                    border: '1.5px solid rgba(249,115,22,0.2)',
                                    borderRadius: 14,
                                    color: '#f97316',
                                    fontWeight: 700
                                }}>
                                <i className="ri-chat-3-fill" style={{ fontSize: '1.1rem' }}></i>
                                Message Driver
                            </button>
                        </div>

                        {/* Pay Button */}
                        <button
                            onClick={() => setIsPaymentModalOpen(true)}
                            className='riding-pay-btn w-full py-3 px-4 rounded-xl font-semibold text-white transition active:scale-95 bg-black hover:bg-gray-900'
                            style={{
                                background: 'linear-gradient(135deg, #f97316, #ea580c)',
                                boxShadow: '0 4px 20px rgba(249,115,22,0.4)',
                                borderRadius: 14,
                                fontWeight: 700,
                                fontSize: '1rem',
                                border: 'none',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: 8
                            }}
                        >
                            <i className="ri-wallet-line" style={{ fontSize: '1.1rem' }}></i>
                            {rideCompleted ? 'Complete Payment' : 'End Ride & Pay'}
                        </button>

                        {/* Safety Info */}
                        <div className='mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200 riding-safety'>
                            <p className='text-xs text-blue-900 flex items-center gap-2'
                                style={{ color: '#16a34a', fontSize: '0.75rem' }}>
                                <i className="ri-shield-check-line" style={{ color: '#22c55e' }}></i>
                                Your ride is insured and monitored for safety
                            </p>
                        </div>

                    </div>
                </div>

                {/* Chat — untouched */}
                <Chat
                    socket={socket}
                    receiverId={ride?.captain._id}
                    receiverType="captain"
                    isOpen={isChatOpen}
                    setIsOpen={setIsChatOpen}
                />

                {/* Payment Modal — untouched */}
                <PaymentModal
                    isOpen={isPaymentModalOpen}
                    onClose={() => setIsPaymentModalOpen(false)}
                    rideId={ride?._id}
                    fare={ride?.fare}
                    onPaymentSuccess={(method) => {
                        console.log(`Payment successful with ${method}`);
                        setIsPaymentModalOpen(false);
                        navigate('/home');
                    }}
                />
            </div>
        </div>
    )
}

export default Riding