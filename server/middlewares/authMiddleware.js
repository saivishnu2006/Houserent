const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');

// Core middleware to verify JWT token and attach user to request object
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided, authorization denied.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'HOUSEHUNT_PREMIUM_SECRET_KEY_2026');

    // Retrieve full user from database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Attach to request
    req.user = user;
    next();
  } catch (error) {
    console.error('[Auth Middleware Error]:', error);
    return res.status(401).json({ message: 'Token is invalid or expired.' });
  }
};

// Check if user is an Admin
const requireAdmin = (req, res, next) => {
  if (req.user && req.user.UserType === 'Admin') {
    next();
  } else {
    return res.status(430).json({ message: 'Access denied. Administrator role required.' });
  }
};

// Check if user is an Owner (Landlord or Agent)
const requireOwner = (req, res, next) => {
  if (req.user && (req.user.UserType === 'Landlord' || req.user.UserType === 'Agent')) {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Landlord or Agent owner role required.' });
  }
};

// Check if user is a Tenant (Renter)
const requireTenant = (req, res, next) => {
  if (req.user && req.user.UserType === 'Tenant') {
    next();
  } else {
    return res.status(403).json({ message: 'Access denied. Tenant role required.' });
  }
};

// Check if Owner is verified/approved by Admin
const requireApprovedOwner = (req, res, next) => {
  if (req.user && (req.user.UserType === 'Landlord' || req.user.UserType === 'Agent')) {
    if (req.user.IsApproved) {
      next();
    } else {
      return res.status(403).json({ message: 'Access denied. Your landlord/agent account is pending Admin verification.' });
    }
  } else if (req.user && req.user.UserType === 'Admin') {
    next(); // Admin bypassed
  } else {
    return res.status(403).json({ message: 'Access denied. Approved owner or admin account required.' });
  }
};

module.exports = {
  verifyToken,
  requireAdmin,
  requireOwner,
  requireTenant,
  requireApprovedOwner
};
