import jwt from 'jsonwebtoken';
import { HttpError } from './errors.js';

export function createToken(userId, secret) {
  return jwt.sign({}, secret, { subject: String(userId), expiresIn: '1h', algorithm: 'HS256' });
}

export function requireAuth(secret) {
  return (req, res, next) => {
    const match = /^Bearer (\S+)$/i.exec(req.get('Authorization') || '');
    if (!match) return next(new HttpError(401, 'A bearer token is required.'));
    try {
      const payload = jwt.verify(match[1], secret, { algorithms: ['HS256'] });
      if (!payload.sub) throw new Error('Missing subject');
      req.userId = payload.sub;
      return next();
    } catch {
      return next(new HttpError(401, 'Invalid or expired token.'));
    }
  };
}
