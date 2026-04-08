const captainModel = require('../models/captain.model');
const captainService = require('../services/captain.service');
const blackListTokenModel = require('../models/blackListToken.model');
const { validationResult } = require('express-validator');
const OTP = require('../models/otp.model');
const { sendOTPEmail } = require('../services/emailService');
const { generateOTP, isValidOTPFormat } = require('../utils/otpUtils');

// Send OTP to email
module.exports.sendOTP = async (req, res, next) => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.status(400).json({ errors: errors.array() });
        }

        const { email, fullname } = req.body;

        // Check if captain already exists
        const isCaptainAlready = await captainModel.findOne({ email });
        if (isCaptainAlready) {
            return res.status(400).json({ message: 'Captain already exists with this email' });
        }

        // Generate OTP
        const otp = generateOTP();

        // Delete any existing OTPs for this email
        await OTP.deleteMany({ email });

        // Save new OTP
        await OTP.create({ email, otp });

        // Send OTP via email
        await sendOTPEmail(email, otp, fullname.firstname);

        res.status(200).json({
            message: 'OTP sent successfully to your email',
            email
        });

    } catch (error) {
        console.error('Error in sendOTP:', error);
        res.status(500).json({ message: 'Failed to send OTP. Please try again.' });
    }
};

// Verify OTP and Register Captain
module.exports.verifyOTPAndRegister = async (req, res, next) => {
    try {
        console.log('=== VERIFY OTP DEBUG ===');
        console.log('Body received:', JSON.stringify(req.body, null, 2));
        
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            console.log('VALIDATION ERRORS:', JSON.stringify(errors.array(), null, 2));
            return res.status(400).json({ errors: errors.array() });
        }

        console.log('Validation passed!');
        const { fullname, email, password, vehicle, otp,phone } = req.body;

        // Validate OTP format
        if (!isValidOTPFormat(otp)) {
            return res.status(400).json({ message: 'Invalid OTP format' });
        }

        // Find OTP in database
        const otpRecord = await OTP.findOne({ email, otp });

        if (!otpRecord) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Check if captain already exists (double check)
        const isCaptainAlready = await captainModel.findOne({ email });
        if (isCaptainAlready) {
            return res.status(400).json({ message: 'Captain already exists' });
        }

        // Hash password
        const hashedPassword = await captainModel.hashPassword(password);

        // Create captain
        const captain = await captainService.createCaptain({
            firstname: fullname.firstname,
            lastname: fullname.lastname,
            email,
            password: hashedPassword,
            color: vehicle.color,
            plate: vehicle.plate,
            capacity: vehicle.capacity,
            vehicleType: vehicle.vehicleType,
            phone
        });

        // Generate token
        const token = captain.generateAuthToken();

        // Delete used OTP
        await OTP.deleteOne({ email, otp });

        res.status(201).json({ token, captain });

    } catch (error) {
        console.error('Error in verifyOTPAndRegister:', error);
        res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
};


module.exports.registerCaptain = async (req, res, next) => {

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { fullname, email, password, vehicle } = req.body;

    const isCaptainAlreadyExist = await captainModel.findOne({ email });

    if (isCaptainAlreadyExist) {
        return res.status(400).json({ message: 'Captain already exist' });
    }


    const hashedPassword = await captainModel.hashPassword(password);

    const captain = await captainService.createCaptain({
        firstname: fullname.firstname,
        lastname: fullname.lastname,
        email,
        password: hashedPassword,
        color: vehicle.color,
        plate: vehicle.plate,
        capacity: vehicle.capacity,
        vehicleType: vehicle.vehicleType
    });

    const token = captain.generateAuthToken();

    res.status(201).json({ token, captain });

}

module.exports.loginCaptain = async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    const captain = await captainModel.findOne({ email }).select('+password');

    if (!captain) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isMatch = await captain.comparePassword(password);

    if (!isMatch) {
        return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = captain.generateAuthToken();

    res.cookie('token', token);

    res.status(200).json({ token, captain });
}

module.exports.getCaptainProfile = async (req, res, next) => {
    res.status(200).json({ captain: req.captain });
}

module.exports.logoutCaptain = async (req, res, next) => {
    const token = req.cookies.token || req.headers.authorization?.split(' ')[1];

    await blackListTokenModel.create({ token });

    res.clearCookie('token');

    res.status(200).json({ message: 'Logout successfully' });
}