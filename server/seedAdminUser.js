const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('./models/User');

dotenv.config();

const createAdminAccount = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/social_media_automation';
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB for admin creation...');

    // Delete existing admin account to reset cleanly in the actual DB used by Express
    await User.deleteOne({ email: 'admin@example.com' });

    // Create fresh Admin Account
    await User.create({
      name: 'System Admin',
      email: 'admin@example.com',
      password: 'adminpassword123',
      role: 'admin'
    });

    console.log('✅ Successfully created fresh Admin user in database: admin@example.com / adminpassword123');

    // Also reset demo@example.com password and grant admin role
    await User.deleteOne({ email: 'demo@example.com' });
    await User.create({
      name: 'Demo Admin User',
      email: 'demo@example.com',
      password: 'password123',
      role: 'admin'
    });
    console.log('✅ Successfully created/reset demo@example.com / password123 with admin role!');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin user:', error);
    process.exit(1);
  }
};

createAdminAccount();
