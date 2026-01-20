require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const createAdmin = async () => {
  try {
  
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');

  
    const adminEmail = process.argv[2] || 'admin@complaint.com';
    const adminPassword = process.argv[3] || 'admin123456';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: adminEmail, role: 'admin' });
    if (existingAdmin) {
      console.log('❌ Admin already exists with this email');
      process.exit(1);
    }

    // Create admi
    const admin = new User({
      email: adminEmail,
      password: adminPassword,
      role: 'admin'
    });

    await admin.save();
    console.log('✅ Admin created successfully!');
    console.log('Email:', adminEmail);
    console.log('Password:', adminPassword);
    console.log('\n⚠️  Please change the password after first login');

    process.exit(0);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exit(1);
  }
};

createAdmin();