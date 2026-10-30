const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const User = require('../models/User');

// Load environment variables from server root .env
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedAdmin = async () => {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/eventease';

  try {
    console.log(`[Seed] Connecting to MongoDB: ${mongoUri}`);
    await mongoose.connect(mongoUri);

    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@eventease.com').toLowerCase().trim();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
    const adminName = process.env.ADMIN_NAME || 'EventEase System Admin';
    const adminCollege = process.env.ADMIN_COLLEGE || 'EventEase Central Administration';

    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log(`[Seed] Admin already exists with email: ${adminEmail}`);
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        await existingAdmin.save();
        console.log(`[Seed] Updated role to 'admin' for ${adminEmail}`);
      }
    } else {
      console.log(`[Seed] Provisioning new initial Administrator...`);
      const admin = await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
        college: adminCollege,
        department: 'Administration',
        phone: '+1-555-0199',
        organizerApplication: {
          status: 'approved',
          organizationName: 'EventEase Core Team',
          designation: 'Lead Administrator',
          appliedAt: new Date(),
          reviewedAt: new Date()
        }
      });

      console.log(`[Seed] Administrator successfully created!`);
      console.log(`       ID:    ${admin._id}`);
      console.log(`       Email: ${admin.email}`);
      console.log(`       Role:  ${admin.role}`);
    }

    console.log('[Seed] Seeding process complete.');
    process.exit(0);
  } catch (error) {
    console.error(`[Seed Error] Failed to seed administrator: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
