import React, { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CaptainDetails from '../components/CaptainDetails'
import RidePopUp from '../components/RidePopUp'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import ConfirmRidePopUp from '../components/ConfirmRidePopUp'
import { useEffect, useContext } from 'react'
import { SocketContext } from '../context/SocketContext'
import { CaptainDataContext } from '../context/CapatainContext'
import axios from 'axios'
import LiveTracking from '../components/LiveTracking'
import Chat from '../components/Chat'

const CaptainHome = () => {

    const [ridePopupPanel, setRidePopupPanel] = useState(false)
    const [confirmRidePopupPanel, setConfirmRidePopupPanel] = useState(false)
    const [currentLocation, setCurrentLocation] = useState(null)
    const [locationError, setLocationError] = useState(null)

    const ridePopupPanelRef = useRef(null)
    const confirmRidePopupPanelRef = useRef(null)
    const [ride, setRide] = useState(null)
    const [riderLocation, setRiderLocation] = useState(null)
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [rideHistory, setRideHistory] = useState([])
    const [newRideRequests, setNewRideRequests] = useState([])
    const [historyPanelOpen, setHistoryPanelOpen] = useState(false)
    const [rideAccepted, setRideAccepted] = useState(false)

    const { socket } = useContext(SocketContext)
    const { captain } = useContext(CaptainDataContext)

    const navigate = useNavigate()

    const fetchHistory = async () => {
        console.log('--- CAPTAIN FETCHING RIDE HISTORY ---');
        try {
            const token = localStorage.getItem('captain-token')
            if (!token) {
                console.log('❌ No token found (Captain)');
                return;
            }
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/rides/history`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            console.log(`✅ Captain History fetched: ${response.data.length} rides`);
            setRideHistory(response.data)
        } catch (error) {
            console.error('❌ Error fetching captain history:', error.response?.data || error.message);
        }
    }

    useEffect(() => {
        if (captain && captain._id) {
            fetchHistory();
        }
    }, [captain])

    useEffect(() => {
        const handleJoin = () => {
            console.log('CaptainHome: Socket connected, joining as captain...');
            socket.emit('join', {
                userId: captain._id,
                userType: 'captain'
            })
        }

        if (socket.connected) {
            handleJoin();
        }

        socket.on('connect', handleJoin);

        socket.on('update-location-user', (data) => {
            console.log('CAPTAIN RECEIVED RIDER LOCATION:', data.location);
            setRiderLocation({
                lat: data.location.ltd,
                lng: data.location.lng
            });
        });

        const updateLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    const coords = {
                        ltd: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    console.log('✅ CAPTAIN LOCATION UPDATE:', coords);
                    setCurrentLocation({
                        lat: coords.ltd,
                        lng: coords.lng
                    });
                    setLocationError(null);
                    const { latitude, longitude } = position.coords;
                    console.log("[DIAG] Captain emitting location:", latitude, longitude);
                    socket.emit('update-location-captain', {
                        userId: captain._id,
                        location: {
                            ltd: latitude,
                            lng: longitude
                        }
                    })
                }, (err) => {
                    console.error('❌ Geolocation Error:', err.code, err.message);
                    setLocationError(`Location error: ${err.message}`);
                    if (currentLocation) {
                        socket.emit('update-location-captain', {
                            userId: captain._id,
                            location: currentLocation
                        })
                    }
                }, {
                    enableHighAccuracy: true,
                    timeout: 5000,
                    maximumAge: 0
                })
            } else {
                setLocationError('Geolocation is not supported by your browser');
            }
        }

        updateLocation()
        const locationInterval = setInterval(updateLocation, 3000) // 3 seconds for smooth tracking

        socket.on('new-ride', (data) => {
            console.log('🚗 NEW RIDE RECEIVED:', data);
            setRide(data);
            setRidePopupPanel(true);
            setRideAccepted(false);
            setNewRideRequests(prev => [data, ...prev]);
        });

        // If another captain accepted this ride, dismiss it for THIS captain
        socket.on('ride-confirmed', (data) => {
            console.log('🔒 Ride already accepted by another captain, dismissing...');
            setRide(null);
            setRidePopupPanel(false);
            setConfirmRidePopupPanel(false);
            setRideAccepted(false);
        });

        socket.on('ride-cancelled', (data) => {
            console.log('========================================');
            console.log('❌ RIDE CANCELLED EVENT RECEIVED ON CAPTAIN');
            console.log('Cancelled Ride ID:', data._id);
            console.log('========================================');
            // First animate panels away, THEN show notification
            setConfirmRidePopupPanel(false);
            setRidePopupPanel(false);
            setRideAccepted(false);
            // Small delay so GSAP animates panel away before we clear ride state
            setTimeout(() => {
                setRide(null);
                // Use a toast-style div instead of alert() so it doesn't block GSAP
                const toast = document.createElement('div');
                toast.innerText = '⚠️ Rider cancelled the ride';
                toast.style.cssText = `
                    position: fixed; top: 80px; left: 50%; transform: translateX(-50%);
                    background: #ef4444; color: white; padding: 12px 24px;
                    border-radius: 14px; font-weight: 700; font-size: 0.95rem;
                    z-index: 9999; box-shadow: 0 8px 24px rgba(239,68,68,0.4);
                    animation: fadeInOut 3s ease forwards;
                `;
                const style = document.createElement('style');
                style.innerHTML = `@keyframes fadeInOut {
                    0% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
                    15% { opacity: 1; transform: translateX(-50%) translateY(0); }
                    75% { opacity: 1; }
                    100% { opacity: 0; transform: translateX(-50%) translateY(-10px); }
                }`;
                document.head.appendChild(style);
                document.body.appendChild(toast);
                setTimeout(() => { toast.remove(); style.remove(); }, 3000);
            }, 400);
        });

        socket.on('ride-ended', (data) => {
            console.log('💰 Ride ended! Re-fetching earnings...');
            setRide(null);
            setRiderLocation(null);
            setConfirmRidePopupPanel(false);
            setRideAccepted(false);
            fetchHistory();
        });

        return () => {
            clearInterval(locationInterval);
            socket.off('new-ride');
            socket.off('update-location-user');
            socket.off('ride-ended');
            socket.off('ride-cancelled');
            socket.off('ride-confirmed');
        }
    }, [captain._id, socket])

    async function confirmRide() {
        setRideAccepted(true)
        const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/rides/confirm`, {
            rideId: ride._id,
            captainId: captain._id,
        }, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('captain-token')}`
            }
        })
        setRide(response.data) // ✅ updates ride.status to 'accepted' so floating button reopens correct panel
        setRidePopupPanel(false)
        setConfirmRidePopupPanel(true)
    }

    useGSAP(function () {
        if (ridePopupPanel) {
            gsap.to(ridePopupPanelRef.current, {
                transform: 'translateY(0)'
            })
        } else {
            gsap.to(ridePopupPanelRef.current, {
                transform: 'translateY(100%)'
            })
        }
    }, [ridePopupPanel])

    useGSAP(function () {
        if (confirmRidePopupPanel) {
            gsap.to(confirmRidePopupPanelRef.current, {
                transform: 'translateY(0)'
            })
        } else {
            gsap.to(confirmRidePopupPanelRef.current, {
                transform: 'translateY(100%)'
            })
        }
    }, [confirmRidePopupPanel])

    const totalEarnings = rideHistory
        .filter(ride => ride.status === 'completed')
        .reduce((acc, ride) => acc + ride.fare, 0);

    const totalDistance = (rideHistory
        .filter(ride => ride.status === 'completed')
        .reduce((acc, ride) => acc + (ride.distance || 0), 0) / 1000).toFixed(1);

    const todayRides = rideHistory.filter(ride => {
        const rideDate = new Date(ride.createdAt).toDateString();
        const today = new Date().toDateString();
        return ride.status === 'completed' && rideDate === today;
    });

    const todayDistance = (todayRides.reduce((acc, ride) => acc + (ride.distance || 0), 0) / 1000).toFixed(1);
    const todayEarnings = todayRides.reduce((acc, ride) => acc + ride.fare, 0);
    const todayTotalDurationSeconds = todayRides.reduce((acc, ride) => acc + (ride.duration || 0), 0);
    const todayHours = Math.floor(todayTotalDurationSeconds / 3600);
    const todayMinutes = Math.floor((todayTotalDurationSeconds % 3600) / 60);
    const onlineTimeStr = todayHours > 0 ? `${todayHours}h ${todayMinutes}m` : `${todayMinutes}m`;

    return (
        <div className='h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 relative overflow-hidden'>

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .captain-home * { font-family: 'Plus Jakarta Sans', sans-serif; }
                .ch-topbar {
                    background: rgba(255,255,255,0.97) !important;
                    border-bottom: 1px solid rgba(249,115,22,0.15) !important;
                    box-shadow: 0 2px 20px rgba(0,0,0,0.08) !important;
                }
                .ch-logo {
                    font-family: 'Plus Jakarta Sans', sans-serif !important;
                    font-weight: 800 !important;
                    font-size: 1.6rem !important;
                    font-style: normal !important;
                    background: linear-gradient(135deg, #f97316, #fbbf24) !important;
                    -webkit-background-clip: text !important;
                    -webkit-text-fill-color: transparent !important;
                    background-clip: text !important;
                    letter-spacing: -0.5px !important;
                }
                .ch-earnings-badge {
                    background: linear-gradient(135deg, #f97316, #ea580c) !important;
                    box-shadow: 0 4px 14px rgba(249,115,22,0.35) !important;
                    border-radius: 14px !important;
                }
                .ch-map-wrap {
                    border: 3px solid rgba(249,115,22,0.2) !important;
                    box-shadow: 0 8px 32px rgba(0,0,0,0.15) !important;
                }
                .ch-online-badge {
                    background: rgba(255,255,255,0.97) !important;
                    border: 1px solid rgba(34,197,94,0.3) !important;
                    box-shadow: 0 4px 16px rgba(34,197,94,0.15) !important;
                    border-radius: 14px !important;
                }
                .ch-bottom {
                    background: rgba(255,255,255,0.98) !important;
                    border-top: 3px solid #f97316 !important;
                    box-shadow: 0 -8px 40px rgba(0,0,0,0.1) !important;
                }
                .ch-stat-online {
                    background: linear-gradient(135deg, #f97316, #ea580c) !important;
                    box-shadow: 0 4px 16px rgba(249,115,22,0.35) !important;
                    border-radius: 16px !important;
                    transition: transform 0.2s ease, box-shadow 0.2s ease !important;
                }
                .ch-stat-online:hover { transform: translateY(-3px) !important; box-shadow: 0 8px 24px rgba(249,115,22,0.4) !important; }
                .ch-stat-km {
                    background: linear-gradient(135deg, #8b5cf6, #6d28d9) !important;
                    box-shadow: 0 4px 16px rgba(139,92,246,0.35) !important;
                    border-radius: 16px !important;
                    transition: transform 0.2s ease !important;
                }
                .ch-stat-km:hover { transform: translateY(-3px) !important; }
                .ch-stat-trips {
                    background: linear-gradient(135deg, #10b981, #059669) !important;
                    box-shadow: 0 4px 16px rgba(16,185,129,0.35) !important;
                    border-radius: 16px !important;
                    transition: transform 0.2s ease !important;
                }
                .ch-stat-trips:hover { transform: translateY(-3px) !important; }
                .ch-status-card {
                    background: linear-gradient(135deg, #f0fdf4, #dcfce7) !important;
                    border: 1.5px solid rgba(34,197,94,0.3) !important;
                    border-radius: 16px !important;
                    box-shadow: 0 2px 12px rgba(34,197,94,0.1) !important;
                }
                .ch-profile-card {
                    background: linear-gradient(135deg, #fafafa, #fff7f0) !important;
                    border: 1.5px solid rgba(249,115,22,0.15) !important;
                    border-radius: 18px !important;
                    box-shadow: 0 2px 12px rgba(249,115,22,0.07) !important;
                }
                .ch-total-earnings {
                    background: linear-gradient(135deg, #f97316, #ea580c) !important;
                    box-shadow: 0 6px 24px rgba(249,115,22,0.4) !important;
                    border-radius: 18px !important;
                    transition: transform 0.2s ease !important;
                }
                .ch-total-earnings:hover { transform: translateY(-3px) scale(1.02) !important; }
                .ch-total-trips {
                    background: linear-gradient(135deg, #10b981, #059669) !important;
                    box-shadow: 0 6px 24px rgba(16,185,129,0.4) !important;
                    border-radius: 18px !important;
                    transition: transform 0.2s ease !important;
                }
                .ch-total-trips:hover { transform: translateY(-3px) scale(1.02) !important; }
                .ch-history-panel { background: #fff !important; border-top: 3px solid #f97316 !important; }
                .ch-history-card {
                    background: #fafafa !important;
                    border: 1.5px solid #f0f0f0 !important;
                    transition: all 0.2s ease !important;
                    border-radius: 14px !important;
                }
                .ch-history-card:hover {
                    border-color: rgba(249,115,22,0.3) !important;
                    box-shadow: 0 4px 16px rgba(249,115,22,0.08) !important;
                    transform: translateY(-1px) !important;
                }
                .ch-scroll::-webkit-scrollbar { display: none; }
                .ch-scroll { -ms-overflow-style: none; scrollbar-width: none; }
                .ch-logout {
                    background: linear-gradient(135deg, #ef4444, #dc2626) !important;
                    box-shadow: 0 4px 14px rgba(239,68,68,0.35) !important;
                    transition: all 0.2s ease !important;
                }
                .ch-logout:hover { box-shadow: 0 6px 20px rgba(239,68,68,0.45) !important; transform: translateY(-1px) !important; }
            `}</style>

            <div className='captain-home h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50 relative overflow-hidden'>

                {/* Animated Background Orbs */}
                <div className='absolute inset-0 overflow-hidden pointer-events-none'>
                    <div className='absolute top-10 right-20 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob'></div>
                    <div className='absolute bottom-10 left-10 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000'></div>
                    <div className='absolute top-1/2 left-1/2 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000'></div>
                </div>

                {/* Header */}
                <div className='fixed p-4 top-0 flex items-center justify-between w-screen z-20 bg-white/80 backdrop-blur-xl shadow-lg border-b border-gray-100 ch-topbar'>
                    <div className='flex items-center gap-4'>
                        <h2 className='text-2xl font-bold italic tracking-tighter text-black ch-logo'>Yatri</h2>
                        <div className='bg-gradient-to-r from-green-400 to-green-600 text-white px-4 py-2 rounded-xl shadow-lg ch-earnings-badge'>
                            <p className='text-[10px] font-medium opacity-90 uppercase tracking-wider'>Today's Earnings</p>
                            <p className='text-lg font-bold'>₹{todayEarnings}</p>
                        </div>
                    </div>
                    <div className='flex items-center gap-2'>
                        <button
                            onClick={() => {
                                navigate('/captain-profile')
                            }}
                            className='h-12 w-12 bg-white border border-gray-100 flex items-center justify-center rounded-xl hover:shadow-lg transition-all active:scale-95 group'
                        >
                            <i className="text-xl ri-user-3-line text-black group-hover:rotate-12 transition-transform"></i>
                        </button>
                        <button
                            onClick={() => {
                                localStorage.removeItem('captain-token')
                                navigate('/')
                            }}
                            className='h-12 w-12 bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center rounded-xl hover:shadow-lg transition-all active:scale-95 group ch-logout'
                        >
                            <i className="text-xl ri-logout-box-r-line text-white group-hover:rotate-12 transition-transform"></i>
                        </button>
                    </div>
                </div>

                {/* Map Section */}
                <div className='h-3/5 pt-20 relative'>
                    <div className='absolute inset-0 rounded-3xl overflow-hidden mx-4 mt-2 shadow-2xl border-4 border-white ch-map-wrap'>
                        <LiveTracking
                            riderPosition={riderLocation}
                            captainPosition={currentLocation}
                        />
                    </div>
                    {currentLocation && (
                        <div className='absolute top-24 right-8 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-3 border border-green-200 animate-bounce ch-online-badge'>
                            <div className='flex items-center gap-2'>
                                <div className='w-3 h-3 bg-green-500 rounded-full animate-pulse'></div>
                                <p className='text-sm font-bold text-green-700'>Online</p>
                            </div>
                        </div>
                    )}

                    {/* Smart floating button — one button, two behaviours */}
                    {ride && !ridePopupPanel && !confirmRidePopupPanel && (
                        <div
                            className='absolute bottom-6 left-1/2 z-30'
                            style={{ transform: 'translateX(-50%)' }}
                        >
                            <button
                                onClick={() => {
                                    if (rideAccepted) {
                                        setConfirmRidePopupPanel(true)
                                    } else {
                                        setRidePopupPanel(true)
                                    }
                                }}
                                className='flex items-center gap-2 text-white font-bold px-5 py-3 rounded-2xl shadow-2xl active:scale-95 transition-all'
                                style={{
                                    background: rideAccepted
                                        ? 'linear-gradient(135deg, #16a34a, #15803d)'
                                        : 'linear-gradient(135deg, #f97316, #ea580c)',
                                    boxShadow: rideAccepted
                                        ? '0 6px 24px rgba(22,163,74,0.5)'
                                        : '0 6px 24px rgba(249,115,22,0.5)',
                                    animation: 'floatPulse 2s ease-in-out infinite'
                                }}
                            >
                                <i className={rideAccepted ? "ri-checkbox-circle-line text-xl" : "ri-car-line text-xl"}></i>
                                <span style={{ fontSize: '0.95rem' }}>
                                    {rideAccepted ? 'Open Ride Details' : 'New Ride Request!'}
                                </span>
                                <i className="ri-arrow-up-wide-line text-xl"></i>
                            </button>
                            <style>{`
                                @keyframes floatPulse {
                                    0%, 100% { transform: translateY(0) translateX(-50%); }
                                    50% { transform: translateY(-5px) translateX(-50%); }
                                }
                            `}</style>
                        </div>
                    )}
                </div>

                {/* Bottom Section */}
                <div className='h-2/5 bg-white/95 backdrop-blur-xl rounded-t-3xl shadow-2xl p-6 overflow-y-auto relative z-10 border-t-4 border-blue-400 ch-bottom ch-scroll'>
                    <div className='mb-4 grid grid-cols-3 gap-3'>
                        <div className='bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-3 text-white text-center shadow-lg transform hover:scale-105 transition-all ch-stat-online'>
                            <i className="ri-time-line text-2xl mb-1"></i>
                            <p className='text-xs opacity-90'>Online</p>
                            <p className='text-lg font-bold'>{onlineTimeStr}</p>
                        </div>
                        <div className='bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-3 text-white text-center shadow-lg transform hover:scale-105 transition-all ch-stat-km'>
                            <i className="ri-route-line text-2xl mb-1"></i>
                            <p className='text-xs opacity-90'>Today's Km</p>
                            <p className='text-lg font-bold'>{todayDistance} km</p>
                        </div>
                        <div className='bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl p-3 text-white text-center shadow-lg transform hover:scale-105 transition-all ch-stat-trips'>
                            <i className="ri-fire-fill text-2xl mb-1"></i>
                            <p className='text-xs opacity-90'>Today Trips</p>
                            <p className='text-lg font-bold'>{todayRides.length}</p>
                        </div>
                    </div>

                    <div className='mb-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border-2 border-green-300 shadow-md ch-status-card'>
                        <div className='flex items-center justify-between'>
                            <div className='flex items-center gap-3'>
                                <div className={`w-4 h-4 rounded-full ${currentLocation ? 'bg-green-500 animate-pulse shadow-lg shadow-green-300' : 'bg-yellow-500'}`}></div>
                                <div>
                                    <p className='text-xs font-bold text-gray-700 uppercase tracking-wide'>Status</p>
                                    {currentLocation ? (
                                        <p className='text-sm font-bold text-green-700'>✓ Ready for Rides</p>
                                    ) : (
                                        <p className='text-sm font-semibold text-yellow-700'>⚠ Getting location...</p>
                                    )}
                                    {locationError && (
                                        <p className='text-xs text-red-600 mt-1'>{locationError}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className='bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-4 mb-4 border-2 border-indigo-200 shadow-md ch-profile-card'>
                        <h3 className='font-bold text-gray-900 mb-3 text-base flex items-center gap-2'>
                            <i className="ri-user-fill text-indigo-600 text-xl" style={{ color: '#f97316' }}></i>
                            <span style={{ fontWeight: 800, color: '#111' }}>Your Profile</span>
                        </h3>
                        <CaptainDetails />
                    </div>

                    <div className='grid grid-cols-2 gap-3'>
                        <div className='bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl p-4 text-white text-center shadow-lg transform hover:scale-105 transition-all cursor-pointer ch-total-earnings'>
                            <i className="ri-wallet-3-fill text-4xl mb-2 drop-shadow-lg"></i>
                            <p className='text-2xl font-bold' style={{ fontWeight: 800 }}>₹{totalEarnings}</p>
                            <p className='text-xs font-semibold opacity-90'>Total Earnings</p>
                        </div>
                        <div
                            onClick={() => { setHistoryPanelOpen(true) }}
                            className='bg-gradient-to-br from-green-400 to-teal-500 rounded-2xl p-4 text-white text-center shadow-lg transform hover:scale-105 transition-all cursor-pointer ch-total-trips'
                        >
                            <i className="ri-roadster-fill text-4xl mb-2 drop-shadow-lg"></i>
                            <p className='text-2xl font-bold' style={{ fontWeight: 800 }}>{rideHistory.length}</p>
                            <p className='text-xs font-semibold opacity-90'>Total Trips</p>
                        </div>
                    </div>
                </div>

                {/* Ride Popup Panel */}
                <div ref={ridePopupPanelRef}
                    className='fixed w-full z-40 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl p-6 pb-8'
                    style={{ borderTop: '3px solid #f97316' }}>
                    <RidePopUp
                        ride={ride}
                        setRidePopupPanel={setRidePopupPanel}
                        setConfirmRidePopupPanel={setConfirmRidePopupPanel}
                        confirmRide={confirmRide}
                    />
                </div>

                {/* Confirm Ride Popup Panel — no padding, no overflow, component owns everything */}
                <div ref={confirmRidePopupPanelRef}
                    className='fixed w-full z-50 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl'
                    style={{
                        borderTop: '3px solid #f97316',
                        maxHeight: '92dvh',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                    }}>
                    <ConfirmRidePopUp
                        ride={ride}
                        setConfirmRidePopupPanel={setConfirmRidePopupPanel}
                        setRidePopupPanel={setRidePopupPanel}
                        setIsChatOpen={setIsChatOpen}
                    />
                </div>

                {/* History Panel */}
                <div
                    className={`fixed bottom-0 left-0 right-0 z-[60] bg-white rounded-t-3xl shadow-2xl transition-transform duration-500 ease-in-out transform ${historyPanelOpen ? 'translate-y-0' : 'translate-y-full'}`}
                    style={{ height: '70vh', borderTop: '3px solid #f97316', boxShadow: '0 -8px 40px rgba(0,0,0,0.15)' }}
                >
                    <div className='p-6 h-full flex flex-col'>
                        <div className='flex items-center justify-between mb-6'
                            style={{ borderBottom: '2px solid #f5f5f5', paddingBottom: 16 }}>
                            <div>
                                <h2 className='text-2xl font-bold' style={{ fontWeight: 800, color: '#111', fontSize: '1.2rem' }}>
                                    Earnings History
                                </h2>
                                <p style={{ fontSize: '0.75rem', color: '#aaa', marginTop: 2 }}>Your completed trips</p>
                            </div>
                            <button
                                onClick={() => setHistoryPanelOpen(false)}
                                style={{ width: 36, height: 36, borderRadius: 10, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', cursor: 'pointer' }}
                            >
                                <i className="ri-close-fill" style={{ color: '#666', fontSize: '1.2rem' }}></i>
                            </button>
                        </div>
                        <div className='flex-1 overflow-y-auto space-y-4 pb-10 ch-scroll'>
                            {rideHistory.length === 0 ? (
                                <div className='text-center py-10 text-gray-400 text-sm'>
                                    <i className="ri-wallet-line text-5xl mb-4 block" style={{ color: '#f97316', fontSize: '3rem' }}></i>
                                    <p style={{ color: '#bbb' }}>No completed trips yet.</p>
                                </div>
                            ) : (
                                rideHistory.map((h, i) => (
                                    <div key={i} className='ch-history-card p-4 border border-gray-100 rounded-2xl bg-gray-50 flex flex-col gap-2'>
                                        <div className='flex items-center justify-between'>
                                            <div className='flex items-center gap-2'>
                                                <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${h.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                    {h.status}
                                                </span>
                                                <span className='text-xs text-gray-400'>{new Date(h.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <span className='font-bold text-lg' style={{ fontWeight: 800, color: '#f97316' }}>+₹{h.fare}</span>
                                        </div>
                                        <div className='space-y-1 mt-1'>
                                            <div className='flex items-start gap-2'>
                                                <i className="ri-user-follow-fill mt-1" style={{ color: '#f97316' }}></i>
                                                <p className='text-sm font-bold' style={{ color: '#111' }}>{h.user?.fullname.firstname}</p>
                                            </div>
                                            <div className='flex items-start gap-2'>
                                                <i className="ri-map-pin-2-fill mt-1" style={{ color: '#3b82f6' }}></i>
                                                <p className='text-xs text-gray-500 line-clamp-1'>{h.pickup}</p>
                                            </div>
                                            <div className='flex items-start gap-2'>
                                                <i className="ri-map-pin-user-fill mt-1" style={{ color: '#ef4444' }}></i>
                                                <p className='text-xs text-gray-500 line-clamp-1'>{h.destination}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Chat */}
                <Chat
                    socket={socket}
                    receiverId={ride?.user?._id}
                    receiverType="user"
                    isOpen={isChatOpen}
                    setIsOpen={setIsChatOpen}
                />
            </div>
        </div>
    )
}

export default CaptainHome