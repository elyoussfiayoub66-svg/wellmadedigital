'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import Papa from 'papaparse';
import { Search, UploadCloud, ShieldBan, Users, CheckCircle2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AudiencesManager() {
  const [prospects, setProspects] = useState([]);
  const [suppressions, setSuppressions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [nicheFilter, setNicheFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [viewMode, setViewMode] = useState('contacts'); // 'contacts' | 'suppression'
  const [newSuppressEmail, setNewSuppressEmail] = useState('');

  useEffect(() => {
    loadAudiences();
  }, []);

  async function loadAudiences() {
    setLoading(true);
    try {
      const supabase = createClient();
      const [{ data: prosData }, { data: supData }] = await Promise.all([
        supabase.from('prospects').select('*').order('created_at', { ascending: false }).limit(200),
        supabase.from('email_suppression_list').select('*').order('created_at', { ascending: false }),
      ]);
      setProspects(prosData || []);
      setSuppressions(supData || []);
    } catch (err) {
      toast.error('Failed to load audiences');
    } finally {
      setLoading(false);
    }
  }

  const suppressedEmails = new Set(suppressions.map((s) => s.email.toLowerCase()));

  const filteredProspects = prospects.filter((p) => {
    const matchesSearch =
      !search ||
      (p.business_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.owner_name || '').toLowerCase().includes(search.toLowerCase()) ||
      (p.email || '').toLowerCase().includes(search.toLowerCase());
    const matchesNiche = nicheFilter === 'All' || p.niche === nicheFilter;
    const matchesStatus = statusFilter === 'All' || p.pipeline_status === statusFilter;
    return matchesSearch && matchesNiche && matchesStatus;
  });

  function handleCsvImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const rows = results.data || [];
        if (rows.length === 0) return toast.error('CSV is empty');

        const existingEmails = new Set(prospects.map((p) => (p.email || '').toLowerCase()).filter(Boolean));
        const toInsert = [];
        let duplicates = 0;

        for (const row of rows) {
          const email = (row.email || row.Email || '').trim().toLowerCase();
          if (email && existingEmails.has(email)) {
            duplicates++;
            continue;
          }
          if (email) existingEmails.add(email);

          toInsert.push({
            business_name: row.business_name || row.Business || row.company || 'Imported Business',
            owner_name: row.owner_name || row.name || row.Name || '',
            email: email || null,
            niche: row.niche || row.Niche || null,
            pipeline_status: row.status || 'New',
          });
        }

        if (toInsert.length === 0) {
          return toast.error(`All ${duplicates} rows were duplicates`);
        }

        const supabase = createClient();
        const { error } = await supabase.from('prospects').insert(toInsert);
        if (error) return toast.error(error.message);

        toast.success(`Imported ${toInsert.length} contacts (${duplicates} duplicates skipped)`);
        loadAudiences();
      },
    });
  }

  async function addSuppression(e) {
    e.preventDefault();
    if (!newSuppressEmail.trim()) return;
    const supabase = createClient();
    const { error } = await supabase.from('email_suppression_list').upsert(
      { email: newSuppressEmail.trim().toLowerCase(), reason: 'manual', source: 'crm_audience' },
      { onConflict: 'email' }
    );
    if (error) return toast.error(error.message);
    toast.success('Added to suppression list');
    setNewSuppressEmail('');
    loadAudiences();
  }

  async function removeSuppression(id) {
    const supabase = createClient();
    await supabase.from('email_suppression_list').delete().eq('id', id);
    toast.success('Removed from suppression list');
    loadAudiences();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewMode('contacts')}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              viewMode === 'contacts'
                ? 'bg-brand-accent text-white border-brand-accent'
                : 'bg-brand-surface text-brand-text/70 border-brand-border'
            }`}
          >
            <Users className="w-4 h-4 inline mr-1.5" />
            CRM Contacts ({prospects.length})
          </button>
          <button
            onClick={() => setViewMode('suppression')}
            className={`px-4 py-2 rounded-lg text-sm font-medium border ${
              viewMode === 'suppression'
                ? 'bg-brand-accent text-white border-brand-accent'
                : 'bg-brand-surface text-brand-text/70 border-brand-border'
            }`}
          >
            <ShieldBan className="w-4 h-4 inline mr-1.5" />
            Suppression & Unsubscribes ({suppressions.length})
          </button>
        </div>

        <label className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-surface border border-brand-border hover:border-brand-accent text-sm font-medium cursor-pointer">
          <UploadCloud className="w-4 h-4 text-brand-accent" />
          Import CSV
          <input type="file" accept=".csv" onChange={handleCsvImport} className="hidden" />
        </label>
      </div>

      {viewMode === 'contacts' ? (
        <>
          <div className="flex flex-wrap gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-brand-text/40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search business, owner, or email..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-brand-surface border border-brand-border text-sm text-brand-text"
              />
            </div>
            <select
              value={nicheFilter}
              onChange={(e) => setNicheFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-brand-surface border border-brand-border text-sm text-brand-text"
            >
              <option value="All">All Niches</option>
              {[...new Set(prospects.map((p) => p.niche?.trim()).filter(Boolean))].sort().map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-lg bg-brand-surface border border-brand-border text-sm text-brand-text"
            >
              <option value="All">All Statuses</option>
              <option value="New">New</option>
              <option value="Contacted">Contacted</option>
              <option value="Qualified">Qualified</option>
              <option value="Booked">Booked</option>
            </select>
          </div>

          <div className="bg-brand-surface border border-brand-border rounded-xl overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-brand-bg border-b border-brand-border text-xs uppercase text-brand-text/60">
                <tr>
                  <th className="px-4 py-3">Business</th>
                  <th className="px-4 py-3">Owner</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Niche</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {loading ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-brand-text/50">Loading contacts...</td></tr>
                ) : filteredProspects.length === 0 ? (
                  <tr><td colSpan={5} className="px-4 py-8 text-center text-brand-text/50">No matching CRM contacts found.</td></tr>
                ) : (
                  filteredProspects.map((p) => {
                    const isSuppressed = p.email && suppressedEmails.has(p.email.toLowerCase());
                    return (
                      <tr key={p.id} className="hover:bg-brand-bg/50">
                        <td className="px-4 py-3 font-medium text-brand-text">{p.business_name}</td>
                        <td className="px-4 py-3 text-brand-text/70">{p.owner_name || '—'}</td>
                        <td className="px-4 py-3 text-brand-text/80">
                          {p.email || <span className="text-brand-text/30">No email</span>}
                          {isSuppressed && (
                            <span className="ml-2 px-1.5 py-0.5 text-[10px] rounded bg-red-500/15 text-red-400">Suppressed</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-brand-text/70">{p.niche || '—'}</td>
                        <td className="px-4 py-3">
                          <span className="px-2 py-0.5 rounded text-xs bg-brand-bg border border-brand-border">
                            {p.pipeline_status || 'New'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <form onSubmit={addSuppression} className="flex gap-2">
            <input
              type="email"
              value={newSuppressEmail}
              onChange={(e) => setNewSuppressEmail(e.target.value)}
              placeholder="Add email to suppression list..."
              className="flex-1 px-3 py-2 rounded-lg bg-brand-surface border border-brand-border text-sm text-brand-text"
            />
            <button type="submit" className="px-4 py-2 rounded-lg bg-brand-accent text-white text-sm font-medium">
              Suppress Email
            </button>
          </form>

          <div className="bg-brand-surface border border-brand-border rounded-xl divide-y divide-brand-border">
            {suppressions.length === 0 ? (
              <div className="p-8 text-center text-brand-text/50 text-sm">
                <CheckCircle2 className="w-6 h-6 mx-auto mb-2 opacity-50" />
                Suppression list is empty.
              </div>
            ) : (
              suppressions.map((s) => (
                <div key={s.id} className="px-4 py-3 flex items-center justify-between text-sm">
                  <div>
                    <span className="font-medium text-brand-text">{s.email}</span>
                    <span className="ml-2 px-2 py-0.5 rounded text-xs bg-red-500/15 text-red-400">{s.reason}</span>
                  </div>
                  <button onClick={() => removeSuppression(s.id)} className="text-brand-text/40 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
