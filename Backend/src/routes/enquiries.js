
const express = require('express');
const { z } = require('zod');
const { pool } = require('../db');

const router = express.Router();

const enquirySchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name.').max(100),

  phone: z.string().trim().regex(
    /^\d{10}$/,
    'Please enter a valid 10-digit phone number.'
  ),

  service: z.enum([
    'Elderly Care at Home',
    'Patient Care at Home',
    'Baby Care at Home',
    'Post-Hospital Care at Home',
    'Other / Not sure'
  ]),

  location: z.string().trim().min(2, 'Please enter the care location.').max(180),

  preferred_start_date: z.union([
    z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    z.literal(''),
    z.null()
  ]).optional(),

  message: z.string().trim().min(5, 'Please describe your requirements.').max(1500),

  consent: z.boolean()
});

router.post('/', async (req, res, next) => {
  try {
    const parsed = enquirySchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: parsed.error.issues[0]?.message || 'Please check the form fields.'
      });
    }

    const data = parsed.data;

    // Consent is mandatory.
    if (data.consent !== true) {
      return res.status(400).json({
        message: 'Please accept the consent checkbox before submitting.'
      });
    }

    // Strict calendar date validation.
    const date = data.preferred_start_date || null;

    if (date) {
      const [year, month, day] = date.split('-').map(Number);
      const parsedDate = new Date(Date.UTC(year, month - 1, day));

      const isValidDate =
        parsedDate.getUTCFullYear() === year &&
        parsedDate.getUTCMonth() === month - 1 &&
        parsedDate.getUTCDate() === day;

      if (!isValidDate) {
        return res.status(400).json({
          message: 'Please provide a valid preferred start date.'
        });
      }
    }

    const result = await pool.query(
      `INSERT INTO enquiries
       (name, phone, service, location, preferred_start_date, message, consent, consent_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, CASE WHEN $7 THEN NOW() ELSE NULL END)
       RETURNING id, created_at`,
      [
        data.name,
        data.phone,
        data.service,
        data.location,
        date,
        data.message,
        data.consent
      ]
    );

    return res.status(201).json({
      message: 'Your enquiry has been received.',
      enquiry: result.rows[0]
    });

  } catch (error) {
    next(error);
  }
});

module.exports = router;
