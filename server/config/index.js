import dotenv from 'dotenv';

dotenv.config();

const env = process.env.NODE_ENV || 'development';

const required = ['DATABASE_URL', 'SECRET'];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing required environment variables: ${missing.join(', ')}. See .env.example.`);
}

if (env === 'production' && process.env.SECRET.length < 32) {
  throw new Error('SECRET must be at least 32 characters long in production.');
}

/**
 * The single place the app reads environment variables. Everything else
 * imports this frozen object instead of touching process.env directly.
 */
const config = Object.freeze({
  env,
  isProduction: env === 'production',
  isTest: env === 'test',
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL,
  jwt: Object.freeze({
    secret: process.env.SECRET,
    algorithm: 'HS256',
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  }),
  authRateLimit: Object.freeze({
    windowMs: 15 * 60 * 1000,
    // Disabled in tests unless a test sets AUTH_RATE_LIMIT_MAX explicitly.
    max: process.env.AUTH_RATE_LIMIT_MAX !== undefined
      ? Number(process.env.AUTH_RATE_LIMIT_MAX)
      : (env === 'test' ? 0 : 20),
  }),
  // Comma-separated list of allowed browser origins, or '*' (the default).
  corsOrigins: (process.env.CORS_ORIGINS || '*').split(',').map((o) => o.trim()).filter(Boolean),
  bodyLimit: process.env.BODY_LIMIT || '100kb',
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  sendGridKey: process.env.SENDGRID_API_KEY || process.env.sendGridKey,
  // Sender address, which must be a verified SendGrid sender. No default.
  mailFrom: process.env.MAIL_FROM,
});

export default config;
