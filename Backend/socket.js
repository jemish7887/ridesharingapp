const socketIo = require('socket.io');
const userModel = require('./models/user.model');
const captainModel = require('./models/captain.model');
const rideModel = require('./models/ride.model');

let io;

function initializeSocket(server) {
    io = socketIo(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`Client connected: ${socket.id}`);

        socket.on('join', async (data) => {
            const { userId, userType } = data;
            if (userType === 'user') {
                await userModel.findByIdAndUpdate(userId, { socketId: socket.id });
                console.log(`User ${userId} joined with socket ${socket.id}`);
            } else if (userType === 'captain') {
                await captainModel.findByIdAndUpdate(userId, { socketId: socket.id });
                console.log(`Captain ${userId} joined with socket ${socket.id}`);
            }
        });

        socket.on('update-location-captain', async (data) => {
            const { userId, location } = data;

            if (!location || !location.ltd || !location.lng) {
                return socket.emit('error', { message: 'Invalid location data' });
            }

            await captainModel.findByIdAndUpdate(userId, {
                location: {
                    type: 'Point',
                    coordinates: [location.lng, location.ltd]
                },
                status: 'active'
            });

            // BROADCAST TO NEARBY USERS
            const nearbyUsers = await userModel.find({
                location: {
                    $near: {
                        $geometry: { type: 'Point', coordinates: [location.lng, location.ltd] },
                        $maxDistance: 5000
                    }
                }
            });

            nearbyUsers.forEach(user => {
                if (user.socketId) {
                    io.to(user.socketId).emit('update-location-captain', { userId, location });
                }
            });

            // PRIVATE LINE: notify assigned user on active ride
            const ride = await rideModel.findOne({
                captain: userId,
                status: { $in: ['accepted', 'ongoing'] }
            }).populate('user');

            if (ride && ride.user && ride.user.socketId) {
                io.to(ride.user.socketId).emit('update-location-captain', { userId, location });
            }
        });

        socket.on('update-location-user', async (data) => {
            const { userId, location } = data;

            if (!location || !location.ltd || !location.lng) {
                return socket.emit('error', { message: 'Invalid location data' });
            }

            await userModel.findByIdAndUpdate(userId, {
                location: {
                    type: 'Point',
                    coordinates: [location.lng, location.ltd]
                }
            });

            // Find most recent ride for this user
            const ride = await rideModel.findOne({
                user: userId
            }).sort({ createdAt: -1 }).populate('captain');

            // Only broadcast if the most recent ride is ACTIVE
            if (ride && ['pending', 'accepted', 'ongoing'].includes(ride.status)) {
                if (ride.captain) {
                    const currentCaptain = await captainModel.findById(ride.captain._id);
                    if (currentCaptain && currentCaptain.socketId) {
                        console.log(`[SOCKET DEBUG] Sending user location to Captain: ${currentCaptain.fullname.firstname}`);
                        io.to(currentCaptain.socketId).emit('update-location-user', { userId, location });
                    }
                }
            } else {
                console.log(`[SOCKET DEBUG] No active ride found for user ${userId}`);
            }
        });

        socket.on('disconnect', () => {
            console.log(`Client disconnected: ${socket.id}`);
        });

        socket.on('send-message', async (data) => {
            const { receiverId, receiverType, message } = data;
            let receiver;

            if (receiverType === 'user') {
                receiver = await userModel.findById(receiverId);
            } else if (receiverType === 'captain') {
                receiver = await captainModel.findById(receiverId);
            }

            if (receiver && receiver.socketId) {
                io.to(receiver.socketId).emit('receive-message', {
                    senderId: socket.id,
                    message
                });
            }
        });
    });
}

const sendMessageToSocketId = (socketId, messageObject) => {
    console.log('========================================');
    console.log('📤 SENDING SOCKET MESSAGE');
    console.log('Target SocketID:', socketId);
    console.log('Event:', messageObject.event);
    console.log('Data:', messageObject.data);
    console.log('IO Initialized:', !!io);
    console.log('========================================');

    if (io) {
        io.to(socketId).emit(messageObject.event, messageObject.data);
        console.log('✅ Message sent successfully');
    } else {
        console.log('❌ Socket.io not initialized.');
    }
}

module.exports = { initializeSocket, sendMessageToSocketId };