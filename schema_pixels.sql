-- Run this in your Supabase SQL Editor to create the pixel_configs table

CREATE TABLE IF NOT EXISTS pixel_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facebook JSONB NOT NULL DEFAULT '{
    "enabled": true,
    "mode": "id",
    "pixelId": "1405985668164595",
    "customCode": ""
  }'::jsonb,
  tiktok JSONB NOT NULL DEFAULT '{
    "enabled": false,
    "mode": "id",
    "pixelId": "",
    "customCode": ""
  }'::jsonb,
  events JSONB NOT NULL DEFAULT '{
    "view_content": {
      "enabled": true,
      "fbEvent": "ViewContent",
      "ttEvent": "ViewContent"
    },
    "submit_information": {
      "enabled": true,
      "fbEvent": "Lead",
      "ttEvent": "SubmitForm"
    },
    "book_meetings": {
      "enabled": true,
      "fbEvent": "Schedule",
      "ttEvent": "Schedule"
    }
  }'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default row if table is empty
INSERT INTO pixel_configs (facebook, tiktok, events)
SELECT
  '{"enabled": true, "mode": "id", "pixelId": "1405985668164595", "customCode": ""}'::jsonb,
  '{"enabled": false, "mode": "id", "pixelId": "", "customCode": ""}'::jsonb,
  '{"view_content": {"enabled": true, "fbEvent": "ViewContent", "ttEvent": "ViewContent"}, "submit_information": {"enabled": true, "fbEvent": "Lead", "ttEvent": "SubmitForm"}, "book_meetings": {"enabled": true, "fbEvent": "Schedule", "ttEvent": "Schedule"}}'::jsonb
WHERE NOT EXISTS (SELECT 1 FROM pixel_configs);

-- Enable RLS
ALTER TABLE pixel_configs ENABLE ROW LEVEL SECURITY;

-- Public read so visitors on landing pages & booking pages can load active pixels
CREATE POLICY "Allow public to read pixel configs"
  ON pixel_configs FOR SELECT
  TO anon, authenticated
  USING (true);

-- Authenticated users can insert and update pixel configs
CREATE POLICY "Allow authenticated to insert pixel configs"
  ON pixel_configs FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow authenticated to update pixel configs"
  ON pixel_configs FOR UPDATE
  TO authenticated
  USING (true);
