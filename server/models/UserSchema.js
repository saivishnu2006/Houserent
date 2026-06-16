const mongoose = require('./mockMongoose');

const UserSchema = new mongoose.Schema({
  UserID: {
    type: String,
    required: true,
    unique: true
  },
  Name: {
    type: String,
    required: true
  },
  Email: {
    type: String,
    required: true,
    unique: true
  },
  Phone: {
    type: String,
    required: true
  },
  Password: {
    type: String,
    required: true
  },
  UserType: {
    type: String,
    required: true,
    enum: ['Tenant', 'Landlord', 'Agent', 'Admin']
  },
  ProfileImage: {
    type: String,
    default: ''
  },
  CurrentLocation: {
    type: String,
    default: ''
  },
  IsApproved: {
    type: Boolean,
    default: false // Admin approval required for Landlords / Agents to list properties
  },
  SavedSearches: {
    type: Array,
    default: []
  },
  CreatedAt: {
    type: String,
    default: () => new Date().toISOString()
  }
});

module.exports = mongoose.model('User', UserSchema);
