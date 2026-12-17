'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { UploadCloud, FileCode2, Trash2, Edit, Eye, X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TemplateLibrary({ onEditTemplate }) {
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploadingZip, setUploadingZip] = useState(false);
  const [previewTpl, setPreviewTpl] = useState(null);

  useEffect(() => {
    loadTemplates();
  }, []);

  async function loadTemplates() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase.from('email_templates').select('*').order('created_at', { ascending: false });
    setTemplates(data || []);
    setLoading(false);
  }

  async function handleZipUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingZip(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/email-marketing/templates/upload-zip', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || 'ZIP upload failed');

      const supabase = createClient();
      const { error } = await supabase.from('email_templates').insert({
        name: file.name.replace(/\.zip$/i, ''),
        subject: `Imported: ${file.name.replace(/\.zip$/i, '')}`,
        html_content: data.htmlContent,
        original_html: data.originalHtml,
        source_type: 'zip',
        zip_filename: data.zipFilename,
      });
      if (error) throw error;

      toast.success(`ZIP imported (${data.assetsCount} assets resolved)`);
      loadTemplates();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setUploadingZip(false);
      e.target.value = '';
    }
  }

  async function deleteTemplate(id) {
    const supabase = createClient();
    await supabase.from('email_templates').delete().eq('id', id);
    toast.success('Template deleted');
    loadTemplates();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-brand-text">Template Library</h2>
          <p className="text-xs text-brand-text/60">
            Import HTML/CSS/Image ZIP archives securely or create templates in the Email Editor.
          </p>
        </div>

        <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-medium cursor-pointer hover:opacity-90">
          {uploadingZip ? <Loader2 className="w-4 h-4 animate-spin" /> : <UploadCloud className="w-4 h-4" />}
          {uploadingZip ? 'Extracting ZIP...' : 'Upload ZIP Template'}
          <input type="file" accept=".zip" onChange={handleZipUpload} disabled={uploadingZip} className="hidden" />
        </label>
      </div>

      {loading ? (
        <div className="text-center py-12 text-brand-text/50 text-sm">Loading templates...</div>
      ) : templates.length === 0 ? (
        <div className="bg-brand-surface border border-brand-border rounded-xl p-12 text-center">
          <FileCode2 className="w-8 h-8 text-brand-text/30 mx-auto mb-3" />
          <p className="text-brand-text font-medium">No templates yet</p>
          <p className="text-xs text-brand-text/50 mt-1">Upload a ZIP archive or save a template from the Email Editor.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {templates.map((tpl) => (
            <div key={tpl.id} className="bg-brand-surface border border-brand-border rounded-xl p-4 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-brand-text truncate">{tpl.name}</h3>
                  <span className="px-2 py-0.5 rounded text-[10px] uppercase font-bold bg-brand-bg border border-brand-border text-brand-text/70">
                    {tpl.source_type}
                  </span>
                </div>
                <p className="text-xs text-brand-text/60 mt-1 truncate">{tpl.subject || 'No subject'}</p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-brand-border">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPreviewTpl(tpl)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-bg border border-brand-border text-xs hover:border-brand-accent"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    onClick={() => onEditTemplate(tpl)}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-brand-bg border border-brand-border text-xs hover:border-brand-accent"
                  >
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                </div>
                <button onClick={() => deleteTemplate(tpl.id)} className="p-1.5 text-red-400 hover:bg-red-500/10 rounded">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {previewTpl && (
        <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4">
          <div className="bg-brand-surface border border-brand-border rounded-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="p-4 border-b border-brand-border flex items-center justify-between">
              <div>
                <h3 className="font-bold text-brand-text">{previewTpl.name}</h3>
                <p className="text-xs text-brand-text/60">{previewTpl.subject}</p>
              </div>
              <button onClick={() => setPreviewTpl(null)} className="text-brand-text/60 hover:text-brand-text">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-white overflow-auto">
              <iframe title="Template Preview" srcDoc={previewTpl.html_content} className="w-full h-[500px] border-0" sandbox="" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
