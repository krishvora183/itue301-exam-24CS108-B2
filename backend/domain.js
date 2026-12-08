import mongoose from 'mongoose';

export const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
export const visitTypes = ['in-person', 'video'];
export const progression = ['booked', 'checked-in', 'in-consultation', 'completed'];
export const statuses = [...progression, 'cancelled'];
export const roles = ['patient', 'doctor', 'admin'];
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const phonePattern = /^\d{10}$/;
export const invalidId = id => !mongoose.isObjectIdOrHexString(id);
export const fail = (res, status, message) => res.status(status).json({ success: false, message });
