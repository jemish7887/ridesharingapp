import React from 'react'

const VehiclePanel = (props) => {
    return (
        <div className='relative'>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
                .vehicle-panel * { font-family: 'Plus Jakarta Sans', sans-serif; }

                .vehicle-card {
                    transition: all 0.2s ease !important;
                    cursor: pointer !important;
                }
                .vehicle-card:hover {
                    border-color: #f97316 !important;
                    box-shadow: 0 4px 20px rgba(249,115,22,0.12) !important;
                    transform: translateY(-1px) !important;
                }
                .vehicle-card:active {
                    border-color: #ea580c !important;
                    background: rgba(249,115,22,0.04) !important;
                    transform: scale(0.99) !important;
                }
                .vehicle-img {
                    transition: transform 0.2s ease !important;
                }
                .vehicle-card:hover .vehicle-img {
                    transform: scale(1.05) !important;
                }
                @keyframes badge-pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.6; }
                }
                .eta-badge {
                    animation: badge-pulse 2s ease-in-out infinite;
                }
            `}</style>

            {/* Close handle */}
            <h5 className='p-1 text-center w-full absolute -top-6' onClick={() => {
                props.setVehiclePanel(false)
            }}><i className="text-3xl text-gray-400 ri-arrow-down-wide-line cursor-pointer hover:text-gray-600"></i></h5>

            {/* Header */}
            <div style={{ marginBottom: '20px' }}>
                <h3 className='text-2xl font-semibold' style={{ fontWeight: 800, color: '#111' }}>
                    Choose a Vehicle
                </h3>
                <p style={{ fontSize: '0.8rem', color: '#aaa', marginTop: 2 }}>
                    Select your ride type
                </p>
            </div>

            {/* YatriGo — was UberGo */}
            <div onClick={() => {
                props.setConfirmRidePanel(true)
                props.selectVehicle('car')
            }} className='vehicle-card flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'
                style={{ borderColor: '#e5e5e5', background: '#fff' }}>
                <img className='vehicle-img h-10' src="https://www.pngplay.com/wp-content/uploads/13/White-Car-Side-View-Background-PNG-Image.png" alt="" />
                <div className='ml-2 w-1/2'>
                    {/* UI only: UberGo → YatriGo */}
                    <h4 className='font-medium text-base' style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                        YatriGo
                        <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 500 }}>
                            <i className="ri-user-3-fill"></i> 4
                        </span>
                    </h4>
                    <h5 className='font-medium text-sm eta-badge' style={{ color: '#f97316', fontSize: '0.78rem', fontWeight: 600 }}>
                        2 mins away
                    </h5>
                    <p className='font-normal text-xs text-gray-600'>Affordable, compact rides</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <h2 className='text-lg font-semibold' style={{ fontWeight: 800, color: '#111' }}>₹{props.fare.car}</h2>
                    <span style={{ fontSize: '0.68rem', color: '#aaa' }}>per ride</span>
                </div>
            </div>

            {/* YatriMoto — was Moto */}
            <div onClick={() => {
                props.setConfirmRidePanel(true)
                props.selectVehicle('moto')
            }} className='vehicle-card flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'
                style={{ borderColor: '#e5e5e5', background: '#fff' }}>
                <img className='vehicle-img h-10' src="https://www.pngplay.com/wp-content/uploads/12/Motorcycle-PNG-Photos-File.png" alt="" />
                <div className='-ml-2 w-1/2'>
                    {/* UI only: Moto → YatriMoto */}
                    <h4 className='font-medium text-base' style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                        YatriMoto
                        <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 500 }}>
                            <i className="ri-user-3-fill"></i> 1
                        </span>
                    </h4>
                    <h5 className='font-medium text-sm eta-badge' style={{ color: '#f97316', fontSize: '0.78rem', fontWeight: 600 }}>
                        3 mins away
                    </h5>
                    <p className='font-normal text-xs text-gray-600'>Affordable motorcycle rides</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <h2 className='text-lg font-semibold' style={{ fontWeight: 800, color: '#111' }}>₹{props.fare.moto}</h2>
                    <span style={{ fontSize: '0.68rem', color: '#aaa' }}>per ride</span>
                </div>
            </div>

            {/* YatriAuto — was UberAuto */}
            <div onClick={() => {
                props.setConfirmRidePanel(true)
                props.selectVehicle('auto')
            }} className='vehicle-card flex border-2 active:border-black mb-2 rounded-xl w-full p-3 items-center justify-between'
                style={{ borderColor: '#e5e5e5', background: '#fff' }}>
                <img className='vehicle-img h-10' src="https://www.pngplay.com/wp-content/uploads/8/Tuk-Tuk-PNG-Background.png" alt="" />
                <div className='ml-2 w-1/2'>
                    {/* UI only: UberAuto → YatriAuto */}
                    <h4 className='font-medium text-base' style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
                        YatriAuto
                        <span style={{ fontSize: '0.75rem', color: '#666', fontWeight: 500 }}>
                            <i className="ri-user-3-fill"></i> 3
                        </span>
                    </h4>
                    <h5 className='font-medium text-sm eta-badge' style={{ color: '#f97316', fontSize: '0.78rem', fontWeight: 600 }}>
                        3 mins away
                    </h5>
                    <p className='font-normal text-xs text-gray-600'>Affordable Auto rides</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <h2 className='text-lg font-semibold' style={{ fontWeight: 800, color: '#111' }}>₹{props.fare.auto}</h2>
                    <span style={{ fontSize: '0.68rem', color: '#aaa' }}>per ride</span>
                </div>
            </div>

        </div>
    )
}

export default VehiclePanel