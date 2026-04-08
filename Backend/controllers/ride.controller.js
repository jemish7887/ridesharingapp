const rideService = require('../services/ride.service');
const { validationResult } = require('express-validator');
const mapService = require('../services/maps.service');
const { sendMessageToSocketId } = require('../socket');
const rideModel = require('../models/ride.model');
const captainModel = require('../models/captain.model');


function getDistance(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c;
    return d;
}

function deg2rad(deg) {
    return deg * (Math.PI / 180)
}

module.exports.createRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { userId, pickup, destination, vehicleType } = req.body;

    try {
        const ride = await rideService.createRide({ user: req.user._id, pickup, destination, vehicleType });

        const pickupCoordinates = await mapService.getAddressCoordinate(pickup);
        console.log('--- RIDE MATCHING DEBUG ---');
        console.log('User Pickup:', pickup);
        console.log('User Coordinates:', pickupCoordinates);

        const allActiveCaptains = await captainModel.find({ status: 'active' });
        console.log('Total Active Captains in DB:', allActiveCaptains.length);

        allActiveCaptains.forEach(c => {
            const dist = getDistance(pickupCoordinates.ltd, pickupCoordinates.lng, c.location.coordinates[1], c.location.coordinates[0]);
            console.log(`Captain ${c.fullname.firstname}: Status=${c.status}, Vehicle=${c.vehicle.vehicleType}, Distance=${dist.toFixed(2)}km, Coords=[${c.location.coordinates}]`);
        });

        const captainsInRadius = await mapService.getCaptainsInTheRadius(pickupCoordinates.ltd, pickupCoordinates.lng, 5, vehicleType);
        console.log('Captains matched by Geospatial Query (5km):', captainsInRadius.length);

        const rideWithUser = await rideModel.findOne({ _id: ride._id }).populate('user');

        captainsInRadius.map(captain => {
            console.log('NOTIFYING CAPTAIN:', captain.fullname.firstname, 'SocketID:', captain.socketId);
            sendMessageToSocketId(captain.socketId, {
                event: 'new-ride',
                data: rideWithUser
            });
        });

        return res.status(201).json(ride);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: err.message });
    }
}

module.exports.getFare = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { pickup, destination } = req.query;

    try {
        const fare = await rideService.getFare(pickup, destination);
        return res.status(200).json(fare);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.confirmRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.confirmRide({ rideId, captain: req.captain });

        // Notify the rider
        sendMessageToSocketId(ride.user.socketId, {
            event: 'ride-confirmed',
            data: ride
        })

        // ✅ Notify ALL other active captains so they dismiss the popup
        const allActiveCaptains = await captainModel.find({
            status: 'active',
            _id: { $ne: req.captain._id } // exclude the captain who accepted
        });

        allActiveCaptains.forEach(captain => {
            if (captain.socketId) {
                sendMessageToSocketId(captain.socketId, {
                    event: 'ride-confirmed',
                    data: { _id: rideId }
                });
            }
        });

        console.log(`✅ ride-confirmed sent to rider + ${allActiveCaptains.length} other captains`);

        return res.status(200).json(ride);
    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: err.message });
    }
}

module.exports.startRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId, otp } = req.query;

    try {
        const ride = await rideService.startRide({ rideId, otp, captain: req.captain });

        console.log(ride);

        sendMessageToSocketId(ride.user.socketId, {
            event: 'ride-started',
            data: ride
        })

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.endRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideService.endRide({ rideId, captain: req.captain });

        // Notify User
        if (ride.user.socketId) {
            sendMessageToSocketId(ride.user.socketId, {
                event: 'ride-ended',
                data: ride
            })
        }

        // Notify Captain
        if (ride.captain.socketId) {
            sendMessageToSocketId(ride.captain.socketId, {
                event: 'ride-ended',
                data: ride
            })
        }

        return res.status(200).json(ride);
    } catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

module.exports.cancelRide = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { rideId } = req.body;

    try {
        const ride = await rideModel.findById(rideId).populate('captain').populate('user');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        if (ride.user._id.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Unauthorized' });
        }

        if (ride.status !== 'pending' && ride.status !== 'accepted') {
            return res.status(400).json({ message: 'Cannot cancel ride in current status' });
        }

        ride.status = 'cancelled';
        await ride.save();

        console.log('🚫 RIDE CANCELLED - Notifying captain...');
        console.log('Captain:', ride.captain?.fullname?.firstname);
        console.log('Captain SocketID:', ride.captain?.socketId);

        if (ride.captain && ride.captain.socketId) {
            // Ride was accepted — notify the assigned captain
            sendMessageToSocketId(ride.captain.socketId, {
                event: 'ride-cancelled',
                data: ride
            });
            console.log('✅ Cancellation notification sent to assigned captain');
        } else {
            // Ride was still pending — notify ALL active captains to dismiss RidePopUp
            console.log('⚠️ Ride was pending, notifying all active captains...');
            const allActiveCaptains = await captainModel.find({ status: 'active' });
            allActiveCaptains.forEach(captain => {
                if (captain.socketId) {
                    sendMessageToSocketId(captain.socketId, {
                        event: 'ride-cancelled',
                        data: ride
                    });
                }
            });
            console.log(`✅ Cancellation sent to ${allActiveCaptains.length} active captains`);
        }

        return res.status(200).json({ message: 'Ride cancelled successfully', ride });
    } catch (err) {
        console.error('Error cancelling ride:', err);
        return res.status(500).json({ message: err.message });
    }
}

module.exports.getRideHistory = async (req, res) => {
    console.log('--- GET RIDE HISTORY DEBUG ---');
    try {
        const userId = req.user?._id || req.captain?._id;
        const role = req.user ? 'user' : 'captain';

        console.log(`Request by ${role}: ${userId}`);

        if (!userId) {
            console.log('❌ Error: Unauthorized - No user/captain found in request');
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const rides = await rideService.getRideHistory({ userId, role });

        console.log(`✅ Success: Found ${rides.length} past rides`);
        return res.status(200).json(rides);
    } catch (err) {
        console.error('❌ Error in getRideHistory:', err.message);
        return res.status(500).json({ message: err.message });
    }
}