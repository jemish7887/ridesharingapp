import React from 'react'
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Custom Icons for Admin Visibility
const captainIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3202/3202926.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
})

const rideIcon = new L.Icon({
    iconUrl: 'https://cdn-icons-png.flaticon.com/512/3082/3082383.png',
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -32]
})

const AdminLiveMap = ({ captains = [], rides = [] }) => {
    // Default center (can be tuned or calculated based on data)
    const center = [27.7172, 85.3240] // Kathmandu

    return (
        <div className="h-full w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl relative">
            <MapContainer
                center={center}
                zoom={13}
                style={{ height: '100%', width: '100%', background: '#020617' }}
                zoomControl={false}
            >
                <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
                />

                {/* Render All Active Captains */}
                {captains.map((captain) => (
                    captain.location && (
                        <Marker
                            key={captain._id}
                            position={[captain.location.coordinates[1], captain.location.coordinates[0]]}
                            icon={captainIcon}
                        >
                            <Popup className="admin-popup">
                                <div className="p-1">
                                    <p className="font-bold text-slate-900 capitalize">{captain.fullname.firstname} {captain.fullname.lastname}</p>
                                    <p className="text-xs text-slate-500 uppercase font-bold mt-1">Plate: {captain.vehicle.plate}</p>
                                    <p className="text-xs text-emerald-600 font-bold mt-1 tracking-widest uppercase">Available</p>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}

                {/* Render All Active Rides & Routes */}
                {rides.map((ride) => {
                    const captainLoc = ride.captain?.location?.coordinates;
                    const destLoc = ride.destinationCoords;

                    return (
                        <React.Fragment key={ride._id}>
                            {/* Destination Marker */}
                            {destLoc && (
                                <Marker
                                    position={[destLoc.ltd, destLoc.lng]}
                                    icon={rideIcon}
                                >
                                    <Popup>
                                        <div className="p-1">
                                            <p className="text-xs text-slate-400 font-bold uppercase">Active Ride</p>
                                            <p className="font-bold text-slate-900 mt-1 truncate max-w-[150px]">{ride.destination}</p>
                                            <p className="text-[10px] text-orange-500 font-bold mt-1">Status: {ride.status}</p>
                                        </div>
                                    </Popup>
                                </Marker>
                            )}

                            {/* Optional: Line between captain and destination if both known */}
                            {captainLoc && destLoc && (
                                <Polyline
                                    positions={[
                                        [captainLoc[1], captainLoc[0]],
                                        [destLoc.ltd, destLoc.lng]
                                    ]}
                                    pathOptions={{ color: '#f97316', weight: 2, dashArray: '5, 10', opacity: 0.6 }}
                                />
                            )}
                        </React.Fragment>
                    )
                })}
            </MapContainer>

            {/* Custom Overlay Controls */}
            <div className="absolute top-4 right-4 z-[1000] flex flex-col gap-2">
                <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                    {captains.length} Online Captains
                </div>
                <div className="bg-slate-900/80 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-orange-500"></div>
                    {rides.length} Active Trips
                </div>
            </div>
        </div>
    )
}

export default AdminLiveMap
