import { fail, invalidId, slots, visitTypes } from '../domain.js';

export default function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body ?? {};
  if (invalidId(doctorId)) return fail(res, 400, 'Select a valid doctor.');
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return fail(res, 400, 'Enter a date in YYYY-MM-DD format.');
  }
  const day = new Date(`${date}T00:00:00.000Z`);
  if (!Number.isFinite(day.getTime()) || day.toISOString().slice(0, 10) !== date) {
    return fail(res, 400, 'Enter a valid calendar date.');
  }
  // Swedish numeric formatting yields YYYY-MM-DD for lexicographic comparison.
  const clinicDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format();
  if (date < clinicDate) return fail(res, 400, 'Appointment date cannot be in the past.');
  if (!slots.includes(timeSlot)) return fail(res, 400, 'Select an allowed time slot.');
  if (!visitTypes.includes(visitType)) return fail(res, 400, 'Select an allowed visit type.');
  req.booking = { doctorId, date: day, timeSlot, visitType };
  next();
}
