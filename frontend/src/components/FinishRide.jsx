import React from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'


const FinishRide = (props) => {

    const navigate = useNavigate()

    async function endRide() {
        const response = await axios.post(`${import.meta.env.VITE_BASE_URL}/rides/end-ride`, {

            rideId: props.ride._id


        }, {
            headers: {
                Authorization: `Bearer ${localStorage.getItem('captain-token')}` // ✅ fixed token key
            }
        })

        if (response.status === 200) {
            navigate('/captain-home')
        }

    }

    return (
        <div className='relative'>
            <h5 className='p-1 text-center w-full absolute -top-6' onClick={() => {
                props.setFinishRidePanel(false)
            }}><i className="text-3xl text-gray-400 ri-arrow-down-wide-line cursor-pointer hover:text-gray-600"></i></h5>

            <h3 className='text-2xl font-bold mb-6 flex items-center gap-3'>
                <span className="text-3xl">🏁</span> Finish this Ride
            </h3>

            {/* Rider Info Card */}
            <div className='flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-400 rounded-2xl mb-6 shadow-md'>
                <div className='flex items-center gap-3'>
                    <img className='h-14 w-14 rounded-full object-cover border-2 border-white shadow-md' src="https://i.pinimg.com/236x/af/26/28/af26280b0ca305be47df0b799ed1b12b.jpg" alt="" />
                    <div>
                        <p className='text-xs font-bold text-orange-700 uppercase tracking-wide'>Rider</p>
                        <h2 className='text-lg font-bold text-gray-900'>{props.ride?.user?.fullname?.firstname}</h2>
                    </div>
                </div>
                <div className='bg-white rounded-xl px-4 py-2 shadow-sm'>
                    <p className='text-xs text-gray-600 font-medium'>Distance</p>
                    <h5 className='text-lg font-bold text-gray-900'>{(props.ride?.distance / 1000).toFixed(1)} km</h5>
                </div>
            </div>

            {/* Trip Details */}
            <div className='bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl p-5 mb-6 shadow-md'>
                <div className='flex items-center gap-5 p-3 border-b-2 border-gray-200'>
                    <div className='bg-green-500 rounded-full p-2'>
                        <i className="ri-map-pin-user-fill text-white text-lg"></i>
                    </div>
                    <div className='flex-1'>
                        <h3 className='text-sm font-bold text-green-700 uppercase tracking-wide'>Pickup</h3>
                        <p className='text-sm text-gray-700 font-medium'>{props.ride?.pickup}</p>
                    </div>
                </div>
                <div className='flex items-center gap-5 p-3 border-b-2 border-gray-200'>
                    <div className='bg-red-500 rounded-full p-2'>
                        <i className="text-lg ri-map-pin-2-fill text-white"></i>
                    </div>
                    <div className='flex-1'>
                        <h3 className='text-sm font-bold text-red-700 uppercase tracking-wide'>Destination</h3>
                        <p className='text-sm text-gray-700 font-medium'>{props.ride?.destination}</p>
                    </div>
                </div>
                <div className='flex items-center gap-5 p-3'>
                    <div className='bg-blue-500 rounded-full p-2'>
                        <i className="ri-currency-line text-white text-lg"></i>
                    </div>
                    <div className='flex-1'>
                        <h3 className='text-sm font-bold text-blue-700 uppercase tracking-wide'>Payment</h3>
                        <p className='text-lg font-bold text-gray-900'>₹{props.ride?.fare}</p>
                        <p className='text-xs text-gray-600'>Cash Payment</p>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div className='space-y-3'>
                <button
                    onClick={endRide}
                    className='w-full bg-gradient-to-r from-green-500 to-green-700 text-white font-bold py-4 px-6 rounded-2xl shadow-xl hover:shadow-2xl transition-all active:scale-95 flex items-center justify-center gap-3 group'
                >
                    <i className="ri-checkbox-circle-line text-2xl group-hover:rotate-12 transition-transform"></i>
                    <span className='text-lg'>Finish & Collect Payment</span>
                    <i className="ri-arrow-right-line text-xl group-hover:translate-x-1 transition-transform"></i>
                </button>

                <button
                    onClick={() => props.setFinishRidePanel(false)}
                    className='w-full bg-gray-200 hover:bg-gray-300 text-gray-700 font-semibold py-3 px-6 rounded-xl transition-all active:scale-95'
                >
                    Cancel
                </button>
            </div>

            <p className='text-center text-xs text-gray-500 mt-4'>
                💡 Collect cash payment from rider before finishing
            </p>
        </div>
    )
}

export default FinishRide