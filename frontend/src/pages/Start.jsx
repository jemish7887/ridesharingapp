import React, { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const Start = () => {
  const logoRef = useRef(null)
  const heroRef = useRef(null)
  const contentRef = useRef(null)
  const buttonRef = useRef(null)
  const servicesRef = useRef(null)
  const featuresRef = useRef(null)
  const statsRef = useRef(null)

  useEffect(() => {
    // Add custom styles for floating animation
    const style = document.createElement('style')
    style.innerHTML = `
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

      body { font-family: 'Plus Jakarta Sans', sans-serif; }

      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }
      .animate-float { animation: float 3s ease-in-out infinite; }

      @keyframes shimmer {
        0% { background-position: -1000px 0; }
        100% { background-position: 1000px 0; }
      }
      .animate-shimmer {
        animation: shimmer 2s infinite;
        background: linear-gradient(
          to right,
          transparent 0%,
          rgba(255,255,255,0.1) 50%,
          transparent 100%
        );
        background-size: 1000px 100%;
      }

      .btn-yatri {
        background: linear-gradient(135deg, #f97316 0%, #ea580c 100%);
        box-shadow: 0 4px 24px rgba(249,115,22,0.45);
        transition: all 0.3s ease;
      }
      .btn-yatri:hover {
        background: linear-gradient(135deg, #fb923c 0%, #f97316 100%);
        box-shadow: 0 8px 32px rgba(249,115,22,0.55);
        transform: translateY(-2px);
      }
      .btn-yatri:active { transform: scale(0.97); }

      .pill-tag {
        background: rgba(249,115,22,0.1);
        border: 1px solid rgba(249,115,22,0.25);
        color: #ea580c;
      }

      .yatri-logo-text {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 800;
        font-size: 1.75rem;
        background: linear-gradient(135deg, #f97316, #fbbf24);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        background-clip: text;
        letter-spacing: -0.5px;
        line-height: 1;
      }

      .section-tag {
        display: inline-block;
        background: rgba(249,115,22,0.1);
        border: 1px solid rgba(249,115,22,0.3);
        color: #ea580c;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.1em;
        text-transform: uppercase;
        padding: 4px 14px;
        border-radius: 999px;
        margin-bottom: 16px;
      }
    `
    document.head.appendChild(style)

    // Entrance animations
    const tl = gsap.timeline()

    tl.from(logoRef.current, {
      y: -50,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out'
    })
      .from(heroRef.current, {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      }, '-=0.6')
      .from(contentRef.current, {
        y: 50,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out'
      }, '-=0.4')
      .from(buttonRef.current, {
        scale: 0.8,
        opacity: 0,
        duration: 0.5,
        ease: 'back.out(1.7)'
      }, '-=0.3')

    // Scroll-triggered animations for services
    const serviceCards = servicesRef.current.querySelectorAll('.service-card')
    gsap.from(serviceCards, {
      scrollTrigger: {
        trigger: servicesRef.current,
        start: 'top 80%',
        end: 'bottom 20%',
        toggleActions: 'play none none reverse'
      },
      y: 60,
      opacity: 0,
      duration: 0.8,
      stagger: 0.2,
      ease: 'power3.out'
    })

    // Features section animation
    const featureItems = featuresRef.current.querySelectorAll('.feature-item')
    gsap.from(featureItems, {
      scrollTrigger: {
        trigger: featuresRef.current,
        start: 'top 80%',
        toggleActions: 'play none none reverse'
      },
      x: -50,
      opacity: 0,
      duration: 0.6,
      stagger: 0.15,
      ease: 'power2.out'
    })

    // Stats counter animation
    const statNumbers = statsRef.current.querySelectorAll('.stat-number')
    statNumbers.forEach((stat) => {
      const target = parseInt(stat.getAttribute('data-target'))
      gsap.from(stat, {
        scrollTrigger: {
          trigger: statsRef.current,
          start: 'top 80%',
          toggleActions: 'play none none reverse'
        },
        textContent: 0,
        duration: 2,
        ease: 'power1.out',
        snap: { textContent: 1 },
        onUpdate: function () {
          stat.textContent = Math.ceil(this.targets()[0].textContent) + (stat.classList.contains('with-plus') ? '+' : '')
        }
      })
    })

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill())
      document.head.removeChild(style)
    }
  }, [])

  return (
    <div className="relative w-full overflow-x-hidden bg-white">

      {/* ─── Hero Section ─────────────────────────────────────── */}
      <div className="relative h-screen w-full overflow-hidden">

        {/* NEW Background — mountain road at golden hour, feels like a journey */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url(https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=2670&auto=format&fit=crop)'
          }}
        >
          {/* Deep gradient overlay */}
          <div className="absolute inset-0" style={{
            background: 'linear-gradient(160deg, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.25) 45%, rgba(0,0,0,0.85) 100%)'
          }} />
          {/* Warm orange glow at bottom to match card */}
          <div className="absolute bottom-0 left-0 right-0 h-72" style={{
            background: 'linear-gradient(to top, rgba(249,115,22,0.2), transparent)'
          }} />
        </div>

        {/* Content */}
        <div className="relative h-full flex flex-col justify-between">

          {/* Top Bar with Logo */}
          <div className="p-6 md:p-8">
            <div ref={logoRef} className="flex justify-between items-center">
              {/* UI-only brand name — no backend/route/controller change */}
              <span className="yatri-logo-text">Yatri</span>
              <div className="flex items-center gap-2 px-4 py-2 rounded-full"
                style={{ background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                <i className="ri-map-pin-2-fill text-sm" style={{ color: '#fb923c' }}></i>
                <span className="text-white text-sm font-medium">Nepal</span>
              </div>
            </div>
          </div>

          {/* Hero Text */}
          <div ref={heroRef} className="px-6 md:px-8 pb-32 md:pb-40">
            <div className="max-w-2xl">
              <span className="section-tag" style={{ background: 'rgba(249,115,22,0.18)', borderColor: 'rgba(249,115,22,0.4)', color: '#fbbf24' }}>
                Your journey, your way
              </span>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 md:mb-6"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", fontWeight: 800, lineHeight: 1.15, letterSpacing: '-0.02em' }}>
                Go anywhere<br />
                <span style={{
                  background: 'linear-gradient(135deg, #f97316, #fbbf24)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text'
                }}>
                  with Yatri
                </span>
              </h1>
              <p className="text-lg md:text-xl text-gray-300 max-w-xl leading-relaxed">
                Request a ride, hop in, and go. Or choose from our services for your next move.
              </p>
            </div>
          </div>

          {/* Bottom Content Card */}
          <div ref={contentRef} className="rounded-t-3xl shadow-2xl"
            style={{ background: 'linear-gradient(160deg, #ffffff 0%, #fff7f0 100%)' }}>
            <div className="p-6 md:p-8 pb-8">
              <div className="max-w-md mx-auto">

                <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-1"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  Get Started with Yatri
                </h2>
                <p className="text-gray-500 mb-6 text-sm">
                  Your ride, on demand. Anytime, anywhere.
                </p>

                {/* Continue Button — orange gradient instead of black */}
                <div ref={buttonRef}>
                  <Link
                    to='/login'
                    className="btn-yatri flex items-center justify-center w-full text-white py-4 rounded-xl font-semibold text-lg group"
                  >
                    Continue
                    <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform"></i>
                  </Link>
                </div>

                {/* Feature Pills */}
                <div className="flex gap-2 md:gap-3 mt-6 flex-wrap justify-center">
                  <div className="flex items-center pill-tag px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-medium">
                    <i className="ri-shield-check-line mr-1.5 md:mr-2"></i>
                    Safe & Secure
                  </div>
                  <div className="flex items-center pill-tag px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-medium">
                    <i className="ri-timer-flash-line mr-1.5 md:mr-2"></i>
                    Fast Pickup
                  </div>
                  <div className="flex items-center pill-tag px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-medium">
                    <i className="ri-wallet-3-line mr-1.5 md:mr-2"></i>
                    Cashless
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ─── Services Section ──────────────────────────────────── */}
      <section ref={servicesRef} className="py-12 md:py-20 px-6"
        style={{ background: 'linear-gradient(180deg, #fff7f0 0%, #ffffff 100%)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 md:mb-14">
            <span className="section-tag">Our Fleet</span>
            <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-3"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Ride with Yatri
            </h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">
              Choose the service that fits your needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">

            {/* YatriGo */}
            <div className="service-card group bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-2 border border-orange-100 overflow-hidden relative">
              <div className="absolute inset-0 animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
                  <i className="ri-car-line text-white text-2xl md:text-3xl"></i>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  YatriGo
                </h3>
                <p className="text-gray-500 mb-4 text-sm md:text-base leading-relaxed">
                  Affordable, compact rides for daily commutes
                </p>
                <div className="flex items-center text-xs md:text-sm text-gray-400 gap-3 md:gap-4">
                  <span className="flex items-center gap-1"><i className="ri-user-line"></i><span className="font-medium">4 seats</span></span>
                  <span className="flex items-center gap-1"><i className="ri-time-line"></i><span className="font-medium">2 min</span></span>
                </div>
                <div className="mt-5 pt-5 border-t border-orange-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm md:text-base font-bold text-gray-900">
                      Starting from <span className="text-lg md:text-xl text-orange-500">₹99</span>
                    </p>
                    <i className="ri-arrow-right-line text-gray-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* YatriX */}
            <div className="service-card group bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-2 border border-orange-100 overflow-hidden relative">
              <div className="absolute inset-0 animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)' }}>
                  <i className="ri-taxi-line text-white text-2xl md:text-3xl"></i>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-yellow-500 transition-colors"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  YatriX
                </h3>
                <p className="text-gray-500 mb-4 text-sm md:text-base leading-relaxed">
                  Comfortable sedans with extra legroom
                </p>
                <div className="flex items-center text-xs md:text-sm text-gray-400 gap-3 md:gap-4">
                  <span className="flex items-center gap-1"><i className="ri-user-line"></i><span className="font-medium">4 seats</span></span>
                  <span className="flex items-center gap-1"><i className="ri-time-line"></i><span className="font-medium">3 min</span></span>
                </div>
                <div className="mt-5 pt-5 border-t border-yellow-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm md:text-base font-bold text-gray-900">
                      Starting from <span className="text-lg md:text-xl text-yellow-500">₹149</span>
                    </p>
                    <i className="ri-arrow-right-line text-gray-300 group-hover:text-yellow-500 group-hover:translate-x-1 transition-all"></i>
                  </div>
                </div>
              </div>
            </div>

            {/* YatriXL */}
            <div className="service-card group bg-white rounded-2xl md:rounded-3xl p-6 md:p-8 shadow-lg hover:shadow-2xl transition-all duration-500 cursor-pointer hover:-translate-y-2 border border-orange-100 overflow-hidden relative">
              <div className="absolute inset-0 animate-shimmer opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="relative z-10">
                <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl flex items-center justify-center mb-5 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-md"
                  style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }}>
                  <i className="ri-car-fill text-white text-2xl md:text-3xl"></i>
                </div>
                <h3 className="text-xl md:text-2xl font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-orange-500 transition-colors"
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                  YatriXL
                </h3>
                <p className="text-gray-500 mb-4 text-sm md:text-base leading-relaxed">
                  SUVs with room for up to 6 people
                </p>
                <div className="flex items-center text-xs md:text-sm text-gray-400 gap-3 md:gap-4">
                  <span className="flex items-center gap-1"><i className="ri-user-line"></i><span className="font-medium">6 seats</span></span>
                  <span className="flex items-center gap-1"><i className="ri-time-line"></i><span className="font-medium">5 min</span></span>
                </div>
                <div className="mt-5 pt-5 border-t border-orange-50">
                  <div className="flex items-center justify-between">
                    <p className="text-sm md:text-base font-bold text-gray-900">
                      Starting from <span className="text-lg md:text-xl text-orange-500">₹249</span>
                    </p>
                    <i className="ri-arrow-right-line text-gray-300 group-hover:text-orange-500 group-hover:translate-x-1 transition-all"></i>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ─── Features Section ──────────────────────────────────── */}
      <section ref={featuresRef} className="py-12 md:py-20 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 md:gap-16 items-center">

            {/* Left side - Image */}
            <div className="relative order-2 lg:order-1">
              <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl">
                <img
                  src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?q=80&w=2670&auto=format&fit=crop"
                  alt="Yatri App Interface"
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Orange accent ring */}
              <div className="absolute -inset-3 rounded-3xl border-2 border-orange-200 -z-10 pointer-events-none"></div>

              {/* Floating Card */}
              <div className="absolute -bottom-4 -right-4 md:-bottom-8 md:-right-8 bg-white rounded-2xl md:rounded-3xl p-5 md:p-7 shadow-2xl max-w-[280px] md:max-w-sm animate-float border border-orange-100">
                <div className="flex items-center gap-4">
                  <div className="min-w-[56px] w-14 h-14 md:min-w-[64px] md:w-16 md:h-16 rounded-2xl flex items-center justify-center shadow-lg"
                    style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)' }}>
                    <i className="ri-checkbox-circle-fill text-white text-2xl md:text-3xl"></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-gray-900 text-base md:text-lg mb-0.5 leading-tight">Ride Completed</p>
                    <p className="text-xs md:text-sm text-gray-500 leading-tight">Your trip was safe & secure</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 mt-4 pt-4 border-t border-gray-100">
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <i key={i} className="ri-star-fill text-orange-400 text-sm md:text-base"></i>
                    ))}
                  </div>
                  <span className="text-xs md:text-sm text-gray-500 ml-1 font-medium">5.0</span>
                </div>
              </div>
            </div>

            {/* Right side - Features */}
            <div className="order-1 lg:order-2">
              <span className="section-tag">Why Yatri</span>
              <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4 md:mb-6 leading-tight"
                style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
                Why choose Yatri?
              </h2>
              <p className="text-base md:text-lg text-gray-500 mb-8 md:mb-10">
                We're committed to making every ride safe, affordable, and convenient.
              </p>

              <div className="space-y-6">
                {[
                  { icon: 'ri-map-pin-line', title: 'Real-time Tracking', desc: 'Track your driver in real-time and share your trip with loved ones.' },
                  { icon: 'ri-shield-check-line', title: 'Safety First', desc: '24/7 support, verified drivers, and safety features built into the app.' },
                  { icon: 'ri-wallet-3-line', title: 'Flexible Payments', desc: 'Pay with cash, card, UPI, or digital wallets. Your choice.' },
                  { icon: 'ri-star-line', title: 'Rated Drivers', desc: 'Every ride is rated. We only work with the best drivers.' },
                ].map((f, i) => (
                  <div key={i} className="feature-item flex items-start space-x-4 group">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform"
                      style={{ background: 'rgba(249,115,22,0.1)' }}>
                      <i className={`${f.icon} text-xl`} style={{ color: '#f97316' }}></i>
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
                      <p className="text-gray-500">{f.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ─── Stats Section ─────────────────────────────────────── */}
      <section ref={statsRef} className="py-12 md:py-20 px-6 text-white relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #1a0800 0%, #2d1200 50%, #1a0800 100%)' }}>
        {/* Decorative glow blobs */}
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full opacity-20 -translate-y-1/2 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #f97316, transparent 70%)' }}></div>
        <div className="absolute bottom-0 right-1/4 w-64 h-64 rounded-full opacity-10 translate-y-1/3 pointer-events-none"
          style={{ background: 'radial-gradient(circle, #fbbf24, transparent 70%)' }}></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center mb-10 md:mb-12">
            <span className="section-tag" style={{ background: 'rgba(249,115,22,0.15)', borderColor: 'rgba(249,115,22,0.4)', color: '#fb923c' }}>
              Our Numbers
            </span>
            <h2 className="text-2xl md:text-4xl font-bold mb-3 md:mb-4"
              style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
              Trusted by millions
            </h2>
            <p className="text-base md:text-lg" style={{ color: 'rgba(251,191,36,0.5)' }}>
              Join the community of riders worldwide
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {[
              { target: '150', suffix: '+', label: 'Million Users' },
              { target: '700', suffix: '+', label: 'Cities Worldwide' },
              { target: '99', suffix: '', label: 'Customer Satisfaction' },
              { target: '5', suffix: '+', label: 'Billion Trips' },
            ].map((s, i) => (
              <div key={i} className="text-center">
                <div
                  className={`stat-number ${s.suffix === '+' ? 'with-plus' : ''} text-3xl md:text-5xl font-bold mb-2`}
                  data-target={s.target}
                  style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", color: '#f97316' }}>
                  {s.target}{s.suffix}
                </div>
                <p className="text-sm md:text-base" style={{ color: 'rgba(251,191,36,0.5)' }}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── CTA Section ───────────────────────────────────────── */}
      <section className="py-12 md:py-20 px-6 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <span className="section-tag">Limited Time</span>
          <h2 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4 md:mb-6"
            style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
            Ready to ride?
          </h2>
          <p className="text-base md:text-lg text-gray-500 mb-8 md:mb-10">
            Sign up now and get your first ride at 20% off
          </p>
          <Link
            to="/login"
            className="btn-yatri inline-flex items-center justify-center text-white px-10 py-4 rounded-xl font-semibold text-lg group"
          >
            Get Started Now
            <i className="ri-arrow-right-line ml-2 group-hover:translate-x-1 transition-transform"></i>
          </Link>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────────── */}
      <footer className="text-white py-12 px-6"
        style={{ background: 'linear-gradient(160deg, #1a0800 0%, #0f0400 100%)' }}>
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <span className="yatri-logo-text">Yatri</span>
            <p className="text-sm mt-1 max-w-xs" style={{ color: 'rgba(251,191,36,0.4)' }}>
              Your ride, your way. Anytime, anywhere across India.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold mb-4" style={{ color: '#fb923c' }}>Company</h4>
              <ul className="space-y-2" style={{ color: 'rgba(251,191,36,0.45)' }}>
                <li><a href="#" className="hover:text-orange-300 transition-colors">About us</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Newsroom</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: '#fb923c' }}>Products</h4>
              <ul className="space-y-2" style={{ color: 'rgba(251,191,36,0.45)' }}>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Ride</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Drive</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Deliver</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: '#fb923c' }}>Support</h4>
              <ul className="space-y-2" style={{ color: 'rgba(251,191,36,0.45)' }}>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Help</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Safety</a></li>
                <li><a href="#" className="hover:text-orange-300 transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-4" style={{ color: '#fb923c' }}>Follow Us</h4>
              <div className="flex space-x-4">
                <a href="#" className="transition-colors hover:text-orange-400" style={{ color: 'rgba(251,191,36,0.45)' }}>
                  <i className="ri-facebook-fill text-2xl"></i>
                </a>
                <a href="#" className="transition-colors hover:text-orange-400" style={{ color: 'rgba(251,191,36,0.45)' }}>
                  <i className="ri-twitter-fill text-2xl"></i>
                </a>
                <a href="#" className="transition-colors hover:text-orange-400" style={{ color: 'rgba(251,191,36,0.45)' }}>
                  <i className="ri-instagram-fill text-2xl"></i>
                </a>
              </div>
            </div>
          </div>

          <div className="border-t pt-8 text-center text-sm"
            style={{ borderColor: 'rgba(249,115,22,0.15)', color: 'rgba(251,191,36,0.3)' }}>
            <p>&copy; 2024 Yatri. All rights reserved.</p>
          </div>
        </div>
      </footer>

    </div>
  )
}

export default Start