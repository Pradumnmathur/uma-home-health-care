
const path = require('path');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env')
});

function required(name, fallback) {
  const value = process.env[name] || fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function booleanValue(name, fallback) {
  const value = process.env[name];

  if (value === undefined || value === '') return fallback;

  if (value.toLowerCase() === 'true') return true;
  if (value.toLowerCase() === 'false') return false;

  throw new Error(`${name} must be true or false`);
}

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

if (!['development', 'test', 'production'].includes(nodeEnv)) {
  throw new Error('NODE_ENV must be development, test, or production.');
}

// Validate server port.
const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid number between 1 and 65535.');
}

// Validate session settings.
const sessionSecret = required('SESSION_SECRET');

if (sessionSecret.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters.');
}

const sameSite = (
  process.env.SESSION_SAME_SITE || 'lax'
).toLowerCase();

if (!['lax', 'strict', 'none'].includes(sameSite)) {
  throw new Error('SESSION_SAME_SITE must be lax, strict, or none.');
}

const secureCookie = booleanValue(
  'SESSION_COOKIE_SECURE',
  isProduction
);

if (isProduction && !secureCookie) {
  throw new Error('SESSION_COOKIE_SECURE must be true in production.');
}

if (sameSite === 'none' && !secureCookie) {
  throw new Error(
    'SESSION_COOKIE_SECURE=true is required when SESSION_SAME_SITE=none.'
  );
}

// Validate session duration.
const sessionMaxAgeDays = Number(
  process.env.SESSION_MAX_AGE_DAYS || 1
);

if (!Number.isFinite(sessionMaxAgeDays) || sessionMaxAgeDays <= 0) {
  throw new Error('SESSION_MAX_AGE_DAYS must be a positive number.');
}

// Production must have an explicitly configured website origin.
const corsValue = required(
  'CORS_ORIGIN',
  isProduction
    ? null
    : 'http://127.0.0.1:5500,http://localhost:5500'
);

const corsOrigins = corsValue
  .split(',')
  .map(value => value.trim())
  .filter(Boolean);

if (corsOrigins.length === 0) {
  throw new Error('At least one CORS_ORIGIN must be configured.');
}

for (const origin of corsOrigins) {
  let parsedOrigin;

  try {
    parsedOrigin = new URL(origin);
  } catch {
    throw new Error(`Invalid CORS origin: ${origin}`);
  }

  if (parsedOrigin.origin !== origin) {
    throw new Error(`CORS_ORIGIN must contain only origins: ${origin}`);
  }

  if (
    isProduction &&
    parsedOrigin.protocol !== 'https:'
  ) {
    throw new Error('Production CORS origins must use HTTPS.');
  }
}

module.exports = {
  port,
  nodeEnv,
  isProduction,

  databaseUrl: process.env.DATABASE_URL || null,

  dbSsl: booleanValue('DB_SSL', false),

  pg: {
    host: process.env.PGHOST || 'localhost',
    port: Number(process.env.PGPORT || 5432),
    database: process.env.PGDATABASE || 'uma_home_health_care',
    user: process.env.PGUSER || 'postgres',
    password: process.env.PGPASSWORD || ''
  },

  corsOrigins,

  sessionSecret,
  sessionCookieName:
    process.env.SESSION_COOKIE_NAME || 'uma_admin_session',

  sessionSameSite: sameSite,
  sessionCookieSecure: secureCookie,

  sessionMaxAgeMs:
    sessionMaxAgeDays * 24 * 60 * 60 * 1000
};
