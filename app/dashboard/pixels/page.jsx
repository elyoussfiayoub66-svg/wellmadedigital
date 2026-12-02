'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import {
  Save,
  Code2,
  Hash,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Play,
  Eye,
  FileText,
  CalendarCheck,
  Terminal,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  DEFAULT_PIXEL_CONFIG,
  EVENT_DEFINITIONS,
  PIXEL_STORAGE_KEY,
  mergePixelConfig,
  setActivePixelConfig,
  trackPixelEvent,
} from '@/lib/tracking/pixels';

const FACEBOOK_CODE_TEMPLATE = `<!-- Meta Pixel Code -->
<script>
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', 'YOUR_FACEBOOK_PIXEL_ID');
fbq('track', 'PageView');
</script>`;

const TIKTOK_CODE_TEMPLATE = `<!-- TikTok Pixel Code -->
<script>
!function (w, d, t) {
  w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie","holdConsent","revokeConsent","grantConsent"],ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.instance=function(t){for(var e=ttq._i[t]||[],n=0;n<ttq.methods.length;n++)ttq.setAndDefer(e,ttq.methods[n]);return e},ttq.load=function(e,n){var r="https://analytics.tiktok.com/i18n/pixel/events.js",o=n&&n.partner;ttq._i=ttq._i||{},ttq._i[e]=[],ttq._i[e]._u=r,ttq._t=ttq._t||{},ttq._t[e]=+new Date,ttq._o=ttq._o||{},ttq._o[e]=n||{};n=document.createElement("script");n.type="text/javascript",n.async=!0,n.src=r+"?sdkid="+e+"&lib="+t;e=document.getElementsByTagName("script")[0];e.parentNode.insertBefore(n,e)};
  ttq.load('YOUR_TIKTOK_PIXEL_ID');
  ttq.page();
}(window, document, 'ttq');
</script>`;

const EVENT_ICONS = {
  view_content: Eye,
  submit_information: FileText,
  book_meetings: CalendarCheck,
};

function ToggleSwitch({ enabled, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label={label}
      onClick={() => onChange(!enabled)}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors duration-200 focus:outline-none ${
        enabled
          ? 'bg-brand-accent border-brand-accent'
          : 'bg-brand-bg border-brand-border'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-brand-text shadow transition duration-200 ${
          enabled ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

function PlatformPixelCard({
  platformKey,
  title,
  subtitle,
  badgeColor,
  idPlaceholder,
  templateCode,
  data,
  onChange,
}) {
  const isIdMode = data.mode === 'id';

  const handleCopySnippet = () => {
    const snippet = isIdMode
      ? platformKey === 'facebook'
        ? FACEBOOK_CODE_TEMPLATE.replace('YOUR_FACEBOOK_PIXEL_ID', data.pixelId || 'YOUR_PIXEL_ID')
        : TIKTOK_CODE_TEMPLATE.replace('YOUR_TIKTOK_PIXEL_ID', data.pixelId || 'YOUR_PIXEL_ID')
      : data.customCode || '';

    if (!snippet) {
      toast.error('Nothing to copy yet');
      return;
    }
    navigator.clipboard.writeText(snippet);
    toast.success(`${title} snippet copied`);
  };

  return (
    <div className="bg-brand-surface border border-brand-border rounded-[10px] p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-lg border border-brand-border flex items-center justify-center font-semibold text-sm"
            style={{ backgroundColor: `${badgeColor}18`, color: badgeColor }}
          >
            {platformKey === 'facebook' ? 'FB' : 'TT'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-brand-text">{title}</h2>
              <span
                className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${
                  data.enabled
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                    : 'bg-brand-bg text-brand-muted border-brand-border'
                }`}
              >
                {data.enabled ? 'Active' : 'Disabled'}
              </span>
            </div>
            <p className="text-xs text-brand-muted mt-0.5">{subtitle}</p>
          </div>
        </div>

        <ToggleSwitch
          enabled={data.enabled}
          onChange={(val) => onChange({ ...data, enabled: val })}
          label={`Toggle ${title}`}
        />
      </div>

      {/* 2 Config Modes: By Pixel ID vs By Code */}
      <div className="bg-brand-bg border border-brand-border rounded-lg p-1 grid grid-cols-2 gap-1">
        <button
          type="button"
          onClick={() => onChange({ ...data, mode: 'id' })}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            isIdMode
              ? 'bg-brand-surface text-brand-text border border-brand-border shadow-sm'
              : 'text-brand-muted hover:text-brand-secondary'
          }`}
        >
          <Hash className="w-3.5 h-3.5" />
          By Pixel ID
        </button>
        <button
          type="button"
          onClick={() => onChange({ ...data, mode: 'code' })}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-medium transition-all ${
            !isIdMode
              ? 'bg-brand-surface text-brand-text border border-brand-border shadow-sm'
              : 'text-brand-muted hover:text-brand-secondary'
          }`}
        >
          <Code2 className="w-3.5 h-3.5" />
          By Code
        </button>
      </div>

      {/* Mode Content */}
      {isIdMode ? (
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-brand-secondary mb-1.5">
              {title} ID
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={data.pixelId || ''}
                onChange={(e) => onChange({ ...data, pixelId: e.target.value })}
                placeholder={idPlaceholder}
                className="flex-1 bg-brand-bg border border-brand-border rounded-lg px-3.5 py-2.5 text-sm text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-accent font-mono"
              />
              <button
                type="button"
                onClick={handleCopySnippet}
                className="px-3 py-2 bg-brand-bg border border-brand-border hover:border-brand-secondary/40 rounded-lg text-xs text-brand-secondary flex items-center gap-1.5 transition-colors"
                title="Copy generated snippet"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
            <p className="text-[11px] text-brand-muted mt-1.5">
              Automatically injects the official {title} base script and initializes events with this ID.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-brand-secondary">
              Custom Pixel Script Code
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...data, customCode: templateCode })}
                className="text-[11px] text-brand-gold hover:underline flex items-center gap-1"
              >
                <Sparkles className="w-3 h-3" />
                Load Template
              </button>
              <button
                type="button"
                onClick={handleCopySnippet}
                className="text-[11px] text-brand-secondary hover:text-brand-text flex items-center gap-1"
              >
                <Copy className="w-3 h-3" />
                Copy
              </button>
            </div>
          </div>
          <textarea
            rows={7}
            value={data.customCode || ''}
            onChange={(e) => onChange({ ...data, customCode: e.target.value })}
            placeholder={`Paste your ${title} <script>...</script> code here...`}
            className="w-full bg-brand-bg border border-brand-border rounded-lg p-3 text-xs text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-accent font-mono leading-relaxed resize-y"
          />
          <p className="text-[11px] text-brand-muted">
            Paste the full base code from {platformKey === 'facebook' ? 'Meta Events Manager' : 'TikTok Ads Manager'}. Both &lt;script&gt; tags and raw JS are supported.
          </p>
        </div>
      )}
    </div>
  );
}

export default function PixelConfigPage() {
  const [config, setConfig] = useState(DEFAULT_PIXEL_CONFIG);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [dbTableMissing, setDbTableMissing] = useState(false);
  const [eventLogs, setEventLogs] = useState([]);

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    setIsLoading(true);
    let localConfig = null;
    try {
      const saved = window.localStorage.getItem(PIXEL_STORAGE_KEY);
      if (saved) localConfig = mergePixelConfig(JSON.parse(saved));
    } catch {
      // Ignore storage errors
    }

    try {
      const res = await fetch('/api/pixels', { cache: 'no-store' });
      const data = await res.json();
      setDbTableMissing(Boolean(data.dbTableMissing));

      if (data.dbTableMissing && localConfig) {
        setConfig(setActivePixelConfig(localConfig));
      } else if (data.config) {
        setConfig(setActivePixelConfig(data.config));
      }
    } catch (error) {
      console.error('Failed to load pixel config:', error);
      if (localConfig) setConfig(setActivePixelConfig(localConfig));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const updated = setActivePixelConfig(config);
      window.dispatchEvent(new CustomEvent('pixel-config-updated', { detail: updated }));

      const res = await fetch('/api/pixels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save pixel configuration');
      }

      setDbTableMissing(Boolean(data.dbTableMissing));
      if (data.config) {
        setConfig(setActivePixelConfig(data.config));
      }

      if (data.dbTableMissing) {
        toast.success('Saved locally! Run schema_pixels.sql in Supabase for database sync.');
      } else {
        toast.success('Pixel configuration saved & activated');
      }
    } catch (error) {
      console.error('Save error:', error);
      toast.error(error.message || 'Could not save configuration');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetDefaults = () => {
    const reset = mergePixelConfig(DEFAULT_PIXEL_CONFIG);
    setConfig(reset);
    toast.success('Reset to default settings (click Save to apply)');
  };

  const handleEventChange = (eventKey, patch) => {
    setConfig((prev) => ({
      ...prev,
      events: {
        ...prev.events,
        [eventKey]: {
          ...prev.events[eventKey],
          ...patch,
        },
      },
    }));
  };

  const handleTestEvent = (eventKey, title) => {
    // Ensure latest unsaved config is active for testing
    setActivePixelConfig(config);
    const result = trackPixelEvent(eventKey, {
      content_name: `Test: ${title}`,
      test_mode: true,
    });

    const entry = {
      id: Date.now(),
      time: new Date().toLocaleTimeString(),
      title,
      eventKey,
      fbFired: result.facebook,
      ttFired: result.tiktok,
      fbEnabled: config.facebook.enabled,
      ttEnabled: config.tiktok.enabled,
    };

    setEventLogs((prev) => [entry, ...prev].slice(0, 8));
    toast.success(`Test fired for "${title}"`);
  };

  const copySqlSetup = () => {
    const sql = `CREATE TABLE IF NOT EXISTS pixel_configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  facebook JSONB NOT NULL DEFAULT '{"enabled": true, "mode": "id", "pixelId": "1405985668164595", "customCode": ""}'::jsonb,
  tiktok JSONB NOT NULL DEFAULT '{"enabled": false, "mode": "id", "pixelId": "", "customCode": ""}'::jsonb,
  events JSONB NOT NULL DEFAULT '{"view_content": {"enabled": true, "fbEvent": "ViewContent", "ttEvent": "ViewContent"}, "submit_information": {"enabled": true, "fbEvent": "Lead", "ttEvent": "SubmitForm"}, "book_meetings": {"enabled": true, "fbEvent": "Schedule", "ttEvent": "Schedule"}}'::jsonb,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE pixel_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow public to read pixel configs" ON pixel_configs FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow authenticated to insert pixel configs" ON pixel_configs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Allow authenticated to update pixel configs" ON pixel_configs FOR UPDATE TO authenticated USING (true);`;
    navigator.clipboard.writeText(sql);
    toast.success('SQL copied to clipboard');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-6 h-6 rounded-full border-2 border-brand-border border-t-brand-accent animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-brand-border pb-5">
        <div>
          <h1 className="text-2xl font-semibold text-brand-text tracking-tight">
            Pixel Configuration
          </h1>
          <p className="text-sm text-brand-secondary mt-1">
            Configure Facebook (Meta) &amp; TikTok Pixels by Pixel ID or Custom Code, and map conversion events.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2.5 rounded-lg border border-brand-border bg-brand-surface text-brand-secondary hover:text-brand-text text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="px-4 py-2.5 rounded-lg bg-brand-accent hover:bg-brand-accent/90 text-brand-text text-xs font-semibold flex items-center gap-2 transition-colors disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </div>

      {/* Optional Supabase Migration Notice */}
      {dbTableMissing && (
        <div className="bg-brand-surface border border-brand-gold/40 rounded-[10px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-brand-gold shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-brand-text">
                Database table <code className="text-brand-gold font-mono text-xs">pixel_configs</code> not found yet
              </p>
              <p className="text-xs text-brand-secondary mt-0.5">
                Your pixel settings are saved locally in your browser. Run <code className="font-mono">schema_pixels.sql</code> in Supabase SQL Editor to persist across all visitors and devices.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={copySqlSetup}
            className="shrink-0 px-3 py-2 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-gold/60 text-xs font-medium text-brand-gold flex items-center gap-1.5 transition-colors"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy SQL
          </button>
        </div>
      )}

      {/* Platform Pixel Cards (2 Configs: By Pixel ID & By Code) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <PlatformPixelCard
          platformKey="facebook"
          title="Facebook (Meta) Pixel"
          subtitle="Track conversions on Meta Ads via Pixel ID or custom script"
          badgeColor="#3b82f6"
          idPlaceholder="e.g. 1405985668164595"
          templateCode={FACEBOOK_CODE_TEMPLATE}
          data={config.facebook}
          onChange={(facebook) => setConfig((prev) => ({ ...prev, facebook }))}
        />

        <PlatformPixelCard
          platformKey="tiktok"
          title="TikTok Pixel"
          subtitle="Track conversions on TikTok Ads via Pixel ID or custom script"
          badgeColor="#C2496B"
          idPlaceholder="e.g. C9ABCDEF1234567890"
          templateCode={TIKTOK_CODE_TEMPLATE}
          data={config.tiktok}
          onChange={(tiktok) => setConfig((prev) => ({ ...prev, tiktok }))}
        />
      </div>

      {/* Events Configuration Section */}
      <div className="bg-brand-surface border border-brand-border rounded-[10px] p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-brand-border pb-4">
          <div>
            <h2 className="text-base font-semibold text-brand-text">
              Conversion Events Mapping
            </h2>
            <p className="text-xs text-brand-muted mt-0.5">
              Configure which events fire for View Content, Submit Information, and Book Meetings on both platforms.
            </p>
          </div>
          <span className="text-[11px] font-medium text-brand-gold bg-brand-gold/10 border border-brand-gold/30 px-2.5 py-1 rounded-full self-start sm:self-auto">
            3 Core Funnel Events
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {EVENT_DEFINITIONS.map((def) => {
            const evt = config.events[def.key];
            const Icon = EVENT_ICONS[def.key] || Eye;

            return (
              <div
                key={def.key}
                className={`bg-brand-bg border rounded-[10px] p-4 flex flex-col justify-between gap-4 transition-colors ${
                  evt.enabled ? 'border-brand-border' : 'border-brand-border/50 opacity-65'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-brand-surface border border-brand-border flex items-center justify-center text-brand-accent">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-brand-text">
                          {def.title}
                        </h3>
                      </div>
                    </div>
                    <ToggleSwitch
                      enabled={evt.enabled}
                      onChange={(val) => handleEventChange(def.key, { enabled: val })}
                      label={`Toggle ${def.title}`}
                    />
                  </div>

                  <p className="text-xs text-brand-muted leading-relaxed">
                    {def.description}
                  </p>

                  {/* Facebook Event Mapping */}
                  <div>
                    <label className="block text-[11px] font-medium text-brand-secondary mb-1">
                      Facebook Event Name
                    </label>
                    <select
                      value={evt.fbEvent}
                      onChange={(e) => handleEventChange(def.key, { fbEvent: e.target.value })}
                      disabled={!evt.enabled}
                      className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-xs text-brand-text focus:outline-none focus:border-brand-accent disabled:opacity-50"
                    >
                      {def.fbOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* TikTok Event Mapping */}
                  <div>
                    <label className="block text-[11px] font-medium text-brand-secondary mb-1">
                      TikTok Event Name
                    </label>
                    <select
                      value={evt.ttEvent}
                      onChange={(e) => handleEventChange(def.key, { ttEvent: e.target.value })}
                      disabled={!evt.enabled}
                      className="w-full bg-brand-surface border border-brand-border rounded-lg px-3 py-2 text-xs text-brand-text focus:outline-none focus:border-brand-accent disabled:opacity-50"
                    >
                      {def.ttOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleTestEvent(def.key, def.title)}
                  disabled={!evt.enabled}
                  className="w-full py-2 px-3 rounded-lg bg-brand-surface border border-brand-border hover:border-brand-accent/60 text-xs font-medium text-brand-text flex items-center justify-center gap-1.5 transition-colors disabled:opacity-40"
                >
                  <Play className="w-3.5 h-3.5 text-brand-accent" />
                  Test {def.title}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Event Test Console */}
      <div className="bg-brand-surface border border-brand-border rounded-[10px] p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-brand-accent" />
            <h3 className="text-sm font-semibold text-brand-text">Live Event Test Log</h3>
          </div>
          {eventLogs.length > 0 && (
            <button
              type="button"
              onClick={() => setEventLogs([])}
              className="text-xs text-brand-muted hover:text-brand-text"
            >
              Clear
            </button>
          )}
        </div>

        {eventLogs.length === 0 ? (
          <p className="text-xs text-brand-muted py-2">
            Click &quot;Test&quot; on any event above to verify Facebook (<code className="font-mono">fbq</code>) and TikTok (<code className="font-mono">ttq</code>) firing in your browser.
          </p>
        ) : (
          <div className="space-y-2">
            {eventLogs.map((log) => (
              <div
                key={log.id}
                className="bg-brand-bg border border-brand-border rounded-lg px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="font-medium text-brand-text">{log.title}</span>
                  <span className="text-brand-muted font-mono">[{log.time}]</span>
                </div>
                <div className="flex items-center gap-3 font-mono text-[11px]">
                  <span className={log.fbFired ? 'text-blue-400' : 'text-brand-muted'}>
                    FB: {log.fbFired || (log.fbEnabled ? 'fbq not loaded yet' : 'disabled')}
                  </span>
                  <span className={log.ttFired ? 'text-brand-accent' : 'text-brand-muted'}>
                    TT: {log.ttFired || (log.ttEnabled ? 'ttq not loaded yet' : 'disabled')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
