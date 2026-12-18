import 'dotenv/config';

export function getConfig() {
  const port = Number(process.env.PORT || 5000);
  const { MONGODB_URI, JWT_SECRET } = process.env;
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be a valid port number.');
  }
  if (!MONGODB_URI) throw new Error('MONGODB_URI is required.');
  if (!JWT_SECRET || JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }
  return {
    port,
    mongoUri: MONGODB_URI,
    clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
    jwtSecret: JWT_SECRET,
  };
}
