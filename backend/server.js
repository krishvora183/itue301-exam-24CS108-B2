import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Appointment from './models/Appointment.js';
import auth from './routes/auth.js';
import doctors from './routes/doctors.js';
import appointments from './routes/appointments.js';
import requestLogger from './middleware/requestLogger.js';
import errorHandler from './middleware/errorHandler.js';
import { fail } from './domain.js';
import './listeners/reminderListener.js';

const app = express();
app.use(requestLogger);
app.use(cors({ exposedHeaders: ['X-Cache'] }));
app.use(express.json({ limit: '16kb' }));
app.use('/api/v1/auth', auth);
app.use('/api/v1/doctors', doctors);
app.use('/api/v1/appointments', appointments);
app.use((req, res) => fail(res, 404, 'Route not found.'));
app.use(errorHandler);

try {
  const { MONGO_URI, JWT_SECRET, PORT = 4000 } = process.env;
  if (!MONGO_URI || !JWT_SECRET?.trim()) throw new Error('Set MONGO_URI and JWT_SECRET before starting.');
  await mongoose.connect(MONGO_URI);
  await Promise.all([User.init(), Doctor.init(), Appointment.init()]);
  app.listen(PORT, () => console.log(`MediSlot API is listening on port ${PORT}`));
} catch (error) {
  console.error('Unable to start MediSlot:', error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
}
