-- Run this in your Supabase SQL Editor to enable WhatsApp Ad Lead Capture Rules

CREATE TABLE IF NOT EXISTS whatsapp_lead_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_account_id UUID REFERENCES whatsapp_accounts(id) ON DELETE CASCADE,
  name TEXT,
  match_text TEXT NOT NULL,
  match_type TEXT DEFAULT 'exact' CHECK (match_type IN ('exact', 'starts_with', 'contains')),
  lead_status TEXT DEFAULT 'NEW',
  is_active BOOLEAN DEFAULT true,
  leads_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()),
  updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now())
);

ALTER TABLE whatsapp_lead_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow authenticated full access to whatsapp_lead_rules"
  ON whatsapp_lead_rules FOR ALL TO authenticated USING (true) WITH CHECK (true);
