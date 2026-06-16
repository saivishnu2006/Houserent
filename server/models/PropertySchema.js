const mongoose = require('./mockMongoose');

const PropertySchema = new mongoose.Schema({
  PropertyID: {
    type: String,
    required: true,
    unique: true
  },
  OwnerID: {
    type: String,
    required: true,
    ref: 'User'
  },
  Title: {
    type: String,
    default: ''
  },
  Description: {
    type: String,
    default: ''
  },
  Location: {
    type: String,
    default: ''
  },
  RentAmount: {
    type: Number,
    default: 0
  },
  PropertyType: {
    type: String,
    required: true
  },
  AdType: {
    type: String,
    default: 'Rent'
  },
  Address: {
    type: String,
    default: ''
  },
  OwnerContact: {
    type: String,
    default: ''
  },
  Amount: {
    type: Number,
    default: 0
  },
  AdditionalDetails: {
    type: String,
    default: ''
  },
  FurnishingStatus: {
    type: String,
    default: 'Unfurnished'
  },
  Bedrooms: {
    type: Number,
    default: 1
  },
  Size: {
    type: Number,
    default: 500
  },
  Amenities: {
    type: [String],
    default: []
  },
  Images: {
    type: [String],
    default: []
  },
  Status: {
    type: String,
    enum: ['Available', 'Booked'],
    default: 'Available'
  },
  CreatedAt: {
    type: String,
    default: () => new Date().toISOString()
  }
});

module.exports = mongoose.model('Property', PropertySchema);
