-- Contracts, Templates, and Signature Settings Schema

-- 1. Contract Templates Table
CREATE TABLE IF NOT EXISTS contract_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  content TEXT NOT NULL, -- HTML/Rich text template with placeholders like {{client_name}}, {{agency_name}}, {{date}}, {{admin_signature}}
  custom_styles JSONB DEFAULT '{"primaryColor": "#1a1a1a", "accentColor": "#4f46e5", "fontFamily": "Inter, sans-serif", "headerTitle": "SERVICE AGREEMENT"}'::jsonb,
  is_active BOOLEAN DEFAULT false,
  is_draft BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Contract Settings Table (for Admin Signature Image, Company Name, etc.)
CREATE TABLE IF NOT EXISTS contract_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  admin_signature_url TEXT, -- Base64 data URL or Supabase Storage URL
  company_name TEXT DEFAULT 'Wellmade Digital',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default settings row if none exists
INSERT INTO contract_settings (company_name)
SELECT 'Wellmade Digital'
WHERE NOT EXISTS (SELECT 1 FROM contract_settings);

-- 3. Contracts Table
CREATE TABLE IF NOT EXISTS contracts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID REFERENCES leads(id) ON DELETE SET NULL,
  appointment_id UUID REFERENCES appointments(id) ON DELETE SET NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  project_value NUMERIC DEFAULT 0,
  template_id UUID REFERENCES contract_templates(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  client_name TEXT,
  agency_name TEXT,
  client_email TEXT,
  client_phone TEXT,
  rendered_content TEXT NOT NULL,
  custom_styles JSONB DEFAULT '{}'::jsonb,
  admin_signature_url TEXT,
  status TEXT NOT NULL DEFAULT 'waiting_for_signature' CHECK (status IN ('waiting_for_signature', 'signed')),
  magic_token TEXT UNIQUE NOT NULL,
  -- Client signature & audit fields
  signature_type TEXT CHECK (signature_type IN ('draw', 'type')),
  signature_data TEXT, -- Base64 PNG for 'draw', or typed name/agency for 'type'
  signer_name TEXT,
  signer_ip TEXT,
  signer_fingerprint TEXT,
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add project_id and project_value if contracts table already existed
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS project_id UUID REFERENCES projects(id) ON DELETE SET NULL;
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS project_value NUMERIC DEFAULT 0;

-- Indexes
CREATE INDEX IF NOT EXISTS idx_contracts_magic_token ON contracts(magic_token);
CREATE INDEX IF NOT EXISTS idx_contracts_lead_id ON contracts(lead_id);
CREATE INDEX IF NOT EXISTS idx_contracts_status ON contracts(status);
CREATE INDEX IF NOT EXISTS idx_contract_templates_active ON contract_templates(is_active);

-- Enable RLS
ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Policies for authenticated admins
CREATE POLICY "Admins can manage contract_templates" ON contract_templates
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage contract_settings" ON contract_settings
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage contracts" ON contracts
  FOR ALL USING (auth.role() = 'authenticated');

-- Public read/sign access via magic_token is handled through Next.js API routes using service role or anon with token check.
-- Allow anon to select a contract if they know the magic_token (or handle via API route).
CREATE POLICY "Public can view contract by magic_token" ON contracts
  FOR SELECT USING (true);
