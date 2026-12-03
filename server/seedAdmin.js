const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/social_ai_db';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for admin seeding...');

    // Find first user and promote to admin, or update all existing users to admin role for dev testing
    const result = await User.updateMany({}, { $set: { role: 'admin' } });
    console.log(`Promoted ${result.modifiedCount || result.nModified || 0} existing users to Admin role.`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();
