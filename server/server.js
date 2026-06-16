require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/connect');
const bcrypt = require('bcryptjs');

const userRoutes = require('./routes/userRoutes');
const ownerRoutes = require('./routes/ownerRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = process.env.PORT || 8000;

// Standard Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routing mounts
app.use('/api/user', userRoutes);
app.use('/api/owner', ownerRoutes);
app.use('/api/admin', adminRoutes);

// Base sanity endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'HouseHunt API', timestamp: new Date().toISOString() });
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[Global Error Handler]:', err.stack);
  res.status(500).json({ message: 'Internal server error occurred.' });
});

// Seeding standard assets for demonstration & wow factor
async function seedInitialData() {
  try {
    const User = require('./models/UserSchema');
    const Property = require('./models/PropertySchema');
    
    // 1. Seed Admin Account if empty
    const adminExists = await User.findOne({ UserType: 'Admin' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('admin123', salt);
      
      await User.create({
        Name: 'Platform Administrator',
        Email: 'admin@househunt.com',
        Phone: '1-800-ADMIN-HH',
        Password: hashedPassword,
        UserType: 'Admin',
        CurrentLocation: 'Silicon Valley, CA',
        ProfileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80',
        IsApproved: true
      });
      console.log('[Seed] Default Admin seeded (admin@househunt.com / admin123).');
    }

    // 2. Seed a Verified Landlord Account if empty
    const landlordExists = await User.findOne({ Email: 'landlord@househunt.com' });
    let seededOwnerId = '';
    
    if (!landlordExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('owner123', salt);
      
      const newLandlord = await User.create({
        Name: 'Alexander Wright',
        Email: 'landlord@househunt.com',
        Phone: '415-555-0199',
        Password: hashedPassword,
        UserType: 'Landlord',
        CurrentLocation: 'San Francisco, CA',
        ProfileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=150&q=80',
        IsApproved: true // Seeded landlord starts pre-approved
      });
      seededOwnerId = newLandlord.UserID;
      console.log('[Seed] Pre-approved Landlord seeded (landlord@househunt.com / owner123).');
    } else {
      seededOwnerId = landlordExists.UserID;
    }

    // 3. Seed some initial properties if empty
    const propertyCount = await Property.find({});
    if (propertyCount.length === 0 && seededOwnerId) {
      await Property.create({
        OwnerID: seededOwnerId,
        Title: 'The Oasis Glass Mansion',
        Description: 'Indulge in unmatched luxury. This architectural marvel features double-height floor-to-ceiling glass windows, a private infinity pool, a subterranean wine cellar, and panoramic skyline views. Perfect for tech executives or diplomats seeking refined comfort.',
        Location: 'Beverly Hills, CA',
        RentAmount: 8500,
        PropertyType: 'House',
        FurnishingStatus: 'Furnished',
        Amenities: ['Pool', 'Garage', 'Pet-friendly', 'Wine Cellar', 'Private Gym', '24/7 Security'],
        Images: [
          'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80'
        ],
        Status: 'Available'
      });

      await Property.create({
        OwnerID: seededOwnerId,
        Title: 'Urban Nest Penthouse',
        Description: 'Sleek, sophisticated loft nestled in the heart of Downtown. Highlights include exposed brickwork, private elevator access, a wrap-around sky terrace, and a state-of-the-art chef\'s kitchen. Just steps away from Michelin-starred dining.',
        Location: 'Downtown San Francisco, CA',
        RentAmount: 4200,
        PropertyType: 'Apartment',
        FurnishingStatus: 'Semi-Furnished',
        Amenities: ['Sky Terrace', 'Private Elevator', 'Chef Kitchen', 'Garage', 'Pet-friendly'],
        Images: [
          'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80',
          'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80'
        ],
        Status: 'Available'
      });

      await Property.create({
        OwnerID: seededOwnerId,
        Title: 'Coastal Breeze Studio',
        Description: 'Charming, sun-drenched beachside studio with private boardwalk access. Features warm oak accents, integrated smart storage solutions, a workspace alcove, and an oceanfront balcony to witness beautiful Pacific sunsets.',
        Location: 'Malibu, CA',
        RentAmount: 2600,
        PropertyType: 'Studio',
        FurnishingStatus: 'Furnished',
        Amenities: ['Oceanfront Balcony', 'Smart Storage', 'Beach Access', 'AC'],
        Images: [
          'https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1000&q=80'
        ],
        Status: 'Available'
      });

      console.log('[Seed] Seeded 3 luxury rental properties.');
    }
  } catch (err) {
    console.error('[Seeding Error]:', err);
  }
}

// Boot server
const startServer = async () => {
  // Connect to DB
  await connectDB();
  
  // Seed demo data
  await seedInitialData();

  return app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`HouseHunt Server is running on: http://localhost:${PORT}`);
    console.log(`Mode: MERN MVC Pattern (Mocked Mongoose Connection)`);
    console.log(`====================================================`);
  });
};

module.exports = { app, startServer };
