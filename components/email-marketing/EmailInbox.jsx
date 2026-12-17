'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Inbox, CheckCircle2, ExternalLink, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EmailInbox() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInbox();
  }, []);

  async function loadInbox() {
    setLoading(true);
    const supabase = createClient();
    const { data } = await supabase
      .from('email_inbox_messages')
      .select('*, prospects(business_name, owner_name, niche)')
      .order('received_at', { ascending: false });
    setMessages(data || []);
    setLoading(false);
  }

  async function updateClassification(id, classification) {
    const supabase = createClient();
    const { error } = await supabase
      .from('email_inbox_messages')
      .update({ classification, is_read: true })
      .eq('id', id);
    if (error) return toast.error(error.message);
    toast.success(`Marked as ${classification}`);
    loadInbox();
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-5 bg-brand-surface border border-brand-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-brand-border flex items-center justify-between">
          <h3 className="font-semibold text-brand-text text-sm">Reply Inbox</h3>
          <span className="text-xs text-brand-text/50">{messages.length} messages</span>
        </div>

        <div className="divide-y divide-brand-border max-h-[540px] overflow-y-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-brand-text/50">Loading inbox...</div>
          ) : messages.length === 0 ? (
            <div className="p-8 text-center text-xs text-brand-text/50">
              <Inbox className="w-6 h-6 mx-auto mb-2 opacity-40" />
              No replies received yet. Connect your inbound webhook in Settings.
            </div>
          ) : (
            messages.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelected(m)}
                className={`w-full text-left p-4 hover:bg-brand-bg/60 transition-colors ${
                  selected?.id === m.id ? 'bg-brand-bg' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-xs text-brand-text truncate">{m.from_email}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] capitalize bg-brand-bg border border-brand-border">
                    {m.classification}
                  </span>
                </div>
                <p className="text-xs text-brand-text/80 font-medium mt-1 truncate">{m.subject || '(No Subject)'}</p>
                <p className="text-[11px] text-brand-text/50 mt-0.5 truncate">{m.body_text}</p>
              </button>
            ))
          )}
        </div>
      </div>

      <div className="lg:col-span-7 bg-brand-surface border border-brand-border rounded-xl p-5">
        {!selected ? (
          <div className="h-full flex flex-col items-center justify-center text-brand-text/40 py-16 text-sm">
            <Mail className="w-8 h-8 mb-2 opacity-40" />
            Select a conversation to view details and classify the reply.
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-brand-border pb-4">
              <div>
                <h3 className="font-bold text-brand-text">{selected.subject || '(No Subject)'}</h3>
                <p className="text-xs text-brand-text/60 mt-1">
                  From: {selected.from_email} • {selected.prospects?.business_name || 'Unmatched Contact'}
                </p>
              </div>
              {selected.gmail_thread_id && (
                <a
                  href={`https://mail.google.com/mail/u/0/#inbox/${selected.gmail_thread_id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 text-xs text-brand-accent hover:underline"
                >
                  Open in Gmail <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>

            <div className="p-4 rounded-lg bg-brand-bg border border-brand-border text-sm text-brand-text/90 whitespace-pre-wrap min-h-[200px]">
              {selected.body_text || 'No text body'}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="text-xs text-brand-text/60 mr-2">Classify:</span>
              {['positive', 'neutral', 'negative', 'unsubscribe'].map((cls) => (
                <button
                  key={cls}
                  onClick={() => updateClassification(selected.id, cls)}
                  className="px-3 py-1.5 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-xs capitalize"
                >
                  <CheckCircle2 className="w-3 h-3 inline mr-1" />
                  {cls}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
