'use client';

import { useState, useEffect } from 'react';
import { X, CalendarCheck, UserCheck, Plus, Trash2, Check } from 'lucide-react';
import { DEFAULT_BOOKING_CONFIG } from '@/lib/lp/blocks';

export default function BookingFormConfigModal({
  isOpen,
  onClose,
  initialConfig,
  teamMembers = [],
  onApply,
}) {
  const [config, setConfig] = useState(DEFAULT_BOOKING_CONFIG);
  const [newFieldLabel, setNewFieldLabel] = useState('');

  useEffect(() => {
    if (isOpen) {
      setConfig(initialConfig ? { ...DEFAULT_BOOKING_CONFIG, ...initialConfig } : DEFAULT_BOOKING_CONFIG);
    }
  }, [isOpen, initialConfig]);

  if (!isOpen) return null;

  const updateField = (idx, patch) => {
    setConfig((prev) => {
      const nextFields = [...(prev.fields || [])];
      nextFields[idx] = { ...nextFields[idx], ...patch };
      return { ...prev, fields: nextFields };
    });
  };

  const addCustomField = () => {
    const label = newFieldLabel.trim();
    if (!label) return;
    const name = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/(^_|_$)+/g, '');
    setConfig((prev) => ({
      ...prev,
      fields: [
        ...(prev.fields || []),
        {
          name: name || `field_${Date.now()}`,
          label,
          type: 'text',
          placeholder: `Enter ${label.toLowerCase()}...`,
          required: false,
          enabled: true,
        },
      ],
    }));
    setNewFieldLabel('');
  };

  const removeField = (idx) => {
    setConfig((prev) => ({
      ...prev,
      fields: prev.fields.filter((_, i) => i !== idx),
    }));
  };

  return (
    <div className="fixed inset-0 z-[105] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-brand-surface border border-brand-border w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-brand-border flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-accent/15 text-brand-accent flex items-center justify-center">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-brand-text">Editable Booking Form</h2>
              <p className="text-xs text-brand-muted">
                Customize form fields, calendar slots, CTA text, and assigned team member.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-bg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
          {/* Copy & Redirect */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Badge Text
              </label>
              <input
                type="text"
                value={config.badge}
                onChange={(e) => setConfig({ ...config, badge: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Form Heading
              </label>
              <input
                type="text"
                value={config.title}
                onChange={(e) => setConfig({ ...config, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Subheading
              </label>
              <input
                type="text"
                value={config.subtitle}
                onChange={(e) => setConfig({ ...config, subtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Submit Button Text
              </label>
              <input
                type="text"
                value={config.buttonText}
                onChange={(e) => setConfig({ ...config, buttonText: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                Redirect URL After Submit
              </label>
              <input
                type="text"
                value={config.redirectUrl}
                onChange={(e) => setConfig({ ...config, redirectUrl: e.target.value })}
                placeholder="/thank-you"
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
            </div>
          </div>

          {/* Assigned Person + Live Calendar Toggle */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-xl bg-brand-bg border border-brand-border">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
                <UserCheck className="w-3.5 h-3.5 text-brand-accent" />
                Assign Bookings To (Person)
              </label>
              <select
                value={config.assignedTo || ''}
                onChange={(e) => setConfig({ ...config, assignedTo: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-brand-surface border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              >
                <option value="">Use Landing Page Default Owner</option>
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name || m.email || m.id}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-between md:justify-start md:gap-4 pt-2 md:pt-5">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={!!config.showCalendar}
                  onChange={(e) => setConfig({ ...config, showCalendar: e.target.checked })}
                  className="w-4 h-4 accent-[#C2496B] rounded"
                />
                <span className="text-sm font-semibold text-brand-text">
                  Include Live Date &amp; Time Slot Picker
                </span>
              </label>
            </div>
          </div>

          {/* Fields Selector & Editor */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                Form Fields (Select &amp; Edit)
              </h3>
            </div>
            <div className="space-y-2.5">
              {(config.fields || []).map((field, idx) => (
                <div
                  key={`${field.name}-${idx}`}
                  className="flex flex-wrap items-center gap-2.5 p-3 rounded-xl bg-brand-bg border border-brand-border"
                >
                  <button
                    type="button"
                    onClick={() => updateField(idx, { enabled: !field.enabled })}
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                      field.enabled
                        ? 'bg-brand-accent border-brand-accent text-white'
                        : 'border-brand-border text-transparent'
                    }`}
                    title="Enable/disable field"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="text"
                    value={field.label}
                    onChange={(e) => updateField(idx, { label: e.target.value })}
                    className="flex-1 min-w-[130px] px-2.5 py-1.5 rounded-lg bg-brand-surface border border-brand-border text-xs font-medium text-brand-text focus:border-brand-accent focus:outline-none"
                    placeholder="Field Label"
                  />

                  <select
                    value={field.type}
                    onChange={(e) => updateField(idx, { type: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg bg-brand-surface border border-brand-border text-xs text-brand-text focus:border-brand-accent focus:outline-none"
                  >
                    <option value="text">Text</option>
                    <option value="tel">Phone</option>
                    <option value="email">Email</option>
                    <option value="textarea">Textarea</option>
                  </select>

                  <label className="flex items-center gap-1.5 text-xs text-brand-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={!!field.required}
                      onChange={(e) => updateField(idx, { required: e.target.checked })}
                      className="accent-[#C2496B]"
                    />
                    Required
                  </label>

                  <button
                    type="button"
                    onClick={() => removeField(idx)}
                    className="p-1.5 text-brand-muted hover:text-red-400 rounded-lg transition-colors"
                    title="Remove field"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add custom field */}
            <div className="flex gap-2 mt-3">
              <input
                type="text"
                value={newFieldLabel}
                onChange={(e) => setNewFieldLabel(e.target.value)}
                placeholder="Add custom field (e.g. Budget, Fleet Size, Instagram)..."
                className="flex-1 px-3.5 py-2 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text focus:border-brand-accent focus:outline-none"
              />
              <button
                type="button"
                onClick={addCustomField}
                className="px-4 py-2 rounded-xl bg-brand-bg border border-brand-border hover:border-brand-accent text-xs font-bold text-brand-text flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" /> Add Field
              </button>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-brand-border bg-brand-bg/50 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-semibold text-brand-muted hover:text-brand-text"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onApply(config);
              onClose();
            }}
            className="px-6 py-2.5 rounded-xl bg-brand-accent text-white text-sm font-bold hover:bg-brand-accent/90 shadow-lg shadow-brand-accent/20"
          >
            Insert / Update Booking Form
          </button>
        </div>
      </div>
    </div>
  );
}
