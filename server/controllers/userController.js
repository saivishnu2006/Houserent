const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/UserSchema');
const Property = require('../models/PropertySchema');
const Booking = require('../models/BookingSchema');

// Register User
const register = async (req, res) => {
  try {
    const { Name, Email, Phone, Password, UserType, CurrentLocation, ProfileImage } = req.body;
    
    if (!Name || !Email || !Phone || !Password || !UserType) {
      return res.status(400).json({ message: 'All mandatory fields (Name, Email, Phone, Password, UserType) are required.' });
    }

    // Check duplicate
    const existingUser = await User.findOne({ Email });
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(Password, salt);

    // Auto-approve Tenants. Owners (Landlords/Agents) require Admin approval.
    const isApproved = UserType === 'Tenant' || UserType === 'Admin';

    const newUser = await User.create({
      Name,
      Email,
      Phone,
      Password: hashedPassword,
      UserType,
      ProfileImage: ProfileImage || '',
      CurrentLocation: CurrentLocation || '',
      IsApproved: isApproved
    });

    return res.status(201).json({
      message: UserType === 'Tenant' 
        ? 'Tenant registered successfully.' 
        : 'Owner account registered successfully. Awaiting Admin verification.',
      user: {
        UserID: newUser.UserID,
        Name: newUser.Name,
        Email: newUser.Email,
        UserType: newUser.UserType,
        IsApproved: newUser.IsApproved
      }
    });
  } catch (error) {
    console.error('[Signup Controller Error]:', error);
    return res.status(500).json({ message: 'Server registration error.' });
  }
};

// Login User
const login = async (req, res) => {
  try {
    const { Email, Password } = req.body;

    if (!Email || !Password) {
      return res.status(400).json({ message: 'Email and Password are required.' });
    }

    const user = await User.findOne({ Email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    const isMatch = await bcrypt.compare(Password, user.Password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials.' });
    }

    // Generate JWT
    const token = jwt.sign(
      { id: user.UserID, role: user.UserType },
      process.env.JWT_SECRET || 'HOUSEHUNT_PREMIUM_SECRET_KEY_2026',
      { expiresIn: '7d' }
    );

    return res.status(200).json({
      message: 'Logged in successfully.',
      token,
      user: {
        UserID: user.UserID,
        Name: user.Name,
        Email: user.Email,
        UserType: user.UserType,
        IsApproved: user.IsApproved
      }
    });
  } catch (error) {
    console.error('[Login Controller Error]:', error);
    return res.status(500).json({ message: 'Server login error.' });
  }
};

// Get User Profile details
const getProfile = async (req, res) => {
  try {
    const user = { ...req.user };
    delete user.Password;
    return res.status(200).json(user);
  } catch (error) {
    return res.status(500).json({ message: 'Server error retrieving profile.' });
  }
};

// Browse approved Properties with search filters
const browseProperties = async (req, res) => {
  try {
    const { location, minPrice, maxPrice, type, adType, amenities, bedrooms, minSize, maxSize } = req.query;
    const filter = {};

    // Only show properties from owners who are verified/approved (or Admin)
    const approvedOwners = await User.find({ IsApproved: true });
    const approvedOwnerIds = approvedOwners.map(u => u.UserID);

    filter.OwnerID = { $in: approvedOwnerIds };

    // Apply location filter (case-insensitive regular expression)
    if (location) {
      filter.Location = { $regex: location, $options: 'i' };
    }

    // Apply type filter
    if (type && type !== 'All') {
      filter.PropertyType = type;
    }

    // Apply adType filter
    if (adType && adType !== 'All') {
      filter.AdType = adType;
    }

    // Apply price bounds
    if (minPrice || maxPrice) {
      filter.RentAmount = {};
      if (minPrice) filter.RentAmount.$gte = Number(minPrice);
      if (maxPrice) filter.RentAmount.$lte = Number(maxPrice);
    }

    // Apply bedrooms filter
    if (bedrooms && bedrooms !== 'All') {
      filter.Bedrooms = Number(bedrooms);
    }

    // Apply size bounds
    if (minSize || maxSize) {
      filter.Size = {};
      if (minSize) filter.Size.$gte = Number(minSize);
      if (maxSize) filter.Size.$lte = Number(maxSize);
    }

    // Fetch listings
    let properties = await Property.find(filter).populate('OwnerID');

    // Filter by amenities arrays on server if supplied (as array of strings)
    if (amenities) {
      const amenitiesList = Array.isArray(amenities) ? amenities : [amenities];
      properties = properties.filter(p => {
        const propAmenities = p.Amenities || [];
        return amenitiesList.every(a => 
          propAmenities.some(pa => pa.toLowerCase().includes(a.toLowerCase()))
        );
      });
    }

    return res.status(200).json(properties);
  } catch (error) {
    console.error('[Browse Properties Error]:', error);
    return res.status(500).json({ message: 'Server error fetching listings.' });
  }
};

// Get Info - Fetch specific Property details and populate owner info
const getPropertyDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const property = await Property.findById(id).populate('OwnerID');
    if (!property) {
      return res.status(404).json({ message: 'Property listing not found.' });
    }
    return res.status(200).json(property);
  } catch (error) {
    console.error('[Get Property details Error]:', error);
    return res.status(500).json({ message: 'Server error fetching property details.' });
  }
};

// Book property listing (Renter)
const bookProperty = async (req, res) => {
  try {
    const { PropertyID, StartDate, EndDate } = req.body;
    const TenantID = req.user.UserID;

    if (!PropertyID || !StartDate || !EndDate) {
      return res.status(400).json({ message: 'PropertyID, StartDate, and EndDate are required.' });
    }

    // Check if property exists
    const property = await Property.findById(PropertyID);
    if (!property) {
      return res.status(404).json({ message: 'Property does not exist.' });
    }

    if (property.Status === 'Booked') {
      return res.status(400).json({ message: 'This property has already been booked.' });
    }

    // Create booking in "Pending" state
    const booking = await Booking.create({
      PropertyID,
      TenantID,
      StartDate,
      EndDate,
      Status: 'Pending'
    });

    return res.status(201).json({
      message: 'Booking request sent successfully. Pending landlord confirmation.',
      booking
    });
  } catch (error) {
    console.error('[Book Property Error]:', error);
    return res.status(500).json({ message: 'Server error creating booking.' });
  }
};

// Get renter booking list
const getRenterBookings = async (req, res) => {
  try {
    const TenantID = req.user.UserID;
    const bookings = await Booking.find({ TenantID })
      .populate('PropertyID');
      
    return res.status(200).json(bookings);
  } catch (error) {
    console.error('[Get Renter Bookings Error]:', error);
    return res.status(500).json({ message: 'Server error fetching bookings.' });
  }
};

// Save a search criteria
const saveSearch = async (req, res) => {
  try {
    const { Name, Filters } = req.body;
    const userId = req.user.UserID;

    if (!Name || !Filters) {
      return res.status(400).json({ message: 'Search Name and Filters are required.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const savedSearches = user.SavedSearches || [];
    const newSearch = {
      searchId: require('crypto').randomBytes(8).toString('hex'),
      Name,
      Filters,
      CreatedAt: new Date().toISOString()
    };

    savedSearches.push(newSearch);
    user.SavedSearches = savedSearches;
    await user.save();

    return res.status(201).json({ message: 'Search criteria saved successfully.', savedSearch: newSearch });
  } catch (error) {
    console.error('[Save Search Error]:', error);
    return res.status(500).json({ message: 'Server error saving search.' });
  }
};

// Retrieve saved searches
const getSavedSearches = async (req, res) => {
  try {
    const userId = req.user.UserID;
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    return res.status(200).json(user.SavedSearches || []);
  } catch (error) {
    console.error('[Get Saved Searches Error]:', error);
    return res.status(500).json({ message: 'Server error retrieving saved searches.' });
  }
};

// Delete a saved search criteria
const deleteSavedSearch = async (req, res) => {
  try {
    const { searchId } = req.params;
    const userId = req.user.UserID;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    let savedSearches = user.SavedSearches || [];
    savedSearches = savedSearches.filter(s => s.searchId !== searchId);
    user.SavedSearches = savedSearches;
    await user.save();

    return res.status(200).json({ message: 'Saved search deleted successfully.' });
  } catch (error) {
    console.error('[Delete Saved Search Error]:', error);
    return res.status(500).json({ message: 'Server error deleting saved search.' });
  }
};

// Send message
const sendMessage = async (req, res) => {
  try {
    const { ReceiverUserID, PropertyID, MessageText } = req.body;
    const SenderUserID = req.user.UserID;

    if (!ReceiverUserID || !PropertyID || !MessageText) {
      return res.status(400).json({ message: 'ReceiverUserID, PropertyID, and MessageText are required.' });
    }

    const Message = require('../models/MessageSchema');
    const newMessage = await Message.create({
      SenderUserID,
      ReceiverUserID,
      PropertyID,
      MessageText
    });

    return res.status(201).json({ message: 'Message sent.', chatMessage: newMessage });
  } catch (error) {
    console.error('[Send Message Error]:', error);
    return res.status(500).json({ message: 'Server error sending message.' });
  }
};

// Get conversations for the logged-in user
const getConversations = async (req, res) => {
  try {
    const userId = req.user.UserID;
    const Message = require('../models/MessageSchema');
    const User = require('../models/UserSchema');
    const Property = require('../models/PropertySchema');

    // Find all messages involving this user
    const messages = await Message.find({}).populate('PropertyID');
    const userMessages = messages.filter(m => m.SenderUserID === userId || m.ReceiverUserID === userId);

    // Group by conversation key: (otherUser + property)
    const conversationsMap = {};

    for (const msg of userMessages) {
      const otherUserId = msg.SenderUserID === userId ? msg.ReceiverUserID : msg.SenderUserID;
      const propertyId = msg.PropertyID?.PropertyID || msg.PropertyID;

      if (!propertyId || !otherUserId) continue;

      const key = `${otherUserId}_${propertyId}`;
      if (!conversationsMap[key] || new Date(msg.Timestamp) > new Date(conversationsMap[key].Timestamp)) {
        conversationsMap[key] = msg;
      }
    }

    // Populate user and property details manually since they might not be fully loaded
    const conversations = [];
    const allUsers = await User.find({});
    const allProperties = await Property.find({});

    for (const key in conversationsMap) {
      const lastMsg = conversationsMap[key];
      const [otherUserId, propertyId] = key.split('_');

      const otherUser = allUsers.find(u => u.UserID === otherUserId);
      const property = allProperties.find(p => p.PropertyID === propertyId);

      if (otherUser) {
        conversations.push({
          conversationKey: key,
          otherUser: {
            UserID: otherUser.UserID,
            Name: otherUser.Name,
            Email: otherUser.Email,
            Phone: otherUser.Phone,
            ProfileImage: otherUser.ProfileImage,
            UserType: otherUser.UserType
          },
          property: property ? {
            PropertyID: property.PropertyID,
            Title: property.Title,
            Location: property.Location,
            RentAmount: property.RentAmount,
            Images: property.Images
          } : { PropertyID: propertyId, Title: 'Deleted Property' },
          lastMessage: lastMsg.MessageText,
          timestamp: lastMsg.Timestamp
        });
      }
    }

    // Sort by timestamp desc
    conversations.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return res.status(200).json(conversations);
  } catch (error) {
    console.error('[Get Conversations Error]:', error);
    return res.status(500).json({ message: 'Server error retrieving conversations.' });
  }
};

// Get chat history between two users for a specific property
const getChatHistory = async (req, res) => {
  try {
    const userId = req.user.UserID;
    const { otherUserId, propertyId } = req.params;

    const Message = require('../models/MessageSchema');
    const messages = await Message.find({});
    
    // Filter messages between these two users for this property
    const chatHistory = messages.filter(m => {
      const isMatchUser = (m.SenderUserID === userId && m.ReceiverUserID === otherUserId) ||
                          (m.SenderUserID === otherUserId && m.ReceiverUserID === userId);
      const isMatchProperty = String(m.PropertyID?.PropertyID || m.PropertyID) === String(propertyId);
      return isMatchUser && isMatchProperty;
    });

    // Sort chronologically
    chatHistory.sort((a, b) => new Date(a.Timestamp) - new Date(b.Timestamp));

    return res.status(200).json(chatHistory);
  } catch (error) {
    console.error('[Get Chat History Error]:', error);
    return res.status(500).json({ message: 'Server error retrieving chat history.' });
  }
};

module.exports = {
  register,
  login,
  getProfile,
  browseProperties,
  getPropertyDetails,
  bookProperty,
  getRenterBookings,
  saveSearch,
  getSavedSearches,
  deleteSavedSearch,
  sendMessage,
  getConversations,
  getChatHistory
};
