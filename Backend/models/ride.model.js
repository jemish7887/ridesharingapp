const mongoose = require('mongoose');


const rideSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'user',
        required: true
    },
    captain: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'captain',
    },
    pickup: {
        type: String,
        required: true,
    },
    destination: {
        type: String,
        required: true,
    },
    fare: {
        type: Number,
        required: true,
    },

    status: {
        type: String,
        enum: ['pending', 'accepted', "ongoing", 'completed', 'cancelled'],
        default: 'pending',
    },

    duration: {
        type: Number,
    }, // in seconds

    distance: {
        type: Number,
    }, // in meters

    paymentID: {
        type: String,
    },
    orderId: {
        type: String,
    },
    signature: {
        type: String,
    },

    otp: {
        type: String,
        select: false,
        required: true,
    },

    // Payment fields
    paymentStatus: {
        type: String,
        enum: ['pending', 'completed', 'failed'],
        default: 'pending'
    },
    paymentMethod: {
        type: String,
        enum: ['khalti', 'esewa', 'cash'],
    },
    payment: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'payment'
    },

    vehicleType: {
        type: String,
        enum: ['car', 'moto', 'auto'],
    },
    destinationCoords: {
        ltd: {
            type: Number,
            required: true
        },
        lng: {
            type: Number,
            required: true
        }
    },
    pickupCoords: {
        ltd: {
            type: Number
        },
        lng: {
            type: Number
        }
    },
    route: {
        type: [[Number]], // Array of [lat, lng] pairs
    }
}, { timestamps: true })

module.exports = mongoose.model('ride', rideSchema); 