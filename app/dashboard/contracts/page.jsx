'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import toast from 'react-hot-toast';
import {
  FileSignature,
  Plus,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eye,
  Trash2,
  Edit3,
  Sparkles,
  Upload,
  ExternalLink,
  Save,
  Check,
  X,
} from 'lucide-react';
import { DEFAULT_SECTIONS, sectionsToHtml } from '@/lib/contracts/templateRenderer';
import { downloadContractPDF } from '@/lib/contracts/pdfGenerator';
import RichTextEditor from '@/components/contracts/RichTextEditor';
import ContractDocumentView from '@/components/contracts/ContractDocumentView';

const PLACEHOLDERS = [
  { label: 'Client Name', value: '{{client_name}}' },
  { label: 'Agency Name', value: '{{agency_name}}' },
  { label: 'Client Email', value: '{{client_email}}' },
  { label: 'Client Phone', value: '{{client_phone}}' },
  { label: 'Date', value: '{{date}}' },
  { label: 'Company Name', value: '{{company_name}}' },
];

export default function ContractsPage() {
  const [activeTab, setActiveTab] = useState('contracts');
  const [contracts, setContracts] = useState([]);
  const [projectsMap, setProjectsMap] = useState({});
  const [invoicesByLead, setInvoicesByLead] = useState({});
  const [templates, setTemplates] = useState([]);
  const [settings, setSettings] = useState({ id: null, admin_signature_url: '', company_name: 'Wellmade Digital' });
  const [loading, setLoading] = useState(true);

  const [previewContract, setPreviewContract] = useState(null);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    sections: DEFAULT_SECTIONS,
    custom_styles: {
      headerTitle: 'CONTRACT',
      accentColor: '#6B1D1D',
      paperColor: '#F5F2EB',
    },
  });
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const supabase = createClient();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [contractsRes, templatesRes, settingsRes, projectsRes, invoicesRes] = await Promise.all([
        supabase.from('contracts').select('*').order('created_at', { ascending: false }),
        supabase.from('contract_templates').select('*').order('updated_at', { ascending: false }),
        supabase.from('contract_settings').select('*').limit(1).maybeSingle(),
        supabase.from('projects').select('id, name, lead_id, value, status'),
        supabase.from('invoices').select('id, invoice_number, project_id, lead_id, amount, status, type'),
      ]);

      if (contractsRes.data) setContracts(contractsRes.data);
      if (templatesRes.data) setTemplates(templatesRes.data);
      if (settingsRes.data) setSettings(settingsRes.data);
      if (projectsRes.data) {
        const pMap = {};
        projectsRes.data.forEach((p) => {
          pMap[p.id] = p;
          if (p.lead_id && !pMap[`lead_${p.lead_id}`]) pMap[`lead_${p.lead_id}`] = p;
        });
        setProjectsMap(pMap);
      }
      if (invoicesRes.data) {
        const iMap = {};
        invoicesRes.data.forEach((inv) => {
          const key = inv.lead_id || inv.project_id;
          if (!key) return;
          if (!iMap[key]) iMap[key] = [];
          iMap[key].push(inv);
        });
        setInvoicesByLead(iMap);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to load contracts data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleSyncClosedWon = async () => {
    setSyncing(true);
    try {
      const { data: wonAppts, error: apptErr } = await supabase
        .from('appointments')
        .select('id, lead_id, meeting_result, leads(id, full_name, agency_name, email, phone)')
        .eq('meeting_result', 'Closed Won');

      if (apptErr) throw apptErr;

      let createdCount = 0;
      for (const appt of wonAppts || []) {
        const lead = appt.leads;
        if (!lead) continue;
        const res = await fetch('/api/contracts/auto-generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            lead_id: lead.id,
            appointment_id: appt.id,
            client_name: lead.full_name,
            agency_name: lead.agency_name,
            client_email: lead.email,
            client_phone: lead.phone,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          toast.error(data.error || 'Failed to generate contract');
          break;
        }
        if (data.created) createdCount++;
      }

      if (createdCount > 0) {
        toast.success(`Generated ${createdCount} missing contract(s)!`);
        fetchAll();
      } else {
        toast.success('All Closed Won clients already have contracts.');
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Failed to sync Closed Won contracts');
    } finally {
      setSyncing(false);
    }
  };

  const copyMagicLink = (token) => {
    const url = `${window.location.origin}/contracts/sign/${token}`;
    navigator.clipboard.writeText(url);
    toast.success('Magic link copied to clipboard!');
  };

  const handleDeleteContract = async (id) => {
    if (!confirm('Delete this contract?')) return;
    const { error } = await supabase.from('contracts').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete contract');
    } else {
      toast.success('Contract deleted');
      setContracts((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const startNewTemplate = () => {
    setEditingTemplate('new');
    setTemplateForm({
      name: 'Standard Service Agreement',
      description: 'Editorial client contract template',
      sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
      custom_styles: {
        headerTitle: 'CONTRACT',
        accentColor: '#6B1D1D',
        paperColor: '#F5F2EB',
      },
    });
  };

  const startEditTemplate = (tpl) => {
    setEditingTemplate(tpl.id);
    const savedSections = tpl.custom_styles?.sections;
    setTemplateForm({
      name: tpl.name || '',
      description: tpl.description || '',
      sections:
        Array.isArray(savedSections) && savedSections.length > 0
          ? savedSections
          : [{ id: 'sec-1', headline: '1. Agreement Terms', content: tpl.content || '' }],
      custom_styles: {
        headerTitle: tpl.custom_styles?.headerTitle || 'CONTRACT',
        accentColor: tpl.custom_styles?.accentColor || '#6B1D1D',
        paperColor: tpl.custom_styles?.paperColor || '#F5F2EB',
      },
    });
  };

  const addSection = () => {
    const nextNum = templateForm.sections.length + 1;
    setTemplateForm((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: `sec-${Date.now()}`,
          headline: `${nextNum}. New Section`,
          content: '<p>Enter section details here...</p>',
        },
      ],
    }));
  };

  const removeSection = (id) => {
    if (templateForm.sections.length <= 1) {
      toast.error('Template must have at least one section');
      return;
    }
    setTemplateForm((prev) => ({
      ...prev,
      sections: prev.sections.filter((s) => s.id !== id),
    }));
  };

  const updateSection = (id, field, value) => {
    setTemplateForm((prev) => ({
      ...prev,
      sections: prev.sections.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }));
  };

  const saveTemplate = async (activate = false) => {
    if (!templateForm.name.trim()) {
      toast.error('Please enter a template name');
      return;
    }
    setSavingTemplate(true);
    try {
      if (activate) {
        await supabase.from('contract_templates').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
      }

      const payload = {
        name: templateForm.name,
        description: templateForm.description,
        content: sectionsToHtml(templateForm.sections),
        custom_styles: {
          ...templateForm.custom_styles,
          sections: templateForm.sections,
        },
        is_draft: !activate,
        is_active: activate,
        updated_at: new Date().toISOString(),
      };

      if (editingTemplate === 'new') {
        const { error } = await supabase.from('contract_templates').insert(payload);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('contract_templates').update(payload).eq('id', editingTemplate);
        if (error) throw error;
      }

      toast.success(activate ? 'Template saved & activated!' : 'Template saved as draft!');
      setEditingTemplate(null);
      fetchAll();
    } catch (err) {
      console.error(err);
      toast.error('Failed to save template');
    } finally {
      setSavingTemplate(false);
    }
  };

  const activateTemplate = async (id) => {
    try {
      await supabase.from('contract_templates').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
      const { error } = await supabase
        .from('contract_templates')
        .update({ is_active: true, is_draft: false, updated_at: new Date().toISOString() })
        .eq('id', id);
      if (error) throw error;
      toast.success('Template activated! New Closed Won contracts will use this template.');
      fetchAll();
    } catch (err) {
      console.error(err);
      toast.error('Failed to activate template');
    }
  };

  const deleteTemplate = async (id) => {
    if (!confirm('Delete this template?')) return;
    const { error } = await supabase.from('contract_templates').delete().eq('id', id);
    if (error) {
      toast.error('Failed to delete template');
    } else {
      toast.success('Template deleted');
      fetchAll();
    }
  };

  const handleSignatureUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be under 2MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setSettings((prev) => ({ ...prev, admin_signature_url: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      if (settings.id) {
        const { error } = await supabase
          .from('contract_settings')
          .update({
            admin_signature_url: settings.admin_signature_url,
            company_name: settings.company_name,
            updated_at: new Date().toISOString(),
          })
          .eq('id', settings.id);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from('contract_settings')
          .insert({
            admin_signature_url: settings.admin_signature_url,
            company_name: settings.company_name,
          })
          .select()
          .single();
        if (error) throw error;
        if (data) setSettings(data);
      }
      toast.success('Signature settings saved!');
    } catch (err) {
      console.error(err);
      toast.error('Failed to save settings');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="space-y-6 text-[#F7F5F0]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <FileSignature className="w-7 h-7 text-[#C2496B]" />
            Contracts
          </h1>
          <p className="text-sm text-[#F7F5F0]/60 mt-1">
            Auto-generated on Closed Won meetings. Manage templates, magic links, PDFs, and your signature.
          </p>
        </div>
        <button
          onClick={handleSyncClosedWon}
          disabled={syncing}
          className="px-4 py-2 rounded-xl border border-[#F7F5F0]/15 bg-[#151519] hover:bg-[#1B1B21] text-sm font-medium flex items-center gap-2 shrink-0 disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-[#C2496B]" />
          {syncing ? 'Syncing...' : 'Sync Closed Won'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#F7F5F0]/10 gap-6">
        {[
          { id: 'contracts', label: `Contracts (${contracts.length})` },
          { id: 'templates', label: `Templates (${templates.length})` },
          { id: 'signature', label: 'My Signature & Settings' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`pb-3 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-[#C2496B] text-[#F7F5F0]'
                : 'border-transparent text-[#F7F5F0]/50 hover:text-[#F7F5F0]/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONTRACTS LIST */}
      {activeTab === 'contracts' && (
        <div className="bg-[#151519] rounded-2xl border border-[#F7F5F0]/[0.08] overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-[#F7F5F0]/50 text-sm">Loading contracts...</div>
          ) : contracts.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <FileSignature className="w-10 h-10 mx-auto text-[#F7F5F0]/20" />
              <p className="font-medium text-[#F7F5F0]">No contracts generated yet</p>
              <p className="text-sm text-[#F7F5F0]/50">
                When a client&apos;s meeting result is marked <strong className="text-[#F7F5F0]/80">Closed Won</strong>, their contract will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#F7F5F0]/10 text-xs uppercase text-[#F7F5F0]/45 bg-[#1B1B21]">
                    <th className="py-3.5 px-4">Client / Agency</th>
                    <th className="py-3.5 px-4">Project &amp; Payments</th>
                    <th className="py-3.5 px-4">Status</th>
                    <th className="py-3.5 px-4">Created</th>
                    <th className="py-3.5 px-4">Audit (IP / Signed)</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F7F5F0]/[0.06] text-sm">
                  {contracts.map((c) => (
                    <tr key={c.id} className="hover:bg-[#F7F5F0]/[0.02] transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-[#F7F5F0]">{c.client_name || 'Unnamed Client'}</div>
                        <div className="text-xs text-[#F7F5F0]/50">{c.agency_name || c.client_email || '—'}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        {(() => {
                          const proj = (c.project_id && projectsMap[c.project_id]) || (c.lead_id && projectsMap[`lead_${c.lead_id}`]);
                          const invs = (c.lead_id && invoicesByLead[c.lead_id]) || (c.project_id && invoicesByLead[c.project_id]) || [];
                          const price = proj?.value ?? c.project_value ?? 0;
                          return (
                            <div className="space-y-1">
                              <div className="text-xs font-medium text-[#F7F5F0]">
                                {proj ? proj.name : 'No project linked'}{' '}
                                <span className="text-[#C8A464] font-semibold">
                                  (${Number(price).toLocaleString()})
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {invs.length > 0 ? (
                                  invs.map((inv) => (
                                    <span
                                      key={inv.id}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                        inv.status === 'Paid'
                                          ? 'bg-emerald-500/15 text-emerald-400'
                                          : 'bg-amber-500/15 text-amber-300'
                                      }`}
                                    >
                                      {inv.type || 'Invoice'}: ${Number(inv.amount || 0).toLocaleString()} ({inv.status})
                                    </span>
                                  ))
                                ) : (
                                  <span className="text-[11px] text-[#F7F5F0]/40">No invoices yet</span>
                                )}
                              </div>
                            </div>
                          );
                        })()}
                      </td>
                      <td className="py-3.5 px-4">
                        {c.status === 'signed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-300 border border-amber-500/20">
                            <Clock className="w-3.5 h-3.5" /> Waiting for Signature
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#F7F5F0]/60">
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#F7F5F0]/60">
                        {c.status === 'signed' ? (
                          <div>
                            <div>Signed: {new Date(c.signed_at).toLocaleString()}</div>
                            <div className="text-[#F7F5F0]/40">IP: {c.signer_ip || 'N/A'}</div>
                          </div>
                        ) : (
                          <span className="text-[#F7F5F0]/35">Pending client</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => copyMagicLink(c.magic_token)}
                            title="Copy Magic Link"
                            className="p-2 rounded-lg border border-[#F7F5F0]/10 hover:bg-[#F7F5F0]/5 text-xs flex items-center gap-1.5 text-[#F7F5F0]/80"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy Link
                          </button>
                          <a
                            href={`/contracts/sign/${c.magic_token}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open Magic Link"
                            className="p-2 rounded-lg border border-[#F7F5F0]/10 hover:bg-[#F7F5F0]/5 text-[#F7F5F0]/80"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => setPreviewContract(c)}
                            title="Preview Contract"
                            className="p-2 rounded-lg border border-[#F7F5F0]/10 hover:bg-[#F7F5F0]/5 text-[#F7F5F0]/80"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => downloadContractPDF(c)}
                            title="Download PDF"
                            className="p-2 rounded-lg bg-[#C2496B] text-white hover:bg-[#a93b5a] text-xs flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button
                            onClick={() => handleDeleteContract(c.id)}
                            title="Delete"
                            className="p-2 rounded-lg text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: TEMPLATES */}
      {activeTab === 'templates' && (
        <div className="space-y-6">
          {!editingTemplate ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-sm text-[#F7F5F0]/60">
                  Draft custom contract templates and activate the one you want used for new Closed Won clients.
                </p>
                <button
                  onClick={startNewTemplate}
                  className="px-4 py-2 bg-[#C2496B] text-white rounded-xl hover:bg-[#a93b5a] flex items-center gap-2 text-sm font-medium shrink-0"
                >
                  <Plus className="w-4 h-4" /> New Template
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className={`p-5 rounded-2xl border bg-[#151519] flex flex-col justify-between gap-4 ${
                      tpl.is_active ? 'border-[#C2496B] ring-1 ring-[#C2496B]/50' : 'border-[#F7F5F0]/[0.08]'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-base text-[#F7F5F0]">{tpl.name}</h3>
                        {tpl.is_active ? (
                          <span className="px-2 py-0.5 text-xs font-medium bg-[#C2496B]/20 text-[#C2496B] rounded-full flex items-center gap-1 shrink-0">
                            <Sparkles className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs font-medium bg-[#F7F5F0]/10 text-[#F7F5F0]/60 rounded-full shrink-0">
                            Draft
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#F7F5F0]/50 mt-1">{tpl.description || 'No description'}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-[#F7F5F0]/[0.08]">
                      <button
                        onClick={() => startEditTemplate(tpl)}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-[#F7F5F0]/10 hover:bg-[#F7F5F0]/5 text-xs font-medium flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {!tpl.is_active && (
                        <button
                          onClick={() => activateTemplate(tpl.id)}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-[#C2496B] text-white hover:bg-[#a93b5a] text-xs font-medium flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Activate
                        </button>
                      )}
                      <button
                        onClick={() => deleteTemplate(tpl.id)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-[#151519] rounded-2xl border border-[#F7F5F0]/[0.08] p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[#F7F5F0]/10 pb-4">
                <h2 className="text-lg font-bold">
                  {editingTemplate === 'new' ? 'Create Contract Template' : 'Edit Contract Template'}
                </h2>
                <button
                  onClick={() => setEditingTemplate(null)}
                  className="text-sm text-[#F7F5F0]/60 hover:text-[#F7F5F0] flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#F7F5F0]/70 mb-1">Template Name</label>
                  <input
                    type="text"
                    value={templateForm.name}
                    onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-[#F7F5F0]/15 bg-[#1B1B21] text-sm text-[#F7F5F0]"
                    placeholder="e.g. Web Development Agreement"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#F7F5F0]/70 mb-1">Header Title (Custom Design)</label>
                  <input
                    type="text"
                    value={templateForm.custom_styles.headerTitle}
                    onChange={(e) =>
                      setTemplateForm({
                        ...templateForm,
                        custom_styles: { ...templateForm.custom_styles, headerTitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[#F7F5F0]/15 bg-[#1B1B21] text-sm text-[#F7F5F0]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#F7F5F0]/70 mb-1">Accent Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={templateForm.custom_styles.accentColor}
                      onChange={(e) =>
                        setTemplateForm({
                          ...templateForm,
                          custom_styles: { ...templateForm.custom_styles, accentColor: e.target.value },
                        })
                      }
                      className="h-9 w-14 rounded cursor-pointer border border-[#F7F5F0]/15 bg-transparent"
                    />
                    <span className="text-xs text-[#F7F5F0]/60">{templateForm.custom_styles.accentColor}</span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left: Section-based Builder */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wider text-[#F7F5F0]/70">
                      Contract Sections ({templateForm.sections.length})
                    </label>
                    <button
                      type="button"
                      onClick={addSection}
                      className="px-3 py-1.5 rounded-lg bg-[#C2496B]/20 text-[#C2496B] hover:bg-[#C2496B]/30 text-xs font-medium flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Section
                    </button>
                  </div>

                  <div className="space-y-4 max-h-[540px] overflow-y-auto pr-1">
                    {templateForm.sections.map((sec, idx) => (
                      <div
                        key={sec.id}
                        className="p-4 rounded-xl border border-[#F7F5F0]/10 bg-[#1B1B21]/60 space-y-3"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#C2496B] px-2 py-0.5 rounded bg-[#C2496B]/15">
                            #{idx + 1}
                          </span>
                          <input
                            type="text"
                            value={sec.headline}
                            onChange={(e) => updateSection(sec.id, 'headline', e.target.value)}
                            placeholder="Section Headline (e.g. 1. Scope of Work)"
                            className="flex-1 px-3 py-1.5 rounded-lg border border-[#F7F5F0]/15 bg-[#151519] text-sm font-semibold text-[#F7F5F0]"
                          />
                          <button
                            type="button"
                            onClick={() => removeSection(sec.id)}
                            title="Remove Section"
                            className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <RichTextEditor
                          value={sec.content}
                          onChange={(val) => updateSection(sec.id, 'content', val)}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right: Editorial Live Preview (matching reference design) */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#F7F5F0]/70 mb-3">
                    Live Editorial Preview
                  </label>
                  <div
                    className="rounded-xl shadow-2xl overflow-hidden border border-[#F7F5F0]/15 text-[#1C1917] max-h-[540px] overflow-y-auto"
                    style={{ backgroundColor: templateForm.custom_styles.paperColor || '#F5F2EB' }}
                  >
                    <div className="flex min-h-[500px]">
                      {/* Left Vertical Accent Column */}
                      <div className="w-20 sm:w-24 shrink-0 border-r border-[#1C1917]/15 flex flex-col items-center justify-between py-6 px-2">
                        <div className="text-center">
                          <div
                            className="text-xl font-serif italic font-bold tracking-tight"
                            style={{ color: templateForm.custom_styles.accentColor || '#6B1D1D' }}
                          >
                            WD
                          </div>
                          <div className="text-[8px] uppercase tracking-widest text-[#1C1917]/60 mt-0.5">
                            {settings.company_name || 'WELLMADE'}
                          </div>
                        </div>

                        <div
                          className="font-extrabold tracking-[0.22em] text-2xl sm:text-3xl select-none"
                          style={{
                            color: templateForm.custom_styles.accentColor || '#6B1D1D',
                            writingMode: 'vertical-rl',
                            transform: 'rotate(180deg)',
                          }}
                        >
                          {templateForm.custom_styles.headerTitle || 'CONTRACT'}
                        </div>

                        <div className="h-4" />
                      </div>

                      {/* Right Content Column */}
                      <div className="flex-1 p-6 sm:p-8 space-y-5">
                        {/* Metadata Header */}
                        <div className="text-[11px] space-y-1 text-[#1C1917]/80 pb-4 border-b border-[#1C1917]/20">
                          <div><strong>Client Name:</strong> {'{{client_name}}'}</div>
                          <div><strong>Client Email:</strong> {'{{client_email}}'}</div>
                          <div><strong>Agency / Company:</strong> {'{{agency_name}}'}</div>
                          <div><strong>Date:</strong> {'{{date}}'}</div>
                          <div><strong>Prepared By:</strong> {settings.company_name || 'Wellmade Digital'}</div>
                        </div>

                        {/* Sections */}
                        <div className="space-y-4">
                          {templateForm.sections.map((sec) => (
                            <div key={sec.id}>
                              <h3 className="text-xs font-bold text-[#1C1917] mb-1">{sec.headline}</h3>
                              <div
                                className="text-[11px] leading-relaxed text-[#3F3A36] prose prose-xs max-w-none"
                                dangerouslySetInnerHTML={{ __html: sec.content }}
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-[#F7F5F0]/10">
                <button
                  disabled={savingTemplate}
                  onClick={() => saveTemplate(false)}
                  className="px-4 py-2 rounded-xl border border-[#F7F5F0]/15 hover:bg-[#F7F5F0]/5 text-sm font-medium flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save as Draft
                </button>
                <button
                  disabled={savingTemplate}
                  onClick={() => saveTemplate(true)}
                  className="px-4 py-2 rounded-xl bg-[#C2496B] text-white hover:bg-[#a93b5a] text-sm font-medium flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4" /> Save & Activate Template
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MY SIGNATURE & SETTINGS */}
      {activeTab === 'signature' && (
        <div className="bg-[#151519] rounded-2xl border border-[#F7F5F0]/[0.08] p-6 max-w-2xl space-y-6">
          <div>
            <h2 className="text-lg font-bold">Provider Signature & Company Info</h2>
            <p className="text-sm text-[#F7F5F0]/60">
              Upload your signature image (PNG/JPG). It will be automatically embedded on all generated contracts and PDFs.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#F7F5F0]/80 mb-1">Company / Agency Name</label>
            <input
              type="text"
              value={settings.company_name || ''}
              onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#F7F5F0]/15 bg-[#1B1B21] text-sm text-[#F7F5F0]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-[#F7F5F0]/80 mb-2">Your Signature Image</label>
            <div className="border-2 border-dashed border-[#F7F5F0]/15 rounded-xl p-6 text-center space-y-3 bg-[#1B1B21]/50">
              {settings.admin_signature_url ? (
                <div className="space-y-3">
                  <img
                    src={settings.admin_signature_url}
                    alt="Admin Signature"
                    className="max-h-28 mx-auto bg-white p-2 rounded border"
                  />
                  <button
                    type="button"
                    onClick={() => setSettings({ ...settings, admin_signature_url: '' })}
                    className="text-xs text-red-400 hover:underline"
                  >
                    Remove Signature
                  </button>
                </div>
              ) : (
                <div className="text-sm text-[#F7F5F0]/50">No signature uploaded yet</div>
              )}

              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F7F5F0]/10 hover:bg-[#F7F5F0]/15 cursor-pointer text-sm font-medium">
                <Upload className="w-4 h-4" />
                {settings.admin_signature_url ? 'Replace Signature Image' : 'Upload Signature Image'}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleSignatureUpload} className="hidden" />
              </label>
            </div>
          </div>

          <button
            onClick={saveSettings}
            disabled={savingSettings}
            className="px-5 py-2.5 bg-[#C2496B] text-white rounded-xl hover:bg-[#a93b5a] text-sm font-medium flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewContract && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#151519] border border-[#F7F5F0]/15 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#F7F5F0]">{previewContract.title}</h3>
                <p className="text-xs text-[#F7F5F0]/60">
                  Status: {previewContract.status === 'signed' ? 'Signed' : 'Waiting for Signature'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadContractPDF(previewContract)}
                  className="px-3 py-1.5 rounded-lg bg-[#C2496B] text-white text-xs font-medium flex items-center gap-1.5 hover:bg-[#a93b5a]"
                >
                  <Download className="w-3.5 h-3.5" /> Download PDF
                </button>
                <button
                  onClick={() => setPreviewContract(null)}
                  className="p-2 hover:bg-[#F7F5F0]/10 rounded-lg text-[#F7F5F0]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <ContractDocumentView
              contract={previewContract}
              companyName={settings.company_name || 'Wellmade Digital'}
            />
          </div>
        </div>
      )}
    </div>
  );
}
