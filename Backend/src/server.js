
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const session = require('express-session');
const connectPgSimple = require('connect-pg-simple');
const rateLimit = require('express-rate-limit');
const config = require('./config');
const { pool, initializeDatabase } = require('./db');
const enquiriesRouter = require('./routes/enquiries');
const adminRouter = require('./routes/admin');

const app = express();
const PgSession = connectPgSimple(session);

if (config.isProduction) app.set('trust proxy', 1);

app.disable('x-powered-by');
app.use(helmet());

app.use(cors({
  origin(origin, callback) {
    if (!origin || config.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('This website origin is not allowed by CORS.'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type']
}));

app.use(express.json({ limit: '20kb' }));
app.use(express.urlencoded({ extended: false, limit: '20kb' }));

app.use(session({
  name: config.sessionCookieName,
  store: new PgSession({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true
  }),
  secret: config.sessionSecret,
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure: config.sessionCookieSecure,
    sameSite: config.sessionSameSite,
    maxAge: config.sessionMaxAgeMs,
    path: '/'
  }
}));

// CSRF protection for requests that change data.
const csrfProtection = (req, res, next) => {
  const safeMethods = ['GET', 'HEAD', 'OPTIONS'];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get('Origin');
  const referer = req.get('Referer');

  let requestOrigin = origin;

  // If Origin is unavailable, check the Referer header.
  if (!requestOrigin && referer) {
    try {
      requestOrigin = new URL(referer).origin;
    } catch {
      return res.status(403).json({
        message: 'Invalid request origin.'
      });
    }
  }

  // Reject requests without a verifiable origin.
  if (!requestOrigin || !config.corsOrigins.includes(requestOrigin)) {
    return res.status(403).json({
      message: 'Request blocked by security protection.'
    });
  }

  next();
};

app.use(csrfProtection);

const enquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many enquiries from this connection. Please try again later.'
  }
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: {
    message: 'Too many login attempts. Please try again in 15 minutes.'
  }
});

app.get('/api/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch {
    res.status(503).json({
      status: 'error',
      database: 'unavailable'
    });
  }
});

app.use('/api/enquiries', enquiryLimiter, enquiriesRouter);
app.use('/api/admin/login', loginLimiter);
app.use('/api/admin', adminRouter);

app.use((req, res) => {
  res.status(404).json({ message: 'API route not found.' });
});

app.use((err, req, res, next) => {
  console.error(err);

  if (res.headersSent) return next(err);

  const status = err.status || 500;

  res.status(status).json({
    message: config.isProduction && status >= 500
      ? 'Something went wrong. Please try again later.'
      : (err.message || 'Internal server error.')
  });
});

let server;
let isShuttingDown = false;

async function shutdown(signal) {
  if (isShuttingDown) return;

  isShuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully...`);

  if (!server) {
    await pool.end();
    process.exit(0);
    return;
  }

  server.close(async error => {
    if (error) {
      console.error('Error closing HTTP server:', error);
    }

    try {
      await pool.end();
      console.log('Database connections closed.');
      process.exit(error ? 1 : 0);
    } catch (dbError) {
      console.error('Error closing database pool:', dbError);
      process.exit(1);
    }
  });
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

initializeDatabase()
  .then(() => {
    server = app.listen(config.port, () => {
      console.log(
        `Uma Home Health Care API running on http://localhost:${config.port}`
      );
    });
  })
  .catch(async error => {
    console.error('Backend startup failed:', error);
    await pool.end();
    process.exit(1);
  });