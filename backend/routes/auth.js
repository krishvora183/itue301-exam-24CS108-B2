import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { emailPattern, fail, phonePattern } from '../domain.js';

const router = Router();
const validPassword = password => typeof password === 'string' &&
  password.length >= 8 && Buffer.byteLength(password) <= 72;
const normalizeEmail = email => typeof email === 'string' ? email.trim().toLowerCase() : '';
const publicUser = ({ id, name, email, phone, role }) => ({ id, name, email, phone, role });

router.post('/register', async (req, res) => {
  const { name, email, phone, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (typeof name !== 'string' || !name.trim() || !emailPattern.test(address) ||
      typeof phone !== 'string' || !phonePattern.test(phone) || !validPassword(password)) {
    return fail(res, 400, 'Enter a name, valid email, 10-digit phone and a password of at least 8 characters (up to 72 bytes).');
  }
  const user = await User.create({ name, email: address, phone, password: await bcrypt.hash(password, 12), role: 'patient' });
  res.status(201).json({ success: true, user: publicUser(user) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  const address = normalizeEmail(email);
  if (!address || !validPassword(password)) return fail(res, 401, 'Invalid email or password.');
  const user = await User.findOne({ email: address }).select('+password');
  if (!user || !await bcrypt.compare(password, user.password)) {
    return fail(res, 401, 'Invalid email or password.');
  }
  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1h' });
  res.json({ success: true, user: publicUser(user), token });
});
export default router;
