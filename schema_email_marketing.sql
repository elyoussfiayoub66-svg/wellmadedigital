-- PRIME CRM: Email Marketing & Autonomous Sequences Schema
-- Preserves existing `prospects`, `workflows`, `notifications` tables.

-- 1. Email Workflows
CREATE TABLE IF NOT EXISTS email_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused')),
  niches TEXT[] NOT NULL DEFAULT '{}',
  nodes JSONB NOT NULL DEFAULT '[]'::jsonb,
  edges JSONB NOT NULL DEFAULT '[]'::jsonb,
  settings JSONB NOT NULL DEFAULT '{}'::jsonb,
  total_enrolled INTEGER NOT NULL DEFAULT 0,
  total_sent INTEGER NOT NULL DEFAULT 0,
  last_run_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Email Templates (Visual, HTML, and ZIP-imported)
CREATE TABLE IF NOT EXISTS email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  preview_text TEXT DEFAULT '',
  html_content TEXT NOT NULL DEFAULT '',
  original_html TEXT,
  design_json JSONB DEFAULT '[]'::jsonb,
  source_type TEXT NOT NULL DEFAULT 'visual' CHECK (source_type IN ('visual', 'html', 'zip')),
  zip_filename TEXT,
  assets_map JSONB DEFAULT '{}'::jsonb,
  niche TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Email Campaigns
CREATE TABLE IF NOT EXISTS email_campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  campaign_type TEXT NOT NULL DEFAULT 'permitted' CHECK (campaign_type IN ('permitted', 'cold_outreach')),
  provider TEXT NOT NULL DEFAULT 'brevo' CHECK (provider IN ('brevo', 'custom_smtp')),
  workflow_id UUID REFERENCES email_workflows(id) ON DELETE SET NULL,
  template_id UUID REFERENCES email_templates(id) ON DELETE SET NULL,
  niches TEXT[] NOT NULL DEFAULT '{}',
  audience_filter JSONB NOT NULL DEFAULT '{}'::jsonb,
  sender_name TEXT NOT NULL DEFAULT '',
  sender_email TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'active', 'paused', 'completed')),
  scheduled_at TIMESTAMPTZ,
  stats JSONB NOT NULL DEFAULT '{"sent":0,"delivered":0,"bounced":0,"replies":0,"positive_replies":0,"unsubscribes":0,"meetings_booked":0}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Autonomous Sequence Execution Queue
CREATE TABLE IF NOT EXISTS email_sequences_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES email_campaigns(id) ON DELETE CASCADE,
  workflow_id UUID REFERENCES email_workflows(id) ON DELETE CASCADE,
  prospect_id UUID REFERENCES prospects(id) ON DELETE CASCADE,
  current_node_id TEXT,
  step_index INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'completed', 'stopped', 'failed')),
  stop_reason TEXT,
  next_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  retry_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  idempotency_key TEXT UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Email Events (Real provider & CRM events for Analytics)
CREATE TABLE IF NOT EXISTS email_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES email_campaigns(id) ON DELETE SET NULL,
  workflow_id UUID REFERENCES email_workflows(id) ON DELETE SET NULL,
  template_id UUID REFERENCES email_templates(id) ON DELETE SET NULL,
  prospect_id UUID REFERENCES prospects(id) ON DELETE SET NULL,
  step_index INTEGER DEFAULT 0,
  niche TEXT,
  event_type TEXT NOT NULL CHECK (event_type IN ('sent', 'delivered', 'opened', 'clicked', 'bounced', 'hard_bounce', 'unsubscribed', 'replied', 'positive_reply', 'meeting_booked')),
  provider_message_id TEXT,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Email Inbox Messages (Replies & Thread History)
CREATE TABLE IF NOT EXISTS email_inbox_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prospect_id UUID REFERENCES prospects(id) ON DELETE SET NULL,
  campaign_id UUID REFERENCES email_campaigns(id) ON DELETE SET NULL,
  workflow_id UUID REFERENCES email_workflows(id) ON DELETE SET NULL,
  thread_id TEXT,
  gmail_thread_id TEXT,
  direction TEXT NOT NULL DEFAULT 'inbound' CHECK (direction IN ('inbound', 'outbound')),
  from_email TEXT NOT NULL,
  to_email TEXT NOT NULL,
  subject TEXT DEFAULT '',
  body_text TEXT DEFAULT '',
  body_html TEXT DEFAULT '',
  classification TEXT NOT NULL DEFAULT 'unclassified' CHECK (classification IN ('unclassified', 'positive', 'neutral', 'negative', 'out_of_office', 'unsubscribe')),
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  received_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Suppression List (Unsubscribes & Hard Bounces)
CREATE TABLE IF NOT EXISTS email_suppression_list (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  reason TEXT NOT NULL DEFAULT 'unsubscribed' CHECK (reason IN ('unsubscribed', 'hard_bounce', 'manual', 'complaint')),
  source TEXT DEFAULT 'system',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Provider Settings (Non-secret configuration; API keys live in server env vars)
CREATE TABLE IF NOT EXISTS email_provider_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL UNIQUE CHECK (provider IN ('brevo', 'gmail', 'custom_smtp')),
  is_active BOOLEAN NOT NULL DEFAULT FALSE,
  sender_name TEXT DEFAULT '',
  sender_email TEXT DEFAULT '',
  reply_to_email TEXT DEFAULT '',
  daily_limit INTEGER NOT NULL DEFAULT 300,
  sending_window_start TEXT NOT NULL DEFAULT '09:00',
  sending_window_end TEXT NOT NULL DEFAULT '18:00',
  config JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_email_sequences_queue_due ON email_sequences_queue(status, next_run_at);
CREATE INDEX IF NOT EXISTS idx_email_events_campaign ON email_events(campaign_id, event_type);
CREATE INDEX IF NOT EXISTS idx_email_events_niche ON email_events(niche, event_type);
CREATE INDEX IF NOT EXISTS idx_email_inbox_prospect ON email_inbox_messages(prospect_id, received_at DESC);

-- Enable RLS
ALTER TABLE email_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_campaigns ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_sequences_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_inbox_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_suppression_list ENABLE ROW LEVEL SECURITY;
ALTER TABLE email_provider_settings ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated CRM users
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN SELECT unnest(ARRAY[
    'email_workflows',
    'email_templates',
    'email_campaigns',
    'email_sequences_queue',
    'email_events',
    'email_inbox_messages',
    'email_suppression_list',
    'email_provider_settings'
  ])
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "Allow authenticated full access to %I" ON %I;', tbl, tbl);
    EXECUTE format('CREATE POLICY "Allow authenticated full access to %I" ON %I FOR ALL TO authenticated USING (true);', tbl, tbl);
  END LOOP;
END $$;
