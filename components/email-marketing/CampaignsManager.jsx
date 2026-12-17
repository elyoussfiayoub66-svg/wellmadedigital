'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Plus, Play, Pause, Trash2, Calendar, ShieldCheck, AlertCircle, X, Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CampaignsManager() {
  const [campaigns, setCampaigns] = useState([]);
  const [workflows, setWorkflows] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [dbNiches, setDbNiches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    campaign_type: 'permitted',
    provider: 'brevo',
    workflow_id: '',
    template_id: '',
    niches: [],
    sender_name: 'PRIME Team',
    sender_email: '',
    scheduled_at: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    try {
      const supabase = createClient();
      const [{ data: campData }, { data: wfData }, { data: tplData }, { data: nicheRows }] = await Promise.all([
        supabase.from('email_campaigns').select('*').order('created_at', { ascending: false }),
        supabase.from('email_workflows').select('id, name, status, niches'),
        supabase.from('email_templates').select('id, name, subject'),
        supabase.from('prospects').select('niche').not('niche', 'is', null),
      ]);
      setCampaigns(campData || []);
      setWorkflows(wfData || []);
      setTemplates(tplData || []);
      const uniqueNiches = [...new Set((nicheRows || []).map((r) => r.niche?.trim()).filter(Boolean))].sort();
      setDbNiches(uniqueNiches);
    } catch (err) {
      toast.error('Failed to load campaigns');
    } finally {
      setLoading(false);
    }
  }

  function toggleNiche(niche) {
    setForm((prev) => ({
      ...prev,
      niches: prev.niches.includes(niche)
        ? prev.niches.filter((n) => n !== niche)
        : [...prev.niches, niche],
    }));
  }

  async function handleCreateCampaign(e) {
    e.preventDefault();
    if (!form.name.trim()) return toast.error('Campaign name is required');
    if (form.niches.length === 0) return toast.error('Select at least one niche');
    if (form.campaign_type === 'cold_outreach' && form.provider === 'brevo') {
      return toast.error('Brevo cannot be used for cold outreach. Select a compliant cold-outreach provider.');
    }

    try {
      const supabase = createClient();
      const { error } = await supabase.from('email_campaigns').insert({
        name: form.name.trim(),
        campaign_type: form.campaign_type,
        provider: form.provider,
        workflow_id: form.workflow_id || null,
        template_id: form.template_id || null,
        niches: form.niches,
        sender_name: form.sender_name,
        sender_email: form.sender_email,
        status: form.scheduled_at ? 'scheduled' : 'draft',
        scheduled_at: form.scheduled_at || null,
      });
      if (error) throw error;
      toast.success('Campaign created');
      setIsModalOpen(false);
      setForm({
        name: '',
        campaign_type: 'permitted',
        provider: 'brevo',
        workflow_id: '',
        template_id: '',
        niches: [],
        sender_name: 'PRIME Team',
        sender_email: '',
        scheduled_at: '',
      });
      fetchData();
    } catch (err) {
      toast.error(err.message);
    }
  }

  async function toggleStatus(camp) {
    const nextStatus = camp.status === 'active' ? 'paused' : 'active';
    const supabase = createClient();
    const { error } = await supabase.from('email_campaigns').update({ status: nextStatus }).eq('id', camp.id);
    if (error) return toast.error(error.message);
    toast.success(`Campaign ${nextStatus}`);
    fetchData();
  }

  async function deleteCampaign(id) {
    const supabase = createClient();
    const { error } = await supabase.from('email_campaigns').delete().eq('id', id);
    if (error) return toast.error(error.message);
    toast.success('Campaign deleted');
    fetchData();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-brand-text">Campaign Management</h2>
          <p className="text-xs text-brand-text/60">
            Permitted marketing uses Brevo. Cold outreach is isolated to compliant providers.
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-brand-accent text-white px-4 py-2 rounded-lg text-sm font-medium hover:opacity-90"
        >
          <Plus className="w-4 h-4" /> New Campaign
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-brand-text/50 text-sm">Loading campaigns...</div>
      ) : campaigns.length === 0 ? (
        <div className="bg-brand-surface border border-brand-border rounded-xl p-12 text-center">
          <Megaphone className="w-8 h-8 text-brand-text/30 mx-auto mb-3" />
          <p className="text-brand-text font-medium">No campaigns yet</p>
          <p className="text-xs text-brand-text/50 mt-1">Create your first email campaign and link a workflow or template.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {campaigns.map((camp) => (
            <div key={camp.id} className="bg-brand-surface border border-brand-border rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="font-semibold text-brand-text">{camp.name}</h3>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-medium capitalize ${
                    camp.status === 'active' ? 'bg-emerald-500/15 text-emerald-400' :
                    camp.status === 'paused' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-brand-bg text-brand-text/70 border border-brand-border'
                  }`}>
                    {camp.status}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[11px] font-medium ${
                    camp.campaign_type === 'permitted'
                      ? 'bg-blue-500/15 text-blue-400'
                      : 'bg-purple-500/15 text-purple-400'
                  }`}>
                    {camp.campaign_type === 'permitted' ? 'Permitted (Brevo)' : 'Cold Outreach'}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-brand-text/60">
                  <span>Niches: {(camp.niches || []).join(', ') || 'None'}</span>
                  {camp.scheduled_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {new Date(camp.scheduled_at).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => toggleStatus(camp)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-border bg-brand-bg text-xs font-medium hover:border-brand-accent"
                >
                  {camp.status === 'active' ? <><Pause className="w-3.5 h-3.5" /> Pause</> : <><Play className="w-3.5 h-3.5" /> Activate</>}
                </button>
                <button
                  onClick={() => deleteCampaign(camp.id)}
                  className="p-2 rounded-lg border border-brand-border text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-end justify-center">
          <div className="bg-brand-surface border-t border-x border-brand-border rounded-t-2xl w-full max-h-[88vh] overflow-y-auto p-6 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-200">
            <div className="w-10 h-1 bg-brand-border rounded-full mx-auto mb-2" />
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-brand-text">Create Email Campaign</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-brand-text/60 hover:text-brand-text">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateCampaign} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-brand-text/70 mb-1">Campaign Name *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Q1 Beauty Institutes Follow-up"
                  className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Campaign Type</label>
                  <select
                    value={form.campaign_type}
                    onChange={(e) => setForm({
                      ...form,
                      campaign_type: e.target.value,
                      provider: e.target.value === 'permitted' ? 'brevo' : 'custom_smtp',
                    })}
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  >
                    <option value="permitted">Permitted Email Marketing</option>
                    <option value="cold_outreach">B2B Cold Outreach</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Provider</label>
                  <select
                    value={form.provider}
                    onChange={(e) => setForm({ ...form, provider: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  >
                    {form.campaign_type === 'permitted' ? (
                      <option value="brevo">Brevo (Permitted Only)</option>
                    ) : (
                      <option value="custom_smtp">Compliant Cold-Email Provider (SMTP/API)</option>
                    )}
                  </select>
                </div>
              </div>

              {form.campaign_type === 'permitted' ? (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20 text-xs text-blue-300">
                  <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Brevo is strictly used for opted-in / permitted contacts in compliance with acceptable-use policies.</span>
                </div>
              ) : (
                <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>Cold outreach routes through a dedicated compliant provider, separate from Brevo.</span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Workflow</label>
                  <select
                    value={form.workflow_id}
                    onChange={(e) => setForm({ ...form, workflow_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  >
                    <option value="">None (Single Send)</option>
                    {workflows.map((wf) => (
                      <option key={wf.id} value={wf.id}>{wf.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Template</label>
                  <select
                    value={form.template_id}
                    onChange={(e) => setForm({ ...form, template_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  >
                    <option value="">Select Template...</option>
                    {templates.map((tpl) => (
                      <option key={tpl.id} value={tpl.id}>{tpl.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text/70 mb-1.5">Target Niches *</label>
                <div className="flex flex-wrap gap-2">
                  {dbNiches.length === 0 ? (
                    <span className="text-xs text-brand-text/50">No niches found in prospects database.</span>
                  ) : (
                    dbNiches.map((niche) => (
                      <button
                        type="button"
                        key={niche}
                        onClick={() => toggleNiche(niche)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-colors ${
                          form.niches.includes(niche)
                            ? 'bg-brand-accent text-white border-brand-accent'
                            : 'bg-brand-bg text-brand-text/70 border-brand-border'
                        }`}
                      >
                        {niche}
                      </button>
                    ))
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Sender Name</label>
                  <input
                    type="text"
                    value={form.sender_name}
                    onChange={(e) => setForm({ ...form, sender_name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-brand-text/70 mb-1">Sender Email</label>
                  <input
                    type="email"
                    value={form.sender_email}
                    onChange={(e) => setForm({ ...form, sender_email: e.target.value })}
                    placeholder="hello@yourdomain.com"
                    className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-brand-text/70 mb-1">Schedule (Optional)</label>
                <input
                  type="datetime-local"
                  value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-brand-border text-sm text-brand-text/70"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-medium"
                >
                  Create Campaign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
