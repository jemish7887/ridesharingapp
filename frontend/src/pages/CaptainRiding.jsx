import React, { useRef, useState, useEffect, useContext } from 'react'
import { Link, useLocation } from 'react-router-dom'
import FinishRide from '../components/FinishRide'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import LiveTracking from '../components/LiveTracking'
import { SocketContext } from '../context/SocketContext'
import Chat from '../components/Chat'
import axios from 'axios'
import { CaptainDataContext } from '../context/CapatainContext'

const CaptainRiding = () => {

    const [finishRidePanel, setFinishRidePanel] = useState(false)
    const finishRidePanelRef = useRef(null)
    const location = useLocation()
    const rideData = location.state?.ride
    const { socket } = useContext(SocketContext)
    const { captain } = useContext(CaptainDataContext)
    const [riderLocation, setRiderLocation] = useState(null)
    const [captainLocation, setCaptainLocation] = useState(null)
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [eta, setEta] = useState({ distance: '', duration: '' })

    useEffect(() => {
        const handleJoin = () => {
            console.log('CaptainRiding: Socket connected, re-joining as captain...');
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
            console.log('CAPTAIN RECEIVED RIDER LOCATION:', data.location)
            setRiderLocation({
                lat: data.location.ltd,
                lng: data.location.lng
            })
        })

        const updateETA = async () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(async (position) => {
                    const currentCoords = {
                        ltd: position.coords.latitude,
                        lng: position.coords.longitude
                    };

                    if (!currentCoords.ltd || !currentCoords.lng || !rideData?.destination) return;

                    try {
                        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-distance-time`, {
                            params: {
                                origin: JSON.stringify(currentCoords),
                                destination: rideData.destination
                            },
                            headers: {
                                Authorization: `Bearer ${localStorage.getItem('captain-token')}`
                            }
                        });
                        setEta({
                            distance: response.data.distance.text,
                            duration: response.data.duration.text
                        });
                    } catch (err) {
                        console.error('Error fetching ETA:', err);
                    }
                });
            }
        };

        const broadcastLocation = () => {
            if (navigator.geolocation) {
                navigator.geolocation.getCurrentPosition(position => {
                    const coords = {
                        ltd: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    setCaptainLocation({ lat: coords.ltd, lng: coords.lng }) // ✅ update map
                    socket.emit('update-location-captain', {
                        userId: captain._id,
                        location: coords
                    })
                })
            }
        }

        const etaIntervalId = setInterval(updateETA, 30000);
        const locationIntervalId = setInterval(broadcastLocation, 3000);

        updateETA();
        broadcastLocation();

        return () => {
            socket.off('update-location-user')
            clearInterval(etaIntervalId);
            clearInterval(locationIntervalId);
        }
    }, [socket, rideData.destination, captain])

    useGSAP(function () {
        if (finishRidePanel) {
            gsap.to(finishRidePanelRef.current, {
                transform: 'translateY(0)'
            })
        } else {
            gsap.to(finishRidePanelRef.current, {
                transform: 'translateY(100%)'
            })
        }
    }, [finishRidePanel])


    return (
        <div className='h-screen relative overflow-hidden bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50'>
            {/* Animated Background */}
            <div className='absolute inset-0 overflow-hidden pointer-events-none'>
                <div className='absolute top-20 right-10 w-96 h-96 bg-blue-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob'></div>
                <div className='absolute bottom-20 left-10 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000'></div>
            </div>

            {/* Top Header */}
            <div className='fixed p-4 top-0 flex items-center justify-between w-screen z-20 bg-white/80 backdrop-blur-xl shadow-lg border-b border-gray-100'>
                <div className='flex items-center gap-3'>
                    <style>{`
                        .yatri-brand {
                            font-family: 'Plus Jakarta Sans', sans-serif !important;
                            font-weight: 800 !important;
                            font-size: 1.6rem !important;
                            background: linear-gradient(135deg, #f97316, #fbbf24) !important;
                            -webkit-background-clip: text !important;
                            -webkit-text-fill-color: transparent !important;
                            background-clip: text !important;
                            letter-spacing: -0.5px !important;
                        }
                    `}</style>
                    <span className='yatri-brand'>Yatri</span>
                    <div className='bg-gradient-to-r from-green-400 to-green-600 text-white px-3 py-2 rounded-xl shadow-md'>
                        <p className='text-xs font-medium opacity-90'>Trip Fare</p>
                        <p className='text-lg font-bold'>₹{rideData?.fare}</p>
                    </div>
                </div>
                <div className='flex gap-2'>
                    <button
                        onClick={() => setIsChatOpen(true)}
                        className='h-11 w-11 bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 group'
                    >
                        <i className="text-xl ri-chat-3-line text-white group-hover:scale-110 transition-transform"></i>
                    </button>
                    <Link to='/captain-home' className='h-11 w-11 bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 group'>
                        <i className="text-xl ri-logout-box-r-line text-white group-hover:rotate-12 transition-transform"></i>
                    </Link>
                </div>
            </div>

            {/* Map Container */}
            <div className='h-screen fixed w-screen top-0 z-0'>
                <div className='absolute inset-0 rounded-3xl overflow-hidden m-4 mt-20 mb-56 shadow-2xl border-4 border-white'>
                    <LiveTracking
                        riderPosition={riderLocation}
                        captainPosition={captainLocation}
                        destinationPosition={rideData?.destinationCoords ? { lat: rideData.destinationCoords.ltd, lng: rideData.destinationCoords.lng } : null}
                        route={rideData?.route}
                    />
                </div>
            </div>

            {/* Bottom Trip Info Panel */}
            <div className='fixed bottom-0 w-full z-10'>
                {/* Quick Stats Bar */}
                <div className='mx-4 mb-3 grid grid-cols-3 gap-2'>
                    <div className='bg-gradient-to-br from-blue-500 to-blue-700 rounded-xl p-3 text-white text-center shadow-lg'>
                        <i className="ri-map-pin-distance-line text-xl mb-1"></i>
                        <p className='text-sm font-bold'>{eta.distance || (rideData?.distance / 1000).toFixed(1) + ' km'}</p>
                        <p className='text-xs opacity-90'>Distance</p>
                    </div>
                    <div className='bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl p-3 text-white text-center shadow-lg'>
                        <i className="ri-time-line text-xl mb-1"></i>
                        <p className='text-sm font-bold'>{eta.duration || 'Calculating...'}</p>
                        <p className='text-xs opacity-90'>ETA</p>
                    </div>
                    <div className='bg-gradient-to-br from-orange-500 to-orange-700 rounded-xl p-3 text-white text-center shadow-lg'>
                        <i className="ri-user-location-line text-xl mb-1"></i>
                        <p className='text-sm font-bold'>{rideData?.user?.fullname?.firstname}</p>
                        <p className='text-xs opacity-90'>Rider</p>
                    </div>
                </div>

                {/* Main Action Panel */}
                <div className='bg-white/95 backdrop-blur-xl rounded-t-3xl shadow-2xl border-t-4 border-green-400 p-6 pb-8'
                    onClick={() => setFinishRidePanel(true)}
                >
                    <div className='flex items-center justify-center mb-4'>
                        <div className='w-12 h-1 bg-gray-300 rounded-full'></div>
                    </div>

                    {/* Destination Info */}
                    <div className='bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl p-4 mb-4 border-2 border-green-300'>
                        <div className='flex items-start gap-3'>
                            <div className='bg-green-500 rounded-full p-2 mt-1'>
                                <i className="ri-map-pin-2-fill text-white text-lg"></i>
                            </div>
                            <div className='flex-1'>
                                <p className='text-xs font-bold text-green-700 uppercase tracking-wide mb-1'>Destination</p>
                                <p className='text-sm font-semibold text-gray-900'>{rideData?.destination}</p>
                            </div>
                        </div>
                    </div>

                    {/* Complete Ride Button */}
                    <button className='w-full bg-gradient-to-r from-green-500 to-green-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 group'>
                        <i className="ri-checkbox-circle-line text-2xl group-hover:rotate-12 transition-transform"></i>
                        <span className='text-lg'>Complete Ride</span>
                        <i className="ri-arrow-right-line text-xl group-hover:translate-x-1 transition-transform"></i>
                    </button>

                    <p className='text-center text-xs text-gray-500 mt-3'>Tap to finish and collect payment</p>
                </div>
            </div>

            {/* Finish Ride Panel */}
            <div ref={finishRidePanelRef} className='fixed w-full z-[500] bottom-0 translate-y-full bg-white/95 backdrop-blur-xl px-6 py-10 pt-12 rounded-t-3xl shadow-2xl'>
                <FinishRide
                    ride={rideData}
                    setFinishRidePanel={setFinishRidePanel} />
            </div>

            {/* Chat Component */}
            <Chat
                socket={socket}
                receiverId={rideData?.user?._id}
                receiverType="user"
                isOpen={isChatOpen}
                setIsOpen={setIsChatOpen}
            />
        </div>
    )
}

export default CaptainRiding