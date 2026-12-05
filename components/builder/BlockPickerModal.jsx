'use client';

import { useState, useMemo } from 'react';
import {
  Search, X, Box, LayoutTemplate, Target, Columns, Ruler, PackagePlus,
  MessageSquareQuote, Shield, PhoneCall, Contrast, CalendarCheck, Check, Plus,
  Sparkles, PanelTop, Smartphone, HelpCircle, FileText, MousePointerClick,
  MonitorPlay, UserCheck, MessageCircle, Flame, BarChart3, Table, FileDown, Video
} from 'lucide-react';
import { LP_BLOCKS } from '@/lib/lp/blocks';
import { REFERENCE_LP_BLOCKS } from '@/lib/lp/referenceTemplate';

const ICON_MAP = {
  LayoutTemplate,
  Target,
  Columns,
  Ruler,
  PackagePlus,
  MessageSquareQuote,
  Shield,
  PhoneCall,
  Contrast,
  CalendarCheck,
  Sparkles,
  PanelTop,
  Smartphone,
  HelpCircle,
  FileText,
  MousePointerClick,
  MonitorPlay,
  UserCheck,
  MessageCircle,
  Flame,
  BarChart3,
  Table,
  FileDown,
  Video,
};

export default function BlockPickerModal({ isOpen, onClose, onAddBlocks, onOpenBookingConfig }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [selectedIds, setSelectedIds] = useState([]);

  const allItems = useMemo(() => {
    const bookingItem = {
      id: 'booking-form',
      number: 9,
      name: 'Booking Form (Editable)',
      category: 'Essential',
      icon: 'CalendarCheck',
      description: 'Minimal fields (Name, Agency, WhatsApp, Time Slot) — fully editable.',
      isBooking: true,
    };

    return [...REFERENCE_LP_BLOCKS, ...LP_BLOCKS, bookingItem].sort((a, b) => a.number - b.number);
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter((b) => {
      const matchesCat = category === 'All' || b.category === category;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        b.name.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q) ||
        b.description?.toLowerCase().includes(q) ||
        String(b.number).includes(q)
      );
    });
  }, [search, category, allItems]);

  if (!isOpen) return null;

  const toggleSelect = (id, e) => {
    e.stopPropagation();
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSingleClick = (block) => {
    if (block.isBooking) {
      onClose();
      onOpenBookingConfig();
      return;
    }
    onAddBlocks([block]);
    onClose();
  };

  const handleAddSelected = () => {
    const chosen = allItems.filter((b) => selectedIds.includes(b.id));
    if (chosen.length === 0) return;
    onAddBlocks(chosen);
    setSelectedIds([]);
    onClose();
  };

  const handleSelectEssential = () => {
    setSelectedIds(allItems.filter((b) => b.category === 'Essential').map((b) => b.id));
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4">
      <div className="bg-brand-surface border border-brand-border w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 border-b border-brand-border flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-brand-accent/15 flex items-center justify-center text-brand-accent">
              <Box className="w-4 h-4" />
            </div>
            <h2 className="text-base font-bold text-brand-text">Choose a Block</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-bg transition-colors"
            aria-label="Close block picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search + Category Pills */}
        <div className="px-4 pt-3.5 pb-2 space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              autoFocus
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search blocks..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-brand-bg border border-brand-border text-sm text-brand-text placeholder:text-brand-muted focus:outline-none focus:border-brand-accent transition-colors"
            />
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 overflow-x-auto">
              {['All', 'Reference', 'Essential', 'Conversion', 'Optional'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap ${
                    category === cat
                      ? 'bg-brand-accent text-white'
                      : 'bg-brand-bg text-brand-muted hover:text-brand-text'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSelectEssential}
              className="text-brand-accent hover:underline text-[11px] font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <Sparkles className="w-3 h-3" /> All Essential
            </button>
          </div>
        </div>

        {/* Block List */}
        <div className="flex-1 overflow-y-auto px-3 pb-3 space-y-1 custom-scrollbar">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-brand-muted">
              No blocks matching &ldquo;{search}&rdquo;
            </div>
          ) : (
            filtered.map((block) => {
              const Icon = ICON_MAP[block.icon] || Box;
              const isChecked = selectedIds.includes(block.id);

              return (
                <div
                  key={block.id}
                  onClick={() => handleSingleClick(block)}
                  className={`group flex items-center justify-between px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-brand-accent/12 border border-brand-accent/40'
                      : 'hover:bg-brand-bg border border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 transition-colors ${
                        block.isBooking
                          ? 'text-brand-accent'
                          : 'text-brand-muted group-hover:text-brand-text'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-brand-text truncate flex items-center gap-2">
                        <span>
                          {block.number}. {block.name}
                        </span>
                        {block.isBooking && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-brand-accent/20 text-brand-accent">
                            Editable
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-brand-muted truncate">
                        {block.category} • {block.description}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => toggleSelect(block.id, e)}
                    title="Select block for multi-insert"
                    className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ml-2 transition-colors ${
                      isChecked
                        ? 'bg-brand-accent border-brand-accent text-white'
                        : 'border-brand-border text-transparent hover:border-brand-accent/60'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Footer when multi-selecting */}
        {selectedIds.length > 0 && (
          <div className="p-3.5 border-t border-brand-border bg-brand-bg/70 flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-brand-secondary">
              {selectedIds.length} block{selectedIds.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-brand-muted hover:text-brand-text"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={handleAddSelected}
                className="px-4 py-2 rounded-xl bg-brand-accent text-white text-xs font-bold hover:bg-brand-accent/90 flex items-center gap-1.5 shadow-lg shadow-brand-accent/20"
              >
                <Plus className="w-3.5 h-3.5" />
                Build Selected ({selectedIds.length})
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
