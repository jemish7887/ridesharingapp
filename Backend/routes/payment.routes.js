const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/payment.controller');
const authMiddleware = require('../middlewares/auth.middleware');

// Khalti Payment Routes
router.post('/khalti/initiate', authMiddleware.authUser, paymentController.initiateKhaltiPayment);
router.post('/khalti/verify', authMiddleware.authUser, paymentController.verifyKhaltiPayment);

// eSewa Payment Routes
router.post('/esewa/initiate', authMiddleware.authUser, paymentController.initiateEsewaPayment);
router.get('/esewa/verify', paymentController.verifyEsewaPayment);

// Cash Payment Route
router.post('/cash', authMiddleware.authUser, paymentController.cashPayment);

// Get Payment Status
router.get('/status/:rideId', authMiddleware.authUser, paymentController.getPaymentStatus);

module.exports = router;
