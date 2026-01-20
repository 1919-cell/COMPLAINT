const User = require('../models/User');

const initializeAdmin = async () => {
  try {
    // Wait a bit for DB connection
    setTimeout(async () => {
      const adminEmail = process.env.ADMIN_EMAIL || 'oden@12345';
      const adminPassword = process.env.ADMIN_PASSWORD || 'admin12345';

      const existingAdmin = await User.findOne({ email: adminEmail, role: 'admin' });
      
      if (!existingAdmin) {
        const admin = new User({
          email: adminEmail,
          password: adminPassword,
          role: 'admin'
        });
        
        await admin.save();
        console.log(' Admin account created');
        console.log(`   Email: ${adminEmail}`);
        console.log(`   Password: ${adminPassword}`);
      } else {
        console.log('Admin account already exists');
      }
    }, 2000);
  } catch (error) {
    console.error('Error initializing admin:', error.message);
  }
};

module.exports = initializeAdmin;