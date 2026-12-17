'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, AlertCircle, RefreshCw, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmailSettings() {
  const [brevoStatus, setBrevoStatus] = useState(null);
  const [testing, setTesting] = useState(false);
  const [senderName, setSenderName] = useState('PRIME Team');
  const [senderEmail, setSenderEmail] = useState('');
  const [replyToEmail, setReplyToEmail] = useState('');
  const [dailyLimit, setDailyLimit] = useState(300);
  const [windowStart, setWindowStart] = useState('09:00');
  const [windowEnd, setWindowEnd] = useState('18:00');

  useEffect(() => {
    loadSettings();
    testBrevo();
  }, []);

  async function loadSettings() {
    const supabase = createClient();
    const { data } = await supabase
      .from('email_provider_settings')
      .select('*')
      .eq('provider', 'brevo')
      .maybeSingle();
    if (data) {
      setSenderName(data.sender_name || 'PRIME Team');
      setSenderEmail(data.sender_email || '');
      setReplyToEmail(data.reply_to_email || '');
      setDailyLimit(data.daily_limit || 300);
      setWindowStart(data.sending_window_start || '09:00');
      setWindowEnd(data.sending_window_end || '18:00');
    }
  }

  async function testBrevo() {
    setTesting(true);
    try {
      const res = await fetch('/api/email-marketing/brevo/test-connection', { method: 'POST' });
      const data = await res.json();
      setBrevoStatus(data);
    } catch (err) {
      setBrevoStatus({ connected: false, error: err.message });
    } finally {
      setTesting(false);
    }
  }

  async function saveSettings(e) {
    e.preventDefault();
    const supabase = createClient();
    const { error } = await supabase.from('email_provider_settings').upsert(
      {
        provider: 'brevo',
        is_active: true,
        sender_name: senderName,
        sender_email: senderEmail,
        reply_to_email: replyToEmail,
        daily_limit: Number(dailyLimit),
        sending_window_start: windowStart,
        sending_window_end: windowEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'provider' }
    );
    if (error) return toast.error(error.message);
    toast.success('Settings saved');
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Brevo API Connection Card */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-brand-text">Brevo API Integration</h3>
            <p className="text-xs text-brand-text/60">
              API key is stored securely on the server via <code className="text-brand-accent">BREVO_API_KEY</code> in <code className="text-brand-accent">.env.local</code>.
            </p>
          </div>
          <button
            onClick={testBrevo}
            disabled={testing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-medium"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} /> Test Connection
          </button>
        </div>

        {brevoStatus && (
          <div className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
            brevoStatus.connected
              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300'
              : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
          }`}>
            {brevoStatus.connected ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Connected to Brevo ({brevoStatus.account?.email} • Plan: {brevoStatus.account?.plan})</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{brevoStatus.error || 'Not connected'}</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Sender & Sending Window */}
      <form onSubmit={saveSettings} className="bg-brand-surface border border-brand-border rounded-xl p-5 space-y-4">
        <h3 className="font-semibold text-brand-text">Default Sender & Sending Window</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Sender Name</label>
            <input
              type="text"
              value={senderName}
              onChange={(e) => setSenderName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Sender Email</label>
            <input
              type="email"
              value={senderEmail}
              onChange={(e) => setSenderEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Reply-To Email</label>
            <input
              type="email"
              value={replyToEmail}
              onChange={(e) => setReplyToEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Daily Send Limit</label>
            <input
              type="number"
              value={dailyLimit}
              onChange={(e) => setDailyLimit(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Window Start</label>
            <input
              type="time"
              value={windowStart}
              onChange={(e) => setWindowStart(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
          <div>
            <label className="block text-xs text-brand-text/60 mb-1">Window End</label>
            <input
              type="time"
              value={windowEnd}
              onChange={(e) => setWindowEnd(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
            />
          </div>
        </div>

        <button type="submit" className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-medium">
          <Save className="w-4 h-4" /> Save Settings
        </button>
      </form>
    </div>
  );
}
