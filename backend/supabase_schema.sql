-- AnalytixFest 2K27 - Supabase PostgreSQL Schema (MVP)
-- Run this in Supabase Dashboard -> SQL Editor

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Symposium Events Catalog
CREATE TABLE IF NOT EXISTS public.events (
    id TEXT PRIMARY KEY,
    case_code TEXT NOT NULL,
    title TEXT NOT NULL,
    codename TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('TECHNICAL', 'NON-TECHNICAL')),
    timing TEXT NOT NULL,
    venue TEXT NOT NULL,
    team_size TEXT NOT NULL,
    prize_pool TEXT NOT NULL,
    short_desc TEXT NOT NULL,
    is_flagship BOOLEAN NOT NULL DEFAULT FALSE,
    requires_team BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Participant / Squad Registrations
CREATE TABLE IF NOT EXISTS public.registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pass_code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    college TEXT NOT NULL,
    normalized_college TEXT NOT NULL,
    department TEXT NOT NULL,
    normalized_department TEXT NOT NULL,
    year TEXT NOT NULL CHECK (year IN ('UG I', 'UG II', 'UG III', 'UG IV', 'PG I', 'PG II')),
    email TEXT NOT NULL,
    reg_type TEXT NOT NULL CHECK (reg_type IN ('individual', 'team')),
    payment_mode TEXT NOT NULL CHECK (payment_mode IN ('online', 'onspot')),
    payment_status TEXT NOT NULL CHECK (payment_status IN ('COMPLETED', 'PENDING_ONSPOT')),
    registered_at DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_registrations_dept_quota
    ON public.registrations (normalized_college, normalized_department);

CREATE INDEX IF NOT EXISTS idx_registrations_pass_code
    ON public.registrations (pass_code);

-- 3. Selected Events Join Table
CREATE TABLE IF NOT EXISTS public.registration_events (
    registration_id UUID NOT NULL REFERENCES public.registrations(id) ON DELETE CASCADE,
    event_id TEXT NOT NULL REFERENCES public.events(id) ON DELETE RESTRICT,
    PRIMARY KEY (registration_id, event_id)
);

-- Lock down direct public/anon access; FastAPI backend uses the Service Role key.
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registration_events ENABLE ROW LEVEL SECURITY;

-- Grant explicit privileges to service_role (needed on newer Supabase projects)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.events TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.registrations TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.registration_events TO service_role;

