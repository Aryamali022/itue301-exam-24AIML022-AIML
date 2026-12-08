// Seed script: resets doctors and appointments, and (re)creates the demo accounts.
// Run with: npm run seed
require('dotenv').config({ quiet: true });

const mongoose = require('mongoose');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const doctors = [
  { name: 'Dr. Meera Shah', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rohan Patel', specialization: 'Dermatology', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Anjali Desai', specialization: 'Paediatrics', consultationFee: 600, isAvailable: true },
  { name: 'Dr. Vikram Joshi', specialization: 'Orthopaedics', consultationFee: 1000, isAvailable: false },
];

// Demo login accounts (development only).
// The doctor and admin roles are set here directly in the database,
// because the public register endpoint always creates patients.
const users = [
  { name: 'Dr. Meera Shah', email: 'doctor@medislot.test', password: 'Doctor@123', phone: '9876500001', role: 'doctor' },
  { name: 'Clinic Admin', email: 'admin@medislot.test', password: 'Admin@123', phone: '9876500002', role: 'admin' },
  { name: 'Test Patient', email: 'patient@medislot.test', password: 'Patient@123', phone: '9876500003', role: 'patient' },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    await Appointment.deleteMany({});
    await Doctor.deleteMany({});
    await User.deleteMany({ email: { $in: users.map((u) => u.email) } });

    const createdDoctors = await Doctor.insertMany(doctors);
    // create() runs one save per user, so the bcrypt pre-save hook hashes each password
    const createdUsers = await User.create(users);

    // Make sure the compound indexes defined in the schemas exist
    await Promise.all([User.syncIndexes(), Doctor.syncIndexes(), Appointment.syncIndexes()]);

    console.log(`Seeded ${createdDoctors.length} doctors:`);
    createdDoctors.forEach((d) =>
      console.log(`  ${d.name} (${d.specialization}) ₹${d.consultationFee} available=${d.isAvailable}`)
    );
    console.log(`Seeded ${createdUsers.length} users:`);
    createdUsers.forEach((u) => console.log(`  ${u.email} [${u.role}]`));
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();
