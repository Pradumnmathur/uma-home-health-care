const bcrypt = require('bcryptjs');
const { pool, initializeDatabase } = require('../src/db');
require('../src/config');

async function main() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) throw new Error('Set a valid ADMIN_EMAIL in .env.');
  if (password.length < 12) throw new Error('ADMIN_PASSWORD must be at least 12 characters long.');
  await initializeDatabase();
  const hash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO admins (email, password_hash) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, updated_at = NOW()`,
    [email, hash]
  );
  console.log(`Admin account created/updated for ${email}. Keep the password private.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; })
  .finally(async () => { await pool.end(); });
