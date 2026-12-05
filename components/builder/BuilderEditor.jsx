'use client';

import { useEffect, useRef, useState } from 'react';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import gjsPresetWebpage from 'grapesjs-preset-webpage';
import gjsBlocksBasic from 'grapesjs-blocks-basic';
import gjsPluginForms from 'grapesjs-plugin-forms';
import gjsCustomCode from 'grapesjs-custom-code';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import {
  ArrowLeft, Save, Smartphone, Monitor, Tablet, Code, Layout, Layers, Plus,
  CalendarCheck, ExternalLink, UserCheck, Rocket, Copy, CheckCircle2,
  Undo2, Redo2, Eye, EyeOff, Palette, Trash2, Sparkles
} from 'lucide-react';
import BlockPickerModal from './BlockPickerModal';
import BookingFormConfigModal from './BookingFormConfigModal';
import ElementInspector from './ElementInspector';
import { LP_BLOCKS, DEFAULT_BOOKING_CONFIG, generateBookingFormHtml } from '@/lib/lp/blocks';
import {
  REFERENCE_LP_BLOCKS,
  REFERENCE_BOOKING_CONFIG,
  getReferenceLpHtml,
} from '@/lib/lp/referenceTemplate';

export default function BuilderEditor({ pageId }) {
  const editorRef = useRef(null);
  const blocksRef = useRef(null);
  const stylesRef = useRef(null);
  
  const [editor, setEditor] = useState(null);
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [device, setDevice] = useState('Desktop');
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [leftTab, setLeftTab] = useState('blocks'); // 'blocks' | 'layers' | 'theme'
  const [rightTab, setRightTab] = useState('edit'); // 'edit' | 'styles' | 'settings'
  const [isDirty, setIsDirty] = useState(false);
  const [themeAccent, setThemeAccent] = useState('#C2496B');
  const [themeFont, setThemeFont] = useState('Inter, system-ui, sans-serif');
  const [isRtl, setIsRtl] = useState(false);
  
  // Page metadata & People assignment
  const [pageMeta, setPageMeta] = useState({ title: '', slug: '', assigned_user_id: '' });
  const [teamMembers, setTeamMembers] = useState([]);

  // Block Picker, Booking Form & Publish Modals
  const [isBlockPickerOpen, setIsBlockPickerOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [isPublishModalOpen, setIsPublishModalOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [bookingConfig, setBookingConfig] = useState(DEFAULT_BOOKING_CONFIG);

  // Custom Code Modal State
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [customHtml, setCustomHtml] = useState('');
  const [customCss, setCustomCss] = useState('');
  const [customJs, setCustomJs] = useState('');
  
  const supabase = createClient();
  const router = useRouter();
  
  useEffect(() => {
    if (!editorRef.current) return;
    let instance = null;

    const initEditor = async () => {
      // Fetch existing page data & team profiles in parallel
      const [{ data, error }, { data: profiles }] = await Promise.all([
        supabase.from('landing_pages').select('*').eq('id', pageId).single(),
        supabase.from('profiles').select('id, full_name').order('full_name', { ascending: true }),
      ]);
        
      if (error || !data) {
        toast.error("Failed to load page");
        return;
      }

      setPageMeta({
        title: data.title || '',
        slug: data.slug || '',
        assigned_user_id: data.assigned_user_id || '',
      });
      if (profiles) setTeamMembers(profiles);

      const e = grapesjs.init({
        container: editorRef.current,
        height: '100%',
        width: '100%',
        storageManager: {
          type: 'remote',
          stepsBeforeSave: 3,
          autosave: false,
        },
        plugins: [gjsPresetWebpage, gjsBlocksBasic, gjsPluginForms, gjsCustomCode],
        pluginsOpts: {
          gjsPresetWebpage: {},
          gjsBlocksBasic: {},
          gjsPluginForms: {},
          gjsCustomCode: {}
        },
        blockManager: { appendTo: '#blocks-container' },
        layerManager: { appendTo: '#layers-container' },
        styleManager: { appendTo: '#styles-container' },
        traitManager: { appendTo: '#traits-container' },
        selectorManager: { appendTo: '#styles-container' },
      });

      // Load data if exists, otherwise pre-populate with the Reference LP
      if (data.grapesjs_data) {
        e.loadProjectData(data.grapesjs_data);
        if (data.grapesjs_data.bookingConfig) {
          setBookingConfig(data.grapesjs_data.bookingConfig);
        }
      } else if (data.html_content) {
        e.setComponents(data.html_content);
        e.setStyle(data.css_content);
      } else {
        setBookingConfig(REFERENCE_BOOKING_CONFIG);
        e.setComponents(getReferenceLpHtml(REFERENCE_BOOKING_CONFIG));
      }

      // Register Reference LP Blocks + all LP Blocks + Editable Booking Form in BlockManager
      REFERENCE_LP_BLOCKS.forEach((b) => {
        e.BlockManager.add(`lp-${b.id}`, {
          label: b.name,
          category: 'Reference Blocks',
          content: b.html,
        });
      });

      LP_BLOCKS.forEach((b) => {
        e.BlockManager.add(`lp-${b.id}`, {
          label: `${b.number}. ${b.name}`,
          category: `${b.category} Blocks`,
          content: b.html,
        });
      });

      e.BlockManager.add('lead-capture-form', {
        label: '9. Booking Form (Editable)',
        category: 'Essential Blocks',
        content: generateBookingFormHtml(DEFAULT_BOOKING_CONFIG),
      });

      e.on('load', () => {
        const doc = e.Canvas.getDocument();
        if (doc && doc.head) {
          const fontLink = doc.createElement('link');
          fontLink.rel = 'stylesheet';
          fontLink.href =
            'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Manrope:wght@400;500;600;700;800&display=swap';
          doc.head.appendChild(fontLink);

          const baseStyle = doc.createElement('style');
          baseStyle.innerHTML = `
            html, body {
              background-color: #0E0E0F !important;
              color: #F7F5F0 !important;
              font-family: 'Manrope', Inter, system-ui, -apple-system, sans-serif !important;
              margin: 0;
              padding: 0;
            }
            * { box-sizing: border-box; }
            details > summary { list-style: none; }
            details > summary::-webkit-details-marker { display: none; }
            @keyframes toast-in { 0% { opacity: 0; transform: translateY(14px) scale(.96); } 100% { opacity: 1; transform: none; } }
            @keyframes row-in { 0% { opacity: 0; transform: translateX(-10px); } 100% { opacity: 1; transform: none; } }
            .toast-in { animation: toast-in .6s .3s cubic-bezier(.2,.8,.2,1) both; }
            .row-in { animation: row-in .5s .5s cubic-bezier(.2,.8,.2,1) both; }
          `;
          doc.head.appendChild(baseStyle);
        }
      });

      e.on('component:selected', (comp) => {
        setSelectedComponent(comp);
        setRightTab('edit');
      });
      e.on('component:deselected', () => {
        setSelectedComponent(null);
      });
      e.on('change:changesCount', () => {
        setIsDirty(true);
      });

      instance = e;
      setEditor(e);
    };

    initEditor();

    return () => {
      if (instance) instance.destroy();
    };
  }, [pageId]);

  const handleAssignPerson = async (newUserId) => {
    setPageMeta((prev) => ({ ...prev, assigned_user_id: newUserId }));
    const { error } = await supabase
      .from('landing_pages')
      .update({ assigned_user_id: newUserId || null, updated_at: new Date().toISOString() })
      .eq('id', pageId);
    if (error) {
      toast.error('Failed to update assigned person');
    } else {
      toast.success('Assigned person updated');
    }
  };

  const handleAddBlocks = (blocks) => {
    if (!editor) return;
    const wrapper = editor.getWrapper();
    blocks.forEach((b) => {
      if (b.isBooking) {
        wrapper.append(generateBookingFormHtml(bookingConfig));
      } else {
        wrapper.append(b.html);
      }
    });
    toast.success(`Added ${blocks.length} block${blocks.length > 1 ? 's' : ''} to page`);
  };

  const handleApplyBookingConfig = (newConfig) => {
    setBookingConfig(newConfig);
    if (!editor) return;

    const newHtml = generateBookingFormHtml(newConfig);
    const existing = editor.getWrapper().find('.lp-booking-section');
    if (existing && existing.length > 0) {
      existing[0].replaceWith(newHtml);
      toast.success('Booking form updated on canvas');
    } else {
      editor.getWrapper().append(newHtml);
      toast.success('Booking form added to canvas');
    }
  };

  const handleSave = async (openPublish = false) => {
    if (!editor) return;
    if (openPublish) setIsPublishing(true);
    else setIsSaving(true);
    try {
      const html = editor.getHtml();
      const css = editor.getCss();
      const js = editor.getJs();
      const projectData = {
        ...editor.getProjectData(),
        bookingConfig,
      };
      
      // Safely bundle JS without using raw <script> tags inside HTML
      const bundledHtml = js && js.trim() 
        ? `${html}\n<!--GJS_JS_START-->\n${js}\n<!--GJS_JS_END-->` 
        : html;

      const { error } = await supabase
        .from('landing_pages')
        .update({
          html_content: bundledHtml,
          css_content: css,
          grapesjs_data: projectData,
          assigned_user_id: pageMeta.assigned_user_id || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', pageId);

      if (error) throw error;
      setIsDirty(false);
      if (openPublish) {
        toast.success("Landing page published!");
        setIsPublishModalOpen(true);
      } else {
        toast.success("Page saved successfully!");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to save page");
    } finally {
      setIsSaving(false);
      setIsPublishing(false);
    }
  };

  const switchDevice = (d) => {
    setDevice(d);
    editor?.setDevice(d);
  };

  const togglePreview = () => {
    if (!editor) return;
    if (isPreview) {
      editor.stopCommand('preview');
      setIsPreview(false);
    } else {
      editor.runCommand('preview');
      setIsPreview(true);
    }
  };

  const applyGlobalTheme = (accent, font, rtl) => {
    if (!editor) return;
    const wrapper = editor.getWrapper();
    wrapper.addStyle({
      'font-family': font,
      direction: rtl ? 'rtl' : 'ltr',
    });
    // Update primary CTA buttons & accent borders if accent changed
    if (accent !== themeAccent) {
      const allComps = wrapper.find('*');
      allComps.forEach((c) => {
        const st = c.getStyle() || {};
        if (st.background === themeAccent || st['background-color'] === themeAccent) {
          c.addStyle({ 'background-color': accent });
        }
        if (st.color === themeAccent) {
          c.addStyle({ color: accent });
        }
      });
    }
    setThemeAccent(accent);
    setThemeFont(font);
    setIsRtl(rtl);
    toast.success('Theme updated');
  };

  const handleClearCanvas = () => {
    if (!editor) return;
    if (!confirm('Clear all blocks from the canvas?')) return;
    editor.setComponents('');
    toast.success('Canvas cleared');
  };

  const openCodeModal = () => {
    if (!editor) return;
    setCustomHtml(editor.getHtml());
    setCustomCss(editor.getCss());
    // Get the page-level custom script stored on the wrapper
    const wrapperScript = editor.getWrapper().get('script') || '';
    setCustomJs(typeof wrapperScript === 'function' ? '' : wrapperScript);
    setIsCodeModalOpen(true);
  };

  const applyCustomCode = () => {
    if (!editor) return;
    
    // Inject HTML components
    editor.setComponents(customHtml);
    // Inject CSS styles
    editor.setStyle(customCss);
    
    // Attach custom JS safely to the root wrapper so GrapesJS manages it
    const wrapper = editor.getWrapper();
    if (customJs.trim()) {
      wrapper.set('script', customJs);
    } else {
      wrapper.set('script', '');
    }
    
    setIsCodeModalOpen(false);
    toast.success("Code injected successfully!");
  };

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-[#0A0A0B] text-brand-text">

      {/* ═══ STUDIO TOPBAR ═══ */}
      <header className="h-14 bg-[#121214]/95 backdrop-blur-xl border-b border-white/[0.06] flex items-center justify-between px-4 shrink-0 z-20 gap-3">
        {/* Left: Back + Page Title & Status */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => router.push('/dashboard/landing-pages')}
            className="p-2 rounded-xl bg-brand-surface border border-brand-border hover:border-brand-accent text-brand-muted hover:text-brand-text transition-colors"
            title="Back to Landing Pages"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-brand-text truncate max-w-[180px]">
                {pageMeta.title || 'Untitled Landing Page'}
              </span>
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${isDirty ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'}`}
                title={isDirty ? 'Unsaved changes' : 'All changes saved'}
              />
            </div>
            {pageMeta.slug && (
              <div className="text-[11px] text-brand-muted font-mono truncate">
                /lp/{pageMeta.slug}
              </div>
            )}
          </div>
        </div>

        {/* Center: Viewport Switcher + Undo/Redo + Preview + Code */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#0A0A0B] rounded-xl border border-brand-border p-1">
            <button
              onClick={() => switchDevice('Desktop')}
              className={`p-1.5 rounded-lg transition-all ${device === 'Desktop' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
              title="Desktop View"
            >
              <Monitor className="w-4 h-4" />
            </button>
            <button
              onClick={() => switchDevice('Tablet')}
              className={`p-1.5 rounded-lg transition-all ${device === 'Tablet' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
              title="Tablet View"
            >
              <Tablet className="w-4 h-4" />
            </button>
            <button
              onClick={() => switchDevice('Mobile portrait')}
              className={`p-1.5 rounded-lg transition-all ${device === 'Mobile portrait' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
              title="Mobile View"
            >
              <Smartphone className="w-4 h-4" />
            </button>
          </div>

          <div className="hidden md:flex items-center bg-[#0A0A0B] rounded-xl border border-brand-border p-1">
            <button
              onClick={() => editor?.UndoManager.undo()}
              className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface transition-colors"
              title="Undo"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              onClick={() => editor?.UndoManager.redo()}
              className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface transition-colors"
              title="Redo"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <div className="w-px h-4 bg-brand-border mx-1" />
            <button
              onClick={togglePreview}
              className={`p-1.5 rounded-lg transition-colors ${isPreview ? 'bg-brand-accent/20 text-brand-accent' : 'text-brand-muted hover:text-brand-text hover:bg-brand-surface'}`}
              title="Toggle Preview"
            >
              {isPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
            <button
              onClick={openCodeModal}
              className="p-1.5 rounded-lg text-brand-muted hover:text-brand-text hover:bg-brand-surface transition-colors"
              title="Custom HTML / CSS / JS"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              onClick={handleClearCanvas}
              className="p-1.5 rounded-lg text-brand-muted hover:text-red-400 hover:bg-brand-surface transition-colors"
              title="Clear Canvas"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right: Assignee + Live + Save + Publish */}
        <div className="flex items-center gap-2">
          <div className="hidden xl:flex items-center gap-1.5 bg-[#0A0A0B] border border-brand-border rounded-xl px-2.5 py-1.5">
            <UserCheck className="w-3.5 h-3.5 text-brand-accent shrink-0" />
            <select
              value={pageMeta.assigned_user_id || ''}
              onChange={(e) => handleAssignPerson(e.target.value)}
              title="Assign LP Owner"
              className="bg-transparent text-xs font-semibold text-brand-text focus:outline-none max-w-[130px]"
            >
              <option value="" className="bg-brand-surface">Unassigned</option>
              {teamMembers.map((m) => (
                <option key={m.id} value={m.id} className="bg-brand-surface">
                  {m.full_name}
                </option>
              ))}
            </select>
          </div>

          {pageMeta.slug && (
            <a
              href={`/lp/${pageMeta.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 bg-brand-surface border border-brand-border text-brand-text font-semibold text-xs rounded-xl hover:border-brand-accent transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Live
            </a>
          )}

          <button
            onClick={() => handleSave(false)}
            disabled={isSaving || isPublishing}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-brand-surface border border-brand-border text-brand-text font-bold text-xs rounded-xl hover:border-brand-accent disabled:opacity-50 transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>

          <button
            onClick={() => handleSave(true)}
            disabled={isSaving || isPublishing}
            className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#C2496B] to-[#A93858] text-white font-bold text-xs rounded-xl hover:opacity-95 disabled:opacity-50 transition-all shadow-lg shadow-[#C2496B]/25"
          >
            <Rocket className="w-3.5 h-3.5" />
            {isPublishing ? 'Publishing...' : 'Publish'}
          </button>
        </div>
      </header>

      {/* ═══ WORKSPACE ═══ */}
      <div className="flex-1 flex min-h-0 overflow-hidden">

      {/* Left Studio Sidebar: Blocks, Layers, Theme */}
      {!isPreview && (
      <div className="w-72 flex flex-col shrink-0 bg-[#121214] border-r border-white/[0.06] z-10">
        <div className="p-3 border-b border-white/[0.06] space-y-2 shrink-0">
          <button
            type="button"
            onClick={() => setIsBlockPickerOpen(true)}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#C2496B] to-[#A93858] text-white text-xs font-bold hover:opacity-95 transition-all flex items-center justify-center gap-2 shadow-md shadow-[#C2496B]/20"
          >
            <Plus className="w-4 h-4" />
            Choose Blocks (1–24)
          </button>
          <button
            type="button"
            onClick={() => setIsBookingModalOpen(true)}
            className="w-full py-2 px-3 rounded-xl bg-[#1A1A1D] border border-brand-border hover:border-brand-accent text-brand-text text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <CalendarCheck className="w-3.5 h-3.5 text-brand-accent" />
            Configure Booking Form
          </button>
          <button
            type="button"
            onClick={() => {
              if (!editor) return;
              if (!confirm('Replace current canvas with the Reference LP template?')) return;
              setBookingConfig(REFERENCE_BOOKING_CONFIG);
              editor.setComponents(getReferenceLpHtml(REFERENCE_BOOKING_CONFIG));
              setIsDirty(true);
              toast.success('Reference LP loaded — edit, add, or delete any block');
            }}
            className="w-full py-2 px-3 rounded-xl bg-[#1A1A1D] border border-brand-border hover:border-[#C8A464] text-brand-muted hover:text-brand-text text-xs font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C8A464]" />
            Load Reference LP
          </button>
        </div>

        <div className="px-3 py-2 border-b border-white/[0.06] shrink-0">
          <div className="flex bg-[#0A0A0B] rounded-xl p-1 w-full border border-brand-border">
            <button
              onClick={() => setLeftTab('blocks')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${leftTab === 'blocks' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              <Layout className="w-3.5 h-3.5" /> Blocks
            </button>
            <button
              onClick={() => setLeftTab('layers')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${leftTab === 'layers' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              <Layers className="w-3.5 h-3.5" /> Layers
            </button>
            <button
              onClick={() => setLeftTab('theme')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 ${leftTab === 'theme' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              <Palette className="w-3.5 h-3.5" /> Theme
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
           <div id="blocks-container" className={`absolute inset-0 p-3 ${leftTab === 'blocks' ? 'block' : 'hidden'}`}></div>
           <div id="layers-container" className={`absolute inset-0 ${leftTab === 'layers' ? 'block' : 'hidden'}`}></div>
           <div className={`p-4 space-y-5 ${leftTab === 'theme' ? 'block' : 'hidden'}`}>
             <div>
               <div className="text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-2.5 flex items-center gap-1.5">
                 <Sparkles className="w-3.5 h-3.5 text-brand-accent" /> Accent Color Preset
               </div>
               <div className="grid grid-cols-5 gap-2">
                 {['#C2496B', '#C8A464', '#10B981', '#3B82F6', '#8B5CF6'].map((clr) => (
                   <button
                     key={clr}
                     type="button"
                     onClick={() => applyGlobalTheme(clr, themeFont, isRtl)}
                     style={{ backgroundColor: clr }}
                     className={`h-8 rounded-lg border-2 transition-transform hover:scale-105 ${themeAccent === clr ? 'border-white scale-105' : 'border-transparent'}`}
                     title={clr}
                   />
                 ))}
               </div>
             </div>

             <div>
               <label className="block text-[10px] font-bold uppercase tracking-wider text-brand-muted mb-2">
                 Global Font Family
               </label>
               <select
                 value={themeFont}
                 onChange={(e) => applyGlobalTheme(themeAccent, e.target.value, isRtl)}
                 className="w-full p-2.5 rounded-xl bg-[#0A0A0B] border border-brand-border text-xs text-brand-text focus:border-brand-accent focus:outline-none"
               >
                 <option value="Inter, system-ui, sans-serif">Inter (Modern Sans)</option>
                 <option value="'DM Sans', system-ui, sans-serif">DM Sans (Clean)</option>
                 <option value="Georgia, serif">Georgia (Luxury Editorial)</option>
                 <option value="'Cairo', 'Tahoma', sans-serif">Cairo (Arabic / Bilingual)</option>
               </select>
             </div>

             <div className="flex items-center justify-between p-3 rounded-xl bg-[#0A0A0B] border border-brand-border">
               <div>
                 <div className="text-xs font-bold text-brand-text">RTL Direction</div>
                 <div className="text-[11px] text-brand-muted">Enable for Arabic pages</div>
               </div>
               <button
                 type="button"
                 onClick={() => applyGlobalTheme(themeAccent, themeFont, !isRtl)}
                 className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${isRtl ? 'bg-brand-accent text-white' : 'bg-brand-surface text-brand-muted'}`}
               >
                 {isRtl ? 'RTL ON' : 'LTR'}
               </button>
             </div>
           </div>
        </div>
      </div>
      )}

      {/* Center Canvas */}
      <div className="flex-1 flex flex-col min-w-0 relative bg-[#0A0A0B]">
        <div id="gjs" ref={editorRef} className="flex-1 w-full h-full"></div>
      </div>

      {/* Right Sidebar: Edit, Styles & Settings */}
      {!isPreview && (
      <div className="w-80 flex flex-col shrink-0 bg-[#121214] border-l border-white/[0.06] z-10">
        <div className="p-3 border-b border-white/[0.06] shrink-0">
          <div className="flex bg-[#0A0A0B] rounded-xl p-1 w-full border border-brand-border">
            <button 
              onClick={() => setRightTab('edit')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${rightTab === 'edit' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              Edit
            </button>
            <button 
              onClick={() => setRightTab('styles')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${rightTab === 'styles' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              Styles
            </button>
            <button 
              onClick={() => setRightTab('settings')}
              className={`flex-1 py-1.5 text-[11px] font-bold rounded-lg transition-all ${rightTab === 'settings' ? 'bg-brand-surface text-brand-accent shadow-sm' : 'text-brand-muted hover:text-brand-text'}`}
            >
              Traits
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar relative">
           <div className={`p-4 ${rightTab === 'edit' ? 'block' : 'hidden'}`}>
             <ElementInspector editor={editor} selectedComponent={selectedComponent} />
           </div>
           <div id="styles-container" className={`absolute inset-0 p-4 ${rightTab === 'styles' ? 'block' : 'hidden'}`}></div>
           <div id="traits-container" className={`absolute inset-0 p-4 ${rightTab === 'settings' ? 'block' : 'hidden'}`}></div>
        </div>
      </div>
      )}

      </div>
      
      {/* Code Injection Modal */}
      {isCodeModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-brand-surface w-full max-w-6xl max-h-[90vh] flex flex-col rounded-2xl border border-brand-border shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-4 border-b border-brand-border flex items-center justify-between bg-brand-surface shrink-0">
              <div>
                <h2 className="text-lg font-bold text-brand-text">Inject HTML & CSS</h2>
                <p className="text-xs text-brand-muted mt-1">Paste your custom code below. It will replace the current page design.</p>
              </div>
              <button onClick={() => setIsCodeModalOpen(false)} className="p-2 text-brand-muted hover:text-white bg-brand-bg rounded-lg">
                ✕
              </button>
            </div>
            
            <div className="flex-1 overflow-hidden flex flex-col md:flex-row gap-4 p-4 bg-brand-bg min-h-[400px]">
              <div className="flex-1 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">HTML Code</label>
                <textarea
                  value={customHtml}
                  onChange={(e) => setCustomHtml(e.target.value)}
                  className="flex-1 w-full bg-brand-surface border border-brand-border rounded-xl p-4 text-brand-text font-mono text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent resize-none custom-scrollbar"
                  spellCheck={false}
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">CSS Code</label>
                <textarea
                  value={customCss}
                  onChange={(e) => setCustomCss(e.target.value)}
                  className="flex-1 w-full bg-brand-surface border border-brand-border rounded-xl p-4 text-brand-text font-mono text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent resize-none custom-scrollbar"
                  spellCheck={false}
                />
              </div>
              <div className="flex-1 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-muted mb-2">JS Code</label>
                <textarea
                  value={customJs}
                  onChange={(e) => setCustomJs(e.target.value)}
                  className="flex-1 w-full bg-brand-surface border border-brand-border rounded-xl p-4 text-brand-text font-mono text-sm focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent resize-none custom-scrollbar"
                  spellCheck={false}
                  placeholder="console.log('Hello World');"
                />
              </div>
            </div>
            
            <div className="p-4 border-t border-brand-border bg-brand-surface flex justify-end gap-3 shrink-0">
              <button
                onClick={() => setIsCodeModalOpen(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-brand-text bg-brand-bg hover:bg-brand-border/50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={applyCustomCode}
                className="px-6 py-2.5 rounded-xl bg-brand-accent text-sm font-bold text-white hover:bg-brand-accent/90 transition-colors flex items-center gap-2 shadow-lg shadow-brand-accent/20"
              >
                <Code className="w-4 h-4" />
                Inject Code
              </button>
            </div>
          </div>
        </div>
      )}

      <BlockPickerModal
        isOpen={isBlockPickerOpen}
        onClose={() => setIsBlockPickerOpen(false)}
        onAddBlocks={handleAddBlocks}
        onOpenBookingConfig={() => setIsBookingModalOpen(true)}
      />

      <BookingFormConfigModal
        isOpen={isBookingModalOpen}
        onClose={() => setIsBookingModalOpen(false)}
        initialConfig={bookingConfig}
        teamMembers={teamMembers}
        onApply={handleApplyBookingConfig}
      />

      {isPublishModalOpen && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-brand-surface border border-brand-border w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-brand-text">Landing Page Published!</h3>
                <p className="text-xs text-brand-muted">Your page is live and tracking viewers, unsubmitted forms &amp; leads.</p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-between gap-2">
              <code className="text-xs text-brand-accent truncate">
                {typeof window !== 'undefined' ? `${window.location.origin}/lp/${pageMeta.slug}` : `/lp/${pageMeta.slug}`}
              </code>
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/lp/${pageMeta.slug}`;
                  navigator.clipboard.writeText(url);
                  toast.success('Live URL copied!');
                }}
                className="px-2.5 py-1.5 rounded-lg bg-brand-surface border border-brand-border hover:border-brand-accent text-xs font-bold text-brand-text flex items-center gap-1 shrink-0"
              >
                <Copy className="w-3.5 h-3.5" /> Copy
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsPublishModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-brand-muted hover:text-brand-text"
              >
                Close
              </button>
              <a
                href={`/lp/${pageMeta.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 rounded-xl bg-brand-accent text-white text-xs font-bold hover:bg-brand-accent/90 flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Open Live Page
              </a>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        /* Hide Default Preset Panels entirely to use our custom React layout */
        .gjs-pn-panels { display: none !important; }
        
        /* 1. Canvas Area */
        .gjs-cv-canvas {
          top: 0;
          width: 100%;
          height: 100%;
          background-color: #0E0E0F !important;
          background-image: radial-gradient(#2A2A2B 1px, transparent 1px) !important;
          background-size: 24px 24px !important;
        }

        /* Base colors override */
        .gjs-one-bg { background-color: transparent !important; }
        .gjs-two-color { color: #F7F5F0 !important; }
        .gjs-three-bg { background-color: #C2496B !important; color: white !important; }
        .gjs-four-color, .gjs-four-color-h:hover { color: #C2496B !important; }
        
        /* Blocks */
        .gjs-blocks-c {
          display: grid !important;
          grid-template-columns: 1fr 1fr;
          gap: 12px !important;
        }
        .gjs-block {
          border-radius: 12px !important;
          background-color: #0E0E0F !important;
          border: 1px solid #2A2A2B !important;
          color: #F7F5F0 !important;
          padding: 16px 12px !important;
          transition: all 0.2s ease !important;
          box-shadow: none !important;
          width: 100% !important;
          display: flex !important;
          flex-direction: column !important;
          align-items: center !important;
          justify-content: center !important;
          gap: 8px !important;
        }
        .gjs-block:hover {
          border-color: #C2496B !important;
          color: #C2496B !important;
          background-color: rgba(194, 73, 107, 0.05) !important;
          transform: translateY(-2px);
        }
        .gjs-block-label {
          font-weight: 600 !important;
          font-size: 11px !important;
          text-transform: capitalize !important;
        }

        /* Style Manager */
        .gjs-sm-sector {
          border-bottom: 1px solid #2A2A2B !important;
          margin-bottom: 16px;
        }
        .gjs-sm-title {
          color: #F7F5F0 !important;
          font-weight: 600 !important;
          font-size: 12px !important;
          padding: 0 0 12px 0 !important;
          background: transparent !important;
          border: none !important;
        }
        .gjs-sm-properties {
          padding: 0 0 16px 0 !important;
          background: transparent !important;
        }
        .gjs-field {
          background-color: #0E0E0F !important;
          border: 1px solid #2A2A2B !important;
          border-radius: 6px !important;
          color: #F7F5F0 !important;
          box-shadow: none !important;
        }
        .gjs-field:hover, .gjs-field:focus-within {
          border-color: #C2496B !important;
        }
        
        /* Layers */
        .gjs-layer {
          border-bottom: 1px solid #2A2A2B !important;
        }
        .gjs-layer-name {
          color: #F7F5F0 !important;
          font-size: 12px !important;
        }
        .gjs-layer-active {
          background-color: rgba(194, 73, 107, 0.1) !important;
          border-left: 3px solid #C2496B !important;
        }
        
        /* Scrollbars */
        ::-webkit-scrollbar {
          width: 6px;
          height: 6px;
        }
        ::-webkit-scrollbar-track {
          background: #1A1A1B;
        }
        ::-webkit-scrollbar-thumb {
          background: #2A2A2B;
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #3A3A3B;
        }
      `}</style>
    </div>
  );
}
