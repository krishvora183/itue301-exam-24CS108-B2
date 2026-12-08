import jwt from 'jsonwebtoken';
import { fail, invalidId, roles } from '../domain.js';

export default function authGuard(req, res, next) {
  const token = req.get('authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  if (!token) return fail(res, 401, 'A Bearer token is required.');
  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
    if (invalidId(id) || !roles.includes(role)) return fail(res, 401, 'Invalid token claims.');
    req.user = { id, role };
  } catch {
    return fail(res, 401, 'Your session is invalid or expired.');
  }
  next();
}
