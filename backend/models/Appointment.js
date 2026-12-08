import mongoose from 'mongoose';
import { progression, slots, statuses, visitTypes } from '../domain.js';

const schema = new mongoose.Schema({
  appointmentNo: { type: String, required: true, unique: true },
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  doctorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
  date: { type: Date, required: true },
  timeSlot: { type: String, required: true, enum: slots },
  visitType: { type: String, enum: visitTypes, default: 'in-person' },
  fee: { type: Number, required: true, min: 0 },
  status: { type: String, enum: statuses, default: 'booked' }
}, { timestamps: true, collection: 'Appointment' });

// MongoDB enforces uniqueness atomically across server instances. Cancelled records are excluded.
schema.index({ doctorId: 1, date: 1, timeSlot: 1 }, {
  unique: true, partialFilterExpression: { status: { $in: progression } }
});
schema.index({ patientId: 1, date: -1 });

export default mongoose.model('Appointment', schema);
