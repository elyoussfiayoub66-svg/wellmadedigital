'use client';

import { useRef, useEffect } from 'react';
import { Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';

const PLACEHOLDERS = [
  { label: 'Client Name', value: '{{client_name}}' },
  { label: 'Agency Name', value: '{{agency_name}}' },
  { label: 'Project Name', value: '{{project_name}}' },
  { label: 'Project Price', value: '{{project_value}}' },
  { label: 'Deposit (50%)', value: '{{deposit_amount}}' },
  { label: 'Final Balance', value: '{{final_amount}}' },
  { label: 'Start Date', value: '{{start_date}}' },
  { label: 'Delivery Date', value: '{{delivery_date}}' },
  { label: 'Date', value: '{{date}}' },
  { label: 'Company', value: '{{company_name}}' },
];

export default function RichTextEditor({ value, onChange }) {
  const editorRef = useRef(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value || '';
    }
  }, [value]);

  const exec = (command) => {
    editorRef.current?.focus();
    document.execCommand(command, false, null);
    onChange(editorRef.current.innerHTML);
  };

  const insertText = (text) => {
    editorRef.current?.focus();
    document.execCommand('insertText', false, text);
    onChange(editorRef.current.innerHTML);
  };

  return (
    <div className="rounded-xl border border-[#F7F5F0]/15 bg-[#1B1B21] overflow-hidden">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-1 p-2 border-b border-[#F7F5F0]/10 bg-[#151519]">
        <button
          type="button"
          onClick={() => exec('bold')}
          title="Bold"
          className="p-1.5 rounded hover:bg-[#F7F5F0]/10 text-[#F7F5F0]/80"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('italic')}
          title="Italic"
          className="p-1.5 rounded hover:bg-[#F7F5F0]/10 text-[#F7F5F0]/80"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('underline')}
          title="Underline"
          className="p-1.5 rounded hover:bg-[#F7F5F0]/10 text-[#F7F5F0]/80"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-[#F7F5F0]/15 mx-1" />
        <button
          type="button"
          onClick={() => exec('insertUnorderedList')}
          title="Bullet List"
          className="p-1.5 rounded hover:bg-[#F7F5F0]/10 text-[#F7F5F0]/80"
        >
          <List className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => exec('insertOrderedList')}
          title="Numbered List"
          className="p-1.5 rounded hover:bg-[#F7F5F0]/10 text-[#F7F5F0]/80"
        >
          <ListOrdered className="w-3.5 h-3.5" />
        </button>
        <div className="w-px h-4 bg-[#F7F5F0]/15 mx-1" />
        <div className="flex flex-wrap gap-1">
          {PLACEHOLDERS.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => insertText(p.value)}
              className="px-2 py-0.5 text-[11px] rounded bg-[#F7F5F0]/5 hover:bg-[#C2496B]/20 text-[#F7F5F0]/75 hover:text-[#F7F5F0] border border-[#F7F5F0]/10 transition-colors"
            >
              +{p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Editable Area */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        className="p-3 min-h-[110px] text-sm text-[#F7F5F0] focus:outline-none prose prose-sm prose-invert max-w-none"
      />
    </div>
  );
}
