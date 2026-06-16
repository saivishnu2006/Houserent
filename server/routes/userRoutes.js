const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { verifyToken, requireTenant } = require('../middlewares/authMiddleware');

// Public authentication routes
router.post('/register', userController.register);
router.post('/login', userController.login);

// Protected profile route
router.get('/profile', verifyToken, userController.getProfile);

// Public / general browsing routes
router.get('/properties', userController.browseProperties);
router.get('/properties/:id', userController.getPropertyDetails);

// Protected Renter bookings routes
router.post('/bookings', verifyToken, requireTenant, userController.bookProperty);
router.get('/bookings/my-bookings', verifyToken, requireTenant, userController.getRenterBookings);

// Protected Renter Saved Searches routes
router.post('/saved-searches', verifyToken, requireTenant, userController.saveSearch);
router.get('/saved-searches', verifyToken, requireTenant, userController.getSavedSearches);
router.delete('/saved-searches/:searchId', verifyToken, requireTenant, userController.deleteSavedSearch);

// Protected Unified Direct Messaging/Chat routes
router.post('/messages', verifyToken, userController.sendMessage);
router.get('/messages/conversations', verifyToken, userController.getConversations);
router.get('/messages/chat/:otherUserId/:propertyId', verifyToken, userController.getChatHistory);

module.exports = router;
