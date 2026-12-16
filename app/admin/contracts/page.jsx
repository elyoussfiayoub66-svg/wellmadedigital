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
import { DEFAULT_TEMPLATE_CONTENT } from '@/lib/contracts/templateRenderer';
import { downloadContractPDF } from '@/lib/contracts/pdfGenerator';

const PLACEHOLDERS = [
  { label: 'Client Name', value: '{{client_name}}' },
  { label: 'Agency Name', value: '{{agency_name}}' },
  { label: 'Client Email', value: '{{client_email}}' },
  { label: 'Client Phone', value: '{{client_phone}}' },
  { label: 'Date', value: '{{date}}' },
  { label: 'Company Name', value: '{{company_name}}' },
];

export default function AdminContractsPage() {
  const [activeTab, setActiveTab] = useState('contracts');
  const [contracts, setContracts] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [settings, setSettings] = useState({ id: null, admin_signature_url: '', company_name: 'Wellmade Digital' });
  const [loading, setLoading] = useState(true);

  // Preview modal
  const [previewContract, setPreviewContract] = useState(null);

  // Template editor state
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState({
    name: '',
    description: '',
    content: DEFAULT_TEMPLATE_CONTENT,
    custom_styles: {
      headerTitle: 'SERVICE AGREEMENT',
      accentColor: '#4f46e5',
      primaryColor: '#111827',
    },
  });
  const [savingTemplate, setSavingTemplate] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const supabase = createClient();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [contractsRes, templatesRes, settingsRes] = await Promise.all([
        supabase.from('contracts').select('*').order('created_at', { ascending: false }),
        supabase.from('contract_templates').select('*').order('updated_at', { ascending: false }),
        supabase.from('contract_settings').select('*').limit(1).maybeSingle(),
      ]);

      if (contractsRes.data) setContracts(contractsRes.data);
      if (templatesRes.data) setTemplates(templatesRes.data);
      if (settingsRes.data) setSettings(settingsRes.data);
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

  // Template handlers
  const startNewTemplate = () => {
    setEditingTemplate('new');
    setTemplateForm({
      name: 'Standard Service Agreement',
      description: 'Default client contract template',
      content: DEFAULT_TEMPLATE_CONTENT,
      custom_styles: {
        headerTitle: 'SERVICE AGREEMENT',
        accentColor: '#4f46e5',
        primaryColor: '#111827',
      },
    });
  };

  const startEditTemplate = (tpl) => {
    setEditingTemplate(tpl.id);
    setTemplateForm({
      name: tpl.name || '',
      description: tpl.description || '',
      content: tpl.content || DEFAULT_TEMPLATE_CONTENT,
      custom_styles: tpl.custom_styles || {
        headerTitle: 'SERVICE AGREEMENT',
        accentColor: '#4f46e5',
        primaryColor: '#111827',
      },
    });
  };

  const insertPlaceholder = (placeholder) => {
    setTemplateForm((prev) => ({
      ...prev,
      content: prev.content + ' ' + placeholder,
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
        content: templateForm.content,
        custom_styles: templateForm.custom_styles,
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

  // Signature Settings handlers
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
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <FileSignature className="w-8 h-8 text-indigo-600" />
            Contracts
          </h1>
          <p className="text-sm opacity-70 mt-1">
            Auto-generated on Closed Won meetings. Manage templates, magic links, PDFs, and your signature.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-700 gap-6">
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
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: CONTRACTS LIST */}
      {activeTab === 'contracts' && (
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
          {loading ? (
            <div className="p-8 text-center opacity-60">Loading contracts...</div>
          ) : contracts.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <FileSignature className="w-10 h-10 mx-auto opacity-30" />
              <p className="font-medium">No contracts generated yet</p>
              <p className="text-sm opacity-60">
                When a client&apos;s meeting result is marked <strong>Closed Won</strong>, their contract will appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-800 text-xs uppercase opacity-60 bg-gray-50 dark:bg-gray-800/50">
                    <th className="py-3 px-4">Client / Agency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Created</th>
                    <th className="py-3 px-4">Audit (IP / Signed)</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 text-sm">
                  {contracts.map((c) => (
                    <tr key={c.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                      <td className="py-3 px-4">
                        <div className="font-semibold">{c.client_name || 'Unnamed Client'}</div>
                        <div className="text-xs opacity-60">{c.agency_name || c.client_email || '—'}</div>
                      </td>
                      <td className="py-3 px-4">
                        {c.status === 'signed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Signed
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                            <Clock className="w-3.5 h-3.5" /> Waiting for Signature
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs opacity-70">
                        {new Date(c.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-xs opacity-70">
                        {c.status === 'signed' ? (
                          <div>
                            <div>Signed: {new Date(c.signed_at).toLocaleString()}</div>
                            <div className="opacity-60">IP: {c.signer_ip || 'N/A'}</div>
                          </div>
                        ) : (
                          <span className="opacity-50">Pending client</span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => copyMagicLink(c.magic_token)}
                            title="Copy Magic Link"
                            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 text-xs flex items-center gap-1"
                          >
                            <Copy className="w-3.5 h-3.5" /> Copy Link
                          </button>
                          <a
                            href={`/contracts/sign/${c.magic_token}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Open Magic Link"
                            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <button
                            onClick={() => setPreviewContract(c)}
                            title="Preview Contract"
                            className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => downloadContractPDF(c)}
                            title="Download PDF"
                            className="p-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-xs flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5" /> PDF
                          </button>
                          <button
                            onClick={() => handleDeleteContract(c.id)}
                            title="Delete"
                            className="p-2 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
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
              <div className="flex justify-between items-center">
                <p className="text-sm opacity-70">
                  Draft custom contract templates and activate the one you want used for new Closed Won clients.
                </p>
                <button
                  onClick={startNewTemplate}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 flex items-center gap-2 text-sm font-medium"
                >
                  <Plus className="w-4 h-4" /> New Template
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className={`p-5 rounded-xl border bg-white dark:bg-gray-900 flex flex-col justify-between gap-4 ${
                      tpl.is_active ? 'border-indigo-500 ring-1 ring-indigo-500' : 'border-gray-200 dark:border-gray-800'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-semibold text-lg">{tpl.name}</h3>
                        {tpl.is_active ? (
                          <span className="px-2 py-0.5 text-xs font-medium bg-indigo-100 text-indigo-700 rounded-full flex items-center gap-1">
                            <Sparkles className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 rounded-full">
                            Draft
                          </span>
                        )}
                      </div>
                      <p className="text-xs opacity-60 mt-1">{tpl.description || 'No description'}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <button
                        onClick={() => startEditTemplate(tpl)}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-xs font-medium flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      {!tpl.is_active && (
                        <button
                          onClick={() => activateTemplate(tpl.id)}
                          className="flex-1 py-1.5 px-3 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-xs font-medium flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Activate
                        </button>
                      )}
                      <button
                        onClick={() => deleteTemplate(tpl.id)}
                        className="p-1.5 rounded-lg text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4">
                <h2 className="text-xl font-bold">
                  {editingTemplate === 'new' ? 'Create Contract Template' : 'Edit Contract Template'}
                </h2>
                <button
                  onClick={() => setEditingTemplate(null)}
                  className="text-sm opacity-60 hover:opacity-100 flex items-center gap-1"
                >
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Template Name</label>
                  <input
                    type="text"
                    value={templateForm.name}
                    onChange={(e) => setTemplateForm({ ...templateForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm"
                    placeholder="e.g. Web Development Agreement"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Header Title (Custom Design)</label>
                  <input
                    type="text"
                    value={templateForm.custom_styles.headerTitle}
                    onChange={(e) =>
                      setTemplateForm({
                        ...templateForm,
                        custom_styles: { ...templateForm.custom_styles, headerTitle: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Accent Color</label>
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
                      className="h-9 w-14 rounded cursor-pointer border border-gray-200"
                    />
                    <span className="text-xs opacity-60">{templateForm.custom_styles.accentColor}</span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-2">Insert Dynamic Placeholders</label>
                <div className="flex flex-wrap gap-2">
                  {PLACEHOLDERS.map((p) => (
                    <button
                      key={p.value}
                      type="button"
                      onClick={() => insertPlaceholder(p.value)}
                      className="px-2.5 py-1 text-xs rounded-md bg-gray-100 dark:bg-gray-800 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                    >
                      + {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-medium mb-1">Contract HTML / Content</label>
                  <textarea
                    rows={16}
                    value={templateForm.content}
                    onChange={(e) => setTemplateForm({ ...templateForm, content: e.target.value })}
                    className="w-full p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">Live Design Preview</label>
                  <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-6 h-[340px] overflow-y-auto bg-white text-gray-900">
                    <div
                      className="h-2 w-full rounded mb-4"
                      style={{ backgroundColor: templateForm.custom_styles.accentColor }}
                    />
                    <h2 className="text-lg font-bold mb-4">{templateForm.custom_styles.headerTitle}</h2>
                    <div
                      className="prose prose-sm max-w-none"
                      dangerouslySetInnerHTML={{ __html: templateForm.content }}
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
                <button
                  disabled={savingTemplate}
                  onClick={() => saveTemplate(false)}
                  className="px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm font-medium flex items-center gap-2"
                >
                  <Save className="w-4 h-4" /> Save as Draft
                </button>
                <button
                  disabled={savingTemplate}
                  onClick={() => saveTemplate(true)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-sm font-medium flex items-center gap-2"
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
        <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 p-6 max-w-2xl space-y-6">
          <div>
            <h2 className="text-lg font-bold">Provider Signature & Company Info</h2>
            <p className="text-sm opacity-60">
              Upload your signature image (PNG/JPG). It will be automatically embedded on all generated contracts and PDFs.
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Company / Agency Name</label>
            <input
              type="text"
              value={settings.company_name || ''}
              onChange={(e) => setSettings({ ...settings, company_name: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Your Signature Image</label>
            <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-6 text-center space-y-3">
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
                    className="text-xs text-red-500 hover:underline"
                  >
                    Remove Signature
                  </button>
                </div>
              ) : (
                <div className="text-sm opacity-60">No signature uploaded yet</div>
              )}

              <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 cursor-pointer text-sm font-medium">
                <Upload className="w-4 h-4" />
                {settings.admin_signature_url ? 'Replace Signature Image' : 'Upload Signature Image'}
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleSignatureUpload} className="hidden" />
              </label>
            </div>
          </div>

          <button
            onClick={saveSettings}
            disabled={savingSettings}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium flex items-center gap-2"
          >
            <Save className="w-4 h-4" /> {savingSettings ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      )}

      {/* PREVIEW MODAL */}
      {previewContract && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white text-gray-900 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-8 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <h3 className="text-xl font-bold">{previewContract.title}</h3>
                <p className="text-xs text-gray-500">
                  Status: {previewContract.status === 'signed' ? 'Signed' : 'Waiting for Signature'}
                </p>
              </div>
              <button onClick={() => setPreviewContract(null)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div
              className="prose prose-sm max-w-none"
              dangerouslySetInnerHTML={{ __html: previewContract.rendered_content }}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t">
              <div>
                <p className="text-xs font-bold uppercase text-gray-500 mb-2">Provider Signature</p>
                {previewContract.admin_signature_url ? (
                  <img src={previewContract.admin_signature_url} alt="Provider Signature" className="h-16 object-contain" />
                ) : (
                  <p className="text-xs italic text-gray-400">No signature uploaded</p>
                )}
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-gray-500 mb-2">Client Signature</p>
                {previewContract.status === 'signed' ? (
                  <div>
                    {previewContract.signature_type === 'draw' ? (
                      <img src={previewContract.signature_data} alt="Client Signature" className="h-16 object-contain" />
                    ) : (
                      <p className="text-2xl font-serif italic">{previewContract.signature_data}</p>
                    )}
                    <p className="text-xs text-gray-500 mt-1">
                      Signed by {previewContract.signer_name} on {new Date(previewContract.signed_at).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400">
                      IP: {previewContract.signer_ip} | Fingerprint: {previewContract.signer_fingerprint?.slice(0, 24)}...
                    </p>
                  </div>
                ) : (
                  <p className="text-xs italic text-gray-400">Waiting for client signature...</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
