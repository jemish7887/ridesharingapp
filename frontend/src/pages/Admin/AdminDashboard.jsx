import React, { useEffect, useState, useRef } from 'react'
import AdminLayout from '../../components/Admin/AdminLayout'
import AdminLiveMap from '../../components/Admin/AdminLiveMap'
import axios from 'axios'

const AdminDashboard = () => {
    const [stats, setStats] = useState({ users: 0, captains: 0, rides: 0, earnings: 0 })
    const [activeRides, setActiveRides] = useState([])
    const [liveData, setLiveData] = useState({ captains: [], rides: [] })
    const [loading, setLoading] = useState(true)
    const [visible, setVisible] = useState(false)
    const [ticker, setTicker] = useState(0)
    const statRefs = useRef([])

    const fetchData = async () => {
        try {
            const [statsRes, ridesRes, locRes] = await Promise.all([
                axios.get(`${import.meta.env.VITE_BASE_URL}/admin/stats`),
                axios.get(`${import.meta.env.VITE_BASE_URL}/admin/rides/active`),
                axios.get(`${import.meta.env.VITE_BASE_URL}/admin/locations/live`)
            ])
            setStats(statsRes.data)
            setActiveRides(ridesRes.data)
            setLiveData(locRes.data)
            setLoading(false)
        } catch (err) {
            console.error('Error fetching admin data:', err)
        }
    }

    useEffect(() => {
        fetchData()
        const interval = setInterval(fetchData, 15000)
        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        if (!loading) setTimeout(() => setVisible(true), 80)
    }, [loading])

    // Ticker for live pulse
    useEffect(() => {
        const t = setInterval(() => setTicker(p => p + 1), 1000)
        return () => clearInterval(t)
    }, [])

    // 3D tilt for stat cards
    useEffect(() => {
        if (!visible) return
        const cleanup = []
        statRefs.current.forEach(card => {
            if (!card) return
            const onMove = e => {
                const r = card.getBoundingClientRect()
                const x = ((e.clientX - r.left) / r.width - 0.5) * 18
                const y = ((e.clientY - r.top) / r.height - 0.5) * -18
                card.style.transform = `perspective(800px) rotateX(${y}deg) rotateY(${x}deg) translateY(-8px) scale(1.03)`
            }
            const onLeave = () => { card.style.transform = '' }
            card.addEventListener('mousemove', onMove)
            card.addEventListener('mouseleave', onLeave)
            cleanup.push(() => {
                card.removeEventListener('mousemove', onMove)
                card.removeEventListener('mouseleave', onLeave)
            })
        })
        return () => cleanup.forEach(fn => fn())
    }, [visible])

    if (loading) {
        return (
            <AdminLayout>
                <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
                    <style>{`
                        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700;900&family=DM+Mono:wght@400;500&display=swap');
                        @keyframes adl-spin { to { transform: rotate(360deg); } }
                        @keyframes adl-pulse { 0%,100%{opacity:1}50%{opacity:0.4} }
                        .adl-ring { animation: adl-spin 0.9s linear infinite; }
                        .adl-txt { animation: adl-pulse 1.5s ease-in-out infinite; }
                    `}</style>
                    <div style={{ position: 'relative', width: 56, height: 56 }}>
                        <div className='adl-ring' style={{
                            width: 56, height: 56, borderRadius: '50%',
                            border: '2px solid transparent',
                            borderTopColor: '#f97316', borderRightColor: '#f97316',
                            position: 'absolute'
                        }}></div>
                        <div style={{
                            width: 40, height: 40, borderRadius: '50%',
                            border: '1px solid rgba(249,115,22,0.15)',
                            position: 'absolute', top: 8, left: 8
                        }}></div>
                    </div>
                    <p className='adl-txt' style={{ fontSize: '0.72rem', color: '#333', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', fontFamily: "'DM Mono',monospace" }}>
                        Loading dashboard...
                    </p>
                </div>
            </AdminLayout>
        )
    }

    const statData = [
        {
            label: 'Total Earnings', value: `₹${stats.earnings}`,
            icon: 'ri-money-rupee-circle-line',
            accent: '#f97316', bg: 'rgba(249,115,22,0.08)', border: 'rgba(249,115,22,0.18)',
            sub: 'All time revenue'
        },
        {
            label: 'Total Rides', value: stats.rides,
            icon: 'ri-taxi-line',
            accent: '#3b82f6', bg: 'rgba(59,130,246,0.08)', border: 'rgba(59,130,246,0.18)',
            sub: 'Completed trips'
        },
        {
            label: 'Active Users', value: stats.users,
            icon: 'ri-user-3-line',
            accent: '#a78bfa', bg: 'rgba(167,139,250,0.08)', border: 'rgba(167,139,250,0.18)',
            sub: 'Registered accounts'
        },
        {
            label: 'Active Captains', value: stats.captains,
            icon: 'ri-steering-2-line',
            accent: '#10b981', bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.18)',
            sub: 'Online drivers'
        },
    ]

    const logs = [
        { msg: 'Admin login detected from 192.168.1.1', time: '2 mins ago', icon: 'ri-shield-keyhole-line', accent: '#f97316' },
        { msg: 'High ride demand in Central Kathmandu', time: '14 mins ago', icon: 'ri-pulse-line', accent: '#ef4444' },
        { msg: 'New captain registration: Sunil B.', time: '1 hr ago', icon: 'ri-user-add-line', accent: '#10b981' },
        { msg: 'Weekly backup completed successfully', time: '3 hrs ago', icon: 'ri-database-2-line', accent: '#a78bfa' },
    ]

    return (
        <AdminLayout>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,400;0,500;0,700;0,900;1,400&family=DM+Mono:wght@400;500&display=swap');

                .adb * { box-sizing: border-box; }
                .adb { font-family: 'DM Sans', sans-serif; }

                /* scrollbar */
                .adb ::-webkit-scrollbar { width: 4px; height: 4px; }
                .adb ::-webkit-scrollbar-track { background: transparent; }
                .adb ::-webkit-scrollbar-thumb { background: rgba(249,115,22,0.3); border-radius: 4px; }

                /* entrance stagger */
                .adb-in {
                    opacity: 0;
                    transform: translateY(20px);
                    transition: opacity 0.6s cubic-bezier(0.16,1,0.3,1), transform 0.6s cubic-bezier(0.16,1,0.3,1);
                }
                .adb-in.on { opacity: 1; transform: none; }
                .adb-in.d0 { transition-delay: 0s; }
                .adb-in.d1 { transition-delay: 0.07s; }
                .adb-in.d2 { transition-delay: 0.14s; }
                .adb-in.d3 { transition-delay: 0.21s; }
                .adb-in.d4 { transition-delay: 0.28s; }
                .adb-in.d5 { transition-delay: 0.35s; }
                .adb-in.d6 { transition-delay: 0.42s; }

                /* dot grid */
                .adb-grid-bg {
                    position: fixed; inset: 0; pointer-events: none; z-index: 0;
                    background-image: radial-gradient(rgba(255,255,255,0.028) 1px, transparent 1px);
                    background-size: 24px 24px;
                }

                /* stat card */
                .adb-stat {
                    position: relative; overflow: hidden;
                    background: rgba(10,10,14,0.7);
                    border-radius: 20px;
                    padding: 24px;
                    cursor: default;
                    transition: transform 0.15s ease, box-shadow 0.25s ease, border-color 0.25s ease;
                    will-change: transform;
                    backdrop-filter: blur(16px);
                    -webkit-backdrop-filter: blur(16px);
                }
                .adb-stat::before {
                    content: '';
                    position: absolute; top: 0; left: 0; right: 0; height: 1.5px;
                    border-radius: 20px 20px 0 0;
                }
                .adb-stat-shine {
                    position: absolute; inset: 0;
                    background: radial-gradient(circle at 80% 20%, var(--ac) 0%, transparent 60%);
                    opacity: 0.07; pointer-events: none;
                    transition: opacity 0.3s ease;
                }
                .adb-stat:hover .adb-stat-shine { opacity: 0.14; }
                .adb-stat-icon {
                    width: 42px; height: 42px; border-radius: 12px;
                    display: flex; align-items: center; justify-content: center;
                    margin-bottom: 18px; font-size: 1.2rem;
                    transition: transform 0.3s cubic-bezier(0.16,1,0.3,1);
                }
                .adb-stat:hover .adb-stat-icon { transform: scale(1.15) rotate(-5deg); }
                .adb-stat-val {
                    font-family: 'DM Mono', monospace;
                    font-weight: 500; font-size: 1.8rem; color: white; line-height: 1;
                    letter-spacing: -0.03em;
                }
                .adb-stat-label {
                    font-size: 0.65rem; font-weight: 700; text-transform: uppercase;
                    letter-spacing: 0.1em; margin-bottom: 6px;
                    opacity: 0.35; color: white;
                }
                .adb-stat-sub {
                    font-size: 0.68rem; color: rgba(255,255,255,0.2); margin-top: 4px; font-weight: 500;
                }

                /* pulsing live dot */
                @keyframes adb-livepulse {
                    0%,100% { box-shadow: 0 0 0 0 rgba(34,197,94,0.5); }
                    50% { box-shadow: 0 0 0 5px rgba(34,197,94,0); }
                }
                .adb-livedot {
                    width: 8px; height: 8px; border-radius: 50%; background: #22c55e; flex-shrink: 0;
                    animation: adb-livepulse 1.8s ease-in-out infinite;
                }

                /* orange pulse dot */
                @keyframes adb-opulse {
                    0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,0.5); }
                    50% { box-shadow: 0 0 0 5px rgba(249,115,22,0); }
                }
                .adb-odot {
                    width: 8px; height: 8px; border-radius: 50%; background: #f97316; flex-shrink: 0;
                    animation: adb-opulse 2s ease-in-out infinite;
                }

                /* map container */
                .adb-map-wrap {
                    border-radius: 20px; overflow: hidden;
                    border: 1px solid rgba(255,255,255,0.06);
                    position: relative;
                    box-shadow: 0 0 0 1px rgba(249,115,22,0.08), 0 24px 48px rgba(0,0,0,0.4);
                }
                .adb-map-topbar {
                    position: absolute; top: 0; left: 0; right: 0; height: 2px; z-index: 10;
                    background: linear-gradient(90deg,#f97316,#fbbf24,#f97316);
                    background-size: 200% 100%;
                    animation: adb-barflow 2.5s linear infinite;
                }
                @keyframes adb-barflow {
                    from { background-position: 0 0; }
                    to { background-position: 200% 0; }
                }

                /* glass panel */
                .adb-panel {
                    background: rgba(10,10,14,0.75);
                    border: 1px solid rgba(255,255,255,0.06);
                    border-radius: 20px; overflow: hidden;
                    backdrop-filter: blur(16px);
                    -webkit-backdrop-filter: blur(16px);
                }

                /* table */
                .adb-tr {
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    transition: background 0.15s ease;
                    cursor: pointer;
                }
                .adb-tr:hover { background: rgba(249,115,22,0.04); }
                .adb-tr:last-child { border-bottom: none; }

                /* status pill */
                .adb-pill {
                    display: inline-flex; align-items: center; gap: 5px;
                    padding: 3px 10px; border-radius: 999px;
                    font-size: 0.6rem; font-weight: 800;
                    text-transform: uppercase; letter-spacing: 0.07em;
                }

                /* log item */
                .adb-log {
                    display: flex; gap: 12px; align-items: flex-start;
                    padding: 13px 0;
                    border-bottom: 1px solid rgba(255,255,255,0.04);
                    transition: transform 0.2s ease, padding-left 0.2s ease;
                    cursor: pointer;
                }
                .adb-log:last-child { border-bottom: none; }
                .adb-log:hover { padding-left: 6px; }
                .adb-log-ic {
                    width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0;
                    display: flex; align-items: center; justify-content: center;
                    font-size: 0.9rem;
                    transition: transform 0.2s ease;
                }
                .adb-log:hover .adb-log-ic { transform: scale(1.1); }

                /* action btn */
                .adb-act {
                    width: 32px; height: 32px; border-radius: 8px;
                    background: rgba(255,255,255,0.04);
                    border: 1px solid rgba(255,255,255,0.06);
                    display: flex; align-items: center; justify-content: center;
                    cursor: pointer; color: #444; font-size: 0.85rem;
                    transition: all 0.18s ease;
                }
                .adb-act:hover {
                    background: rgba(249,115,22,0.12);
                    border-color: rgba(249,115,22,0.25);
                    color: #f97316; transform: scale(1.1);
                }

                /* logs btn */
                .adb-logbtn {
                    width: 100%; padding: 12px;
                    background: rgba(255,255,255,0.03);
                    border: 1px solid rgba(255,255,255,0.06);
                    border-radius: 12px; color: #333;
                    font-size: 0.65rem; font-weight: 800;
                    letter-spacing: 0.1em; text-transform: uppercase;
                    cursor: pointer; font-family: 'DM Sans', sans-serif;
                    transition: all 0.2s ease; margin-top: 16px;
                }
                .adb-logbtn:hover {
                    background: rgba(249,115,22,0.08);
                    border-color: rgba(249,115,22,0.2);
                    color: #f97316;
                }

                /* uptime strip */
                .adb-uptime {
                    display: grid; grid-template-columns: 1fr 1fr; gap: 8px;
                    margin: 16px 0;
                }
                .adb-uptime-cell {
                    background: rgba(255,255,255,0.025);
                    border: 1px solid rgba(255,255,255,0.05);
                    border-radius: 12px; padding: 12px;
                    text-align: center;
                }

                /* refresh spin */
                @keyframes adb-spin { to { transform: rotate(360deg); } }
                .adb-spin { animation: adb-spin 1.8s linear infinite; display: inline-block; }

                /* shimmer empty state */
                @keyframes adb-shimmer {
                    from { background-position: -300px 0; }
                    to { background-position: 300px 0; }
                }
                .adb-shimmer {
                    background: linear-gradient(90deg, #111 0%, #1a1a1a 50%, #111 100%);
                    background-size: 600px 100%;
                    animation: adb-shimmer 1.6s infinite;
                    border-radius: 10px;
                }

                /* section header */
                .adb-sh {
                    font-size: 0.58rem; font-weight: 800;
                    text-transform: uppercase; letter-spacing: 0.12em; color: #252525;
                }

                /* responsive */
                @media (max-width: 1024px) {
                    .adb-stat-val { font-size: 1.5rem; }
                    .adb-bottom-grid { grid-template-columns: 1fr !important; }
                }
                @media (max-width: 640px) {
                    .adb-stats-grid { grid-template-columns: 1fr 1fr !important; }
                    .adb-stat { padding: 18px; }
                    .adb-stat-val { font-size: 1.3rem; }
                    .adb-header-row { flex-direction: column; align-items: flex-start !important; gap: 12px; }
                    .adb-map-header { flex-direction: column; align-items: flex-start !important; }
                }
            `}</style>

            <div className='adb' style={{ position: 'relative', minHeight: '100%' }}>
                <div className='adb-grid-bg'></div>

                <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: 32 }}>

                    {/* ── HEADER ── */}
                    <div className={`adb-in d0 ${visible ? 'on' : ''} adb-header-row`}
                        style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                                <div className='adb-odot'></div>
                                <span style={{ fontSize: '0.62rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#f97316' }}>
                                    Admin Console
                                </span>
                            </div>
                            <h1 style={{
                                fontFamily: "'DM Sans',sans-serif", fontWeight: 900,
                                fontSize: 'clamp(1.4rem, 3vw, 2rem)',
                                color: 'white', letterSpacing: '-0.04em', lineHeight: 1
                            }}>
                                Yatri&nbsp;
                                <span style={{ background: 'linear-gradient(135deg,#f97316,#fbbf24)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                                    Dashboard
                                </span>
                            </h1>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div className='adb-livedot'></div>
                            <span style={{
                                fontSize: '0.68rem', fontWeight: 700, color: '#22c55e',
                                background: 'rgba(34,197,94,0.08)',
                                border: '1px solid rgba(34,197,94,0.2)',
                                borderRadius: 8, padding: '6px 12px',
                                fontFamily: "'DM Mono',monospace"
                            }}>
                                LIVE · syncing every 15s
                            </span>
                        </div>
                    </div>

                    {/* ── STAT CARDS ── */}
                    <div className={`adb-in d1 ${visible ? 'on' : ''} adb-stats-grid`}
                        style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14 }}>
                        {statData.map((s, i) => (
                            <div key={i}
                                ref={el => statRefs.current[i] = el}
                                className='adb-stat'
                                style={{ '--ac': s.accent, border: `1px solid ${s.border}` }}>
                                <div className='adb-stat-shine' style={{ '--ac': s.accent }}></div>
                                {/* top bar */}
                                <div style={{
                                    position: 'absolute', top: 0, left: 0, right: 0, height: 2,
                                    background: s.accent, borderRadius: '20px 20px 0 0', opacity: 0.7
                                }}></div>
                                <div className='adb-stat-icon'
                                    style={{ background: s.bg, border: `1px solid ${s.border}` }}>
                                    <i className={s.icon} style={{ color: s.accent }}></i>
                                </div>
                                <p className='adb-stat-label'>{s.label}</p>
                                <p className='adb-stat-val'>{s.value}</p>
                                <p className='adb-stat-sub'>{s.sub}</p>
                            </div>
                        ))}
                    </div>

                    {/* ── LIVE MAP ── */}
                    <div className={`adb-in d3 ${visible ? 'on' : ''}`}>
                        <div className='adb-map-header' style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
                            <div>
                                <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: '1rem', color: 'white', letterSpacing: '-0.02em' }}>
                                    Network Coverage
                                </h2>
                                <p className='adb-sh' style={{ marginTop: 4 }}>Live Captain & Ride Distribution</p>
                            </div>
                            <div style={{
                                display: 'flex', alignItems: 'center', gap: 8,
                                background: 'rgba(249,115,22,0.06)',
                                border: '1px solid rgba(249,115,22,0.15)',
                                borderRadius: 10, padding: '7px 14px',
                                fontSize: '0.68rem', fontWeight: 700, color: '#f97316',
                                fontFamily: "'DM Mono',monospace"
                            }}>
                                <i className="ri-refresh-line adb-spin"></i>
                                Auto-syncing
                            </div>
                        </div>
                        <div className='adb-map-wrap' style={{ height: 460 }}>
                            <div className='adb-map-topbar'></div>
                            <AdminLiveMap captains={liveData.captains} rides={liveData.rides} />
                        </div>
                    </div>

                    {/* ── BOTTOM GRID ── */}
                    <div className={`adb-in d4 ${visible ? 'on' : ''} adb-bottom-grid`}
                        style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 16 }}>

                        {/* Active Rides Table */}
                        <div className='adb-panel'>
                            {/* Header */}
                            <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <div>
                                    <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: '0.95rem', color: 'white' }}>
                                        Live Ride Monitor
                                    </h2>
                                    <p className='adb-sh' style={{ marginTop: 3 }}>Ongoing trips across the network</p>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div className='adb-livedot'></div>
                                    <span style={{
                                        fontSize: '0.58rem', fontWeight: 800,
                                        textTransform: 'uppercase', letterSpacing: '0.08em',
                                        color: '#22c55e',
                                        background: 'rgba(34,197,94,0.08)',
                                        border: '1px solid rgba(34,197,94,0.15)',
                                        borderRadius: 999, padding: '4px 10px'
                                    }}>Live Updates</span>
                                </div>
                            </div>

                            {/* Table */}
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead>
                                        <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                                            {['Rider', 'Status', 'Fare', ''].map((h, i) => (
                                                <th key={i} className='adb-sh' style={{ padding: '12px 24px', textAlign: 'left', fontWeight: 800 }}>
                                                    {h}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {activeRides.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" style={{ padding: '48px 24px', textAlign: 'center' }}>
                                                    <i className="ri-car-line" style={{ fontSize: '2rem', color: '#1a1a1a', display: 'block', marginBottom: 10 }}></i>
                                                    <p style={{ color: '#1e1e1e', fontSize: '0.82rem', fontStyle: 'italic' }}>No active rides at the moment</p>
                                                </td>
                                            </tr>
                                        ) : activeRides.map((ride, i) => (
                                            <tr key={i} className='adb-tr'>
                                                <td style={{ padding: '14px 24px' }}>
                                                    <p style={{ fontWeight: 700, color: '#ccc', fontSize: '0.85rem', textTransform: 'capitalize' }}>
                                                        {ride.user?.fullname.firstname}
                                                    </p>
                                                    <p style={{ fontSize: '0.65rem', color: '#252525', marginTop: 3, maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                        {ride.destination}
                                                    </p>
                                                </td>
                                                <td style={{ padding: '14px 24px' }}>
                                                    <span className='adb-pill'
                                                        style={{
                                                            background: ride.status === 'ongoing' ? 'rgba(249,115,22,0.1)' : 'rgba(59,130,246,0.1)',
                                                            color: ride.status === 'ongoing' ? '#f97316' : '#60a5fa',
                                                            border: `1px solid ${ride.status === 'ongoing' ? 'rgba(249,115,22,0.2)' : 'rgba(59,130,246,0.2)'}`,
                                                        }}>
                                                        <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'currentColor', display: 'inline-block' }}></span>
                                                        {ride.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '14px 24px', fontFamily: "'DM Mono',monospace", fontWeight: 500, color: '#f97316', fontSize: '0.9rem' }}>
                                                    ₹{ride.fare}
                                                </td>
                                                <td style={{ padding: '14px 16px' }}>
                                                    <button className='adb-act'>
                                                        <i className="ri-external-link-line"></i>
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* System Logs */}
                        <div className='adb-panel' style={{ padding: '20px 22px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
                                <h2 style={{ fontFamily: "'DM Sans',sans-serif", fontWeight: 800, fontSize: '0.95rem', color: 'white' }}>
                                    System Logs
                                </h2>
                                <div className='adb-odot'></div>
                            </div>

                            <div>
                                {logs.map((log, i) => (
                                    <div key={i} className='adb-log'>
                                        <div className='adb-log-ic'
                                            style={{ background: `${log.accent}12`, border: `1px solid ${log.accent}20` }}>
                                            <i className={log.icon} style={{ color: log.accent }}></i>
                                        </div>
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <p style={{ fontSize: '0.76rem', color: '#777', lineHeight: 1.5, fontWeight: 500 }}>
                                                {log.msg}
                                            </p>
                                            <p style={{ fontSize: '0.58rem', color: '#222', marginTop: 5, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', fontFamily: "'DM Mono',monospace" }}>
                                                {log.time}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Divider */}
                            <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '16px 0' }}></div>

                            {/* Uptime strip */}
                            <div className='adb-uptime'>
                                {[
                                    { label: 'Uptime', value: '99.9%', color: '#10b981' },
                                    { label: 'Errors today', value: '0', color: '#f97316' },
                                ].map((u, i) => (
                                    <div key={i} className='adb-uptime-cell'>
                                        <p style={{ fontFamily: "'DM Mono',monospace", fontWeight: 500, fontSize: '1.1rem', color: u.color }}>{u.value}</p>
                                        <p style={{ fontSize: '0.58rem', color: '#252525', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 3 }}>{u.label}</p>
                                    </div>
                                ))}
                            </div>

                            <button className="w-full mt-8 py-3 bg-white/5 hover:bg-white/10 text-slate-400 rounded-xl text-xs font-bold uppercase tracking-widest transition-all adb-logbtn">
                                View All Logs
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </AdminLayout>
    )
}

export default AdminDashboard