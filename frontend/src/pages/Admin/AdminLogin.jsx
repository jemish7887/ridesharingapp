import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'

const AdminLogin = () => {
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleLogin = (e) => {
        e.preventDefault()
        // Simple shared secret for this isolated admin panel
        if (password === 'admin123') {
            localStorage.setItem('adminToken', 'yatri-admin-secret')
            navigate('/admin-dashboard')
        } else {
            setError('Invalid Admin Password')
        }
    }

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-6">
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .admin-login * { font-family: 'Plus Jakarta Sans', sans-serif; }
            `}</style>

            <div className="admin-login w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-10 shadow-2xl">
                <div className="text-center mb-10">
                    <span className="text-4xl font-extrabold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent">Yatri</span>
                    <h2 className="text-white text-xl font-bold mt-4">Admin Portal</h2>
                    <p className="text-slate-400 text-sm mt-2">Secure access for system administrators</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 ml-1">Admin Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full bg-slate-800/50 border border-slate-700 rounded-xl px-5 py-4 text-white focus:ring-2 focus:ring-orange-500 outline-none transition-all placeholder:text-slate-600"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm py-3 px-4 rounded-xl text-center">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-900/20 hover:shadow-orange-900/40 hover:-translate-y-0.5 transition-all active:scale-95"
                    >
                        Enter Dashboard
                    </button>
                </form>

                <div className="mt-10 pt-10 border-t border-white/5 text-center">
                    <p className="text-slate-500 text-xs">Protected development environment</p>
                </div>
            </div>
        </div>
    )
}

export default AdminLogin
