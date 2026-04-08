const axios = require('axios');
const captainModel = require('../models/captain.model');

module.exports.getAddressCoordinate = async (address) => {
    try {
        const response = await axios.get('https://nominatim.openstreetmap.org/search', {
            params: {
                q: address,
                format: 'json',
                limit: 1
            },
            headers: {
                'User-Agent': 'UberCloneApp/1.0' // Required by Nominatim
            }
        });

        if (response.data && response.data.length > 0) {
            const location = response.data[0];
            return {
                ltd: parseFloat(location.lat),
                lng: parseFloat(location.lon)
            };
        } else {
            throw new Error('Unable to fetch coordinates');
        }
    } catch (error) {
        console.error(error);
        throw error;
    }
}

module.exports.getDistanceTime = async (origin, destination) => {
    if (!origin || !destination) {
        throw new Error('Origin and destination are required');
    }

    try {
        let originCoords, destCoords;

        if (typeof origin === 'string') {
            originCoords = await module.exports.getAddressCoordinate(origin);
        } else {
            originCoords = origin;
        }

        if (typeof destination === 'string') {
            destCoords = await module.exports.getAddressCoordinate(destination);
        } else {
            destCoords = destination;
        }

        if (!originCoords?.lng || !originCoords?.ltd || !destCoords?.lng || !destCoords?.ltd) {
            console.error('Invalid coordinates provided to getDistanceTime:', { originCoords, destCoords });
            throw new Error('Invalid coordinates');
        }

        const url = `http://router.project-osrm.org/route/v1/driving/${originCoords.lng},${originCoords.ltd};${destCoords.lng},${destCoords.ltd}?overview=full&geometries=geojson`;

        const response = await axios.get(url);

        if (response.data.code === 'Ok') {
            const route = response.data.routes[0];
            return {
                distance: {
                    text: (route.distance / 1000).toFixed(1) + ' km',
                    value: route.distance
                },
                duration: {
                    text: Math.round(route.duration / 60) + ' mins',
                    value: route.duration
                },
                geometry: route.geometry.coordinates.map(coord => [coord[1], coord[0]]), // Convert [lng, lat] to [lat, lng] for Leaflet
                status: 'OK'
            };
        } else {
            throw new Error('Unable to fetch distance and time');
        }

    } catch (err) {
        console.error(err);
        throw err;
    }
}

module.exports.getAutoCompleteSuggestions = async (input) => {
    if (!input) {
        throw new Error('query is required');
    }

    try {
        const response = await axios.get('https://nominatim.openstreetmap.org/search', {
            params: {
                q: input,
                format: 'json',
                limit: 5,
                addressdetails: 1
            },
            headers: {
                'User-Agent': 'UberCloneApp/1.0'
            }
        });

        if (response.data) {
            return response.data.map(place => place.display_name).filter(value => value);
        } else {
            throw new Error('Unable to fetch suggestions');
        }
    } catch (err) {
        console.error(err);
        throw err;
    }
}

module.exports.getCaptainsInTheRadius = async (ltd, lng, radius, vehicleType) => {
    // radius in km

    console.log(`Searching for captains in radius ${radius}km around:`, [lng, ltd], `with vehicleType: ${vehicleType}`);

    const query = {
        location: {
            $geoWithin: {
                $centerSphere: [[lng, ltd], radius / 6371]
            }
        },
        status: 'active'
    };

    if (vehicleType) {
        query['vehicle.vehicleType'] = vehicleType;
    }

    const captains = await captainModel.find(query);

    console.log(`Captains found in DB within radius:`, captains.length);
    return captains;
}


module.exports.getReverseGeocode = async (ltd, lng) => {
    if (!ltd || !lng) {
        throw new Error('Coordinates are required');
    }

    try {
        const response = await axios.get('https://nominatim.openstreetmap.org/reverse', {
            params: {
                format: 'json',
                lat: ltd,
                lon: lng
            },
            headers: {
                'User-Agent': 'UberCloneApp/1.0'
            }
        });

        if (response.data && response.data.display_name) {
            return response.data.display_name;
        } else {
            throw new Error('Unable to fetch address');
        }
    } catch (err) {
        console.error(err);
        throw err;
    }
}
