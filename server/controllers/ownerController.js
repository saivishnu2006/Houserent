const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

// Add new property listing
const addProperty = async (req, res) => {
  try {
    const { 
      Title, Description, Location, RentAmount, PropertyType, FurnishingStatus, Amenities, Images, Bedrooms, Size,
      AdType, Address, OwnerContact, Amount, AdditionalDetails
    } = req.body;
    const OwnerID = req.user.UserID;

    // Validate that either custom or legacy fields are present
    const finalType = PropertyType;
    const finalAddress = Address || Location;
    const finalAmount = Amount !== undefined ? Number(Amount) : (RentAmount !== undefined ? Number(RentAmount) : 0);

    if (!finalType || !finalAddress) {
      return res.status(400).json({ message: 'Property Type and Address are required.' });
    }

    const newProperty = await Property.create({
      OwnerID,
      Title: Title || finalAddress || 'Property Listing',
      Description: AdditionalDetails || Description || 'No description',
      Location: finalAddress,
      RentAmount: finalAmount,
      PropertyType: finalType,
      AdType: AdType || 'Rent',
      Address: finalAddress,
      OwnerContact: OwnerContact || req.user.Phone || 'N/A',
      Amount: finalAmount,
      AdditionalDetails: AdditionalDetails || Description || 'No description',
      FurnishingStatus: FurnishingStatus || 'Unfurnished',
      Bedrooms: Bedrooms ? Number(Bedrooms) : 1,
      Size: Size ? Number(Size) : 500,
      Amenities: Array.isArray(Amenities) ? Amenities : [],
      Images: Array.isArray(Images) && Images.length > 0 ? Images : ['https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=800&q=80'],
      Status: 'Available'
    });

    return res.status(201).json({
      message: 'Property listed successfully.',
      property: newProperty
    });
  } catch (error) {
    console.error('[Add Property Error]:', error);
    return res.status(500).json({ message: 'Server error adding property listing.' });
  }
};

// Fetch properties owned by logged-in user
const getOwnerProperties = async (req, res) => {
  try {
    const OwnerID = req.user.UserID;
    const properties = await Property.find({ OwnerID });
    return res.status(200).json(properties);
  } catch (error) {
    console.error('[Get Owner Properties Error]:', error);
    return res.status(500).json({ message: 'Server error retrieving properties.' });
  }
};

// Update property listing
const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const OwnerID = req.user.UserID;
    
    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    // Auth check: Only owner or admin can edit
    if (property.OwnerID !== OwnerID && req.user.UserType !== 'Admin') {
      return res.status(403).json({ message: 'Unauthorized. You do not own this property.' });
    }

    const { 
      Title, Description, Location, RentAmount, PropertyType, FurnishingStatus, Amenities, Images, Status, Bedrooms, Size,
      AdType, Address, OwnerContact, Amount, AdditionalDetails
    } = req.body;
    
    const updateData = {};
    if (PropertyType) updateData.PropertyType = PropertyType;
    if (FurnishingStatus) updateData.FurnishingStatus = FurnishingStatus;
    if (Amenities) updateData.Amenities = Amenities;
    if (Images) updateData.Images = Images;
    if (Status) updateData.Status = Status;
    if (Bedrooms !== undefined) updateData.Bedrooms = Number(Bedrooms);
    if (Size !== undefined) updateData.Size = Number(Size);

    // Dynamic field update
    if (AdType) updateData.AdType = AdType;
    if (Address) {
      updateData.Address = Address;
      updateData.Location = Address;
      updateData.Title = Address;
    } else if (Location) {
      updateData.Address = Location;
      updateData.Location = Location;
      updateData.Title = Location;
    }
    
    if (OwnerContact) updateData.OwnerContact = OwnerContact;
    
    if (Amount !== undefined) {
      updateData.Amount = Number(Amount);
      updateData.RentAmount = Number(Amount);
    } else if (RentAmount !== undefined) {
      updateData.Amount = Number(RentAmount);
      updateData.RentAmount = Number(RentAmount);
    }

    if (AdditionalDetails) {
      updateData.AdditionalDetails = AdditionalDetails;
      updateData.Description = AdditionalDetails;
    } else if (Description) {
      updateData.AdditionalDetails = Description;
      updateData.Description = Description;
    }

    const updatedProperty = await Property.findByIdAndUpdate(id, updateData, { new: true });
    return res.status(200).json({
      message: 'Property listing updated successfully.',
      property: updatedProperty
    });
  } catch (error) {
    console.error('[Update Property Error]:', error);
    return res.status(500).json({ message: 'Server error updating property listing.' });
  }
};

// Delete property listing
const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;
    const OwnerID = req.user.UserID;

    const property = await Property.findById(id);
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }

    // Auth check
    if (property.OwnerID !== OwnerID && req.user.UserType !== 'Admin') {
      return res.status(403).json({ message: 'Unauthorized. You do not own this property.' });
    }

    await Property.findByIdAndDelete(id);
    return res.status(200).json({ message: 'Property listing deleted successfully.' });
  } catch (error) {
    console.error('[Delete Property Error]:', error);
    return res.status(500).json({ message: 'Server error deleting property listing.' });
  }
};

// Fetch bookings made on the owner's properties
const getOwnerBookings = async (req, res) => {
  try {
    const OwnerID = req.user.UserID;
    
    // Step 1: Find all properties listed by this owner
    const myProperties = await Property.find({ OwnerID });
    const myPropertyIds = myProperties.map(p => p.PropertyID);

    // Step 2: Find all bookings matching those properties
    const bookings = await Booking.find({ PropertyID: { $in: myPropertyIds } })
      .populate('PropertyID')
      .populate('TenantID');

    return res.status(200).json(bookings);
  } catch (error) {
    console.error('[Get Owner Bookings Error]:', error);
    return res.status(500).json({ message: 'Server error fetching bookings.' });
  }
};

// Accept or Reject an incoming Booking request
const updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params; // Booking ID
    const { status } = req.body; // 'Confirmed' or 'Cancelled' (representing Accept or Reject)
    const OwnerID = req.user.UserID;

    if (!status || !['Confirmed', 'Cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status. Use Confirmed or Cancelled.' });
    }

    const booking = await Booking.findById(id).populate('PropertyID');
    if (!booking) {
      return res.status(404).json({ message: 'Booking request not found.' });
    }

    // Auth check: Make sure booking's property belongs to this owner (or user is admin)
    const property = await Property.findById(booking.PropertyID);
    if (!property) {
      return res.status(404).json({ message: 'Property associated with this booking does not exist.' });
    }

    if (property.OwnerID !== OwnerID && req.user.UserType !== 'Admin') {
      return res.status(403).json({ message: 'Unauthorized. You do not own the property for this booking.' });
    }

    // Update booking status
    booking.Status = status;
    await booking.save();

    // If booking is Confirmed, set Property status to 'Booked'
    if (status === 'Confirmed') {
      property.Status = 'Booked';
      await property.save();
    } else if (status === 'Cancelled') {
      property.Status = 'Available';
      await property.save();
    }

    return res.status(200).json({
      message: `Booking request status updated to ${status}.`,
      booking
    });
  } catch (error) {
    console.error('[Update Booking Status Error]:', error);
    return res.status(500).json({ message: 'Server error updating booking status.' });
  }
};

module.exports = {
  addProperty,
  getOwnerProperties,
  updateProperty,
  deleteProperty,
  getOwnerBookings,
  updateBookingStatus
};
