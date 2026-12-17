'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { Mail, Send, CheckCircle2, MessageSquare, GitBranch, Megaphone, ArrowUpRight, BarChart3 } from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

export default function DashboardEmailWidget() {
  const [data, setData] = useState({
    sent: 0,
    delivered: 0,
    replies: 0,
    activeWorkflows: 0,
    activeCampaigns: 0,
    unreadInbox: 0,
  });
  const [dailySeries, setDailySeries] = useState([]);
  const [nicheSeries, setNicheSeries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const supabase = createClient();
        const [
          { data: events },
          { count: activeWorkflows },
          { count: activeCampaigns },
          { count: unreadInbox },
        ] = await Promise.all([
          supabase.from('email_events').select('event_type, niche, created_at').order('created_at', { ascending: true }),
          supabase.from('email_workflows').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('email_campaigns').select('*', { count: 'exact', head: true }).eq('status', 'active'),
          supabase.from('email_inbox_messages').select('*', { count: 'exact', head: true }).eq('is_read', false),
        ]);

        const rows = events || [];
        let sent = 0;
        let delivered = 0;
        let replies = 0;
        const dayMap = {};
        const nicheMap = {};

        for (const ev of rows) {
          const day = new Date(ev.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          if (!dayMap[day]) dayMap[day] = { day, sent: 0, delivered: 0, replies: 0 };

          const niche = ev.niche || 'Unspecified';
          if (!nicheMap[niche]) nicheMap[niche] = { niche, sent: 0, replies: 0 };

          if (ev.event_type === 'sent') {
            sent++;
            dayMap[day].sent++;
            nicheMap[niche].sent++;
          } else if (ev.event_type === 'delivered') {
            delivered++;
            dayMap[day].delivered++;
          } else if (ev.event_type === 'replied' || ev.event_type === 'positive_reply') {
            replies++;
            dayMap[day].replies++;
            nicheMap[niche].replies++;
          }
        }

        setData({
          sent,
          delivered,
          replies,
          activeWorkflows: activeWorkflows || 0,
          activeCampaigns: activeCampaigns || 0,
          unreadInbox: unreadInbox || 0,
        });
        setDailySeries(Object.values(dayMap).slice(-14));
        setNicheSeries(Object.values(nicheMap));
      } catch (err) {
        console.error('DashboardEmailWidget error:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const items = [
    { label: 'Emails Sent', value: data.sent, icon: Send, color: 'text-blue-400' },
    { label: 'Delivered', value: data.delivered, icon: CheckCircle2, color: 'text-emerald-400' },
    { label: 'Replies', value: data.replies, icon: MessageSquare, color: 'text-amber-400' },
    { label: 'Active Workflows', value: data.activeWorkflows, icon: GitBranch, color: 'text-purple-400' },
    { label: 'Active Campaigns', value: data.activeCampaigns, icon: Megaphone, color: 'text-brand-accent' },
    { label: 'Unread Inbox', value: data.unreadInbox, icon: Mail, color: 'text-cyan-400' },
  ];

  return (
    <div className="bg-brand-surface border border-brand-border rounded-2xl p-5 space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-brand-bg border border-brand-border text-brand-accent">
            <Mail className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-brand-text">Email Marketing Performance</h3>
            <p className="text-xs text-brand-text/50">Live metrics, daily activity, and niche breakdown</p>
          </div>
        </div>
        <Link
          href="/dashboard/email-marketing"
          className="flex items-center gap-1 text-xs font-medium text-brand-accent hover:underline"
        >
          Open Email Marketing <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.label} className="bg-brand-bg border border-brand-border rounded-xl p-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-brand-text/60 font-medium">{item.label}</span>
                <Icon className={`w-3.5 h-3.5 ${item.color}`} />
              </div>
              <p className="text-xl font-bold text-brand-text mt-1.5">
                {loading ? '—' : item.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-brand-bg border border-brand-border rounded-xl p-4">
          <h4 className="text-xs font-semibold text-brand-text/80 mb-3">Daily Email Activity</h4>
          {dailySeries.length === 0 ? (
            <div className="h-52 flex flex-col items-center justify-center text-xs text-brand-text/40">
              <BarChart3 className="w-6 h-6 mb-1.5 opacity-40" />
              No daily email events yet
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={dailySeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="day" stroke="#888" fontSize={11} />
                  <YAxis stroke="#888" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#111114', borderColor: '#ffffff15', borderRadius: 10, fontSize: 12 }} />
                  <Area type="monotone" dataKey="sent" stroke="#3b82f6" fill="#3b82f620" name="Sent" />
                  <Area type="monotone" dataKey="delivered" stroke="#10b981" fill="#10b98120" name="Delivered" />
                  <Area type="monotone" dataKey="replies" stroke="#f59e0b" fill="#f59e0b20" name="Replies" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="bg-brand-bg border border-brand-border rounded-xl p-4">
          <h4 className="text-xs font-semibold text-brand-text/80 mb-3">Performance by Niche</h4>
          {nicheSeries.length === 0 ? (
            <div className="h-52 flex flex-col items-center justify-center text-xs text-brand-text/40">
              <BarChart3 className="w-6 h-6 mb-1.5 opacity-40" />
              No niche event data yet
            </div>
          ) : (
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nicheSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                  <XAxis dataKey="niche" stroke="#888" fontSize={11} />
                  <YAxis stroke="#888" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#111114', borderColor: '#ffffff15', borderRadius: 10, fontSize: 12 }} />
                  <Bar dataKey="sent" fill="#3b82f6" name="Sent" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="replies" fill="#10b981" name="Replies" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
