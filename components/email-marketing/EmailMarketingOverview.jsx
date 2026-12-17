'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import {
  Mail, Send, CheckCircle2, MessageSquare, GitBranch,
  Megaphone, Users, FileCode2, ArrowRight, AlertTriangle
} from 'lucide-react';

export default function EmailMarketingOverview({ onNavigate }) {
  const [stats, setStats] = useState({
    totalSent: 0,
    delivered: 0,
    replies: 0,
    activeWorkflows: 0,
    activeCampaigns: 0,
    unreadInbox: 0,
    totalProspects: 0,
  });
  const [recentEvents, setRecentEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOverview() {
      setLoading(true);
      try {
        const supabase = createClient();
        const [
          { count: sentCount },
          { count: deliveredCount },
          { count: replyCount },
          { count: wfCount },
          { count: campCount },
          { count: unreadCount },
          { count: prospectCount },
          { data: eventsData },
        ] = await Promise.all([
          supabase.from('email_events').select('*', { count: 'exact', head: true }).eq('event_type', 'sent'),
          supabase.from('email_events').select('*', { count: 'exact', head: true }).eq('event_type', 'delivered'),
          supabase.from('email_events').select('*', { count: 'exact', head: true }).in('event_type', ['replied', 'positive_reply']),
          supabase.from('email_workflows').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('email_campaigns').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('email_inbox_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
          supabase.from('prospects').select('*', { count: 'exact', head: true }).not('email', 'is', null),
          supabase.from('email_events').select('*').order('created_at', { ascending: false }).limit(8),
        ]);

        setStats({
          totalSent: sentCount || 0,
          delivered: deliveredCount || 0,
          replies: replyCount || 0,
          activeWorkflows: wfCount || 0,
          activeCampaigns: campCount || 0,
          unreadInbox: unreadCount || 0,
          totalProspects: prospectCount || 0,
        });
        setRecentEvents(eventsData || []);
      } catch (err) {
        console.error('Overview load error:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOverview();
  }, []);

  const kpis = [
    { label: 'Emails Sent', value: stats.totalSent, icon: Send, color: 'text-blue-400' },
    { label: 'Delivered', value: stats.delivered, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Replies Received', value: stats.replies, icon: MessageSquare, color: 'text-amber-400' },
    { label: 'Active Workflows', value: stats.activeWorkflows, icon: GitBranch, color: 'text-purple-400' },
    { label: 'Active Campaigns', value: stats.activeCampaigns, icon: Megaphone, color: 'text-brand-accent' },
    { label: 'Emailable Prospects', value: stats.totalProspects, icon: Users, color: 'text-cyan-400' },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-brand-surface border border-brand-border rounded-xl p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-brand-text/60 uppercase tracking-wider">{kpi.label}</p>
                <p className="text-2xl font-bold text-brand-text mt-1">
                  {loading ? '—' : kpi.value.toLocaleString()}
                </p>
              </div>
              <div className={`p-3 rounded-lg bg-brand-bg border border-brand-border ${kpi.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <button
          onClick={() => onNavigate('workflows')}
          className="bg-brand-surface border border-brand-border hover:border-brand-accent rounded-xl p-4 text-left transition-colors group"
        >
          <div className="flex items-center justify-between">
            <GitBranch className="w-5 h-5 text-brand-accent" />
            <ArrowRight className="w-4 h-4 text-brand-text/40 group-hover:text-brand-accent transition-colors" />
          </div>
          <h3 className="font-semibold text-brand-text mt-3">Build Workflow</h3>
          <p className="text-xs text-brand-text/60 mt-1">Visual drag-and-drop sequence builder with niche branching.</p>
        </button>

        <button
          onClick={() => onNavigate('campaigns')}
          className="bg-brand-surface border border-brand-border hover:border-brand-accent rounded-xl p-4 text-left transition-colors group"
        >
          <div className="flex items-center justify-between">
            <Megaphone className="w-5 h-5 text-brand-accent" />
            <ArrowRight className="w-4 h-4 text-brand-text/40 group-hover:text-brand-accent transition-colors" />
          </div>
          <h3 className="font-semibold text-brand-text mt-3">Launch Campaign</h3>
          <p className="text-xs text-brand-text/60 mt-1">Separate permitted Brevo campaigns from cold outreach.</p>
        </button>

        <button
          onClick={() => onNavigate('editor')}
          className="bg-brand-surface border border-brand-border hover:border-brand-accent rounded-xl p-4 text-left transition-colors group"
        >
          <div className="flex items-center justify-between">
            <FileCode2 className="w-5 h-5 text-brand-accent" />
            <ArrowRight className="w-4 h-4 text-brand-text/40 group-hover:text-brand-accent transition-colors" />
          </div>
          <h3 className="font-semibold text-brand-text mt-3">Email Editor</h3>
          <p className="text-xs text-brand-text/60 mt-1">Visual drag-and-drop & HTML editor with live preview.</p>
        </button>

        <button
          onClick={() => onNavigate('inbox')}
          className="bg-brand-surface border border-brand-border hover:border-brand-accent rounded-xl p-4 text-left transition-colors group"
        >
          <div className="flex items-center justify-between">
            <Mail className="w-5 h-5 text-brand-accent" />
            {stats.unreadInbox > 0 && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-brand-accent text-white rounded-full">
                {stats.unreadInbox} unread
              </span>
            )}
          </div>
          <h3 className="font-semibold text-brand-text mt-3">Reply Inbox</h3>
          <p className="text-xs text-brand-text/60 mt-1">Manage replies & auto-stop active sequences.</p>
        </button>
      </div>

      {/* Recent Activity */}
      <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-brand-text">Recent Email Events</h3>
          <button
            onClick={() => onNavigate('analytics')}
            className="text-xs text-brand-accent hover:underline"
          >
            View Full Analytics
          </button>
        </div>

        {recentEvents.length === 0 ? (
          <div className="text-center py-8 text-brand-text/50 text-sm">
            <AlertTriangle className="w-6 h-6 mx-auto mb-2 opacity-50" />
            No email events recorded yet. Configure Brevo in Settings and launch a campaign or test email.
          </div>
        ) : (
          <div className="divide-y divide-brand-border">
            {recentEvents.map((ev) => (
              <div key={ev.id} className="py-3 flex items-center justify-between text-sm">
                <div className="flex items-center gap-3">
                  <span className="px-2 py-0.5 rounded text-xs font-medium bg-brand-bg border border-brand-border capitalize">
                    {ev.event_type.replace('_', ' ')}
                  </span>
                  <span className="text-brand-text/80">{ev.niche || 'General'}</span>
                </div>
                <span className="text-xs text-brand-text/50">
                  {new Date(ev.created_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
