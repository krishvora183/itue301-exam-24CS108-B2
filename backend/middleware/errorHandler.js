import { fail } from '../domain.js';

export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return fail(res, 400, 'Invalid JSON.');
  if (error.type === 'entity.too.large') return fail(res, 400, 'Request body is too large.');
  if (error.name === 'ValidationError') {
    const errors = Object.keys(error.errors).map(field => `Invalid or missing value for ${field}.`);
    return res.status(400).json({ success: false, message: 'Validation failed.', errors });
  }
  if (error.name === 'CastError') return fail(res, 400, 'Invalid identifier or field value.');
  if (error.code === 11000) {
    if (error.keyPattern?.email) return fail(res, 409, 'Email is already registered.');
    if (error.keyPattern?.doctorId) return fail(res, 409, 'This doctor and time slot are already booked.');
    return fail(res, 409, 'A record with the same unique value already exists.');
  }
  console.error('[API]', error.name);
  return fail(res, 500, 'An unexpected error occurred.');
}
