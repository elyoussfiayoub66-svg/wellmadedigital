'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { BarChart3 } from 'lucide-react';

export default function EmailAnalytics() {
  const [metrics, setMetrics] = useState({
    sent: 0,
    delivered: 0,
    bounced: 0,
    replies: 0,
    positiveReplies: 0,
    unsubscribes: 0,
    meetingsBooked: 0,
  });
  const [byNiche, setByNiche] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  async function loadAnalytics() {
    setLoading(true);
    const supabase = createClient();
    const { data: events } = await supabase.from('email_events').select('*');
    const rows = events || [];

    const counts = {
      sent: 0,
      delivered: 0,
      bounced: 0,
      replies: 0,
      positiveReplies: 0,
      unsubscribes: 0,
      meetingsBooked: 0,
    };

    const nicheMap = {};

    for (const ev of rows) {
      if (ev.event_type === 'sent') counts.sent++;
      if (ev.event_type === 'delivered') counts.delivered++;
      if (ev.event_type === 'bounced' || ev.event_type === 'hard_bounce') counts.bounced++;
      if (ev.event_type === 'replied') counts.replies++;
      if (ev.event_type === 'positive_reply') {
        counts.replies++;
        counts.positiveReplies++;
      }
      if (ev.event_type === 'unsubscribed') counts.unsubscribes++;
      if (ev.event_type === 'meeting_booked') counts.meetingsBooked++;

      const niche = ev.niche || 'Unspecified';
      if (!nicheMap[niche]) nicheMap[niche] = { niche, sent: 0, replies: 0 };
      if (ev.event_type === 'sent') nicheMap[niche].sent++;
      if (ev.event_type === 'replied' || ev.event_type === 'positive_reply') nicheMap[niche].replies++;
    }

    setMetrics(counts);
    setByNiche(Object.values(nicheMap));
    setLoading(false);
  }

  const bounceRate = metrics.sent > 0 ? ((metrics.bounced / metrics.sent) * 100).toFixed(1) : '0.0';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        {[
          { label: 'Sent', value: metrics.sent },
          { label: 'Delivered', value: metrics.delivered },
          { label: 'Bounce Rate', value: `${bounceRate}%` },
          { label: 'Replies', value: metrics.replies },
          { label: 'Positive', value: metrics.positiveReplies },
          { label: 'Unsubscribes', value: metrics.unsubscribes },
          { label: 'Meetings', value: metrics.meetingsBooked },
        ].map((item) => (
          <div key={item.label} className="bg-brand-surface border border-brand-border rounded-xl p-4">
            <p className="text-[11px] text-brand-text/60 uppercase">{item.label}</p>
            <p className="text-xl font-bold text-brand-text mt-1">{loading ? '—' : item.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-brand-surface border border-brand-border rounded-xl p-5">
        <h3 className="font-semibold text-brand-text text-sm mb-4">Performance by Niche</h3>
        {byNiche.length === 0 ? (
          <div className="py-12 text-center text-brand-text/50 text-sm">
            <BarChart3 className="w-7 h-7 mx-auto mb-2 opacity-40" />
            No real event data recorded yet.
          </div>
        ) : (
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={byNiche}>
                <XAxis dataKey="niche" stroke="#888" fontSize={11} />
                <YAxis stroke="#888" fontSize={11} />
                <Tooltip />
                <Bar dataKey="sent" fill="#3b82f6" name="Sent" radius={[4, 4, 0, 0]} />
                <Bar dataKey="replies" fill="#10b981" name="Replies" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
