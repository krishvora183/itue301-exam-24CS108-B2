import { fail } from '../domain.js';

export default function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) return fail(res, 403, 'You do not have access to this action.');
    next();
  };
}
