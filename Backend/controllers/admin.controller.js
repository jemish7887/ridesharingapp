const userModel = require('../models/user.model');
const captainModel = require('../models/captain.model');
const rideModel = require('../models/ride.model');

module.exports.getStats = async (req, res) => {
    try {
        const [userCount, captainCount, rideCount, rides] = await Promise.all([
            userModel.countDocuments(),
            captainModel.countDocuments(),
            rideModel.countDocuments(),
            rideModel.find({ status: 'completed' }).sort({ createdAt: -1 })
        ]);

        const totalEarnings = rides.reduce((acc, ride) => acc + ride.fare, 0);

        res.status(200).json({
            users: userCount,
            captains: captainCount,
            rides: rideCount,
            earnings: totalEarnings
        });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getActiveRides = async (req, res) => {
    try {
        const activeRides = await rideModel.find({
            status: { $in: ['accepted', 'ongoing', 'pending'] }
        }).populate('user').populate('captain').sort({ createdAt: -1 });

        res.status(200).json(activeRides);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getAllUsers = async (req, res) => {
    try {
        const users = await userModel.find().select('-password');
        res.status(200).json(users);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getAllCaptains = async (req, res) => {
    try {
        const captains = await captainModel.find().select('-password');
        res.status(200).json(captains);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports.getLiveLocations = async (req, res) => {
    try {
        const [captains, rides] = await Promise.all([
            captainModel.find({ status: 'active' }).select('fullname location vehicle'),
            rideModel.find({ status: { $in: ['accepted', 'ongoing', 'pending'] } })
                .select('pickup destination status pickupCoords destinationCoords captain user')
                .populate('captain', 'fullname location')
                .populate('user', 'fullname')
        ]);

        res.status(200).json({ captains, rides });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};
