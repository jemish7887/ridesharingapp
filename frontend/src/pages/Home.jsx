import React, { useEffect, useRef, useState } from 'react'
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import axios from 'axios';
import 'remixicon/fonts/remixicon.css'
import LocationSearchPanel from '../components/LocationSearchPanel';
import VehiclePanel from '../components/VehiclePanel';
import ConfirmRide from '../components/ConfirmRide';
import LookingForDriver from '../components/LookingForDriver';
import WaitingForDriver from '../components/WaitingForDriver';
import { SocketContext } from '../context/SocketContext';
import { useContext } from 'react';
import { UserDataContext } from '../context/UserContext';
import { useNavigate } from 'react-router-dom';
import LiveTracking from '../components/LiveTracking';
import Chat from '../components/Chat';

const Home = () => {
    const [pickup, setPickup] = useState('')
    const [destination, setDestination] = useState('')
    const [panelOpen, setPanelOpen] = useState(false)
    const vehiclePanelRef = useRef(null)
    const confirmRidePanelRef = useRef(null)
    const vehicleFoundRef = useRef(null)
    const waitingForDriverRef = useRef(null)
    const panelRef = useRef(null)
    const panelCloseRef = useRef(null)
    const [vehiclePanel, setVehiclePanel] = useState(false)
    const [confirmRidePanel, setConfirmRidePanel] = useState(false)
    const [vehicleFound, setVehicleFound] = useState(false)
    const [waitingForDriver, setWaitingForDriver] = useState(false)
    const [pickupSuggestions, setPickupSuggestions] = useState([])
    const [destinationSuggestions, setDestinationSuggestions] = useState([])
    const [activeField, setActiveField] = useState(null)
    const [fare, setFare] = useState({})
    const [vehicleType, setVehicleType] = useState(null)
    const [ride, setRide] = useState(null)
    const rideRef = useRef(null)
    const [captainLocation, setCaptainLocation] = useState(null)
    const [nearbyCaptains, setNearbyCaptains] = useState([])
    const [userLocation, setUserLocation] = useState(null)

    // Get user's own location once on mount for map centering
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    })
                },
                (err) => console.warn('User location error:', err)
            )
        }
    }, [])

    // Keep rideRef in sync with ride state
    useEffect(() => {
        rideRef.current = ride
    }, [ride])
    const [eta, setEta] = useState({ distance: '', duration: '' })
    const [isChatOpen, setIsChatOpen] = useState(false)
    const [rideHistory, setRideHistory] = useState([])
    const [historyPanelOpen, setHistoryPanelOpen] = useState(false)

    // 🔍 DEBUG — remove after fixing
    useEffect(() => {
        console.log('vehicleFound:', vehicleFound)
        console.log('waitingForDriver:', waitingForDriver)
    }, [vehicleFound, waitingForDriver])

    const navigate = useNavigate()

    const { socket } = useContext(SocketContext)
    const { user } = useContext(UserDataContext)

    useEffect(() => {
        const style = document.createElement('style')
        style.innerHTML = `
            @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

            .yatri-home * { font-family: 'Plus Jakarta Sans', sans-serif; }

            .yatri-panel-scroll::-webkit-scrollbar { display: none; }
            .yatri-panel-scroll { -ms-overflow-style: none; scrollbar-width: none; }

            .yatri-logo {
                font-family: 'Plus Jakarta Sans', sans-serif;
                font-weight: 800;
                font-size: 1.7rem;
                background: linear-gradient(135deg, #f97316, #fbbf24);
                -webkit-background-clip: text;
                -webkit-text-fill-color: transparent;
                background-clip: text;
                letter-spacing: -0.5px;
            }

            .yatri-topbar {
                background: rgba(255,255,255,0.96) !important;
                backdrop-filter: blur(20px) !important;
                border-bottom: 1px solid rgba(249,115,22,0.12) !important;
                box-shadow: 0 2px 16px rgba(0,0,0,0.08) !important;
            }

            .yatri-input-card {
                background: rgba(255,255,255,0.98) !important;
                border: 1px solid rgba(249,115,22,0.15) !important;
                box-shadow:
                    0 -8px 32px rgba(249,115,22,0.08),
                    0 -2px 8px rgba(0,0,0,0.06),
                    0 20px 40px rgba(0,0,0,0.1) !important;
            }

            .yatri-input-card h4 {
                color: #111 !important;
                font-size: 1.3rem !important;
                font-weight: 800 !important;
            }

            .yatri-input-card input {
                background: #f7f7f7 !important;
                color: #111 !important;
                border: 1.5px solid #e5e5e5 !important;
                font-weight: 500 !important;
                transition: all 0.25s ease !important;
            }
            .yatri-input-card input::placeholder {
                color: #aaa !important;
                font-weight: 400 !important;
            }
            .yatri-input-card input:focus {
                background: #fff !important;
                border-color: #f97316 !important;
                box-shadow: 0 0 0 3px rgba(249,115,22,0.12) !important;
                outline: none !important;
            }

            .yatri-input-card .line {
                background: linear-gradient(to bottom, #111, #f97316) !important;
            }

            @keyframes yatri-shine {
                0% { left: -100%; }
                100% { left: 200%; }
            }
            .yatri-find-btn {
                position: relative !important;
                overflow: hidden !important;
            }
            .yatri-find-btn::after {
                content: '' !important;
                position: absolute !important;
                top: 0; left: -100% !important;
                width: 60%; height: 100% !important;
                background: linear-gradient(90deg, transparent, rgba(255,255,255,0.22), transparent) !important;
                animation: yatri-shine 2.5s infinite !important;
            }

            .yatri-history-panel {
                background: #fff !important;
            }
            .yatri-history-header {
                border-bottom: 2px solid #f7f7f7 !important;
                padding-bottom: 16px !important;
                margin-bottom: 0 !important;
            }
            .yatri-history-header h2 {
                font-weight: 800 !important;
                font-size: 1.3rem !important;
            }

            .yatri-ride-card {
                background: #fafafa !important;
                border: 1.5px solid #f0f0f0 !important;
                transition: all 0.2s ease !important;
            }
            .yatri-ride-card:hover {
                border-color: rgba(249,115,22,0.3) !important;
                box-shadow: 0 4px 16px rgba(249,115,22,0.08) !important;
                transform: translateY(-1px) !important;
            }

            @keyframes yatri-pulse {
                0%, 100% { transform: scale(1); opacity: 1; }
                50% { transform: scale(1.8); opacity: 0; }
            }
            .yatri-map-dot-ring {
                animation: yatri-pulse 1.5s ease-out infinite !important;
            }

            .yatri-hist-btn {
                transition: all 0.2s ease !important;
            }
            .yatri-hist-btn:hover {
                border-color: rgba(249,115,22,0.4) !important;
                box-shadow: 0 0 0 3px rgba(249,115,22,0.1) !important;
            }
        `
        document.head.appendChild(style)

        const handleJoin = () => {
            console.log("Home: Socket connected, joining as user:", user?._id)
            if (user && user._id) {
                socket.emit("join", { userType: "user", userId: user._id })
            }
        }

        if (socket.connected) {
            handleJoin();
        }

        socket.on('connect', handleJoin);

        socket.on('ride-confirmed', ride => {
            setVehicleFound(false)
            setWaitingForDriver(true)
            setRide(ride)
        })

        socket.on('ride-started', ride => {
            setWaitingForDriver(false)
            navigate('/riding', { state: { ride } })
        })

        socket.on('ride-ended', ride => {
            console.log('✅ Ride ended (Socket)! Updating history...');
            setWaitingForDriver(false)
            setRide(null)
            fetchHistory()
        })

        socket.on('update-location-captain', (data) => {
            console.log('USER RECEIVED CAPTAIN LOCATION:', data.location);

            // 🟡 Update nearby captains list
            setNearbyCaptains(prev => {
                const filtered = prev.filter(c => c.id !== data.userId);
                return [...filtered, {
                    id: data.userId,
                    lat: data.location.ltd,
                    lng: data.location.lng
                }];
            });

            if (rideRef.current) {  // ✅ only update assigned captain location if ride exists
                setCaptainLocation({
                    lat: data.location.ltd,
                    lng: data.location.lng
                })
            }
        })

        return () => {
            socket.off('ride-confirmed')
            socket.off('ride-started')
            socket.off('ride-ended')
            socket.off('update-location-captain')
            document.head.removeChild(style)
        }
    }, [user, socket])

    const fetchHistory = async () => {
        console.log('--- FETCHING RIDE HISTORY ---');
        try {
            const token = localStorage.getItem('token')
            if (!token) {
                console.log('❌ No token found, skipping history fetch');
                return;
            }
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/rides/history`, {
                headers: { Authorization: `Bearer ${token}` }
            })
            console.log(`✅ History fetched successfully: ${response.data.length} rides`);
            setRideHistory(response.data)
        } catch (error) {
            console.error('❌ Error fetching ride history:', error.response?.data || error.message);
        }
    }

    useEffect(() => {
        if (user && user._id) {
            fetchHistory();
        }
    }, [user])

    useEffect(() => {
        let broadcastInterval;
        // Start broadcasting as soon as the user is looking for a vehicle OR confirms OR waiting for a driver
        if ((vehiclePanel || confirmRidePanel || vehicleFound || waitingForDriver) && user && user._id) {
            const broadcastLocation = () => {
                if (navigator.geolocation) {
                    navigator.geolocation.getCurrentPosition(position => {
                        const coords = {
                            ltd: position.coords.latitude,
                            lng: position.coords.longitude
                        };
                        console.log('USER EMITTING LOCATION (High Freq):', coords)
                        setUserLocation({
                            lat: coords.ltd,
                            lng: coords.lng
                        })
                        socket.emit('update-location-user', {
                            userId: user._id,
                            location: coords
                        })
                    }, (err) => {
                        console.log('USER LOCATION EMIT FAILED:', err)
                    })
                }
            }
            broadcastLocation();
            broadcastInterval = setInterval(broadcastLocation, 3000); // 3 seconds for smooth tracking
        }
        return () => clearInterval(broadcastInterval);
    }, [vehiclePanel, confirmRidePanel, vehicleFound, waitingForDriver, user, socket])

    useEffect(() => {
        let fetchInterval;
        if (waitingForDriver && captainLocation && ride) {
            const fetchETA = async () => {
                try {
                    const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-distance-time`, {
                        params: {
                            origin: JSON.stringify({ lat: captainLocation.lat, lng: captainLocation.lng }),
                            destination: ride.pickup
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
                    console.error('Error fetching pickup ETA:', err);
                }
            };
            fetchETA();
            fetchInterval = setInterval(fetchETA, 30000);
        }
        return () => clearInterval(fetchInterval);
    }, [waitingForDriver, captainLocation, ride])

    const handlePickupChange = async (e) => {
        setPickup(e.target.value)
        try {
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-suggestions`, {
                params: { input: e.target.value },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })
            setPickupSuggestions(response.data)
        } catch {
            // handle error
        }
    }

    const handleDestinationChange = async (e) => {
        setDestination(e.target.value)
        try {
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-suggestions`, {
                params: { input: e.target.value },
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })
            setDestinationSuggestions(response.data)
        } catch {
            // handle error
        }
    }

    const submitHandler = (e) => {
        e.preventDefault()
    }

    useGSAP(function () {
        if (panelOpen) {
            gsap.to(panelRef.current, { height: '70%', padding: 24 })
            gsap.to(panelCloseRef.current, { opacity: 1 })
        } else {
            gsap.to(panelRef.current, { height: '0%', padding: 0 })
            gsap.to(panelCloseRef.current, { opacity: 0 })
        }
    }, [panelOpen])

    useGSAP(function () {
        if (vehiclePanel) {
            gsap.to(vehiclePanelRef.current, { transform: 'translateY(0)' })
        } else {
            gsap.to(vehiclePanelRef.current, { transform: 'translateY(100%)' })
        }
    }, [vehiclePanel])

    useGSAP(function () {
        if (confirmRidePanel) {
            gsap.to(confirmRidePanelRef.current, { transform: 'translateY(0)' })
        } else {
            gsap.to(confirmRidePanelRef.current, { transform: 'translateY(100%)' })
        }
    }, [confirmRidePanel])

    useGSAP(function () {
        if (vehicleFound) {
            gsap.to(vehicleFoundRef.current, { transform: 'translateY(0)' })
        } else {
            gsap.to(vehicleFoundRef.current, { transform: 'translateY(100%)' })
        }
    }, [vehicleFound])

    useGSAP(function () {
        if (waitingForDriver) {
            gsap.to(waitingForDriverRef.current, { transform: 'translateY(0)' })
        } else {
            gsap.to(waitingForDriverRef.current, { transform: 'translateY(100%)' })
        }
    }, [waitingForDriver])

    const broadcastLocation = () => {
        if (navigator.geolocation && (user?._id || captainLocation)) {
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                console.log("[DIAG] Rider emitting location:", latitude, longitude);
                socket.emit('update-location-user', {
                    userId: user?._id,
                    location: {
                        ltd: latitude,
                        lng: longitude
                    }
                });
            }, (error) => {
                console.error("[DIAG] Geolocation error in broadcast:", error);
            });
        }
    }

    const handleCurrentLocation = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-address`, {
                        params: { ltd: latitude, lng: longitude },
                        headers: {
                            Authorization: `Bearer ${localStorage.getItem('token')}`
                        }
                    });
                    if (activeField === 'pickup') {
                        setPickup(response.data);
                    } else if (activeField === 'destination') {
                        setDestination(response.data);
                    }
                } catch (err) {
                    console.error('Error fetching address:', err);
                }
            }, (error) => {
                console.error('Geolocation error:', error);
            });
        }
    };

    const handleMapClick = async (coords) => {
        const targetField = activeField || 'destination';
        setPanelOpen(true);
        setActiveField(targetField);
        try {
            const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/maps/get-address`, {
                params: { ltd: coords.lat, lng: coords.lng },
                headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
            });
            if (targetField === 'pickup') setPickup(response.data);
            else setDestination(response.data);
        } catch (err) {
            console.error('Error fetching address from map click:', err);
        }
    };

    async function findTrip() {
        setVehiclePanel(true)
        setPanelOpen(false)

        const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/rides/get-fare`, {
            params: { pickup, destination },
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        })

        setFare(response.data)
    }

    async function createRide() {
        const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/rides/create`, {
            pickup,
            destination,
            vehicleType
        }, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('token')}`
            }
        })

        rideRef.current = response.data  // ✅ sync immediately so socket listener sees it
        setRide(response.data)
    }

    return (
        <div className='yatri-home h-screen relative overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50'>
            {/* Animated Background Orbs */}
            <div className='absolute inset-0 overflow-hidden pointer-events-none z-0'>
                <div className='absolute top-20 left-10 w-72 h-72 bg-purple-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob'></div>
                <div className='absolute top-40 right-10 w-72 h-72 bg-yellow-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-2000'></div>
                <div className='absolute bottom-20 left-20 w-72 h-72 bg-pink-300 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-blob animation-delay-4000'></div>
            </div>

            {/* Top Bar */}
            <div className='absolute top-0 left-0 right-0 z-10 bg-white/80 backdrop-blur-md shadow-sm yatri-topbar'>
                <div className='flex items-center justify-between p-4'>
                    <span className='yatri-logo'>Yatri</span>
                    <div className='flex gap-2'>
                        <button
                            onClick={() => {
                                navigate('/user-profile')
                            }}
                            className='h-11 w-11 bg-white border border-gray-200 flex items-center justify-center rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 group'
                        >
                            <i className="text-xl ri-user-3-line text-black group-hover:rotate-12 transition-transform"></i>
                        </button>
                        <button
                            onClick={() => {
                                console.log('Opening History Panel');
                                setHistoryPanelOpen(true)
                            }}
                            className='h-11 w-11 bg-white border border-gray-200 flex items-center justify-center rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 group'
                        >
                            <i className="text-xl ri-history-line text-black group-hover:rotate-12 transition-transform"></i>
                        </button>
                        <button
                            onClick={() => {
                                localStorage.removeItem('token')
                                navigate('/')
                            }}
                            className='h-11 w-11 bg-gradient-to-br from-red-400 to-red-600 flex items-center justify-center rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 group'
                        >
                            <i className="text-xl ri-logout-box-r-line text-white group-hover:rotate-12 transition-transform"></i>
                        </button>
                    </div>
                </div>
            </div>

            {/* Map */}
            <div className='h-screen w-screen z-0 relative'>
                <LiveTracking
                    riderPosition={userLocation}
                    captainPosition={captainLocation}
                    nearbyCaptains={nearbyCaptains}
                    destinationPosition={ride?.destinationCoords ? { lat: ride.destinationCoords.ltd, lng: ride.destinationCoords.lng } : null}
                    onMapClick={handleMapClick}
                    route={ride?.route}
                />

                {!waitingForDriver && (
                    <div className='absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-5 pointer-events-none'>
                        <div className='relative'>
                            <div className='w-4 h-4 rounded-full shadow-lg' style={{ background: '#f97316' }}></div>
                            <div className='absolute top-0 left-0 w-4 h-4 rounded-full animate-ping' style={{ background: '#fb923c' }}></div>
                        </div>
                    </div>
                )}
            </div>

            {/* Bottom Input Panel */}
            <div className='flex flex-col justify-end h-screen absolute top-0 w-full z-10 pointer-events-none'>
                <div className='h-auto pointer-events-auto bg-white/95 backdrop-blur-xl shadow-2xl rounded-3xl mx-4 mb-4 border border-gray-100 yatri-input-card'>
                    <div className='p-6'>
                        <h5 ref={panelCloseRef} onClick={() => {
                            setPanelOpen(false)
                        }} className='absolute opacity-0 right-6 top-6 text-2xl cursor-pointer hover:scale-110 transition'>
                            <i className="ri-arrow-down-wide-line"></i>
                        </h5>

                        <h4 className='text-2xl font-bold text-gray-900 mb-4'>Where to?</h4>

                        <form className='relative space-y-3' onSubmit={(e) => { submitHandler(e) }}>
                            <div className='relative'>
                                <div className="line absolute h-12 w-0.5 top-5 left-5 bg-gray-400 rounded-full"></div>
                                <div className='absolute left-3 top-3 w-2 h-2 bg-gray-900 rounded-full z-10'></div>
                                <input
                                    onClick={() => { setPanelOpen(true); setActiveField('pickup') }}
                                    value={pickup}
                                    onChange={handlePickupChange}
                                    className='bg-gray-100 px-12 py-3 text-base rounded-2xl w-full font-medium text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all'
                                    type="text"
                                    placeholder='Add a pick-up location'
                                />
                            </div>

                            <div className='relative'>
                                <div className='absolute left-3 top-3 w-3 h-3 bg-red-500 rounded-full z-10'></div>
                                <input
                                    onClick={() => { setPanelOpen(true); setActiveField('destination') }}
                                    value={destination}
                                    onChange={handleDestinationChange}
                                    className='bg-gray-100 px-12 py-3 text-base rounded-2xl w-full font-medium text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all'
                                    type="text"
                                    placeholder='Enter your destination'
                                />
                            </div>
                        </form>

                        <button
                            onClick={findTrip}
                            disabled={!pickup || !destination}
                            className='bg-black text-white px-6 py-3 rounded-2xl mt-4 w-full font-semibold hover:bg-gray-900 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all active:scale-95 shadow-lg yatri-find-btn'
                            style={{
                                background: (!pickup || !destination) ? undefined : 'linear-gradient(135deg, #f97316, #ea580c)',
                                boxShadow: (!pickup || !destination) ? undefined : '0 4px 20px rgba(249,115,22,0.4)'
                            }}
                        >
                            Find Trip
                        </button>
                    </div>
                </div>

                {/* Suggestions Panel */}
                <div ref={panelRef} className='bg-white h-0 pointer-events-auto overflow-y-auto rounded-t-3xl shadow-2xl'>
                    <LocationSearchPanel
                        suggestions={activeField === 'pickup' ? pickupSuggestions : destinationSuggestions}
                        setPanelOpen={setPanelOpen}
                        setVehiclePanel={setVehiclePanel}
                        setPickup={setPickup}
                        setDestination={setDestination}
                        activeField={activeField}
                        handleCurrentLocation={handleCurrentLocation}
                    />
                </div>
            </div>

            {/* Vehicle Panel */}
            <div ref={vehiclePanelRef} className='fixed w-full z-20 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl p-6 pb-8'>
                <VehiclePanel
                    selectVehicle={setVehicleType}
                    fare={fare}
                    setConfirmRidePanel={setConfirmRidePanel}
                    setVehiclePanel={setVehiclePanel}
                />
            </div>

            {/* Confirm Ride Panel */}
            <div
                ref={confirmRidePanelRef}
                className='fixed w-full z-30 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl p-6 yatri-panel-scroll'
                style={{
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    overflowX: 'hidden',
                    paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)'
                }}
            >
                <ConfirmRide
                    createRide={createRide}
                    pickup={pickup}
                    destination={destination}
                    fare={fare}
                    vehicleType={vehicleType}
                    setConfirmRidePanel={setConfirmRidePanel}
                    setVehicleFound={setVehicleFound}
                />
            </div>

            {/* Looking for Driver Panel — no padding on wrapper, component owns all spacing */}
            <div
                ref={vehicleFoundRef}
                className='fixed w-full z-40 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl'
                style={{
                    maxHeight: '92dvh',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}
            >
                <LookingForDriver
                    ride={ride}
                    pickup={pickup}
                    destination={destination}
                    fare={fare}
                    vehicleType={vehicleType}
                    setVehicleFound={setVehicleFound}
                />
            </div>

            {/* Waiting for Driver Panel */}
            <div
                ref={waitingForDriverRef}
                className='fixed w-full z-50 bottom-0 translate-y-full bg-white rounded-t-3xl shadow-2xl'
                style={{
                    maxHeight: '92dvh',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden'
                }}
            >
                <WaitingForDriver
                    ride={ride}
                    setVehicleFound={setVehicleFound}
                    setWaitingForDriver={setWaitingForDriver}
                    waitingForDriver={waitingForDriver}
                    setIsChatOpen={setIsChatOpen}
                    eta={eta}
                />
            </div>

            {/* History Panel */}
            <div
                className={`fixed bottom-0 left-0 right-0 z-[60] rounded-t-3xl shadow-2xl transition-transform duration-500 ease-in-out transform ${historyPanelOpen ? 'translate-y-0' : 'translate-y-full'}`}
                style={{
                    height: '70vh',
                    background: '#ffffff',
                    borderTop: '3px solid #f97316',
                    boxShadow: '0 -8px 40px rgba(0,0,0,0.15)'
                }}
            >
                <div className='p-6 h-full flex flex-col'>
                    <div className='flex items-center justify-between mb-6 yatri-history-header'>
                        <h2 className='text-2xl font-bold' style={{ color: '#111', fontWeight: 800 }}>Ride History</h2>
                        <button
                            onClick={() => setHistoryPanelOpen(false)}
                            style={{ color: '#999' }}
                        >
                            <i className="ri-close-fill text-3xl"></i>
                        </button>
                    </div>

                    <div className='flex-1 overflow-y-auto space-y-4 pb-10'>
                        {rideHistory.length === 0 ? (
                            <div className='text-center py-10 text-sm' style={{ color: '#bbb' }}>
                                <i className="ri-history-line text-5xl mb-4 block" style={{ color: '#f97316' }}></i>
                                <p>No rides completed yet.</p>
                            </div>
                        ) : (
                            rideHistory.map((h, i) => (
                                <div
                                    key={i}
                                    className='p-4 rounded-2xl flex flex-col gap-2'
                                    style={{ background: '#fafafa', border: '1.5px solid #f0f0f0', transition: 'all 0.2s ease' }}
                                >
                                    <div className='flex items-center justify-between'>
                                        <div className='flex items-center gap-2'>
                                            <span className={`px-2 py-1 rounded-full text-[10px] font-bold uppercase ${h.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                                                {h.status}
                                            </span>
                                            <span className='text-xs' style={{ color: '#aaa' }}>
                                                {new Date(h.createdAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <span className='font-bold text-lg' style={{ color: '#f97316', fontWeight: 800 }}>₹{h.fare}</span>
                                    </div>
                                    <div className='space-y-2 mt-1'>
                                        <div className='flex items-start gap-2'>
                                            <i className="ri-map-pin-2-fill mt-1" style={{ color: '#3b82f6' }}></i>
                                            <p className='text-sm line-clamp-1' style={{ color: '#444' }}>{h.pickup}</p>
                                        </div>
                                        <div className='flex items-start gap-2'>
                                            <i className="ri-map-pin-user-fill mt-1" style={{ color: '#ef4444' }}></i>
                                            <p className='text-sm line-clamp-1' style={{ color: '#444' }}>{h.destination}</p>
                                        </div>
                                    </div>
                                    {h.captain && (
                                        <div className='mt-2 flex items-center gap-2 pt-2' style={{ borderTop: '1px solid #f0f0f0' }}>
                                            <div className='w-8 h-8 rounded-full flex items-center justify-center' style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
                                                <i className="ri-user-star-fill text-white text-xs"></i>
                                            </div>
                                            <div className='flex-1'>
                                                <p className='text-xs font-bold' style={{ color: '#111' }}>{h.captain.fullname.firstname}</p>
                                                <p className='text-[10px]' style={{ color: '#999' }}>{h.captain.vehicle.plate}</p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* Chat Component */}
            <Chat
                socket={socket}
                receiverId={ride?.captain?._id}
                receiverType="captain"
                isOpen={isChatOpen}
                setIsOpen={setIsChatOpen}
            />
        </div>
    )
}

export default Home