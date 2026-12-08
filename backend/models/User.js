import mongoose from 'mongoose';
import { emailPattern, phonePattern, roles } from '../domain.js';

const schema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true, match: emailPattern },
  password: { type: String, required: true, select: false },
  phone: { type: String, required: true, match: phonePattern },
  role: { type: String, enum: roles, default: 'patient' }
}, { timestamps: true, collection: 'User' });

export default mongoose.model('User', schema);
