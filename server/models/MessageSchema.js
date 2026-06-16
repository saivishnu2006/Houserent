const mongoose = require('./mockMongoose');

const MessageSchema = new mongoose.Schema({
  MessageID: {
    type: String,
    required: true,
    unique: true
  },
  SenderUserID: {
    type: String,
    required: true,
    ref: 'User'
  },
  ReceiverUserID: {
    type: String,
    required: true,
    ref: 'User'
  },
  PropertyID: {
    type: String,
    required: true,
    ref: 'Property'
  },
  MessageText: {
    type: String,
    required: true
  },
  Timestamp: {
    type: String,
    default: () => new Date().toISOString()
  }
});

module.exports = mongoose.model('Message', MessageSchema);
