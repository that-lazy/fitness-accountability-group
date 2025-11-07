import dotenv from 'dotenv';

const envResult = dotenv.config();

if (envResult.error) {
  // eslint-disable-next-line no-console
  console.warn('No .env file found, relying on environment variables.');
}

export const env = {
  port: process.env.PORT || 5000,
  mongoUri: process.env.MONGODB_URI || '',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  jwtSecret: process.env.JWT_SECRET || '',
  nodeEnv: process.env.NODE_ENV || 'development',
};

if (!env.mongoUri) {
  // eslint-disable-next-line no-console
  console.warn('Warning: MONGODB_URI is not set. Database connection will fail.');
}

if (!env.jwtSecret) {
  // eslint-disable-next-line no-console
  console.warn('Warning: JWT_SECRET is not set. Authentication will fail.');
}
