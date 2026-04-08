const express = require('express');
const router = express.Router();
const { body, query } = require('express-validator');
const rideController = require('../controllers/ride.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const jwt = require('jsonwebtoken');
const userModel = require('../models/user.model');
const captainModel = require('../models/captain.model');
const rideModel = require('../models/ride.model');


router.post('/create',
    authMiddleware.authUser,
    body('pickup').isString().isLength({ min: 3 }).withMessage('Invalid pickup address'),
    body('destination').isString().isLength({ min: 3 }).withMessage('Invalid destination address'),
    body('vehicleType').isString().isIn(['auto', 'car', 'moto']).withMessage('Invalid vehicle type'),
    rideController.createRide
)

router.get('/get-fare',
    authMiddleware.authUser,
    query('pickup').isString().isLength({ min: 3 }).withMessage('Invalid pickup address'),
    query('destination').isString().isLength({ min: 3 }).withMessage('Invalid destination address'),
    rideController.getFare
)

router.post('/confirm',
    authMiddleware.authCaptain,
    body('rideId').isMongoId().withMessage('Invalid ride id'),
    rideController.confirmRide
)

router.get('/start-ride',
    authMiddleware.authCaptain,
    query('rideId').isMongoId().withMessage('Invalid ride id'),
    query('otp').isString().isLength({ min: 6, max: 6 }).withMessage('Invalid OTP'),
    rideController.startRide
)

router.post('/end-ride',
    authMiddleware.authCaptain,
    body('rideId').isMongoId().withMessage('Invalid ride id'),
    rideController.endRide
)

router.post('/cancel-ride',
    authMiddleware.authUser,
    body('rideId').isMongoId().withMessage('Invalid ride id'),
    rideController.cancelRide
)

router.get('/history',
    async (req, res, next) => {
        console.log('=== [DEBUG] HIT /history ===');
        const token = req.headers.authorization?.split(' ')[1] || req.cookies.token;

        if (!token) {
            console.log('=== [DEBUG] NO TOKEN ===');
            return res.status(401).json({ message: 'Unauthorized' });
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const id = decoded._id;
            console.log('=== [DEBUG] ID FROM TOKEN:', id);

            // Try user
            const user = await userModel.findById(id);
            if (user) {
                console.log('=== [DEBUG] MATCHED USER:', user.email);
                req.user = user;
                return next();
            }

            // Try captain
            const captain = await captainModel.findById(id);
            if (captain) {
                console.log('=== [DEBUG] MATCHED CAPTAIN:', captain.email);
                req.captain = captain;
                return next();
            }

            console.log('=== [DEBUG] ID NOT FOUND IN DB ===');
            return res.status(401).json({ message: 'Unauthorized' });
        } catch (err) {
            console.error('=== [DEBUG] AUTH CRASH:', err.message);
            return res.status(401).json({ message: 'Unauthorized' });
        }
    },
    rideController.getRideHistory
)

module.exports = router;