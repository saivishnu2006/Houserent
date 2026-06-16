const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, requireAdmin } = require('../middlewares/authMiddleware');

// Secure all routes with JWT and Admin-only assertions
router.use(verifyToken);
router.use(requireAdmin);

// Dashboard routes
router.get('/stats', adminController.getStats);
router.get('/users', adminController.getAllUsers);
router.patch('/approve-owner/:userId', adminController.approveOwner);

// Moderation overrides
router.get('/properties', adminController.getAllProperties);
router.delete('/properties/:propertyId', adminController.deleteProperty);
router.get('/bookings', adminController.getAllBookings);
router.delete('/users/:userId', adminController.deleteUser);

module.exports = router;
