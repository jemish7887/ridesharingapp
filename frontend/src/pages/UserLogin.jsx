import React, { useState, useContext, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { UserDataContext } from '../context/UserContext'
import { gsap } from 'gsap'

const UserLogin = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { setUser } = useContext(UserDataContext)
  const navigate = useNavigate()

  const formRef = useRef(null)
  const logoRef = useRef(null)

  useEffect(() => {
    const style = document.createElement('style')
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

      .login-page * { font-family: 'Plus Jakarta Sans', sans-serif; }

      .login-bg {
        background: linear-gradient(145deg, #0f0400 0%, #1f0800 40%, #0a0300 100%);
        position: relative;
        overflow: hidden;
      }

      .login-bg::before {
        content: '';
        position: absolute;
        top: -20%;
        left: -10%;
        width: 600px;
        height: 600px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(249,115,22,0.18) 0%, transparent 70%);
        pointer-events: none;
      }

      .login-bg::after {
        content: '';
        position: absolute;
        bottom: -10%;
        right: -10%;
        width: 400px;
        height: 400px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(251,191,36,0.1) 0%, transparent 70%);
        pointer-events: none;
      }

      .yatri-logo-text {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 800;
        font-size: 2rem;
        background: linear-gradient(135deg, #f97316, #fbbf24);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        letter-spacing: -0.5px;
      }

      .form-card {
        background: rgba(255, 255, 255, 0.04);
        backdrop-filter: blur(20px);
        border: 1px solid rgba(249, 115, 22, 0.2);
        border-radius: 24px;
      }

      .input-field {
        width: 100%;
        padding: 14px 14px 14px 44px;
        background: rgba(255,255,255,0.06);
        border: 1px solid rgba(255,255,255,0.12);
        border-radius: 12px;
        color: white;
        font-size: 0.95rem;
        outline: none;
        transition: all 0.3s ease;
        font-family: 'Plus Jakarta Sans', sans-serif;
      }

      .input-field::placeholder { color: rgba(255,255,255,0.3); }

      .input-field:focus {
        border-color: #f97316;
        background: rgba(249,115,22,0.08);
        box-shadow: 0 0 0 3px rgba(249,115,22,0.15);
      }

      .input-label {
        display: block;
        font-size: 0.82rem;
        font-weight: 600;
        color: rgba(255,255,255,0.6);
        margin-bottom: 8px;
        letter-spacing: 0.04em;
        text-transform: uppercase;
      }

      .btn-yatri {
        background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
        box-shadow: 0 4px 24px rgba(249,115,22,0.4);
        transition: all 0.3s ease;
        border: none;
        cursor: pointer;
      }
      .btn-yatri:hover {
        background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
        box-shadow: 0 8px 32px rgba(249,115,22,0.55);
        transform: translateY(-2px);
      }
      .btn-yatri:active { transform: scale(0.97); }
      .btn-yatri:disabled {
        background: rgba(255,255,255,0.1);
        box-shadow: none;
        transform: none;
        cursor: not-allowed;
      }

      .btn-captain {
        background: rgba(255,255,255,0.05);
        border: 1px solid rgba(255,255,255,0.15);
        transition: all 0.3s ease;
      }
      .btn-captain:hover {
        background: rgba(255,255,255,0.1);
        border-color: rgba(249,115,22,0.4);
        box-shadow: 0 4px 20px rgba(249,115,22,0.2);
      }

      .divider-line {
        flex: 1;
        height: 1px;
        background: rgba(255,255,255,0.1);
      }

      @keyframes spin {
        to { transform: rotate(360deg); }
      }
      .animate-spin { animation: spin 1s linear infinite; }

      .error-box {
        background: rgba(239,68,68,0.1);
        border: 1px solid rgba(239,68,68,0.3);
        border-radius: 12px;
        color: #fca5a5;
      }

      .floating-badge {
        background: rgba(249,115,22,0.12);
        border: 1px solid rgba(249,115,22,0.25);
        border-radius: 999px;
        color: #fb923c;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        padding: 4px 14px;
      }
    `
    document.head.appendChild(style)

    // Entrance animation — untouched
    const tl = gsap.timeline()

    tl.from(logoRef.current, {
      scale: 0.8,
      opacity: 0,
      duration: 0.5,
      ease: 'back.out(1.7)'
    })
      .from(formRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.6,
        ease: 'power3.out'
      }, '-=0.3')

    return () => document.head.removeChild(style)
  }, [])

  const submitHandler = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const userData = {
      email: email,
      password: password
    }

    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/users/login`, userData)

      if (response.status === 200) {
        const data = response.data
        setUser(data.user)
        localStorage.setItem('token', data.token)
        navigate('/home')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials. Please try again.')
    } finally {
      setLoading(false)
    }

    setEmail('')
    setPassword('')
  }

  return (
    <div className="login-page login-bg min-h-screen flex flex-col justify-between p-6 md:p-8">

      {/* Top Section */}
      <div className="flex-1 flex items-center justify-center relative z-10">
        <div className="w-full max-w-md">

          {/* Logo */}
          <div ref={logoRef} className="text-center mb-8">
            <span className="yatri-logo-text">Yatri</span>
            <div className="flex items-center justify-center gap-2 mt-3">
              <span className="floating-badge">Rider Login</span>
            </div>
            <h1 className="text-2xl font-bold text-white mt-4">Welcome back!</h1>
            <p className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>
              Sign in to continue your journey
            </p>
          </div>

          {/* Form Card */}
          <div ref={formRef} className="form-card p-7">

            {/* Error Message */}
            {error && (
              <div className="error-box mb-6 p-4 text-sm flex items-start gap-2">
                <i className="ri-error-warning-line text-lg mt-0.5 flex-shrink-0"></i>
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={submitHandler} className="space-y-5">

              {/* Email Field */}
              <div>
                <label className="input-label">Email Address</label>
                <div className="relative">
                  <i className="ri-mail-line absolute left-3 top-1/2 -translate-y-1/2 text-base"
                    style={{ color: 'rgba(249,115,22,0.7)' }}></i>
                  <input
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-field"
                    type="email"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Password Field */}
              <div>
                <label className="input-label">Password</label>
                <div className="relative">
                  <i className="ri-lock-line absolute left-3 top-1/2 -translate-y-1/2 text-base"
                    style={{ color: 'rgba(249,115,22,0.7)' }}></i>
                  <input
                    className="input-field"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    type="password"
                    placeholder="Enter your password"
                  />
                </div>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-yatri w-full py-3.5 px-4 rounded-xl font-semibold text-white text-base"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <i className="ri-loader-4-line animate-spin text-lg"></i>
                    Signing In...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Login
                    <i className="ri-arrow-right-line"></i>
                  </span>
                )}
              </button>
            </form>

            {/* Divider */}
            <div className="flex items-center gap-3 my-6">
              <div className="divider-line"></div>
              <span className="text-xs font-medium" style={{ color: 'rgba(255,255,255,0.25)' }}>OR</span>
              <div className="divider-line"></div>
            </div>

            {/* Sign Up Link */}
            <p className="text-center text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
              New to Yatri?{' '}
              <Link to='/signup' className="font-semibold hover:text-orange-400 transition-colors"
                style={{ color: '#f97316' }}>
                Create an account
              </Link>
            </p>
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6 mt-6">
            {[
              { icon: 'ri-shield-check-line', text: 'Secure Login' },
              { icon: 'ri-lock-2-line', text: 'Encrypted' },
              { icon: 'ri-map-pin-2-line', text: 'Nepal' },
            ].map((badge, i) => (
              <div key={i} className="flex items-center gap-1.5 text-xs"
                style={{ color: 'rgba(255,255,255,0.3)' }}>
                <i className={badge.icon} style={{ color: 'rgba(249,115,22,0.6)' }}></i>
                {badge.text}
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* Bottom — Captain & Admin Login */}
      <div className="mt-6 flex flex-col gap-3 relative z-10">
        <Link
          to='/captain-login'
          className="btn-captain flex items-center justify-center text-white font-semibold rounded-xl px-4 py-4 w-full text-base group gap-2"
        >
          <i className="ri-steering-2-line text-xl" style={{ color: '#f97316' }}></i>
          <span>Sign in as Captain</span>
          <i className="ri-arrow-right-line ml-auto group-hover:translate-x-1 transition-transform"
            style={{ color: 'rgba(249,115,22,0.7)' }}></i>
        </Link>
      </div>
    </div>
  )
}

export default UserLogin