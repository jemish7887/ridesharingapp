const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
// Note: In an actual production app, you would add an adminAuthMiddleware here.
// For this isolated implementation, we will keep it simple.

router.get('/stats', adminController.getStats);
router.get('/rides/active', adminController.getActiveRides);
router.get('/users', adminController.getAllUsers);
router.get('/captains', adminController.getAllCaptains);
router.get('/locations/live', adminController.getLiveLocations);

module.exports = router;
