
const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { pool } = require('../db');
const { requireAdmin } = require('../middleware/auth');
const config = require('../config');

const router = express.Router();

const statuses = [
  'New',
  'Contacted',
  'In Discussion',
  'Converted',
  'Closed'
];

const loginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(200)
});

// Admin login
router.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: 'Enter a valid email and password.'
      });
    }

    const email = parsed.data.email.toLowerCase();

    const result = await pool.query(
      'SELECT id, email, password_hash FROM admins WHERE email = $1',
      [email]
    );

    const admin = result.rows[0];

    const valid = admin
      ? await bcrypt.compare(parsed.data.password, admin.password_hash)
      : false;

    if (!valid) {
      return res.status(401).json({
        message: 'Incorrect email or password.'
      });
    }

    req.session.regenerate(err => {
      if (err) return next(err);

      req.session.adminId = admin.id;
      req.session.adminEmail = admin.email;

      req.session.save(saveErr => {
        if (saveErr) return next(saveErr);

        return res.json({
          message: 'Login successful.',
          admin: {
            id: admin.id,
            email: admin.email
          }
        });
      });
    });
  } catch (error) {
    next(error);
  }
});

// Check current admin session
router.get('/me', requireAdmin, (req, res) => {
  res.json({
    admin: {
      id: req.session.adminId,
      email: req.session.adminEmail
    }
  });
});

// Admin logout
router.post('/logout', (req, res, next) => {
  if (!req.session) {
    return res.json({ message: 'Logged out.' });
  }

  req.session.destroy(err => {
    if (err) return next(err);

    res.clearCookie(config.sessionCookieName, {
      httpOnly: true,
      secure: config.sessionCookieSecure,
      sameSite: config.sessionSameSite,
      path: '/'
    });

    res.json({ message: 'Logged out.' });
  });
});

// Get all enquiries
router.get('/enquiries', requireAdmin, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, phone, service, status, created_at
       FROM enquiries
       ORDER BY created_at DESC
       LIMIT 500`
    );

    res.json({ enquiries: result.rows });
  } catch (error) {
    next(error);
  }
});

// Get enquiry details
router.get('/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid enquiry ID.'
      });
    }

    const result = await pool.query(
      `SELECT
         id,
         name,
         phone,
         service,
         location,
         preferred_start_date,
         message,
         consent,
         consent_at,
         status,
         created_at
       FROM enquiries
       WHERE id = $1`,
      [req.params.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: 'Enquiry not found.'
      });
    }

    res.json({ enquiry: result.rows[0] });
  } catch (error) {
    next(error);
  }
});

// Update enquiry status
router.patch('/enquiries/:id', requireAdmin, async (req, res, next) => {
  try {
    if (!/^\d+$/.test(req.params.id)) {
      return res.status(400).json({
        message: 'Invalid enquiry ID.'
      });
    }

    const parsed = z.object({
      status: z.enum(statuses)
    }).safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: `Status must be one of: ${statuses.join(', ')}.`
      });
    }

    const result = await pool.query(
      `UPDATE enquiries
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, status, updated_at`,
      [parsed.data.status, req.params.id]
    );

    if (!result.rowCount) {
      return res.status(404).json({
        message: 'Enquiry not found.'
      });
    }

    res.json({
      message: 'Enquiry status updated.',
      enquiry: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
