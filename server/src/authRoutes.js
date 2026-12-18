import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { createToken, requireAuth } from './auth.js';
import { HttpError } from './errors.js';

function readCredentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  // bcrypt accepts at most 72 bytes of password input.
  if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'Password must be at least 8 characters and at most 72 bytes.');
  }
  return { email, password };
}

export function createAuthRouter(secret) {
  const router = Router();

  router.post('/register', async (req, res) => {
    const { email, password } = readCredentials(req.body);
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({ email, passwordHash });
    res.status(201).json({ token: createToken(user.id, secret), user: { id: user.id, email } });
  });

  router.post('/login', async (req, res) => {
    const { email, password } = readCredentials(req.body);
    const user = await User.findOne({ email }).select('+passwordHash');
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new HttpError(401, 'Invalid email or password.');
    }
    res.json({ token: createToken(user.id, secret), user: { id: user.id, email: user.email } });
  });

  router.get('/me', requireAuth(secret), async (req, res) => {
    const user = await User.findById(req.userId);
    if (!user) throw new HttpError(401, 'Account no longer exists.');
    res.json({ user: { id: user.id, email: user.email } });
  });

  return router;
}
