import React, { useState, useContext, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { CaptainDataContext } from '../context/CapatainContext'
import { gsap } from 'gsap'
import OTPInput from '../components/OTPInput'

const CaptainSignup = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')

  const [phone, setPhone] = useState('')

  const [vehicleColor, setVehicleColor] = useState('')
  const [vehiclePlate, setVehiclePlate] = useState('')
  const [vehicleCapacity, setVehicleCapacity] = useState('')
  const [vehicleType, setVehicleType] = useState('car')

  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const { setCaptain } = useContext(CaptainDataContext)
  const navigate = useNavigate()

  const formRef = useRef(null)
  const logoRef = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline()
    tl.from(logoRef.current, { scale: 0.8, opacity: 0, duration: 0.5, ease: 'back.out(1.7)' })
      .from(formRef.current, { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' }, '-=0.3')
  }, [step])

  const handleSendOTP = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const captainData = {
      fullname: { firstname: firstName, lastname: lastName },
      email: email
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/send-otp`, captainData)
      if (response.status === 200) setStep(2)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleVerifyOTP = async (otp) => {
    setLoading(true)
    setError('')
    const captainData = {
      fullname: { firstname: firstName, lastname: lastName },
      email: email,
      password: password,
      phone: phone,
      vehicle: {
        color: vehicleColor,
        plate: vehiclePlate,
        capacity: vehicleCapacity,
        vehicleType: vehicleType
      },
      otp: otp
    }
    try {
      const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/verify-otp`, captainData)
      if (response.status === 201) {
        const data = response.data
        setCaptain(data.captain)
        localStorage.setItem('captain-token', data.token)
        navigate('/captain-home')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    setError('')
    const captainData = {
      fullname: { firstname: firstName, lastname: lastName },
      email: email
    }
    try {
      await axios.post(`${import.meta.env.VITE_BASE_URL}/captains/send-otp`, captainData)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP.')
    }
  }

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
        .csignup-page {
          background: linear-gradient(145deg, #0f0400 0%, #1f0800 40%, #0a0300 100%);
          min-height: 100vh; display: flex; flex-direction: column;
          justify-content: space-between; padding: 28px; padding-top: 32px;
          position: relative; overflow: hidden;
        }
        .csignup-page::before {
          content: ''; position: absolute; top: -15%; right: -10%;
          width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(249,115,22,0.14) 0%, transparent 70%);
          pointer-events: none;
        }
        .csignup-page::after {
          content: ''; position: absolute; bottom: -10%; left: -10%;
          width: 350px; height: 350px; border-radius: 50%;
          background: radial-gradient(circle, rgba(251,191,36,0.07) 0%, transparent 70%);
          pointer-events: none;
        }
        .yatri-logo-text {
          font-family: 'Plus Jakarta Sans', sans-serif; font-weight: 800; font-size: 1.9rem;
          background: linear-gradient(135deg, #f97316, #fbbf24);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent;
          background-clip: text; letter-spacing: -0.5px;
        }
        .captain-badge {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(249,115,22,0.12); border: 1px solid rgba(249,115,22,0.25);
          border-radius: 999px; color: #fb923c; font-size: 0.72rem; font-weight: 600;
          letter-spacing: 0.08em; text-transform: uppercase; padding: 4px 14px;
        }
        .csignup-card {
          background: rgba(255,255,255,0.04); backdrop-filter: blur(20px);
          border: 1px solid rgba(249,115,22,0.18); border-radius: 24px; padding: 28px;
        }
        .cs-label {
          display: block; font-size: 0.78rem; font-weight: 600;
          color: rgba(255,255,255,0.5); margin-bottom: 8px;
          letter-spacing: 0.05em; text-transform: uppercase;
        }
        .cs-input {
          width: 100%; padding: 13px 14px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: white; font-size: 0.92rem; outline: none;
          transition: all 0.3s ease; font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .cs-input-icon {
          width: 100%; padding: 13px 14px 13px 42px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: white; font-size: 0.92rem; outline: none;
          transition: all 0.3s ease; font-family: 'Plus Jakarta Sans', sans-serif;
        }
        .cs-input::placeholder, .cs-input-icon::placeholder { color: rgba(255,255,255,0.22); }
        .cs-input:focus, .cs-input-icon:focus {
          border-color: #f97316; background: rgba(249,115,22,0.08);
          box-shadow: 0 0 0 3px rgba(249,115,22,0.12);
        }
        .cs-select {
          width: 100%; padding: 13px 14px;
          background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.1);
          border-radius: 12px; color: white; font-size: 0.92rem; outline: none;
          transition: all 0.3s ease; font-family: 'Plus Jakarta Sans', sans-serif;
          cursor: pointer; appearance: none;
        }
        .cs-select:focus {
          border-color: #f97316; background: rgba(249,115,22,0.08);
          box-shadow: 0 0 0 3px rgba(249,115,22,0.12);
        }
        .cs-select option { background: #1f0800; color: white; }
        .vehicle-section-header {
          display: flex; align-items: center; gap: 8px; font-size: 0.9rem;
          font-weight: 700; color: rgba(255,255,255,0.8); padding: 14px 0 14px;
          border-top: 1px solid rgba(249,115,22,0.15); margin-top: 4px;
        }
        .btn-submit {
          width: 100%; padding: 14px;
          background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
          box-shadow: 0 4px 24px rgba(249,115,22,0.4); border: none; border-radius: 12px;
          color: white; font-size: 0.98rem; font-weight: 700; cursor: pointer;
          transition: all 0.3s ease; font-family: 'Plus Jakarta Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 8px;
        }
        .btn-submit:hover {
          background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
          box-shadow: 0 8px 32px rgba(249,115,22,0.52); transform: translateY(-2px);
        }
        .btn-submit:active { transform: scale(0.97); }
        .btn-submit:disabled {
          background: rgba(255,255,255,0.1); box-shadow: none;
          transform: none; cursor: not-allowed;
        }
        .btn-back {
          width: 100%; margin-top: 14px; background: transparent; border: none;
          color: rgba(255,255,255,0.4); font-size: 0.85rem; font-weight: 500;
          cursor: pointer; font-family: 'Plus Jakarta Sans', sans-serif;
          transition: color 0.2s; padding: 8px;
        }
        .btn-back:hover { color: rgba(255,255,255,0.7); }
        .error-box {
          background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.3);
          border-radius: 12px; color: #fca5a5; padding: 14px; font-size: 0.85rem;
          display: flex; align-items: flex-start; gap: 8px; margin-bottom: 20px;
        }
        .input-icon-wrap { position: relative; }
        .input-icon-wrap i {
          position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
          color: rgba(249,115,22,0.6); font-size: 0.95rem; pointer-events: none;
        }
        @keyframes spin { to { transform: rotate(360deg); } }
        .animate-spin { animation: spin 1s linear infinite; }
        .terms-text {
          font-size: 0.72rem; color: rgba(255,255,255,0.25);
          text-align: center; line-height: 1.6;
        }
        .terms-text span { text-decoration: underline; cursor: pointer; color: rgba(249,115,22,0.5); }
        .step-indicator { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 20px; }
        .step-dot { width: 8px; height: 8px; border-radius: 50%; background: rgba(255,255,255,0.15); transition: all 0.3s ease; }
        .step-dot.active { background: #f97316; box-shadow: 0 0 8px rgba(249,115,22,0.6); width: 24px; border-radius: 4px; }
      `}</style>

      <div className="csignup-page">
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative', zIndex: 10 }}>
          <div style={{ width: '100%', maxWidth: '448px' }}>

            {/* Logo */}
            <div ref={logoRef} style={{ textAlign: 'center', marginBottom: '28px' }}>
              <span className="yatri-logo-text">Yatri</span>
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '10px', marginBottom: '14px' }}>
                <span className="captain-badge">
                  <i className="ri-steering-2-line"></i>
                  Captain Signup
                </span>
              </div>
              <div className="step-indicator">
                <div className={`step-dot ${step === 1 ? 'active' : ''}`}></div>
                <div className={`step-dot ${step === 2 ? 'active' : ''}`}></div>
              </div>
              <h1 style={{ color: 'white', fontWeight: 700, fontSize: '1.35rem', marginBottom: 4 }}>
                {step === 1 ? 'Become a Captain' : 'Verify Your Email'}
              </h1>
              <p style={{ color: 'rgba(255,255,255,0.38)', fontSize: '0.85rem' }}>
                {step === 1 ? 'Start earning with Yatri' : 'Enter the OTP sent to your email'}
              </p>
            </div>

            {/* Form Card */}
            <div ref={formRef} className="csignup-card">

              {error && (
                <div className="error-box">
                  <i className="ri-error-warning-line" style={{ fontSize: '1.1rem', flexShrink: 0, marginTop: 1 }}></i>
                  <span>{error}</span>
                </div>
              )}

              {step === 1 ? (
                <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

                  {/* Name */}
                  <div>
                    <label className="cs-label">Your Name</label>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                      <input required className="cs-input" type="text" placeholder="First name"
                        value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                      <input required className="cs-input" type="text" placeholder="Last name"
                        value={lastName} onChange={(e) => setLastName(e.target.value)} />
                    </div>
                  </div>

                  {/* Email */}
                  <div>
                    <label className="cs-label">Email Address</label>
                    <div className="input-icon-wrap">
                      <i className="ri-mail-line"></i>
                      <input required value={email} onChange={(e) => setEmail(e.target.value)}
                        className="cs-input-icon" type="email" placeholder="captain@example.com" />
                    </div>
                  </div>

                  {/* Password */}
                  <div>
                    <label className="cs-label">Password</label>
                    <div className="input-icon-wrap">
                      <i className="ri-lock-line"></i>
                      <input className="cs-input-icon" value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required type="password" placeholder="Minimum 6 characters" />
                    </div>
                  </div>

                  {/* Driving License — UI only */}
                  <div>
                    <label className="cs-label">Driving License Number</label>
                    <div className="input-icon-wrap">
                      <i className="ri-id-card-line"></i>
                      <input
                        className="cs-input-icon"
                        type="text"
                        placeholder="e.g. 12-34-567890"
                        style={{ textTransform: 'uppercase' }}
                      />
                    </div>
                  </div>

                  {/* Phone Number — required */}
                  <div>
                    <label className="cs-label">Phone Number</label>
                    <div className="input-icon-wrap">
                      <i className="ri-phone-line"></i>
                      <input
                        className="cs-input-icon"
                        type="tel"
                        placeholder="+977 98XXXXXXXX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  {/* Vehicle Section */}
                  <div>
                    <div className="vehicle-section-header">
                      <i className="ri-car-line" style={{ color: '#f97316' }}></i>
                      Vehicle Information
                    </div>

                    {/* Vehicle Type */}
                    <div style={{ marginBottom: '12px' }}>
                      <label className="cs-label">Vehicle Type</label>
                      <div style={{ position: 'relative' }}>
                        <select value={vehicleType} onChange={(e) => setVehicleType(e.target.value)} className="cs-select">
                          <option value="car">🚗 Car</option>
                          <option value="moto">🏍️ Motorcycle</option>
                          <option value="auto">🛺 Auto Rickshaw</option>
                        </select>
                        <i className="ri-arrow-down-s-line" style={{
                          position: 'absolute', right: 12, top: '50%',
                          transform: 'translateY(-50%)', color: 'rgba(249,115,22,0.6)', pointerEvents: 'none'
                        }}></i>
                      </div>
                    </div>

                    {/* Color & Capacity */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '12px' }}>
                      <div>
                        <label className="cs-label">Color</label>
                        <input required type="text" value={vehicleColor}
                          onChange={(e) => setVehicleColor(e.target.value)}
                          placeholder="Black" className="cs-input" />
                      </div>
                      <div>
                        <label className="cs-label">Capacity</label>
                        <input required type="number" value={vehicleCapacity}
                          onChange={(e) => setVehicleCapacity(e.target.value)}
                          placeholder="4" className="cs-input" />
                      </div>
                    </div>

                    {/* Plate */}
                    <div>
                      <label className="cs-label">Plate Number</label>
                      <input required type="text" value={vehiclePlate}
                        onChange={(e) => setVehiclePlate(e.target.value)}
                        placeholder="BA 1 CHA 1234" className="cs-input"
                        style={{ textTransform: 'uppercase' }} />
                    </div>
                  </div>

                  <button type="submit" disabled={loading} className="btn-submit">
                    {loading ? (
                      <><i className="ri-loader-4-line animate-spin"></i>Sending OTP...</>
                    ) : (
                      <><i className="ri-steering-2-line"></i>Continue<i className="ri-arrow-right-line"></i></>
                    )}
                  </button>
                </form>
              ) : (
                <OTPInput
                  length={6}
                  onComplete={handleVerifyOTP}
                  onResend={handleResendOTP}
                  email={email}
                  loading={loading}
                />
              )}

              {step === 1 && (
                <p style={{ textAlign: 'center', marginTop: '20px', color: 'rgba(255,255,255,0.35)', fontSize: '0.85rem' }}>
                  Already registered?{' '}
                  <Link to='/captain-login' style={{ color: '#f97316', fontWeight: 600, textDecoration: 'none' }}>
                    Login here
                  </Link>
                </p>
              )}

              {step === 2 && (
                <button onClick={() => setStep(1)} className="btn-back">
                  ← Change email address
                </button>
              )}

            </div>

            {/* Trust badges */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: 24, marginTop: 18 }}>
              {[
                { icon: 'ri-shield-check-line', text: 'Verified' },
                { icon: 'ri-lock-2-line', text: 'Encrypted' },
                { icon: 'ri-map-pin-2-line', text: 'Nepal' },
              ].map((badge, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'rgba(255,255,255,0.22)' }}>
                  <i className={badge.icon} style={{ color: 'rgba(249,115,22,0.5)' }}></i>
                  {badge.text}
                </div>
              ))}
            </div>

          </div>
        </div>

        <div style={{ marginTop: 20, position: 'relative', zIndex: 10 }}>
          <p className="terms-text">
            This site is protected by reCAPTCHA and the{' '}
            <span>Google Privacy Policy</span> and <span>Terms of Service apply</span>.
          </p>
        </div>

      </div>
    </div>
  )
}

export default CaptainSignup