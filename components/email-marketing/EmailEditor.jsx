'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PERSONALIZATION_VARIABLES, renderTemplateWithFallbacks } from '@/lib/email-marketing/constants';
import {
  Eye, Code, Monitor, Smartphone, Send, Save, Plus, Trash2, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

const VISUAL_BLOCKS = [
  { type: 'heading', label: 'Heading', html: '<h2 style="margin:0 0 12px;font-size:22px;color:#111;">Quick question for {{business_name}}</h2>' },
  { type: 'text', label: 'Text', html: '<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#333;">Hi {{first_name}}, we help {{niche}} studios in {{city}} book more qualified appointments.</p>' },
  { type: 'button', label: 'Button', html: '<p style="margin:16px 0;"><a href="https://example.com" style="display:inline-block;padding:12px 22px;background:#e11d48;color:#fff;text-decoration:none;border-radius:6px;font-weight:600;">Book a 10-Min Chat</a></p>' },
  { type: 'image', label: 'Image', html: '<p style="margin:12px 0;"><img src="https://placehold.co/600x200/1a1a1f/f7f5f0?text=PRIME+CRM" alt="Banner" style="max-width:100%;border-radius:8px;" /></p>' },
  { type: 'divider', label: 'Divider', html: '<hr style="border:none;border-top:1px solid #e5e7eb;margin:18px 0;" />' },
  { type: 'spacer', label: 'Spacer', html: '<div style="height:24px;"></div>' },
];

export default function EmailEditor({ initialTemplate }) {
  const [mode, setMode] = useState('visual'); // 'visual' | 'html'
  const [previewDevice, setPreviewDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [templateName, setTemplateName] = useState('New Email Template');
  const [subject, setSubject] = useState('Quick question for {{business_name}}');
  const [previewText, setPreviewText] = useState('A quick idea for {{first_name}}');
  const [blocks, setBlocks] = useState([VISUAL_BLOCKS[0], VISUAL_BLOCKS[1], VISUAL_BLOCKS[2]]);
  const [htmlContent, setHtmlContent] = useState('');
  const [testEmail, setTestEmail] = useState('');
  const [sendingTest, setSendingTest] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (initialTemplate) {
      setTemplateName(initialTemplate.name || 'Imported Template');
      setSubject(initialTemplate.subject || '');
      setPreviewText(initialTemplate.preview_text || '');
      setHtmlContent(initialTemplate.html_content || '');
      setMode('html');
    }
  }, [initialTemplate]);

  const compiledHtml =
    mode === 'visual'
      ? `<!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f9fafb;padding:24px;"><div style="max-width:600px;margin:0 auto;background:#ffffff;padding:28px;border-radius:10px;">${blocks.map((b) => b.html).join('\n')}</div></body></html>`
      : htmlContent;

  const renderedPreview = renderTemplateWithFallbacks(compiledHtml, {
    first_name: 'Sarah',
    last_name: 'Connor',
    business_name: 'Lumiere Beauty Institute',
    city: 'Paris',
    niche: 'Beauty Institutes',
  });

  const hasUnsupportedFeatures = /<(script|video|iframe|form)/i.test(compiledHtml);

  function addBlock(block) {
    setBlocks((prev) => [...prev, { ...block, id: Date.now() }]);
  }

  function removeBlock(idx) {
    setBlocks((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSaveTemplate() {
    if (!templateName.trim()) return toast.error('Template name is required');
    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.from('email_templates').insert({
        name: templateName.trim(),
        subject,
        preview_text: previewText,
        html_content: compiledHtml,
        design_json: mode === 'visual' ? blocks : [],
        source_type: mode,
      });
      if (error) throw error;
      toast.success('Saved to Template Library');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleSendTest() {
    if (!testEmail.trim()) return toast.error('Enter a recipient email for the test');
    setSendingTest(true);
    try {
      const res = await fetch('/api/email-marketing/send-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toEmail: testEmail.trim(),
          subject,
          htmlContent: compiledHtml,
          senderName: 'PRIME CRM',
        }),
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'Test email failed');
      toast.success('Test email sent via Brevo!');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSendingTest(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Controls */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMode('visual')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              mode === 'visual' ? 'bg-brand-accent text-white border-brand-accent' : 'bg-brand-bg text-brand-text/70 border-brand-border'
            }`}
          >
            <Eye className="w-3.5 h-3.5 inline mr-1" /> Visual Editor
          </button>
          <button
            onClick={() => {
              if (mode === 'visual' && !htmlContent) setHtmlContent(compiledHtml);
              setMode('html');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
              mode === 'html' ? 'bg-brand-accent text-white border-brand-accent' : 'bg-brand-bg text-brand-text/70 border-brand-border'
            }`}
          >
            <Code className="w-3.5 h-3.5 inline mr-1" /> HTML Editor
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="email"
            value={testEmail}
            onChange={(e) => setTestEmail(e.target.value)}
            placeholder="test@email.com"
            className="px-3 py-1.5 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text"
          />
          <button
            onClick={handleSendTest}
            disabled={sendingTest}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-medium"
          >
            <Send className="w-3.5 h-3.5" /> {sendingTest ? 'Sending...' : 'Send Test'}
          </button>
          <button
            onClick={handleSaveTemplate}
            disabled={saving}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-accent text-white text-xs font-medium"
          >
            <Save className="w-3.5 h-3.5" /> Save as Template
          </button>
        </div>
      </div>

      {/* Metadata & Variables */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <input
          type="text"
          value={templateName}
          onChange={(e) => setTemplateName(e.target.value)}
          placeholder="Template Name"
          className="px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text"
        />
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="Subject Line"
          className="px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text"
        />
        <input
          type="text"
          value={previewText}
          onChange={(e) => setPreviewText(e.target.value)}
          placeholder="Preview Text"
          className="px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-xs text-brand-text"
        />
        <div className="md:col-span-3 flex flex-wrap items-center gap-1.5 text-[11px] text-brand-text/60">
          <span>Variables:</span>
          {PERSONALIZATION_VARIABLES.map((v) => (
            <code key={v.key} className="px-1.5 py-0.5 rounded bg-brand-bg border border-brand-border text-brand-accent">
              {v.key}
            </code>
          ))}
        </div>
      </div>

      {hasUnsupportedFeatures && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>Warning: Your HTML contains tags (&lt;script&gt;, &lt;iframe&gt;, &lt;video&gt;, or &lt;form&gt;) that most email clients strip or block.</span>
        </div>
      )}

      {/* Editor + Live Preview */}
      <div className="flex flex-col lg:flex-row gap-4 w-full">
        <div className="flex-1 min-w-0 bg-brand-surface border border-brand-border rounded-xl p-4 space-y-3">
          {mode === 'visual' ? (
            <>
              <div className="flex flex-wrap gap-1.5 pb-2 border-b border-brand-border">
                {VISUAL_BLOCKS.map((b) => (
                  <button
                    key={b.type}
                    onClick={() => addBlock(b)}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-brand-bg border border-brand-border text-xs hover:border-brand-accent"
                  >
                    <Plus className="w-3 h-3" /> {b.label}
                  </button>
                ))}
              </div>
              <div className="space-y-2 max-h-[460px] overflow-y-auto">
                {blocks.map((b, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-brand-bg border border-brand-border space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-brand-text/80">{b.label}</span>
                      <button onClick={() => removeBlock(idx)} className="text-red-400 hover:text-red-300">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={b.html}
                      onChange={(e) => {
                        const val = e.target.value;
                        setBlocks((prev) => prev.map((item, i) => (i === idx ? { ...item, html: val } : item)));
                      }}
                      className="w-full p-2 rounded bg-brand-surface border border-brand-border text-xs font-mono text-brand-text"
                    />
                  </div>
                ))}
              </div>
            </>
          ) : (
            <textarea
              value={htmlContent}
              onChange={(e) => setHtmlContent(e.target.value)}
              placeholder="Paste or write raw HTML email code..."
              className="w-full h-[500px] p-3 rounded-lg bg-brand-bg border border-brand-border text-xs font-mono text-brand-text"
            />
          )}
        </div>

        {/* Live Preview */}
        <div className="flex-1 min-w-0 bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-brand-border">
            <span className="text-xs font-semibold text-brand-text/70">Live Preview (with sample fallbacks)</span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => setPreviewDevice('desktop')}
                className={`p-1.5 rounded ${previewDevice === 'desktop' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text/60'}`}
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPreviewDevice('mobile')}
                className={`p-1.5 rounded ${previewDevice === 'mobile' ? 'bg-brand-accent text-white' : 'bg-brand-bg text-brand-text/60'}`}
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          <div className="flex-1 bg-neutral-100 rounded-lg mt-3 overflow-auto flex justify-center p-2">
            <iframe
              title="Email Live Preview"
              srcDoc={renderedPreview}
              className={`bg-white border-0 transition-all ${previewDevice === 'mobile' ? 'w-[375px]' : 'w-full'} h-[460px]`}
              sandbox=""
            />
          </div>
        </div>
      </div>
    </div>
  );
}
