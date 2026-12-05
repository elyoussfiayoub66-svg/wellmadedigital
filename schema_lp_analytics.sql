-- LP Performance, Viewers, Unsubmitted Forms & Leads Tracking Schema
-- Run this in your Supabase SQL Editor

-- 1. Link leads to landing_pages
ALTER TABLE public.leads
  ADD COLUMN IF NOT EXISTS landing_page_id UUID REFERENCES public.landing_pages(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS lp_slug TEXT,
  ADD COLUMN IF NOT EXISTS form_data JSONB;

-- 2. LP Views / Viewers tracking table
CREATE TABLE IF NOT EXISTS public.lp_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  landing_page_id UUID REFERENCES public.landing_pages(id) ON DELETE CASCADE,
  lp_slug TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  session_id TEXT,
  device TEXT,
  browser TEXT,
  os TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  utm_content TEXT,
  utm_term TEXT,
  fbclid TEXT,
  user_agent TEXT,
  duration_seconds INTEGER DEFAULT 0,
  max_scroll_pct INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lp_views_lp_id ON public.lp_views(landing_page_id);
CREATE INDEX IF NOT EXISTS idx_lp_views_slug ON public.lp_views(lp_slug);
CREATE INDEX IF NOT EXISTS idx_lp_views_visitor ON public.lp_views(visitor_id);
CREATE INDEX IF NOT EXISTS idx_lp_views_created_at ON public.lp_views(created_at DESC);

-- 3. LP Form Sessions (tracks everyone who started/filled a form, submitted OR unsubmitted/abandoned, with ALL entered details)
CREATE TABLE IF NOT EXISTS public.lp_form_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT UNIQUE NOT NULL,
  landing_page_id UUID REFERENCES public.landing_pages(id) ON DELETE CASCADE,
  lp_slug TEXT NOT NULL,
  visitor_id TEXT NOT NULL,
  lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'STARTED', -- STARTED, ABANDONED, SUBMITTED
  partial_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  fields_filled TEXT[] DEFAULT '{}',
  last_field_focused TEXT,
  device TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  last_activity TIMESTAMPTZ DEFAULT NOW(),
  submitted_at TIMESTAMPTZ,
  abandoned_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_lp_form_sessions_lp_id ON public.lp_form_sessions(landing_page_id);
CREATE INDEX IF NOT EXISTS idx_lp_form_sessions_slug ON public.lp_form_sessions(lp_slug);
CREATE INDEX IF NOT EXISTS idx_lp_form_sessions_status ON public.lp_form_sessions(status);
CREATE INDEX IF NOT EXISTS idx_lp_form_sessions_last_activity ON public.lp_form_sessions(last_activity DESC);

-- 4. RLS Policies
ALTER TABLE public.lp_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lp_form_sessions ENABLE ROW LEVEL SECURITY;

-- Allow anon to insert/update views and form sessions (public LP visitors)
DROP POLICY IF EXISTS "Allow anon insert lp_views" ON public.lp_views;
CREATE POLICY "Allow anon insert lp_views" ON public.lp_views FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon update lp_views" ON public.lp_views;
CREATE POLICY "Allow anon update lp_views" ON public.lp_views FOR UPDATE TO anon USING (true);

DROP POLICY IF EXISTS "Allow anon insert lp_form_sessions" ON public.lp_form_sessions;
CREATE POLICY "Allow anon insert lp_form_sessions" ON public.lp_form_sessions FOR INSERT TO anon WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anon update lp_form_sessions" ON public.lp_form_sessions;
CREATE POLICY "Allow anon update lp_form_sessions" ON public.lp_form_sessions FOR UPDATE TO anon USING (true);

-- Allow authenticated users (admin/dashboard) full access
DROP POLICY IF EXISTS "Allow authenticated full access lp_views" ON public.lp_views;
CREATE POLICY "Allow authenticated full access lp_views" ON public.lp_views FOR ALL TO authenticated USING (true);

DROP POLICY IF EXISTS "Allow authenticated full access lp_form_sessions" ON public.lp_form_sessions;
CREATE POLICY "Allow authenticated full access lp_form_sessions" ON public.lp_form_sessions FOR ALL TO authenticated USING (true);
