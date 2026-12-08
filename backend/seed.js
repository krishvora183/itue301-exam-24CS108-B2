import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import Doctor from './models/Doctor.js';
import User from './models/User.js';

const doctors = [
  { name: 'Dr. Mira Shah', specialization: 'Cardiology', consultationFee: 750, isAvailable: true },
  { name: 'Dr. Dev Patel', specialization: 'General Medicine', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Anaya Desai', specialization: 'Dermatology', consultationFee: 650, isAvailable: false }
];

try {
  await mongoose.connect(process.env.MONGO_URI);
  await User.init();
  for (const doctor of doctors) {
    await Doctor.updateOne({ name: doctor.name }, { $setOnInsert: doctor }, { upsert: true, runValidators: true });
  }
  const { DOCTOR_EMAIL, DOCTOR_PASSWORD } = process.env;
  if (DOCTOR_EMAIL || DOCTOR_PASSWORD) {
    if (!DOCTOR_EMAIL || !DOCTOR_PASSWORD || DOCTOR_PASSWORD.length < 8 || Buffer.byteLength(DOCTOR_PASSWORD) > 72) {
      throw new Error('Set both DOCTOR_EMAIL and DOCTOR_PASSWORD (8 characters minimum, 72 bytes maximum).');
    }
    const email = DOCTOR_EMAIL.trim().toLowerCase();
    const existing = await User.findOne({ email });
    if (existing && existing.role !== 'doctor') throw new Error('Choose an email that is not already registered.');
    if (!existing) {
      await User.create({ name: 'Clinic Doctor', email, phone: '9000000000', password: await bcrypt.hash(DOCTOR_PASSWORD, 12), role: 'doctor' });
    }
    console.log('Doctor login is ready.');
  }
  console.log('Seeded three clinic doctors.');
} catch (error) {
  console.error('Seed failed:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
