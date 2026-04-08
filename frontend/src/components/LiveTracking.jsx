import React, { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline, useMapEvents } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createIcon = (color) => new L.Icon({
    iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

const riderIcon = createIcon('blue');
const captainIcon = createIcon('red');
const destinationIcon = createIcon('green');

const defaultCenter = [28.7041, 77.1025];

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a =
        0.5 - Math.cos(dLat) / 2 +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        (1 - Math.cos(dLon)) / 2;
    return R * 2 * Math.asin(Math.sqrt(a));
};

const MapClickHandler = ({ onClick }) => {
    useMapEvents({
        click: (e) => {
            if (onClick) onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
        },
    });
    return null;
};

const MapUpdater = ({ positions }) => {
    const map = useMap();
    useEffect(() => {
        if (!positions || positions.length === 0) return;
        const validPoints = positions
            .filter(p => p && typeof p.lat === 'number' && typeof p.lng === 'number' && !isNaN(p.lat) && !isNaN(p.lng))
            .map(p => [p.lat, p.lng]);
        if (validPoints.length > 0) {
            try {
                const bounds = L.latLngBounds(validPoints);
                map.fitBounds(bounds, { padding: [70, 70], maxZoom: 15 });
            } catch (err) {
                console.error("Map bounds error:", err);
            }
        }
    }, [positions, map]);
    return null;
};

const LiveTracking = ({ riderPosition, captainPosition, nearbyCaptains, destinationPosition, onMapClick, route }) => {
    // ✅ No internal geolocation — all positions come from props
    const isValidPos = (pos) => pos && typeof pos.lat === 'number' && typeof pos.lng === 'number' && !isNaN(pos.lat) && !isNaN(pos.lng);

    // Determine map center from available positions
    const mapCenter = isValidPos(riderPosition)
        ? [riderPosition.lat, riderPosition.lng]
        : (nearbyCaptains && nearbyCaptains.length > 0)
            ? [nearbyCaptains[0].lat, nearbyCaptains[0].lng]
            : isValidPos(captainPosition)
                ? [captainPosition.lat, captainPosition.lng]
                : defaultCenter;

    const gatheredPositions = [
        riderPosition,
        captainPosition,
        destinationPosition,
        ...(nearbyCaptains || []),
        ...(route || []).map(p => Array.isArray(p) ? { lat: p[0], lng: p[1] } : p)
    ].filter(Boolean).map(p => Array.isArray(p) ? { lat: p[0], lng: p[1] } : p);

    const distance = (isValidPos(riderPosition) && isValidPos(captainPosition))
        ? calculateDistance(riderPosition.lat, riderPosition.lng, captainPosition.lat, captainPosition.lng)
        : null;

    return (
        <div style={{ width: '100%', height: '100%', position: 'relative', overflow: 'hidden', zIndex: 0 }}>
            {distance !== null && (
                <div style={{
                    position: 'absolute', top: '20px', left: '50%',
                    transform: 'translateX(-50%)', zIndex: 1000,
                    backgroundColor: 'rgba(0,0,0,0.8)', color: 'white',
                    padding: '8px 16px', borderRadius: '20px',
                    fontWeight: 'bold', fontSize: '14px',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    display: 'flex', alignItems: 'center', gap: '8px'
                }}>
                    <i className="ri-road-map-line text-yellow-400"></i>
                    <span>Distance: {distance.toFixed(2)} km</span>
                </div>
            )}

            <MapContainer center={mapCenter} zoom={15} style={{ width: '100%', height: '100%' }} zoomControl={false}>
                <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <MapUpdater positions={gatheredPositions} />
                <MapClickHandler onClick={onMapClick} />

                {isValidPos(riderPosition) && (
                    <Marker position={[riderPosition.lat, riderPosition.lng]} icon={riderIcon}>
                        <Popup>Rider is here</Popup>
                    </Marker>
                )}

                {isValidPos(captainPosition) && (
                    <Marker position={[captainPosition.lat, captainPosition.lng]} icon={captainIcon}>
                        <Popup>Your Captain</Popup>
                    </Marker>
                )}

                {/* Render all nearby captains */}
                {nearbyCaptains && nearbyCaptains.length > 0 && nearbyCaptains.map((cap, idx) => (
                    isValidPos(cap) && (!captainPosition || cap.id !== captainPosition.id) && (
                        <Marker key={cap.id || idx} position={[cap.lat, cap.lng]} icon={captainIcon}>
                            <Popup>Nearby Captain</Popup>
                        </Marker>
                    )
                ))}

                {isValidPos(destinationPosition) && (
                    <Marker position={[destinationPosition.lat, destinationPosition.lng]} icon={destinationIcon}>
                        <Popup>Destination</Popup>
                    </Marker>
                )}

                {(route && route.length > 0) ? (
                    <Polyline positions={route} color="#3b82f6" weight={5} opacity={0.8} lineJoin="round" />
                ) : (
                    isValidPos(riderPosition) && isValidPos(captainPosition) && (
                        <Polyline
                            positions={[[riderPosition.lat, riderPosition.lng], [captainPosition.lat, captainPosition.lng]]}
                            color="#3b82f6" dashArray="10, 10" weight={3} opacity={0.6}
                        />
                    )
                )}
            </MapContainer>
        </div>
    )
}

export default LiveTracking;