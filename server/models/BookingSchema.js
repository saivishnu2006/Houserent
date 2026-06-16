const mongoose = require('./mockMongoose');

const BookingSchema = new mongoose.Schema({
  BookingID: {
    type: String,
    required: true,
    unique: true
  },
  PropertyID: {
    type: String,
    required: true,
    ref: 'Property'
  },
  TenantID: {
    type: String,
    required: true,
    ref: 'User'
  },
  StartDate: {
    type: String,
    required: true
  },
  EndDate: {
    type: String,
    required: true
  },
  BookingDate: {
    type: String,
    default: () => new Date().toISOString()
  },
  Status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending'
  }
});

module.exports = mongoose.model('Booking', BookingSchema);
