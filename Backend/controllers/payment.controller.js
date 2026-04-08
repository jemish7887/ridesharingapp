const Payment = require('../models/payment.model');
const rideModel = require('../models/ride.model');
const khaltiService = require('../services/khaltiService');
const esewaService = require('../services/esewaService');

// Initiate Khalti Payment
module.exports.initiateKhaltiPayment = async (req, res) => {
    try {
        const { rideId } = req.body;

        // Get ride details
        const ride = await rideModel.findById(rideId).populate('user captain');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Allow payment for completed or ongoing rides (removed strict status check)
        if (!ride.status || (ride.status !== 'completed' && ride.status !== 'ongoing' && ride.status !== 'started')) {
            return res.status(400).json({ message: 'Ride is not available for payment' });
        }

        // Create payment record
        const payment = await Payment.create({
            ride: rideId,
            user: ride.user._id,
            captain: ride.captain._id,
            amount: ride.fare,
            method: 'khalti',
            status: 'pending'
        });

        // Initiate Khalti payment
        const returnUrl = `${process.env.FRONTEND_URL}/payment/khalti/verify`;
        const websiteUrl = process.env.FRONTEND_URL || 'http://localhost:5173';

        const result = await khaltiService.initiatePayment(
            ride.fare,
            payment._id.toString(),
            `Ride Payment - ${ride._id}`,
            returnUrl,
            websiteUrl
        );

        if (result.success) {
            res.status(200).json({
                success: true,
                paymentId: payment._id,
                paymentUrl: result.data.payment_url,
                pidx: result.data.pidx
            });
        } else {
            payment.status = 'failed';
            await payment.save();
            res.status(400).json({ message: result.error });
        }

    } catch (error) {
        console.error('Khalti initiate error:', error);
        res.status(500).json({ message: 'Failed to initiate payment' });
    }
};

// Verify Khalti Payment
module.exports.verifyKhaltiPayment = async (req, res) => {
    try {
        const { pidx, paymentId } = req.body;

        const payment = await Payment.findById(paymentId);

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Verify payment with Khalti
        const result = await khaltiService.verifyPayment(pidx);

        if (result.success && result.data.status === 'Completed') {
            // Update payment status
            payment.status = 'completed';
            payment.transactionId = result.data.transaction_id;
            payment.paymentDetails = result.data;
            await payment.save();

            // Update ride payment status
            await rideModel.findByIdAndUpdate(payment.ride, {
                paymentStatus: 'completed',
                paymentMethod: 'khalti',
                payment: payment._id
            });

            res.status(200).json({
                success: true,
                message: 'Payment verified successfully',
                payment
            });
        } else {
            payment.status = 'failed';
            await payment.save();
            res.status(400).json({ message: 'Payment verification failed' });
        }

    } catch (error) {
        console.error('Khalti verify error:', error);
        res.status(500).json({ message: 'Failed to verify payment' });
    }
};

// Initiate eSewa Payment
module.exports.initiateEsewaPayment = async (req, res) => {
    try {
        const { rideId } = req.body;

        // Get ride details
        const ride = await rideModel.findById(rideId).populate('user captain');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Allow payment for completed or ongoing rides (removed strict status check)
        if (!ride.status || (ride.status !== 'completed' && ride.status !== 'ongoing' && ride.status !== 'started')) {
            return res.status(400).json({ message: 'Ride is not available for payment' });
        }

        // Create payment record
        const payment = await Payment.create({
            ride: rideId,
            user: ride.user._id,
            captain: ride.captain._id,
            amount: ride.fare,
            method: 'esewa',
            status: 'pending'
        });

        // Generate eSewa payment form
        const successUrl = `${process.env.FRONTEND_URL}/payment/esewa/success`;
        const failureUrl = `${process.env.FRONTEND_URL}/payment/esewa/failure`;
        const productCode = process.env.ESEWA_MERCHANT_ID || 'EPAYTEST';

        const result = esewaService.initiatePayment(
            ride.fare,
            payment._id.toString(),
            productCode,
            successUrl,
            failureUrl
        );

        if (result.success) {
            res.status(200).json({
                success: true,
                paymentId: payment._id,
                ...result.data
            });
        } else {
            payment.status = 'failed';
            await payment.save();
            res.status(400).json({ message: result.error });
        }

    } catch (error) {
        console.error('eSewa initiate error:', error);
        res.status(500).json({ message: 'Failed to initiate payment' });
    }
};

// Verify eSewa Payment
module.exports.verifyEsewaPayment = async (req, res) => {
    try {
        const { transaction_uuid } = req.query;

        const payment = await Payment.findById(transaction_uuid);

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        // Verify payment with eSewa
        const result = await esewaService.verifyPayment(transaction_uuid);

        if (result.success) {
            // Update payment status
            payment.status = 'completed';
            payment.transactionId = result.data.transaction_code;
            payment.paymentDetails = result.data;
            await payment.save();

            // Update ride payment status
            await rideModel.findByIdAndUpdate(payment.ride, {
                paymentStatus: 'completed',
                paymentMethod: 'esewa',
                payment: payment._id
            });

            res.status(200).json({
                success: true,
                message: 'Payment verified successfully',
                payment
            });
        } else {
            payment.status = 'failed';
            await payment.save();
            res.status(400).json({ message: 'Payment verification failed' });
        }

    } catch (error) {
        console.error('eSewa verify error:', error);
        res.status(500).json({ message: 'Failed to verify payment' });
    }
};

// Cash Payment
module.exports.cashPayment = async (req, res) => {
    try {
        const { rideId } = req.body;

        // Get ride details
        const ride = await rideModel.findById(rideId).populate('user captain');

        if (!ride) {
            return res.status(404).json({ message: 'Ride not found' });
        }

        // Allow payment for completed or ongoing rides
        if (!ride.status || (ride.status !== 'completed' && ride.status !== 'ongoing' && ride.status !== 'started')) {
            return res.status(400).json({ message: 'Ride is not available for payment' });
        }

        // Create payment record
        const payment = await Payment.create({
            ride: rideId,
            user: ride.user._id,
            captain: ride.captain._id,
            amount: ride.fare,
            method: 'cash',
            status: 'completed'
        });

        // Update ride payment status
        await rideModel.findByIdAndUpdate(rideId, {
            paymentStatus: 'completed',
            paymentMethod: 'cash',
            payment: payment._id
        });

        res.status(200).json({
            success: true,
            message: 'Cash payment recorded successfully',
            payment
        });

    } catch (error) {
        console.error('Cash payment error:', error);
        res.status(500).json({ message: 'Failed to record cash payment' });
    }
};

// Get Payment Status
module.exports.getPaymentStatus = async (req, res) => {
    try {
        const { rideId } = req.params;

        const payment = await Payment.findOne({ ride: rideId });

        if (!payment) {
            return res.status(404).json({ message: 'Payment not found' });
        }

        res.status(200).json({ payment });

    } catch (error) {
        console.error('Get payment status error:', error);
        res.status(500).json({ message: 'Failed to get payment status' });
    }
};