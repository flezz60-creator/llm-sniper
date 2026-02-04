-- Migration script for Supabase (PostgreSQL)
-- Project: Skill-Sniper

-- 1. Candidates Table
CREATE TABLE IF NOT EXISTS candidates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT,
    company TEXT,
    qualifications TEXT[], -- Postgres array for qualifications
    raw_data TEXT,
    status TEXT DEFAULT 'identified' CHECK (status IN ('identified', 'contacted', 'interviewed', 'ready', 'rejected')),
    email TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Outreach Logs Table
CREATE TABLE IF NOT EXISTS outreach_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    provider TEXT, -- 'resend', 'twilio', etc.
    message_type TEXT, -- 'email', 'sms', 'linkedin'
    status TEXT DEFAULT 'sent', -- 'sent', 'delivered', 'failed', 'replied'
    external_id TEXT, -- ID from the provider
    sent_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Interviews Table
CREATE TABLE IF NOT EXISTS interviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id UUID REFERENCES candidates(id) ON DELETE CASCADE,
    scheduled_at TIMESTAMPTZ NOT NULL,
    status TEXT DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled', 'no_show')),
    meeting_link TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Helper: Function to automatically update 'updated_at'
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_candidates_updated_at
BEFORE UPDATE ON candidates
FOR EACH ROW
EXECUTE PROCEDURE update_updated_at_column();
