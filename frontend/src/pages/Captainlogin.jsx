import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { CaptainDataContext } from '../context/CapatainContext'

const Captainlogin = () => {

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const { captain, setCaptain } = React.useContext(CaptainDataContext)
  const navigate = useNavigate()

  const submitHandler = async (e) => {
    e.preventDefault();
    const captain = {
      email: email,
      password
    }

    const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/login`, captain)

    if (response.status === 200) {
      const data = response.data

      setCaptain(data.captain)
      localStorage.setItem('captain-token', data.token)
      navigate('/captain-home')
    }

    setEmail('')
    setPassword('')
  }

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      {/* Inject styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        .captain-page {
          background: linear-gradient(145deg, #0f0400 0%, #1f0800 40%, #0a0300 100%);
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 28px;
          position: relative;
          overflow: hidden;
        }

        .captain-page::before {
          content: '';
          position: absolute;
          top: -15%;
          right: -10%;
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(249,115,22,0.15) 0%, transparent 70%);
          pointer-events: none;
        }

        .captain-page::after {
          content: '';
          position: absolute;
          bottom: -10%;
          left: -10%;
          width: 350px;
          height: 350px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(251,191,36,0.08) 0%, transparent 70%);
          pointer-events: none;
        }

        .yatri-logo-text {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 800;
          font-size: 1.9rem;
          background: linear-gradient(135deg, #f97316, #fbbf24);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          letter-spacing: -0.5px;
        }

        .captain-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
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

        .captain-form-card {
          background: rgba(255,255,255,0.04);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(249,115,22,0.2);
          border-radius: 24px;
          padding: 28px;
        }

        .captain-input-label {
          display: block;
          font-size: 0.78rem;
          font-weight: 600;
          color: rgba(255,255,255,0.5);
          margin-bottom: 8px;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .captain-input {
          width: 100%;
          padding: 13px 14px 13px 44px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px;
          color: white;
          font-size: 0.95rem;
          outline: none;
          transition: all 0.3s ease;
          font-family: 'Plus Jakarta Sans', sans-serif;
          margin-bottom: 20px;
        }

        .captain-input::placeholder { color: rgba(255,255,255,0.25); }

        .captain-input:focus {
          border-color: #f97316;
          background: rgba(249,115,22,0.08);
          box-shadow: 0 0 0 3px rgba(249,115,22,0.15);
        }

        .input-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-60%);
          color: rgba(249,115,22,0.65);
          font-size: 1rem;
          pointer-events: none;
        }

        .btn-captain-login {
          width: 100%;
          padding: 14px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          box-shadow: 0 4px 24px rgba(249,115,22,0.4);
          border: none;
          border-radius: 12px;
          color: white;
          font-size: 1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          font-family: 'Plus Jakarta Sans', sans-serif;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-bottom: 0;
        }

        .btn-captain-login:hover {
          background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
          box-shadow: 0 8px 32px rgba(249,115,22,0.55);
          transform: translateY(-2px);
        }

        .btn-captain-login:active { transform: scale(0.97); }

        .btn-user-signin {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          width: 100%;
          padding: 14px;
          background: rgba(255,255,255,0.05);
          border: 1px solid rgba(255,255,255,0.12);
          border-radius: 14px;
          color: white;
          font-size: 0.95rem;
          font-weight: 600;
          transition: all 0.3s ease;
          font-family: 'Plus Jakarta Sans', sans-serif;
          text-decoration: none;
        }

        .btn-user-signin:hover {
          background: rgba(255,255,255,0.09);
          border-color: rgba(249,115,22,0.35);
          box-shadow: 0 4px 20px rgba(249,115,22,0.18);
        }

        .divider-line {
          flex: 1;
          height: 1px;
          background: rgba(255,255,255,0.08);
        }
      `}</style>

      <div className="captain-page">
        <div className="relative z-10">

          {/* Logo & Header */}
          <div className="text-center mb-8">
            <span className="yatri-logo-text">Yatri</span>
            <div className="flex justify-center mt-3 mb-4">
              <span className="captain-badge">
                <i className="ri-steering-2-line"></i>
                Captain Portal
              </span>
            </div>
            <h1 style={{ color: 'white', fontWeight: 700, fontSize: '1.4rem', marginBottom: 4 }}>
              Welcome, Captain!
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>
              Sign in to start accepting rides
            </p>
          </div>

          {/* Form Card */}
          <div className="captain-form-card">
            <form onSubmit={(e) => { submitHandler(e) }}>

              {/* Email */}
              <label className="captain-input-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <i className="ri-mail-line input-icon"></i>
                <input
                  required
                  value={email}
                  onChange={(e) => { setEmail(e.target.value) }}
                  className="captain-input"
                  type="email"
                  placeholder="captain@example.com"
                />
              </div>

              {/* Password */}
              <label className="captain-input-label">Password</label>
              <div style={{ position: 'relative' }}>
                <i className="ri-lock-line input-icon"></i>
                <input
                  className="captain-input"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value) }}
                  required
                  type="password"
                  placeholder="Enter your password"
                />
              </div>

              {/* Login Button */}
              <button type="submit" className="btn-captain-login">
                Login as Captain
                <i className="ri-arrow-right-line"></i>
              </button>

            </form>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '20px 0' }}>
              <div className="divider-line"></div>
              <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.75rem', fontWeight: 600 }}>OR</span>
              <div className="divider-line"></div>
            </div>

            {/* Register link */}
            <p style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)', fontSize: '0.88rem' }}>
              New captain?{' '}
              <Link to='/captain-signup'
                style={{ color: '#f97316', fontWeight: 600, textDecoration: 'none' }}
                onMouseOver={e => e.target.style.color = '#fb923c'}
                onMouseOut={e => e.target.style.color = '#f97316'}
              >
                Register as a Captain
              </Link>
            </p>
          </div>

          {/* Trust badges */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 20 }}>
            {[
              { icon: 'ri-shield-check-line', text: 'Verified' },
              { icon: 'ri-lock-2-line', text: 'Encrypted' },
              { icon: 'ri-map-pin-2-line', text: 'Nepal' },
            ].map((badge, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.75rem', color: 'rgba(255,255,255,0.25)' }}>
                <i className={badge.icon} style={{ color: 'rgba(249,115,22,0.55)' }}></i>
                {badge.text}
              </div>
            ))}
          </div>

        </div>

        {/* Bottom — Sign in as User */}
        <div style={{ position: 'relative', zIndex: 10, marginTop: 24 }}>
          <Link
            to='/login'
            className="btn-user-signin"
          >
            <i className="ri-user-line" style={{ color: '#f97316', fontSize: '1.2rem' }}></i>
            <span>Sign in as User</span>
            <i className="ri-arrow-right-line" style={{ color: 'rgba(249,115,22,0.6)', marginLeft: 'auto' }}></i>
          </Link>
        </div>

      </div>
    </div>
  )
}

export default Captainlogin