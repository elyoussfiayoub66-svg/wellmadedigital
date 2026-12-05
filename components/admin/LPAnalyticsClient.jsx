'use client';

import { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import {
  Eye, Users, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw,
  Search, ExternalLink, Clock, Monitor, Smartphone, FileWarning,
  X, Download, Filter, BarChart3, Activity
} from 'lucide-react';

function formatDuration(seconds) {
  if (!seconds || seconds <= 0) return '0s';
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

function extractContactFromPartial(partial) {
  const p = partial && typeof partial === 'object' ? partial : {};
  const name = p.full_name || p.name || '';
  const phone = p.phone || p.tel || p.whatsapp || '';
  const email = p.email || '';
  const agency = p.business_name || p.agency_name || p.company || '';
  return { name, phone, email, agency };
}

function toWhatsAppUrl(phone) {
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  if (!digits) return null;
  let normalized = digits;
  if (normalized.startsWith('00')) normalized = normalized.slice(2);
  if (normalized.startsWith('0') && normalized.length === 10) normalized = '212' + normalized.slice(1);
  return `https://wa.me/${normalized}`;
}

function DetailEntries({ data }) {
  if (!data || typeof data !== 'object') return <span className="text-brand-muted text-xs">—</span>;
  const entries = Object.entries(data).filter(([, v]) => v !== null && v !== undefined && String(v).trim() !== '');
  if (entries.length === 0) return <span className="text-brand-muted text-xs">No fields entered</span>;

  return (
    <div className="flex flex-wrap gap-1.5 max-w-md">
      {entries.map(([k, v]) => (
        <span
          key={k}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-brand-bg border border-brand-border text-xs"
        >
          <span className="text-brand-muted font-medium">{k}:</span>
          <span className="text-brand-text font-semibold">{String(v)}</span>
        </span>
      ))}
    </div>
  );
}

export default function LPAnalyticsClient() {
  const [selectedLpId, setSelectedLpId] = useState('ALL');
  const [range, setRange] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview'); // overview | unsubmitted | leads | viewers
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [detailModal, setDetailModal] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/lp-stats?lpId=${encodeURIComponent(selectedLpId)}&range=${encodeURIComponent(range)}`);
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error('Failed to load LP stats:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [selectedLpId, range]);

  const summary = data?.summary || {
    totalViews: 0,
    uniqueViewers: 0,
    formStarts: 0,
    unsubmittedCount: 0,
    submittedCount: 0,
    cvr: 0,
    uniqueCvr: 0,
    abandonRate: 0,
  };

  const pageStats = data?.pageStats || [];
  const pages = data?.pages || [];

  const filteredUnsubmitted = useMemo(() => {
    const list = data?.unsubmittedForms || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.lp_slug?.toLowerCase().includes(q) ||
        item.visitor_id?.toLowerCase().includes(q) ||
        JSON.stringify(item.partial_data || {}).toLowerCase().includes(q)
    );
  }, [data, search]);

  const filteredLeads = useMemo(() => {
    const list = data?.leads || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (l) =>
        l.full_name?.toLowerCase().includes(q) ||
        l.phone?.toLowerCase().includes(q) ||
        l.email?.toLowerCase().includes(q) ||
        l.agency_name?.toLowerCase().includes(q) ||
        l.lp_slug?.toLowerCase().includes(q) ||
        JSON.stringify(l.form_data || {}).toLowerCase().includes(q)
    );
  }, [data, search]);

  const filteredViews = useMemo(() => {
    const list = data?.views || [];
    const q = search.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (v) =>
        v.lp_slug?.toLowerCase().includes(q) ||
        v.visitor_id?.toLowerCase().includes(q) ||
        v.utm_source?.toLowerCase().includes(q) ||
        v.utm_campaign?.toLowerCase().includes(q) ||
        v.device?.toLowerCase().includes(q)
    );
  }, [data, search]);

  const exportCsv = () => {
    let rows = [];
    let filename = 'lp-analytics.csv';
    if (activeTab === 'unsubmitted') {
      filename = 'lp-unsubmitted-forms.csv';
      rows = filteredUnsubmitted.map((u) => {
        const contact = extractContactFromPartial(u.partial_data);
        return {
          lp_slug: u.lp_slug,
          status: u.status,
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
          agency: contact.agency,
          visitor_id: u.visitor_id,
          device: u.device || '',
          last_field: u.last_field_focused || '',
          utm_source: u.utm_source || '',
          utm_campaign: u.utm_campaign || '',
          last_activity: u.last_activity,
          entered_details: JSON.stringify(u.partial_data || {}),
        };
      });
    } else if (activeTab === 'leads') {
      filename = 'lp-leads.csv';
      rows = filteredLeads.map((l) => ({
        lp_slug: l.lp_slug || '',
        full_name: l.full_name || '',
        phone: l.phone || '',
        email: l.email || '',
        business: l.agency_name || '',
        status: l.status || '',
        created_at: l.created_at,
        form_data: JSON.stringify(l.form_data || {}),
      }));
    } else if (activeTab === 'viewers') {
      filename = 'lp-viewers.csv';
      rows = filteredViews.map((v) => ({
        lp_slug: v.lp_slug,
        visitor_id: v.visitor_id,
        device: v.device || '',
        browser: v.browser || '',
        os: v.os || '',
        utm_source: v.utm_source || '',
        utm_campaign: v.utm_campaign || '',
        duration_seconds: v.duration_seconds || 0,
        max_scroll_pct: v.max_scroll_pct || 0,
        created_at: v.created_at,
      }));
    } else {
      filename = 'lp-performance-summary.csv';
      rows = pageStats.map((p) => ({
        title: p.title,
        slug: p.slug,
        assignee: p.assignee,
        views: p.totalViews,
        unique_viewers: p.uniqueViewers,
        form_starts: p.formStarts,
        submitted_leads: p.submittedCount,
        unsubmitted_forms: p.unsubmittedCount,
        cvr_pct: p.cvr,
        avg_duration_s: p.avgDuration,
        avg_scroll_pct: p.avgScroll,
      }));
    }

    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${String(r[h] ?? '').replace(/"/g, '""')}"`).join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-text tracking-tight flex items-center gap-3">
            <BarChart3 className="w-7 h-7 text-brand-accent" />
            LP Performance &amp; Statistics
          </h1>
          <p className="text-sm text-brand-muted mt-1">
            Track viewers, conversion rate (CVR), unsubmitted form details, and leads per landing page.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* LP Filter */}
          <div className="flex items-center gap-2 bg-brand-surface border border-brand-border rounded-xl px-3 py-2">
            <Filter className="w-3.5 h-3.5 text-brand-accent" />
            <select
              value={selectedLpId}
              onChange={(e) => setSelectedLpId(e.target.value)}
              className="bg-transparent text-xs font-semibold text-brand-text focus:outline-none"
            >
              <option value="ALL" className="bg-brand-surface">All Landing Pages</option>
              {pages.map((p) => (
                <option key={p.id} value={p.id} className="bg-brand-surface">
                  {p.title} (/lp/{p.slug})
                </option>
              ))}
            </select>
          </div>

          {/* Date Range */}
          <select
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="bg-brand-surface border border-brand-border rounded-xl px-3 py-2 text-xs font-semibold text-brand-text focus:outline-none"
          >
            <option value="24h" className="bg-brand-surface">Last 24 Hours</option>
            <option value="7d" className="bg-brand-surface">Last 7 Days</option>
            <option value="30d" className="bg-brand-surface">Last 30 Days</option>
            <option value="90d" className="bg-brand-surface">Last 90 Days</option>
            <option value="all" className="bg-brand-surface">All Time</option>
          </select>

          <Link
            href="/dashboard/pixels"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-surface border border-brand-border hover:border-brand-accent text-xs font-semibold text-brand-text transition-colors"
          >
            <Activity className="w-3.5 h-3.5 text-brand-accent" /> Pixel Config
          </Link>

          <button
            onClick={exportCsv}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-surface border border-brand-border hover:border-brand-accent text-xs font-semibold text-brand-text transition-colors"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>

          <button
            onClick={fetchStats}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-brand-accent text-white text-xs font-bold hover:bg-brand-accent/90 disabled:opacity-50 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Missing SQL Migration Warning */}
      {data?.dbTableMissing && (
        <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5 text-sm text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-amber-100">Database tables for LP Analytics not found yet</p>
              <p className="text-xs text-amber-200/80 mt-1">
                Run <code className="px-1.5 py-0.5 rounded bg-black/30">schema_lp_analytics.sql</code> in your Supabase SQL Editor to enable viewer, unsubmitted form, and lead tracking.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-brand-surface border border-brand-border rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-muted text-xs font-semibold uppercase tracking-wider">
            <span>Total Views</span>
            <Eye className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="text-3xl font-extrabold text-brand-text mt-2">{summary.totalViews}</div>
          <div className="text-xs text-brand-muted mt-1">{summary.uniqueViewers} unique viewers</div>
        </div>

        <div className="bg-brand-surface border border-brand-border rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-muted text-xs font-semibold uppercase tracking-wider">
            <span>Conversion Rate (CVR)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400 mt-2">{summary.cvr}%</div>
          <div className="text-xs text-brand-muted mt-1">{summary.uniqueCvr}% of unique viewers</div>
        </div>

        <div className="bg-brand-surface border border-brand-border rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-muted text-xs font-semibold uppercase tracking-wider">
            <span>Submitted Leads</span>
            <CheckCircle2 className="w-4 h-4 text-brand-accent" />
          </div>
          <div className="text-3xl font-extrabold text-brand-text mt-2">{summary.submittedCount}</div>
          <div className="text-xs text-brand-muted mt-1">From {summary.formStarts} form starts</div>
        </div>

        <div className="bg-brand-surface border border-brand-border rounded-2xl p-5">
          <div className="flex items-center justify-between text-brand-muted text-xs font-semibold uppercase tracking-wider">
            <span>Unsubmitted Forms</span>
            <FileWarning className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400 mt-2">{summary.unsubmittedCount}</div>
          <div className="text-xs text-brand-muted mt-1">{summary.abandonRate}% form abandonment</div>
        </div>
      </div>

      {/* Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-brand-border pb-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'overview', label: `Per-LP Breakdown (${pageStats.length})` },
            { id: 'unsubmitted', label: `Unsubmitted Forms (${filteredUnsubmitted.length})` },
            { id: 'leads', label: `Submitted Leads (${filteredLeads.length})` },
            { id: 'viewers', label: `Viewers Log (${filteredViews.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === tab.id
                  ? 'bg-brand-accent text-white shadow-sm'
                  : 'bg-brand-surface text-brand-muted hover:text-brand-text border border-brand-border'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab !== 'overview' && (
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, phone, slug, UTM..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-brand-surface border border-brand-border text-xs text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-accent"
            />
          </div>
        )}
      </div>

      {/* TAB 1: Per-LP Breakdown */}
      {activeTab === 'overview' && (
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-brand-bg text-brand-muted text-xs uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Landing Page</th>
                  <th className="px-5 py-3.5">Owner</th>
                  <th className="px-5 py-3.5">Views (Unique)</th>
                  <th className="px-5 py-3.5">Form Starts</th>
                  <th className="px-5 py-3.5">Unsubmitted</th>
                  <th className="px-5 py-3.5">Leads</th>
                  <th className="px-5 py-3.5">CVR</th>
                  <th className="px-5 py-3.5">Avg Time / Scroll</th>
                  <th className="px-5 py-3.5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {pageStats.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-6 py-10 text-center text-brand-muted">
                      No landing pages found. Create one in Dashboard → Landing Pages.
                    </td>
                  </tr>
                ) : (
                  pageStats.map((lp) => (
                    <tr key={lp.id} className="hover:bg-brand-bg/50 transition-colors">
                      <td className="px-5 py-4">
                        <div className="font-bold text-brand-text">{lp.title}</div>
                        <Link href={`/lp/${lp.slug}`} target="_blank" className="text-xs text-brand-accent hover:underline inline-flex items-center gap-1">
                          /lp/{lp.slug} <ExternalLink className="w-3 h-3" />
                        </Link>
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-secondary">{lp.assignee}</td>
                      <td className="px-5 py-4 font-semibold text-brand-text">
                        {lp.totalViews} <span className="text-xs text-brand-muted font-normal">({lp.uniqueViewers})</span>
                      </td>
                      <td className="px-5 py-4 text-brand-secondary">{lp.formStarts}</td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500/15 text-amber-400 text-xs font-bold">
                          {lp.unsubmittedCount}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                          {lp.submittedCount}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-bold text-brand-text">{lp.cvr}%</td>
                      <td className="px-5 py-4 text-xs text-brand-muted">
                        {formatDuration(lp.avgDuration)} • {lp.avgScroll}%
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              setSelectedLpId(lp.id);
                              setActiveTab('unsubmitted');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-semibold text-brand-text"
                          >
                            Inspect
                          </button>
                          <Link
                            href={`/builder/${lp.id}`}
                            className="px-2.5 py-1 rounded-lg bg-brand-accent/15 text-brand-accent hover:bg-brand-accent/25 text-xs font-semibold"
                          >
                            Edit LP
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Unsubmitted Forms (Partial Leads with ALL entered details) */}
      {activeTab === 'unsubmitted' && (
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-brand-bg text-brand-muted text-xs uppercase font-semibold whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3.5">Name</th>
                  <th className="px-5 py-3.5">Phone / WhatsApp</th>
                  <th className="px-5 py-3.5">All Filled Info</th>
                  <th className="px-5 py-3.5">Landing Page</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Last Activity</th>
                  <th className="px-5 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {filteredUnsubmitted.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="px-6 py-10 text-center text-brand-muted">
                      No unsubmitted form sessions recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredUnsubmitted.map((item) => {
                    const contact = extractContactFromPartial(item.partial_data);
                    const waUrl = toWhatsAppUrl(contact.phone);

                    return (
                      <tr key={item.id} className="hover:bg-brand-bg/50 transition-colors">
                        <td className="px-5 py-4 whitespace-nowrap">
                          <div className="font-bold text-brand-text">
                            {contact.name || <span className="text-brand-muted font-normal italic">Not filled</span>}
                          </div>
                          {contact.agency && (
                            <div className="text-xs text-brand-secondary mt-0.5">{contact.agency}</div>
                          )}
                          {contact.email && (
                            <div className="text-[11px] text-brand-muted">{contact.email}</div>
                          )}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          {contact.phone ? (
                            <div className="flex items-center gap-2">
                              <span className="font-semibold text-brand-text font-mono text-xs">{contact.phone}</span>
                              {waUrl && (
                                <a
                                  href={waUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25 text-[11px] font-bold"
                                >
                                  WhatsApp
                                </a>
                              )}
                            </div>
                          ) : (
                            <span className="text-brand-muted text-xs italic">Not filled</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <DetailEntries data={item.partial_data} />
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span className="font-semibold text-brand-accent text-xs">/lp/{item.lp_slug}</span>
                          <div className="text-[11px] text-brand-muted mt-0.5">
                            {item.device || 'Unknown'} • {item.utm_source || 'Direct'}
                          </div>
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 rounded-md text-[11px] font-bold ${
                              item.status === 'ABANDONED'
                                ? 'bg-red-500/15 text-red-400'
                                : 'bg-amber-500/15 text-amber-400'
                            }`}
                          >
                            {item.status}
                          </span>
                          {item.last_field_focused && (
                            <div className="text-[11px] text-brand-muted mt-0.5">Left at: {item.last_field_focused}</div>
                          )}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap text-xs text-brand-muted">
                          {new Date(item.last_activity).toLocaleString()}
                        </td>
                        <td className="px-5 py-4 whitespace-nowrap">
                          <button
                            onClick={() => setDetailModal({ title: 'Unsubmitted Form Session', record: item })}
                            className="px-2.5 py-1 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-semibold text-brand-text"
                          >
                            View All
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Submitted Leads */}
      {activeTab === 'leads' && (
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-brand-bg text-brand-muted text-xs uppercase font-semibold whitespace-nowrap">
                <tr>
                  <th className="px-5 py-3.5">Contact</th>
                  <th className="px-5 py-3.5">Landing Page</th>
                  <th className="px-5 py-3.5">All Submitted Details</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Submitted At</th>
                  <th className="px-5 py-3.5">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {filteredLeads.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-brand-muted">
                      No leads submitted from landing pages yet.
                    </td>
                  </tr>
                ) : (
                  filteredLeads.map((lead) => (
                    <tr key={lead.id} className="hover:bg-brand-bg/50 transition-colors">
                      <td className="px-5 py-4 whitespace-nowrap">
                        <div className="font-bold text-brand-text">{lead.full_name || 'N/A'}</div>
                        <div className="text-xs text-brand-muted">{lead.phone || lead.email || '—'}</div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs font-semibold text-brand-accent">
                        {lead.lp_slug ? `/lp/${lead.lp_slug}` : '—'}
                      </td>
                      <td className="px-5 py-4">
                        <DetailEntries data={lead.form_data} />
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-md bg-emerald-500/15 text-emerald-400 text-xs font-bold">
                          {lead.status || 'NEW'}
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-xs text-brand-muted">
                        {new Date(lead.created_at).toLocaleString()}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <button
                          onClick={() => setDetailModal({ title: 'Submitted Lead Details', record: lead })}
                          className="px-2.5 py-1 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-semibold text-brand-text"
                        >
                          View All
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Viewers Log */}
      {activeTab === 'viewers' && (
        <div className="bg-brand-surface border border-brand-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left whitespace-nowrap">
              <thead className="bg-brand-bg text-brand-muted text-xs uppercase font-semibold">
                <tr>
                  <th className="px-5 py-3.5">Visitor ID</th>
                  <th className="px-5 py-3.5">Landing Page</th>
                  <th className="px-5 py-3.5">Device / Browser / OS</th>
                  <th className="px-5 py-3.5">UTM Source / Campaign</th>
                  <th className="px-5 py-3.5">Time / Scroll</th>
                  <th className="px-5 py-3.5">Viewed At</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border/60 text-sm">
                {filteredViews.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-10 text-center text-brand-muted">
                      No LP views recorded yet.
                    </td>
                  </tr>
                ) : (
                  filteredViews.map((v) => (
                    <tr key={v.id} className="hover:bg-brand-bg/50 transition-colors">
                      <td className="px-5 py-4 font-mono text-xs text-brand-text">{v.visitor_id.slice(0, 18)}...</td>
                      <td className="px-5 py-4 text-xs font-semibold text-brand-accent">/lp/{v.lp_slug}</td>
                      <td className="px-5 py-4 text-xs text-brand-secondary">
                        <span className="inline-flex items-center gap-1.5">
                          {v.device === 'Mobile' ? <Smartphone className="w-3.5 h-3.5" /> : <Monitor className="w-3.5 h-3.5" />}
                          {v.device || 'Unknown'} • {v.browser || '—'} • {v.os || '—'}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-muted">
                        {v.utm_source || 'Direct'} {v.utm_campaign ? `/ ${v.utm_campaign}` : ''}
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-text">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-brand-muted" />
                          {formatDuration(v.duration_seconds)} • {v.max_scroll_pct || 0}%
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-brand-muted">
                        {new Date(v.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Inspector Modal */}
      {detailModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-brand-surface border border-brand-border w-full max-w-xl rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between">
              <h3 className="text-base font-bold text-brand-text">{detailModal.title}</h3>
              <button
                onClick={() => setDetailModal(null)}
                className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-bg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto custom-scrollbar space-y-3">
              <pre className="p-4 rounded-xl bg-brand-bg border border-brand-border text-xs text-brand-text font-mono overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(detailModal.record, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
