const express = require('express');
const router = express.Router();
const ownerController = require('../controllers/ownerController');
const { verifyToken, requireOwner, requireApprovedOwner } = require('../middlewares/authMiddleware');

// Secure all owner routes using JWT and Landlord/Agent role checks
router.use(verifyToken);
router.use(requireOwner);

// Apply strict verification check - Landlords/Agents must be verified by Admin to manage listings
router.post('/properties', requireApprovedOwner, ownerController.addProperty);
router.get('/properties', ownerController.getOwnerProperties);
router.put('/properties/:id', requireApprovedOwner, ownerController.updateProperty);
router.delete('/properties/:id', requireApprovedOwner, ownerController.deleteProperty);

// Bookings management
router.get('/bookings', ownerController.getOwnerBookings);
router.patch('/bookings/:id/status', ownerController.updateBookingStatus);

module.exports = router;
