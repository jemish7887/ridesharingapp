import React, { useContext, useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CaptainDataContext } from '../context/CapatainContext'
import axios from 'axios'

const CaptainProfile = () => {
    const { captain } = useContext(CaptainDataContext)
    const navigate = useNavigate()
    const [rideHistory, setRideHistory] = useState([])
    const [loading, setLoading] = useState(true)
    const [visible, setVisible] = useState(false)
    const [activeTab, setActiveTab] = useState('overview')
    const cardRefs = useRef([])

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const token = localStorage.getItem('captain-token')
                if (!token) return
                const response = await axios.get(`${import.meta.env.VITE_BASE_URL}/rides/history`, {
                    headers: { Authorization: `Bearer ${token}` }
                })
                setRideHistory(response.data)
            } catch (err) {
                console.error('Error fetching history:', err)
            } finally {
                setLoading(false)
            }
        }
        fetchHistory()
        setTimeout(() => setVisible(true), 80)
    }, [])

    // 3D tilt on stat cards
    useEffect(() => {
        const handlers = []
        cardRefs.current.forEach((card) => {
            if (!card) return
            const onMove = (e) => {
                const rect = card.getBoundingClientRect()
                const x = e.clientX - rect.left
                const y = e.clientY - rect.top
                const cx = rect.width / 2
                const cy = rect.height / 2
                const rotX = ((y - cy) / cy) * -12
                const rotY = ((x - cx) / cx) * 12
                card.style.transform = `perspective(700px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-8px) scale(1.04)`
                card.style.borderColor = 'rgba(249,115,22,0.3)'
            }
            const onLeave = () => {
                card.style.transform = 'perspective(700px) rotateX(0) rotateY(0) translateY(0) scale(1)'
                card.style.borderColor = '#1a1a1a'
            }
            card.addEventListener('mousemove', onMove)
            card.addEventListener('mouseleave', onLeave)
            handlers.push({ card, onMove, onLeave })
        })
        return () => handlers.forEach(({ card, onMove, onLeave }) => {
            card?.removeEventListener('mousemove', onMove)
            card?.removeEventListener('mouseleave', onLeave)
        })
    }, [visible])

    const completedRides = rideHistory.filter(r => r.status === 'completed')
    const totalRides = completedRides.length
    const totalEarnings = completedRides.reduce((acc, r) => acc + r.fare, 0)
    const totalDistance = (completedRides.reduce((acc, r) => acc + (r.distance || 0), 0) / 1000).toFixed(1)
    const acceptanceRate = rideHistory.length > 0
        ? Math.round((completedRides.length / rideHistory.length) * 100)
        : 0
    const avgEarning = totalRides > 0 ? Math.round(totalEarnings / totalRides) : 0
    const memberSince = captain?.createdAt
        ? new Date(captain.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        : 'Recently joined'
    const initials = `${captain?.fullname?.firstname?.[0] || ''}${captain?.fullname?.lastname?.[0] || ''}`.toUpperCase() || 'C'

    const groupedRides = rideHistory.slice(0, 10).reduce((groups, ride) => {
        const month = new Date(ride.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
        if (!groups[month]) groups[month] = []
        groups[month].push(ride)
        return groups
    }, {})

    return (
        <div style={{ fontFamily: "'Sora', sans-serif", minHeight: '100vh', background: '#060606', color: 'white', overflowX: 'hidden' }}>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800;900&family=Space+Mono:wght@400;700&display=swap');
                *, *::before, *::after { box-sizing: border-box; }

                .cp-root::-webkit-scrollbar { display: none; }
                .cp-root { -ms-overflow-style: none; scrollbar-width: none; }

                .cp-dotgrid {
                    position: fixed; inset: 0; pointer-events: none; z-index: 0;
                    background-image: radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px);
                    background-size: 26px 26px;
                }

                .cp-enter {
                    opacity: 0; transform: translateY(30px);
                    transition: opacity 0.7s cubic-bezier(0.16,1,0.3,1), transform 0.7s cubic-bezier(0.16,1,0.3,1);
                }
                .cp-enter.show { opacity: 1; transform: translateY(0); }
                .cp-enter.d1 { transition-delay: 0.05s; }
                .cp-enter.d2 { transition-delay: 0.13s; }
                .cp-enter.d3 { transition-delay: 0.21s; }
                .cp-enter.d4 { transition-delay: 0.29s; }
                .cp-enter.d5 { transition-delay: 0.37s; }
                .cp-enter.d6 { transition-delay: 0.45s; }
                .cp-enter.d7 { transition-delay: 0.53s; }

                @keyframes cp-blob1 {
                    0%,100% { transform: translate(0,0) scale(1); }
                    33% { transform: translate(20px,-18px) scale(1.05); }
                    66% { transform: translate(-12px,22px) scale(0.97); }
                }
                @keyframes cp-blob2 {
                    0%,100% { transform: translate(0,0) scale(1); }
                    50% { transform: translate(-25px,12px) scale(1.08); }
                }

                @keyframes cp-spin { to { transform: rotate(360deg); } }
                @keyframes cp-spin-r { to { transform: rotate(-360deg); } }
                @keyframes cp-glow {
                    0%,100% { box-shadow: 0 0 30px rgba(249,115,22,0.45), 0 0 80px rgba(249,115,22,0.1); }
                    50% { box-shadow: 0 0 60px rgba(249,115,22,0.7), 0 0 120px rgba(249,115,22,0.25); }
                }
                .cp-ring1 { animation: cp-spin 11s linear infinite; }
                .cp-ring2 { animation: cp-spin-r 15s linear infinite; }
                .cp-avatar-glow { animation: cp-glow 3.5s ease-in-out infinite; }

                .cp-stat {
                    position: relative;
                    background: linear-gradient(145deg,#111,#0d0d0d);
                    border: 1px solid #1a1a1a;
                    border-radius: 24px;
                    padding: 24px 12px 20px;
                    text-align: center;
                    overflow: hidden;
                    cursor: default;
                    transition: transform 0.12s ease, border-color 0.3s ease;
                    will-change: transform;
                }
                .cp-stat::after {
                    content: '';
                    position: absolute; inset: 0;
                    background: radial-gradient(circle at 50% 0%,rgba(249,115,22,0.05),transparent 70%);
                    pointer-events: none;
                }
                .cp-stat-bar {
                    position: absolute; top: 0; left: 0; right: 0;
                    height: 2px; border-radius: 2px 2px 0 0;
                }

                .cp-glass {
                    background: rgba(255,255,255,0.025);
                    border: 1px solid rgba(255,255,255,0.06);
                    border-radius: 24px;
                    overflow: hidden;
                    margin-bottom: 14px;
                    backdrop-filter: blur(10px);
                    -webkit-backdrop-filter: blur(10px);
                }

                .cp-row {
                    display: flex; align-items: center; gap: 14px;
                    padding: 15px 20px;
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    transition: background 0.2s ease, padding-left 0.2s ease;
                    cursor: pointer;
                }
                .cp-row:last-child { border-bottom: none; }
                .cp-row:hover { background: rgba(249,115,22,0.06); padding-left: 24px; }

                @keyframes cp-progress {
                    from { width: 0%; }
                }
                .cp-progress-fill {
                    height: 100%; border-radius: 999px;
                    animation: cp-progress 1.2s cubic-bezier(0.16,1,0.3,1) forwards;
                    animation-delay: 0.5s;
                }

                .cp-ride {
                    display: flex; align-items: center; justify-content: space-between;
                    padding: 13px 20px;
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    transition: background 0.2s ease, padding-left 0.2s ease;
                }
                .cp-ride:last-child { border-bottom: none; }
                .cp-ride:hover { background: rgba(249,115,22,0.04); padding-left: 24px; }

                .cp-tab {
                    flex: 1; padding: 11px;
                    border: none; border-radius: 13px;
                    font-family: 'Sora', sans-serif;
                    font-size: 0.78rem; font-weight: 700;
                    cursor: pointer;
                    transition: all 0.3s cubic-bezier(0.16,1,0.3,1);
                }
                .cp-tab.active {
                    background: linear-gradient(135deg,#f97316,#ea580c);
                    color: white;
                    box-shadow: 0 4px 20px rgba(249,115,22,0.4);
                    transform: scale(1.02);
                }
                .cp-tab.inactive { background: transparent; color: #333; }
                .cp-tab.inactive:hover { color: #555; background: rgba(255,255,255,0.03); }

                @keyframes cp-shimmer {
                    0% { background-position: -200% 0; }
                    100% { background-position: 200% 0; }
                }
                .cp-shimmer {
                    background: linear-gradient(90deg,#111 25%,#181818 50%,#111 75%);
                    background-size: 200% 100%;
                    animation: cp-shimmer 1.5s infinite;
                    border-radius: 14px;
                }

                .cp-badge {
                    display: inline-flex; align-items: center; gap: 5px;
                    border-radius: 999px; padding: 4px 12px;
                    font-size: 0.67rem; font-weight: 700; letter-spacing: 0.04em;
                    transition: transform 0.2s ease;
                }
                .cp-badge:hover { transform: translateY(-2px); }

                .cp-back {
                    width: 40px; height: 40px; border-radius: 12px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.08);
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer; transition: all 0.2s ease;
                }
                .cp-back:hover {
                    background: rgba(249,115,22,0.12);
                    border-color: rgba(249,115,22,0.3);
                    transform: translateX(-3px);
                }

                @keyframes cp-shine {
                    0% { left: -100%; } 100% { left: 220%; }
                }
                .cp-logout {
                    position: relative; overflow: hidden;
                    transition: transform 0.25s ease, box-shadow 0.25s ease;
                }
                .cp-logout::after {
                    content: '';
                    position: absolute; top: 0; left: -100%;
                    width: 55%; height: 100%;
                    background: linear-gradient(90deg,transparent,rgba(255,255,255,0.15),transparent);
                    animation: cp-shine 3s infinite;
                }
                .cp-logout:hover { transform: translateY(-2px); box-shadow: 0 12px 36px rgba(239,68,68,0.45) !important; }

                .cp-divider {
                    height: 1px;
                    background: linear-gradient(90deg,transparent,rgba(255,255,255,0.05),transparent);
                    margin: 0 20px;
                }
                .cp-iconbox {
                    width: 36px; height: 36px; border-radius: 10px;
                    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
                }

                @keyframes cp-slide-in {
                    from { opacity: 0; transform: translateX(18px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                @keyframes cp-slide-in-r {
                    from { opacity: 0; transform: translateX(-18px); }
                    to { opacity: 1; transform: translateX(0); }
                }
                .cp-tab-content { animation: cp-slide-in 0.35s cubic-bezier(0.16,1,0.3,1); }
                .cp-tab-content-r { animation: cp-slide-in-r 0.35s cubic-bezier(0.16,1,0.3,1); }

                @keyframes cp-border-pulse {
                    0%,100% { border-color: rgba(249,115,22,0.18); }
                    50% { border-color: rgba(249,115,22,0.35); }
                }
                .cp-vehicle-card { animation: cp-border-pulse 3s ease-in-out infinite; }

                /* Star rating */
                .cp-star { color: #f97316; font-size: 0.9rem; }
            `}</style>

            <div className='cp-dotgrid'></div>

            <div className='cp-root' style={{ minHeight: '100vh', overflowY: 'auto', position: 'relative', zIndex: 1 }}>

                {/* Topbar */}
                <div style={{
                    position: 'sticky', top: 0, zIndex: 50,
                    background: 'rgba(6,6,6,0.88)',
                    backdropFilter: 'blur(28px)', WebkitBackdropFilter: 'blur(28px)',
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    padding: '14px 20px',
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                }}>
                    <button className='cp-back' onClick={() => navigate('/captain-home')}>
                        <i className="ri-arrow-left-line" style={{ color: 'white', fontSize: '1.1rem' }}></i>
                    </button>
                    <span style={{
                        fontWeight: 800, fontSize: '0.85rem', letterSpacing: '0.08em', textTransform: 'uppercase',
                        background: 'linear-gradient(135deg,#f97316,#fbbf24)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
                    }}>Captain Profile</span>
                    <div style={{ width: 40 }}></div>
                </div>

                {/* Hero */}
                <div style={{ position: 'relative', padding: '52px 20px 40px', textAlign: 'center', overflow: 'hidden' }}>
                    <div style={{
                        position: 'absolute', width: 320, height: 320, borderRadius: '50%',
                        background: 'radial-gradient(circle,rgba(249,115,22,0.15) 0%,transparent 70%)',
                        top: -80, left: '50%', transform: 'translateX(-50%)',
                        animation: 'cp-blob1 7s ease-in-out infinite', pointerEvents: 'none'
                    }}></div>
                    <div style={{
                        position: 'absolute', width: 200, height: 200, borderRadius: '50%',
                        background: 'radial-gradient(circle,rgba(139,92,246,0.1) 0%,transparent 70%)',
                        bottom: 0, right: '5%',
                        animation: 'cp-blob2 9s ease-in-out infinite', pointerEvents: 'none'
                    }}></div>

                    {/* Avatar */}
                    <div className={`cp-enter d1 ${visible ? 'show' : ''}`}
                        style={{ display: 'inline-block', position: 'relative', marginBottom: 24 }}>
                        <svg className='cp-ring1' style={{ position: 'absolute', top: -12, left: -12, width: 104, height: 104 }} viewBox="0 0 104 104">
                            <defs>
                                <linearGradient id="cg1" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stopColor="#f97316" stopOpacity="0.9" />
                                    <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.15" />
                                </linearGradient>
                            </defs>
                            <circle cx="52" cy="52" r="48" fill="none" stroke="url(#cg1)" strokeWidth="1.5" strokeDasharray="5 6" strokeLinecap="round" />
                        </svg>
                        <svg className='cp-ring2' style={{ position: 'absolute', top: -5, left: -5, width: 90, height: 90 }} viewBox="0 0 90 90">
                            <circle cx="45" cy="45" r="41" fill="none" stroke="rgba(249,115,22,0.12)" strokeWidth="1" strokeDasharray="2 9" strokeLinecap="round" />
                        </svg>
                        <div className='cp-avatar-glow' style={{
                            width: 80, height: 80, borderRadius: '50%',
                            background: 'linear-gradient(135deg,#f97316,#ea580c 60%,#c2410c)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            position: 'relative', zIndex: 1,
                            border: '2px solid rgba(249,115,22,0.25)'
                        }}>
                            <span style={{ fontSize: '1.7rem', fontWeight: 900, color: 'white', fontFamily: "'Space Mono',monospace", letterSpacing: '-0.05em' }}>
                                {initials}
                            </span>
                        </div>
                    </div>

                    {/* Name + badges */}
                    <div className={`cp-enter d2 ${visible ? 'show' : ''}`}>
                        <h1 style={{ fontWeight: 900, fontSize: '1.75rem', letterSpacing: '-0.04em', color: 'white', marginBottom: 6, lineHeight: 1.1 }}>
                            {captain?.fullname?.firstname}&nbsp;
                            <span style={{ background: 'linear-gradient(135deg,#f97316,#fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                {captain?.fullname?.lastname}
                            </span>
                        </h1>
                        <p style={{ color: '#2e2e2e', fontSize: '0.8rem', marginBottom: 14, fontFamily: "'Space Mono',monospace" }}>{captain?.email}</p>

                        {/* Star Rating */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3, marginBottom: 14 }}>
                            {[1, 2, 3, 4, 5].map(s => (
                                <i key={s} className="ri-star-fill cp-star"></i>
                            ))}
                            <span style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: '#f97316', fontSize: '0.85rem', marginLeft: 6 }}>4.8</span>
                        </div>

                        <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                            <span className='cp-badge' style={{ background: 'rgba(249,115,22,0.1)', border: '1px solid rgba(249,115,22,0.25)', color: '#f97316' }}>
                                <i className="ri-shield-star-fill"></i> Verified Captain
                            </span>
                            <span className='cp-badge' style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', color: '#333', fontFamily: "'Space Mono',monospace" }}>
                                <i className="ri-calendar-2-line"></i> {memberSince}
                            </span>
                            <span className='cp-badge' style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.18)', color: '#10b981' }}>
                                🇳🇵 Nepal
                            </span>
                        </div>
                    </div>
                </div>

                <div style={{ padding: '0 16px 36px' }}>

                    {/* Stat Cards — captain specific */}
                    <div className={`cp-enter d3 ${visible ? 'show' : ''}`}
                        style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginBottom: 20 }}>
                        {[
                            { icon: 'ri-roadster-fill', color: '#f97316', bar: 'linear-gradient(90deg,#f97316,#fbbf24)', label: 'Trips', value: loading ? '—' : totalRides },
                            { icon: 'ri-wallet-3-fill', color: '#10b981', bar: 'linear-gradient(90deg,#10b981,#34d399)', label: 'Earned', value: loading ? '—' : `₹${totalEarnings}`, small: true },
                            { icon: 'ri-route-line', color: '#8b5cf6', bar: 'linear-gradient(90deg,#8b5cf6,#c084fc)', label: 'KM', value: loading ? '—' : `${totalDistance}`, small: true },
                        ].map((s, i) => (
                            <div key={i} className='cp-stat' ref={el => cardRefs.current[i] = el}>
                                <div className='cp-stat-bar' style={{ background: s.bar }}></div>
                                <i className={s.icon} style={{ fontSize: '1.4rem', color: s.color, display: 'block', marginBottom: 10 }}></i>
                                <p style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, fontSize: s.small ? '0.85rem' : '1.4rem', color: 'white', lineHeight: 1 }}>
                                    {s.value}
                                </p>
                                <p style={{ fontSize: '0.58rem', color: '#2e2e2e', fontWeight: 700, marginTop: 6, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                                    {s.label}
                                </p>
                            </div>
                        ))}
                    </div>

                    {/* Progress stats — captain specific */}
                    <div className={`cp-enter d4 ${visible ? 'show' : ''} cp-glass`} style={{ padding: '18px 20px', marginBottom: 14 }}>
                        {[
                            { label: 'Acceptance Rate', pct: acceptanceRate, color: '#f97316', display: `${acceptanceRate}%` },
                            { label: 'Avg Earning per Ride', pct: Math.min((avgEarning / 500) * 100, 100), color: '#10b981', display: `₹${avgEarning}` },
                        ].map((p, i) => (
                            <div key={i} style={{ marginBottom: i < 1 ? 14 : 0 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7 }}>
                                    <span style={{ fontSize: '0.7rem', color: '#333', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{p.label}</span>
                                    <span style={{ fontSize: '0.7rem', fontFamily: "'Space Mono',monospace", color: p.color, fontWeight: 700 }}>{p.display}</span>
                                </div>
                                <div style={{ height: 5, background: '#111', borderRadius: 999, overflow: 'hidden' }}>
                                    <div className='cp-progress-fill' style={{ background: `linear-gradient(90deg,${p.color},${p.color}80)`, width: `${p.pct}%` }}></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Tabs */}
                    <div className={`cp-enter d4 ${visible ? 'show' : ''}`}
                        style={{ display: 'flex', gap: 8, background: '#0a0a0a', border: '1px solid #111', borderRadius: 18, padding: 6, marginBottom: 16 }}>
                        {[{ key: 'overview', label: '⚡ Overview' }, { key: 'rides', label: '🚗 History' }].map(tab => (
                            <button key={tab.key} className={`cp-tab ${activeTab === tab.key ? 'active' : 'inactive'}`} onClick={() => setActiveTab(tab.key)}>
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Overview Tab */}
                    {activeTab === 'overview' && (
                        <div className='cp-tab-content'>

                            {/* Account Details */}
                            <div className={`cp-enter d5 ${visible ? 'show' : ''} cp-glass`}>
                                <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <p style={{ fontSize: '0.63rem', fontWeight: 700, color: '#2a2a2a', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Account Details</p>
                                    <i className="ri-user-settings-line" style={{ color: '#1e1e1e' }}></i>
                                </div>
                                <div className='cp-divider'></div>
                                {[
                                    { icon: 'ri-user-3-line', color: '#f97316', bg: 'rgba(249,115,22,0.1)', label: 'Full Name', value: `${captain?.fullname?.firstname || ''} ${captain?.fullname?.lastname || ''}`.trim() || '—' },
                                    { icon: 'ri-mail-send-line', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', label: 'Email Address', value: captain?.email || '—' },
                                    { icon: 'ri-map-pin-2-fill', color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Region', value: 'Kathmandu, Nepal 🇳🇵' },
                                    { icon: 'ri-calendar-check-line', color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', label: 'Member Since', value: memberSince },
                                ].map((item, i) => (
                                    <div key={i} className='cp-row'>
                                        <div className='cp-iconbox' style={{ background: item.bg }}>
                                            <i className={item.icon} style={{ color: item.color, fontSize: '0.95rem' }}></i>
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <p style={{ fontSize: '0.6rem', color: '#2a2a2a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{item.label}</p>
                                            <p style={{ fontSize: '0.84rem', color: '#bbb', fontWeight: 600, marginTop: 2 }}>{item.value}</p>
                                        </div>
                                        <i className="ri-arrow-right-s-line" style={{ color: '#1c1c1c' }}></i>
                                    </div>
                                ))}
                            </div>

                            {/* Vehicle Card — captain exclusive */}
                            <div className={`cp-enter d6 ${visible ? 'show' : ''} cp-vehicle-card`}
                                style={{
                                    background: 'linear-gradient(135deg,rgba(249,115,22,0.07),rgba(251,191,36,0.03))',
                                    border: '1px solid rgba(249,115,22,0.18)',
                                    borderRadius: 22, padding: '18px 20px',
                                    marginBottom: 14
                                }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                                    <p style={{ fontSize: '0.63rem', fontWeight: 700, color: '#2a2a2a', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Vehicle Details</p>
                                    <i className="ri-car-fill" style={{ color: '#f97316' }}></i>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                    {[
                                        { icon: 'ri-palette-line', color: '#f97316', bg: 'rgba(249,115,22,0.1)', label: 'Color', value: captain?.vehicle?.color || '—' },
                                        { icon: 'ri-number-9', color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', label: 'Plate', value: captain?.vehicle?.plate || '—' },
                                        { icon: 'ri-group-line', color: '#10b981', bg: 'rgba(16,185,129,0.1)', label: 'Capacity', value: captain?.vehicle?.capacity ? `${captain.vehicle.capacity} seats` : '—' },
                                        { icon: 'ri-taxi-line', color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', label: 'Type', value: captain?.vehicle?.vehicleType || '—' },
                                    ].map((v, i) => (
                                        <div key={i} style={{
                                            background: 'rgba(255,255,255,0.02)',
                                            border: '1px solid rgba(255,255,255,0.05)',
                                            borderRadius: 14, padding: '12px 14px',
                                            display: 'flex', alignItems: 'center', gap: 10
                                        }}>
                                            <div className='cp-iconbox' style={{ background: v.bg, width: 32, height: 32, borderRadius: 8 }}>
                                                <i className={v.icon} style={{ color: v.color, fontSize: '0.85rem' }}></i>
                                            </div>
                                            <div>
                                                <p style={{ fontSize: '0.58rem', color: '#2a2a2a', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em' }}>{v.label}</p>
                                                <p style={{ fontSize: '0.8rem', color: '#bbb', fontWeight: 600, marginTop: 1, textTransform: 'capitalize' }}>{v.value}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Quick actions */}
                            <div className={`cp-enter d6 ${visible ? 'show' : ''}`}
                                style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                                {[
                                    { icon: 'ri-customer-service-2-line', label: 'Support', color: '#8b5cf6' },
                                    { icon: 'ri-money-rupee-circle-line', label: 'Earnings', color: '#10b981' },
                                ].map((a, i) => (
                                    <div key={i} style={{
                                        background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)',
                                        borderRadius: 18, padding: '16px',
                                        display: 'flex', alignItems: 'center', gap: 12,
                                        cursor: 'pointer', transition: 'all 0.2s ease'
                                    }}
                                        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(249,115,22,0.05)'; e.currentTarget.style.borderColor = 'rgba(249,115,22,0.15)' }}
                                        onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.02)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)' }}
                                    >
                                        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${a.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <i className={a.icon} style={{ color: a.color, fontSize: '1rem' }}></i>
                                        </div>
                                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#555' }}>{a.label}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Rides Tab */}
                    {activeTab === 'rides' && (
                        <div className='cp-tab-content-r'>
                            <div className={`cp-enter d5 ${visible ? 'show' : ''} cp-glass`}>
                                <div style={{ padding: '14px 20px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                    <p style={{ fontSize: '0.63rem', fontWeight: 700, color: '#2a2a2a', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Trip History</p>
                                    <span style={{ fontFamily: "'Space Mono',monospace", fontSize: '0.68rem', color: '#f97316', fontWeight: 700 }}>{totalRides} completed</span>
                                </div>
                                <div className='cp-divider'></div>

                                {loading ? (
                                    <div style={{ padding: '16px 20px' }}>
                                        {[1, 2, 3, 4].map(i => <div key={i} className='cp-shimmer' style={{ height: 56, marginBottom: 10 }}></div>)}
                                    </div>
                                ) : rideHistory.length === 0 ? (
                                    <div style={{ padding: '44px 20px', textAlign: 'center' }}>
                                        <i className="ri-roadster-line" style={{ fontSize: '3rem', color: '#1a1a1a', display: 'block', marginBottom: 12 }}></i>
                                        <p style={{ color: '#222', fontSize: '0.85rem' }}>No trips yet</p>
                                    </div>
                                ) : (
                                    Object.entries(groupedRides).map(([month, rides]) => (
                                        <div key={month}>
                                            <div style={{ padding: '10px 20px 6px', display: 'flex', alignItems: 'center', gap: 10 }}>
                                                <div style={{ height: 1, flex: 1, background: 'rgba(255,255,255,0.05)' }}></div>
                                                <span style={{ fontSize: '0.6rem', color: '#222', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>
                                                    {month}
                                                </span>
                                                <div style={{ height: 1, flex: 1, background: 'rgba(255,255,255,0.05)' }}></div>
                                            </div>
                                            {rides.map((h, i) => (
                                                <div key={i} className='cp-ride'>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                                                        <div style={{
                                                            width: 38, height: 38, borderRadius: 12, flexShrink: 0,
                                                            background: h.status === 'completed' ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.08)',
                                                            border: `1px solid ${h.status === 'completed' ? 'rgba(16,185,129,0.18)' : 'rgba(239,68,68,0.18)'}`,
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                                        }}>
                                                            <i className="ri-user-line"
                                                                style={{ color: h.status === 'completed' ? '#10b981' : '#ef4444', fontSize: '1rem' }}></i>
                                                        </div>
                                                        <div style={{ flex: 1, minWidth: 0 }}>
                                                            <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#ccc', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                                {h.user?.fullname?.firstname || 'Rider'} → {h.destination}
                                                            </p>
                                                            <p style={{ fontSize: '0.62rem', color: '#252525', marginTop: 3, fontFamily: "'Space Mono',monospace" }}>
                                                                {new Date(h.createdAt).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 12 }}>
                                                        <p style={{ fontFamily: "'Space Mono',monospace", fontWeight: 700, color: '#f97316', fontSize: '0.88rem' }}>+₹{h.fare}</p>
                                                        <span style={{ fontSize: '0.56rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', color: h.status === 'completed' ? '#10b981' : '#ef4444' }}>
                                                            {h.status}
                                                        </span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    )}

                    {/* Sign Out */}
                    <div className={`cp-enter d7 ${visible ? 'show' : ''}`} style={{ marginTop: 8 }}>
                        <button
                            className='cp-logout'
                            onClick={() => { localStorage.removeItem('captain-token'); navigate('/') }}
                            style={{
                                width: '100%', padding: '16px',
                                background: 'linear-gradient(135deg,#ef4444,#dc2626)',
                                boxShadow: '0 4px 20px rgba(239,68,68,0.2)',
                                border: 'none', borderRadius: 18,
                                color: 'white', fontWeight: 700, fontSize: '0.92rem',
                                cursor: 'pointer', display: 'flex',
                                alignItems: 'center', justifyContent: 'center', gap: 8,
                                fontFamily: "'Sora',sans-serif", letterSpacing: '0.03em'
                            }}>
                            <i className="ri-logout-box-r-line" style={{ fontSize: '1.05rem' }}></i>
                            Sign Out
                        </button>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default CaptainProfile