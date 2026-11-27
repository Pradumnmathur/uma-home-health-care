
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const config = require('./config');

const poolOptions = config.databaseUrl
  ? { connectionString: config.databaseUrl }
  : config.pg;

if (config.dbSsl) {
  const caPath = path.resolve(__dirname, '../../prod-ca-2021.crt');

  poolOptions.ssl = {
    rejectUnauthorized: true,
    ca: fs.readFileSync(caPath, 'utf8')
  };
}

const pool = new Pool({
  ...poolOptions,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000
});

pool.on('error', err =>
  console.error('Unexpected PostgreSQL pool error:', err)
);

async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id BIGSERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(10) NOT NULL,
      service VARCHAR(80) NOT NULL,
      location VARCHAR(180) NOT NULL,
      preferred_start_date DATE NULL,
      message VARCHAR(1500) NOT NULL,
      consent BOOLEAN NOT NULL DEFAULT FALSE,
      consent_at TIMESTAMPTZ NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'New'
        CHECK (status IN ('New', 'Contacted', 'In Discussion', 'Converted', 'Closed')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_enquiries_created_at
    ON enquiries (created_at DESC);

    CREATE INDEX IF NOT EXISTS idx_enquiries_status
    ON enquiries (status);
  `);

  await pool.query(`
    ALTER TABLE enquiries
    ADD COLUMN IF NOT EXISTS consent BOOLEAN NOT NULL DEFAULT FALSE;

    ALTER TABLE enquiries
    ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ NULL;
  `);

  console.log('PostgreSQL tables are ready.');
}

module.exports = { pool, initializeDatabase };
