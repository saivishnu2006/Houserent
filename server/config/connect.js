const mongoose = require('../models/mockMongoose');

const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/HouseRent';
    await mongoose.connect(mongoUri);
    console.log(`[Database] Connected successfully to MOCK MongoDB at: ${mongoUri}`);
  } catch (error) {
    console.error(`[Database Error] Connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
