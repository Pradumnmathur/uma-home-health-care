
-- =====================================================
-- UMA HOME HEALTH CARE
-- PostgreSQL Database Schema
-- =====================================================

-- 1. Admins Table
CREATE TABLE IF NOT EXISTS admins (
    id BIGSERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 2. Enquiries Table
CREATE TABLE IF NOT EXISTS enquiries (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    phone VARCHAR(10) NOT NULL,
    service VARCHAR(80) NOT NULL,
    location VARCHAR(180) NOT NULL,
    preferred_start_date DATE NULL,
    message VARCHAR(1500) NOT NULL,

    -- Customer consent
    consent BOOLEAN NOT NULL DEFAULT FALSE,
    consent_at TIMESTAMPTZ NULL,

    -- Enquiry status
    status VARCHAR(20) NOT NULL DEFAULT 'New'
        CHECK (
            status IN (
                'New',
                'Contacted',
                'In Discussion',
                'Converted',
                'Closed'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- 3. Migration: Add consent columns
-- Safe for existing databases
ALTER TABLE enquiries
ADD COLUMN IF NOT EXISTS consent BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE enquiries
ADD COLUMN IF NOT EXISTS consent_at TIMESTAMPTZ NULL;


-- 4. Indexes for faster enquiry searches
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at
ON enquiries (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_enquiries_status
ON enquiries (status);


-- =====================================================
-- END OF SCHEMA
-- =====================================================
