import React from 'react'

const WaitingForDriver = (props) => {
  return (
    <div className='relative flex flex-col' style={{ height: '92dvh', overflow: 'hidden', padding: '0 24px' }}>

      {/* ── DRAG HANDLE — tap to slide panel down and see map ── */}
      <div
        onClick={() => props.setWaitingForDriver(false)}
        style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          paddingTop: 12, paddingBottom: 8,
          marginLeft: -24, marginRight: -24,
          cursor: 'pointer',
          userSelect: 'none', WebkitUserSelect: 'none',
          WebkitTapHighlightColor: 'transparent',
        }}
      >
        {/* Pill handle */}
        <div style={{
          width: 36, height: 4, borderRadius: 999,
          background: '#e0e0e0', marginBottom: 9,
        }}></div>
        {/* Label chip */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: 'rgba(249,115,22,0.07)',
          border: '1px solid rgba(249,115,22,0.18)',
          borderRadius: 999, padding: '4px 14px',
          transition: 'all 0.2s ease',
        }}>
          <i className="ri-map-2-line" style={{ color: '#f97316', fontSize: '0.72rem' }}></i>
          <span style={{ fontSize: '0.68rem', fontWeight: 700, color: '#f97316', letterSpacing: '0.04em' }}>
            View Map
          </span>
          <i className="ri-arrow-down-s-line" style={{ color: '#f97316', fontSize: '0.72rem' }}></i>
        </div>
      </div>

      {/* ── ALL ORIGINAL CONTENT BELOW — ZERO CHANGES ── */}

      {/* Scrollable content */}
      <div className='flex-1 overflow-y-auto' style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>

        {/* Captain Info Card */}
        <div className='flex items-center justify-between p-4 rounded-2xl mb-3 mt-4'
          style={{ background: 'linear-gradient(135deg, rgba(249,115,22,0.07), rgba(251,191,36,0.07))', border: '1.5px solid rgba(249,115,22,0.15)' }}>
          <img
            className='h-16 w-16 rounded-full object-cover border-2 border-white shadow-md flex-shrink-0'
            src="https://www.pngplay.com/wp-content/uploads/13/White-Car-Side-View-Background-PNG-Image.png"
            alt=""
          />
          <div className='text-right flex-1 ml-4'>
            <h2 className='text-lg font-bold capitalize text-gray-900'>
              {props.ride?.captain?.fullname?.firstname || 'Captain'}
            </h2>
            <h4 className='text-xl font-semibold text-gray-700'>
              {props.ride?.captain?.vehicle?.plate || 'Loading...'}
            </h4>
            <p className='text-sm text-gray-500'>Maruti Suzuki Alto</p>

            {/* Captain Phone — tappable call link */}
            {props.ride?.captain?.phone && (
              <a
                href={`tel:${props.ride.captain.phone}`}
                className='inline-flex items-center gap-1 mt-1 text-sm font-semibold'
                style={{ color: '#f97316', textDecoration: 'none' }}
              >
                <i className="ri-phone-fill"></i>
                {props.ride.captain.phone}
              </a>
            )}

            <p className='font-semibold mt-1 text-sm' style={{ color: '#f97316' }}>
              {props.eta?.duration ? `🚗 Arriving in ${props.eta.duration}` : '🚗 Captain is on the way'}
            </p>
            {/* OTP */}
            <div className='mt-2 inline-block px-3 py-1 rounded-xl'
              style={{ background: '#fff', border: '1.5px solid rgba(249,115,22,0.2)' }}>
              <p className='text-xs text-gray-400 font-medium'>OTP</p>
              <h1 className='text-2xl font-bold' style={{ color: '#f97316' }}>
                {props.ride?.otp || '------'}
              </h1>
            </div>
          </div>
        </div>

        {/* Ride Details */}
        <div className='rounded-2xl overflow-hidden mb-3'
          style={{ border: '1.5px solid #f0f0f0', background: '#fafafa' }}>

          <div className='flex items-center gap-4' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
              style={{ background: 'rgba(34,197,94,0.1)' }}>
              <i className="ri-map-pin-user-fill" style={{ color: '#16a34a', fontSize: '0.9rem' }}></i>
            </div>
            <div className='flex-1 min-w-0'>
              <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Pickup</h3>
              <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>
                {props.ride?.pickup}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-4' style={{ padding: '10px 12px', borderBottom: '1px solid #f0f0f0' }}>
            <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
              style={{ background: 'rgba(239,68,68,0.1)' }}>
              <i className="ri-map-pin-2-fill" style={{ color: '#ef4444', fontSize: '0.9rem' }}></i>
            </div>
            <div className='flex-1 min-w-0'>
              <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Destination</h3>
              <p className='text-sm font-medium text-gray-800 truncate' style={{ marginTop: 1 }}>
                {props.ride?.destination}
              </p>
            </div>
          </div>

          <div className='flex items-center gap-4' style={{ padding: '10px 12px' }}>
            <div className='w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0'
              style={{ background: 'rgba(249,115,22,0.1)' }}>
              <i className="ri-currency-line" style={{ color: '#f97316', fontSize: '0.9rem' }}></i>
            </div>
            <div className='flex-1'>
              <h3 className='text-xs font-semibold text-gray-400 uppercase tracking-wider'>Fare</h3>
              <div className='flex items-baseline gap-2' style={{ marginTop: 1 }}>
                <p className='text-base font-bold text-gray-900'>₹{props.ride?.fare}</p>
                <span className='text-xs text-gray-400'>Cash Payment</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Pinned buttons — always visible, never hidden */}
      <div
        className='flex-shrink-0 flex flex-col gap-2'
        style={{
          borderTop: '1px solid #f5f5f5',
          paddingTop: '10px',
          paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 20px)',
          background: '#fff',
          marginLeft: '-24px',
          marginRight: '-24px',
          paddingLeft: '24px',
          paddingRight: '24px',
        }}
      >
        {/* Chat Button */}
        <button
          onClick={() => props.setIsChatOpen(true)}
          className='w-full text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group'
          style={{ background: 'linear-gradient(135deg, #f97316, #ea580c)', boxShadow: '0 4px 16px rgba(249,115,22,0.3)' }}
        >
          <i className="ri-chat-3-line text-xl group-hover:scale-110 transition-transform"></i>
          <span>Chat with Captain</span>
          <i className="ri-arrow-right-line text-lg group-hover:translate-x-1 transition-transform"></i>
        </button>

        {/* Cancel Ride Button */}
        <button
          onClick={async () => {
            if (window.confirm('Are you sure you want to cancel this ride?')) {
              try {
                props.setWaitingForDriver(false);
                props.setVehicleFound(false);
                alert('Ride cancelled successfully');
              } catch (error) {
                console.error('Error cancelling ride:', error);
                alert('Failed to cancel ride');
              }
            }
          }}
          className='w-full bg-gradient-to-r from-red-500 to-red-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group'
        >
          <i className="ri-close-circle-line text-xl group-hover:scale-110 transition-transform"></i>
          <span>Cancel Ride</span>
          <i className="ri-arrow-right-line text-lg group-hover:translate-x-1 transition-transform"></i>
        </button>
      </div>

    </div>
  )
}

export default WaitingForDriver