import { Router } from 'express';
import NodeCache from 'node-cache';
import Doctor from '../models/Doctor.js';
import authGuard from '../middleware/authGuard.js';
import authorize from '../middleware/authorize.js';
import { fail, invalidId } from '../domain.js';

const router = Router();
const cache = new NodeCache({ stdTTL: 60 });
const cacheKey = 'doctors:all';
let revision = 0;

router.get('/', async (req, res) => {
  const cachedDoctors = cache.get(cacheKey);
  if (cachedDoctors) return res.set('X-Cache', 'HIT').json({ success: true, doctors: cachedDoctors });
  const startedAtRevision = revision;
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  // A read that overlaps an availability update must not repopulate the cache.
  if (startedAtRevision === revision) cache.set(cacheKey, doctors);
  res.set('X-Cache', 'MISS').json({ success: true, doctors });
});

router.patch('/:id', authGuard, authorize('doctor'), async (req, res) => {
  if (invalidId(req.params.id)) return fail(res, 400, 'Invalid doctor identifier.');
  const doctor = await Doctor.findOneAndUpdate(
    { _id: req.params.id },
    [{ $set: { isAvailable: { $not: ['$isAvailable'] } } }],
    { new: true }
  );
  if (!doctor) return fail(res, 404, 'Doctor not found.');
  revision += 1;
  cache.del(cacheKey);
  res.json({ success: true, doctor });
});

export default router;
