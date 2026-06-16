const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({});
    // Exclude password in response
    const usersList = users.map(u => {
      const userObj = { ...u };
      delete userObj.Password;
      return userObj;
    });
    return res.status(200).json(usersList);
  } catch (error) {
    console.error('[Admin Get All Users Error]:', error);
    return res.status(500).json({ message: 'Server error fetching all users.' });
  }
};

// Approve an owner (Landlord or Agent)
const approveOwner = async (req, res) => {
  try {
    const { userId } = req.params;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    if (user.UserType !== 'Landlord' && user.UserType !== 'Agent') {
      return res.status(400).json({ message: 'Only Landlord or Agent accounts can be approved.' });
    }

    user.IsApproved = true;
    await user.save();

    return res.status(200).json({
      message: `Account of ${user.Name} (${user.UserType}) has been verified and approved successfully.`,
      user: {
        UserID: user.UserID,
        Name: user.Name,
        UserType: user.UserType,
        IsApproved: user.IsApproved
      }
    });
  } catch (error) {
    console.error('[Admin Approve Owner Error]:', error);
    return res.status(500).json({ message: 'Server error approving owner.' });
  }
};

// Get all properties globally
const getAllProperties = async (req, res) => {
  try {
    const properties = await Property.find({}).populate('OwnerID');
    return res.status(200).json(properties);
  } catch (error) {
    console.error('[Admin Get All Properties Error]:', error);
    return res.status(500).json({ message: 'Server error fetching properties.' });
  }
};

// Get all bookings globally
const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({})
      .populate('PropertyID')
      .populate('TenantID');
    return res.status(200).json(bookings);
  } catch (error) {
    console.error('[Admin Get All Bookings Error]:', error);
    return res.status(500).json({ message: 'Server error fetching bookings.' });
  }
};

// Admin metrics and stats
const getStats = async (req, res) => {
  try {
    const users = await User.find({});
    const properties = await Property.find({});
    const bookings = await Booking.find({});

    const totalUsers = users.length;
    const totalTenants = users.filter(u => u.UserType === 'Tenant').length;
    const totalOwners = users.filter(u => u.UserType === 'Landlord' || u.UserType === 'Agent').length;
    const approvedOwners = users.filter(u => (u.UserType === 'Landlord' || u.UserType === 'Agent') && u.IsApproved).length;
    const pendingOwners = totalOwners - approvedOwners;

    const totalProperties = properties.length;
    const availableProperties = properties.filter(p => p.Status === 'Available').length;
    const bookedProperties = totalProperties - availableProperties;

    const totalBookings = bookings.length;
    const pendingBookings = bookings.filter(b => b.Status === 'Pending').length;
    const confirmedBookings = bookings.filter(b => b.Status === 'Confirmed').length;
    const cancelledBookings = bookings.filter(b => b.Status === 'Cancelled').length;

    return res.status(200).json({
      metrics: {
        totalUsers,
        totalTenants,
        totalOwners,
        approvedOwners,
        pendingOwners,
        totalProperties,
        availableProperties,
        bookedProperties,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        cancelledBookings
      }
    });
  } catch (error) {
    console.error('[Admin Get Stats Error]:', error);
    return res.status(500).json({ message: 'Server error retrieving metrics.' });
  }
};

// Delete a user
const deleteUser = async (req, res) => {
  try {
    const { userId } = req.params;
    const deletedUser = await User.findByIdAndDelete(userId);
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json({ message: 'User deleted successfully from system.' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting user.' });
  }
};

// Delete a property listing
const deleteProperty = async (req, res) => {
  try {
    const { propertyId } = req.params;
    const deletedProperty = await Property.findByIdAndDelete(propertyId);
    if (!deletedProperty) {
      return res.status(404).json({ message: 'Property not found.' });
    }
    return res.status(200).json({ message: 'Property listing deleted successfully.' });
  } catch (error) {
    return res.status(500).json({ message: 'Error deleting property.' });
  }
};

module.exports = {
  getAllUsers,
  approveOwner,
  getAllProperties,
  getAllBookings,
  getStats,
  deleteUser,
  deleteProperty
};
