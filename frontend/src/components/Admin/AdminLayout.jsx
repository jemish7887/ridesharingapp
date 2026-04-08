import React from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'

const AdminLayout = ({ children }) => {
    const navigate = useNavigate()
    const location = useLocation()

    const handleLogout = () => {
        localStorage.removeItem('adminToken')
        navigate('/admin-login')
    }

    const menuItems = [
        { label: 'Overview', icon: 'ri-dashboard-line', path: '/admin-dashboard' },
        { label: 'Active Rides', icon: 'ri-map-2-line', path: '/admin-dashboard?tab=rides' },
        { label: 'Community', icon: 'ri-group-line', path: '/admin-dashboard?tab=community' },
    ]

    return (
        <div className="min-h-screen bg-slate-950 flex text-slate-200">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .admin-shell * { font-family: 'Plus Jakarta Sans', sans-serif; }
            `}</style>

            {/* Sidebar */}
            <aside className="w-64 bg-slate-900/50 backdrop-blur-xl border-r border-white/5 flex flex-col admin-shell">
                <div className="p-8 border-b border-white/5">
                    <span className="text-2xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent">Yatri</span>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.2em] mt-1">Admin Control</p>
                </div>

                <nav className="flex-1 p-4 space-y-2 mt-4">
                    {menuItems.map((item) => (
                        <Link
                            key={item.label}
                            to={item.path}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${location.pathname + location.search === item.path
                                    ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                                    : 'hover:bg-white/5 text-slate-400 hover:text-white'
                                }`}
                        >
                            <i className={`${item.icon} text-xl group-hover:scale-110 transition-transform`}></i>
                            <span className="font-semibold text-sm">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="p-4 border-t border-white/5 mb-4">
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 text-red-400 hover:text-red-300 transition-all font-semibold text-sm"
                    >
                        <i className="ri-logout-box-line text-xl"></i>
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden admin-shell">
                {/* Header */}
                <header className="h-20 bg-slate-900/30 backdrop-blur-md border-b border-white/5 flex items-center justify-between px-10">
                    <h1 className="text-lg font-bold">Systems Operational</h1>
                    <div className="flex items-center gap-4">
                        <div className="text-right">
                            <p className="text-xs font-bold text-slate-500">ROOT ACCESS</p>
                            <p className="text-sm font-semibold text-orange-500">Superuser</p>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center">
                            <i className="ri-shield-user-line text-xl text-slate-400"></i>
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-10 bg-[radial-gradient(circle_at_top_right,rgba(249,115,22,0.05),transparent)]">
                    {children}
                </div>
            </main>
        </div>
    )
}

export default AdminLayout
