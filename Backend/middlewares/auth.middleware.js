const userModel = require('../models/user.model');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const blackListTokenModel = require('../models/blackListToken.model');
const captainModel = require('../models/captain.model');  


module.exports.authUser = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    console.log('🔐 AUTH USER - Token received:', token ? 'YES' : 'NO');
    console.log('🔐 AUTH USER - Token value:', token);

    if (!token) {
        console.log('🔐 AUTH USER - No token found!');
        return res.status(401).json({ message: 'Unauthorized' });
    }


    const isBlacklisted = await blackListTokenModel.findOne({ token: token });

    if (isBlacklisted) {
        console.log('🔐 AUTH USER - Token is blacklisted!');
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try { 

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('🔐 AUTH USER - Token decoded, user ID:', decoded._id);

        const user = await userModel.findById(decoded._id)
        console.log('🔐 AUTH USER - User found in DB:', user ? 'YES' : 'NO');
        console.log('🔐 AUTH USER - User data:', user);

        req.user = user; 

        if (!user) {
            console.log('🔐 AUTH USER - User is NULL! Token valid but user not found in DB');
            return res.status(401).json({ message: 'User not found' });
        }

        console.log('🔐 AUTH USER - Auth successful, proceeding...');  
        return next();

    } catch (err) {  
        console.log('🔐 AUTH USER - Error:', err.message);
        return res.status(401).json({ message: 'Unauthorized' });
    }
}

module.exports.authCaptain = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    console.log('🔐 AUTH CAPTAIN - Token received:', token ? 'YES' : 'NO');

    if (!token) {
        console.log('🔐 AUTH CAPTAIN - No token found!');
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const isBlacklisted = await blackListTokenModel.findOne({ token: token });

    if (isBlacklisted) {
        console.log('🔐 AUTH CAPTAIN - Token is blacklisted!');
        return res.status(401).json({ message: 'Unauthorized' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log('🔐 AUTH CAPTAIN - Token decoded, captain ID:', decoded._id);

        const captain = await captainModel.findById(decoded._id)
        console.log('🔐 AUTH CAPTAIN - Captain found in DB:', captain ? 'YES' : 'NO');

        req.captain = captain;

        if (!captain) {  
            console.log('🔐 AUTH CAPTAIN - Captain is NULL!');
            return res.status(401).json({ message: 'Captain not found' });
        }

        console.log('🔐 AUTH CAPTAIN - Auth successful');
        return next()
    } catch (err) {
        console.log('🔐 AUTH CAPTAIN - Error:', err.message);
        res.status(401).json({ message: 'Unauthorized' });
    }
}
