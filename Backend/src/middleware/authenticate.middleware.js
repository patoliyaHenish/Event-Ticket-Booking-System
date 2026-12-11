import jwt from 'jsonwebtoken';
import { getAuthTokenCookie } from '../utils/helper.js';

export const authenticate = (req, res, next) => {
  const token = getAuthTokenCookie(req.headers.cookie);

  if (!token) {
    return res.status(401).json({ message: 'Authentication required.' });
  }

  const secret = process.env.JWT_SECRET || process.env.SESSION_SECRET;
  if (!secret) {
    return next(new Error('JWT_SECRET or SESSION_SECRET is not configured.'));
  }

  try {
    req.user = jwt.verify(token, secret);
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

export default authenticate;
