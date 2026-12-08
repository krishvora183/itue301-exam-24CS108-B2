import { randomUUID } from 'node:crypto';
import { Router } from 'express';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import validateAppointment from '../middleware/validateAppointment.js';
import appointmentEvents from '../events/appointmentEvents.js';
import { fail, invalidId, progression } from '../domain.js';

const router = Router();

router.post('/', authGuard, authorize('patient'), validateAppointment, async (req, res) => {
  const { doctorId, date, timeSlot, visitType } = req.booking;
  const doctor = await Doctor.findById(doctorId).lean();
  if (!doctor?.isAvailable) return fail(res, 400, 'The selected doctor is unavailable.');
  const existing = await Appointment.exists({ doctorId, date, timeSlot, status: { $in: progression } });
  if (existing) return fail(res, 409, 'This doctor and time slot are already booked.');
  const fee = visitType === 'video' ? Math.round(doctor.consultationFee * 0.8) : doctor.consultationFee;
  const appointment = await Appointment.create({
    ...req.booking, patientId: req.user.id, appointmentNo: `MS-${randomUUID()}`, fee
  });
  appointmentEvents.emit('appointment-booked', {
    appointmentNo: appointment.appointmentNo, doctorName: doctor.name, date: date.toISOString().slice(0, 10), timeSlot
  });
  res.status(201).json({ success: true, appointment });
});

router.get('/my', authGuard, authorize('patient'), async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: 1 }).populate('doctorId', 'name specialization');
  res.json({ success: true, appointments });
});

router.patch('/:id/cancel', authGuard, authorize('patient'), async (req, res) => {
  const { id } = req.params;
  if (invalidId(id)) return fail(res, 400, 'Invalid appointment identifier.');
  const current = await Appointment.findById(id).select('patientId status');
  if (!current) return fail(res, 404, 'Appointment not found.');
  if (!current.patientId.equals(req.user.id)) return fail(res, 403, 'You can only cancel your own appointments.');
  const appointment = await Appointment.findOneAndUpdate(
    { _id: id, patientId: req.user.id, status: 'booked' }, { status: 'cancelled' }, { new: true }
  ).populate('doctorId', 'name specialization');
  if (!appointment) return fail(res, 400, 'Only booked appointments can be cancelled.');
  res.json({ success: true, appointment });
});

router.patch('/:id/status', authGuard, authorize('doctor'), async (req, res) => {
  const { id } = req.params;
  if (invalidId(id)) return fail(res, 400, 'Invalid appointment identifier.');
  const status = req.body?.status;
  const nextIndex = progression.indexOf(status);
  if (nextIndex < 1) return fail(res, 400, 'Choose the next visit status.');
  const appointment = await Appointment.findOneAndUpdate(
    { _id: id, status: progression[nextIndex - 1] }, { status }, { new: true }
  );
  if (appointment) return res.json({ success: true, appointment });
  if (!await Appointment.exists({ _id: id })) return fail(res, 404, 'Appointment not found.');
  return fail(res, 400, 'Appointments can only move forward one step at a time.');
});

export default router;
