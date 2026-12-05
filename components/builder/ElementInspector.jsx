'use client';

import { useState, useEffect, useRef } from 'react';
import { createClient } from '@/lib/supabase/client';
import { toast } from 'react-hot-toast';
import {
  Type, Image as ImageIcon, Smile, Link2, Palette, Trash2,
  Copy, ArrowUp, ArrowDown, Upload, Sparkles, Video
} from 'lucide-react';

const EMOJI_ICONS = [
  '✓', '✕', '★', '→', '⚡', '⏱️', '🤝', '📊', '🛡️', '🔥',
  '💎', '📱', '🚀', '📞', '💬', '📅', '🎯', '✅', '❌', '💡',
  '🏆', '💰', '📈', '🔒'
];

const SVG_ICONS = [
  { name: 'Check', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>' },
  { name: 'Shield', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>' },
  { name: 'Clock', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>' },
  { name: 'Zap', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>' },
  { name: 'Phone', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>' },
  { name: 'Calendar', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>' },
  { name: 'Users', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>' },
  { name: 'Star', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>' },
  { name: 'Trending', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/></svg>' },
  { name: 'Message', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>' },
  { name: 'Arrow', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>' },
  { name: 'X', svg: '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>' },
];

export default function ElementInspector({ editor, selectedComponent }) {
  const fileInputRef = useRef(null);
  const videoInputRef = useRef(null);
  const [textValue, setTextValue] = useState('');
  const [imgSrc, setImgSrc] = useState('');
  const [imgAlt, setImgAlt] = useState('');
  const [videoSrc, setVideoSrc] = useState('');
  const [linkHref, setLinkHref] = useState('');
  const [textColor, setTextColor] = useState('#F7F5F0');
  const [bgColor, setBgColor] = useState('#1A1A1B');
  const [fontSize, setFontSize] = useState('');
  const [uploading, setUploading] = useState(false);

  const supabase = createClient();

  useEffect(() => {
    if (!selectedComponent) return;

    const tagName = (selectedComponent.get('tagName') || '').toLowerCase();
    const attrs = selectedComponent.getAttributes() || {};
    const style = selectedComponent.getStyle() || {};

    // Read text content for leaf/text elements
    const el = selectedComponent.getEl();
    if (tagName !== 'img' && el) {
      // Only populate direct text if it doesn't have complex nested sections
      const hasManyChildren = selectedComponent.components()?.length > 2;
      setTextValue(hasManyChildren ? '' : (el.innerText || ''));
    } else {
      setTextValue('');
    }

    setImgSrc(attrs.src || '');
    setImgAlt(attrs.alt || '');

    const cls = selectedComponent.getClasses ? selectedComponent.getClasses() : [];
    const vid =
      tagName === 'video' || tagName === 'iframe'
        ? selectedComponent
        : cls.includes('lp-video-wrapper')
        ? selectedComponent.find('video, iframe')[0]
        : null;
    setVideoSrc(vid ? vid.getAttributes()?.src || '' : attrs.src || '');

    setLinkHref(attrs.href || '');
    setTextColor(style.color || '#F7F5F0');
    setBgColor(style.backgroundColor || style['background-color'] || '#1A1A1B');
    setFontSize(style['font-size'] ? String(parseInt(style['font-size'], 10) || '') : '');
  }, [selectedComponent]);

  if (!selectedComponent) {
    return (
      <div className="p-5 text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-brand-bg border border-brand-border flex items-center justify-center mx-auto text-brand-muted">
          <Sparkles className="w-5 h-5" />
        </div>
        <div className="text-xs font-bold text-brand-text">Click Any Element to Edit</div>
        <p className="text-xs text-brand-muted leading-relaxed">
          Click any text, image, icon, button, or section on the canvas to edit its content, upload images, swap icons, or change colors.
        </p>
      </div>
    );
  }

  const tagName = (selectedComponent.get('tagName') || 'div').toLowerCase();
  const classes = selectedComponent.getClasses ? selectedComponent.getClasses() : [];
  const nestedVideoComp =
    tagName === 'video' || tagName === 'iframe'
      ? selectedComponent
      : classes.includes('lp-video-wrapper')
      ? selectedComponent.find('video, iframe')[0] || null
      : null;

  const isImage = tagName === 'img' || selectedComponent.get('type') === 'image';
  const isVideo = Boolean(nestedVideoComp);
  const isLink = tagName === 'a';
  const isSvg = tagName === 'svg' || selectedComponent.get('type') === 'svg';

  const handleTextChange = (val) => {
    setTextValue(val);
    selectedComponent.components(val);
    const el = selectedComponent.getEl();
    if (el) el.innerText = val;
  };

  const handleImageUrlChange = (url) => {
    setImgSrc(url);
    selectedComponent.set('src', url);
    selectedComponent.addAttributes({ src: url });
    const el = selectedComponent.getEl();
    if (el && el.tagName === 'IMG') {
      el.src = url;
    }
  };

  const handleImageAltChange = (alt) => {
    setImgAlt(alt);
    selectedComponent.addAttributes({ alt });
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const fileName = `lp-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('media').upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });

      if (error) throw error;

      const { data: pub } = supabase.storage.from('media').getPublicUrl(fileName);
      if (pub?.publicUrl) {
        handleImageUrlChange(pub.publicUrl);
        toast.success('Image uploaded!');
      }
    } catch {
      // Fallback to base64 data URL if media bucket isn't created yet
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          handleImageUrlChange(reader.result);
          toast.success('Image embedded!');
        }
      };
      reader.readAsDataURL(file);
    } finally {
      setUploading(false);
    }
  };

  const handleVideoUrlChange = (rawUrl) => {
    setVideoSrc(rawUrl);
    const url = rawUrl.trim();
    if (!url || !nestedVideoComp) return;

    const targetTag = (nestedVideoComp.get('tagName') || '').toLowerCase();

    // Support YouTube (watch, youtu.be, shorts, embed), Vimeo, Loom
    const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/);
    const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    const loomMatch = url.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);

    if (ytMatch || vimeoMatch || loomMatch) {
      let embedUrl = url;
      if (ytMatch) embedUrl = `https://www.youtube.com/embed/${ytMatch[1]}`;
      else if (vimeoMatch) embedUrl = `https://player.vimeo.com/video/${vimeoMatch[1]}`;
      else if (loomMatch) embedUrl = `https://www.loom.com/embed/${loomMatch[1]}`;

      if (targetTag === 'iframe') {
        nestedVideoComp.addAttributes({ src: embedUrl });
        const el = nestedVideoComp.getEl();
        if (el) el.src = embedUrl;
      } else {
        const replaced = nestedVideoComp.replaceWith(
          `<iframe src="${embedUrl}" style="position:absolute; top:0; left:0; width:100%; height:100%; border:0; display:block;" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
        );
        const nextComp = Array.isArray(replaced) ? replaced[0] : replaced;
        if (nextComp && editor) editor.select(nextComp);
      }
      return;
    }

    if (targetTag === 'video') {
      nestedVideoComp.addAttributes({ src: url });
      const el = nestedVideoComp.getEl();
      if (el && typeof el.load === 'function') {
        el.src = url;
        el.load();
      }
    } else {
      const replaced = nestedVideoComp.replaceWith(
        `<video controls playsinline preload="metadata" src="${url}" style="position:absolute; top:0; left:0; width:100%; height:100%; display:block; background:#000; object-fit:cover;"></video>`
      );
      const nextComp = Array.isArray(replaced) ? replaced[0] : replaced;
      if (nextComp && editor) editor.select(nextComp);
    }
  };

  const handleVideoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const ext = file.name.split('.').pop() || 'mp4';
      const fileName = `lp-vid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
      const { error } = await supabase.storage.from('media').upload(fileName, file, {
        cacheControl: '3600',
        upsert: false,
      });
      if (error) throw error;
      const { data: pub } = supabase.storage.from('media').getPublicUrl(fileName);
      if (pub?.publicUrl) {
        handleVideoUrlChange(pub.publicUrl);
        toast.success('Video uploaded!');
      }
    } catch {
      toast.error('Video upload requires the Supabase media bucket. Or paste a YouTube/Vimeo/MP4 URL.');
    } finally {
      setUploading(false);
    }
  };

  const handleApplyEmoji = (emoji) => {
    setTextValue(emoji);
    selectedComponent.components(emoji);
    const el = selectedComponent.getEl();
    if (el) el.innerText = emoji;
  };

  const handleApplySvg = (svgStr) => {
    if (isSvg) {
      selectedComponent.replaceWith(svgStr);
    } else {
      selectedComponent.components(svgStr);
    }
    toast.success('Icon updated!');
  };

  const handleLinkChange = (href) => {
    setLinkHref(href);
    selectedComponent.addAttributes({ href });
  };

  const applyStyle = (prop, val) => {
    selectedComponent.addStyle({ [prop]: val });
  };

  const moveComponent = (dir) => {
    const parent = selectedComponent.parent();
    if (!parent) return;
    const children = parent.components();
    const idx = children.indexOf(selectedComponent);
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= children.length) return;
    selectedComponent.move(parent, { at: targetIdx });
  };

  const duplicateComponent = () => {
    const parent = selectedComponent.parent();
    if (!parent) return;
    const idx = parent.components().indexOf(selectedComponent);
    parent.components().add(selectedComponent.clone(), { at: idx + 1 });
    toast.success('Duplicated');
  };

  const deleteComponent = () => {
    selectedComponent.remove();
    toast.success('Removed');
  };

  return (
    <div className="space-y-5 text-xs">
      {/* Selected Header + Quick Actions */}
      <div className="flex items-center justify-between pb-3 border-b border-brand-border">
        <span className="px-2 py-1 rounded-md bg-brand-accent/15 text-brand-accent font-bold uppercase text-[10px]">
          &lt;{tagName}&gt;
        </span>
        <div className="flex items-center gap-1">
          <button onClick={() => moveComponent(-1)} title="Move Up" className="p-1.5 rounded-lg bg-brand-bg hover:text-brand-accent">
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button onClick={() => moveComponent(1)} title="Move Down" className="p-1.5 rounded-lg bg-brand-bg hover:text-brand-accent">
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button onClick={duplicateComponent} title="Duplicate" className="p-1.5 rounded-lg bg-brand-bg hover:text-brand-accent">
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button onClick={deleteComponent} title="Delete" className="p-1.5 rounded-lg bg-brand-bg hover:text-red-400">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Text Editor */}
      {!isImage && !isSvg && !isVideo && (
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
            <Type className="w-3.5 h-3.5 text-brand-accent" /> Text Content
          </label>
          <textarea
            rows={3}
            value={textValue}
            onChange={(e) => handleTextChange(e.target.value)}
            placeholder="Double-click text on canvas or type here..."
            className="w-full p-2.5 rounded-xl bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none resize-y"
          />
        </div>
      )}

      {/* Image Editor */}
      {isImage && (
        <div className="space-y-2.5">
          <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
            <ImageIcon className="w-3.5 h-3.5 text-brand-accent" /> Image Source
          </label>
          <input
            type="text"
            value={imgSrc}
            onChange={(e) => handleImageUrlChange(e.target.value)}
            placeholder="https://..."
            className="w-full p-2.5 rounded-xl bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none"
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-xl bg-brand-accent text-white font-bold text-xs hover:bg-brand-accent/90 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
          <input
            type="text"
            value={imgAlt}
            onChange={(e) => handleImageAltChange(e.target.value)}
            placeholder="Alt description..."
            className="w-full p-2 rounded-xl bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none"
          />
        </div>
      )}

      {/* Video Editor */}
      {isVideo && (
        <div className="space-y-2.5">
          <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
            <Video className="w-3.5 h-3.5 text-brand-accent" /> Video URL (YouTube, Vimeo, Loom, MP4)
          </label>
          <input
            type="text"
            value={videoSrc}
            onChange={(e) => handleVideoUrlChange(e.target.value)}
            placeholder="https://youtube.com/watch?v=... or .mp4"
            className="w-full p-2.5 rounded-xl bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none"
          />
          <input
            ref={videoInputRef}
            type="file"
            accept="video/*"
            onChange={handleVideoUpload}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => videoInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-xl bg-brand-accent text-white font-bold text-xs hover:bg-brand-accent/90 flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <Upload className="w-3.5 h-3.5" />
            {uploading ? 'Uploading Video...' : 'Upload MP4 Video'}
          </button>
        </div>
      )}

      {/* Link Editor */}
      {isLink && (
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
            <Link2 className="w-3.5 h-3.5 text-brand-accent" /> Button / Link URL
          </label>
          <input
            type="text"
            value={linkHref}
            onChange={(e) => handleLinkChange(e.target.value)}
            placeholder="#booking-form or https://..."
            className="w-full p-2.5 rounded-xl bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none"
          />
          <div className="flex flex-wrap gap-1 pt-1">
            {['#booking-form', 'https://wa.me/212600000000', '/thank-you'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => handleLinkChange(preset)}
                className="px-2 py-0.5 rounded bg-brand-bg border border-brand-border text-[10px] text-brand-muted hover:text-brand-text"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Icon & Emoji Picker */}
      {!isImage && (
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
            <Smile className="w-3.5 h-3.5 text-brand-accent" /> Swap Icon / Emoji
          </label>
          <div className="grid grid-cols-6 gap-1">
            {EMOJI_ICONS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => handleApplyEmoji(em)}
                className="p-1.5 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-sm flex items-center justify-center"
              >
                {em}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-6 gap-1 pt-1">
            {SVG_ICONS.map((ic) => (
              <button
                key={ic.name}
                type="button"
                title={ic.name}
                onClick={() => handleApplySvg(ic.svg)}
                className="p-1.5 rounded-lg bg-brand-bg border border-brand-border hover:border-brand-accent text-brand-text flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: ic.svg }}
              />
            ))}
          </div>
        </div>
      )}

      {/* Quick Colors & Font Size */}
      <div className="space-y-2.5 pt-2 border-t border-brand-border">
        <label className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-brand-muted text-[10px]">
          <Palette className="w-3.5 h-3.5 text-brand-accent" /> Colors &amp; Size
        </label>
        <div className="grid grid-cols-2 gap-2">
          <div className="flex items-center justify-between p-2 rounded-xl bg-brand-bg border border-brand-border">
            <span className="text-[11px] text-brand-muted">Text</span>
            <input
              type="color"
              value={textColor.startsWith('#') ? textColor : '#F7F5F0'}
              onChange={(e) => {
                setTextColor(e.target.value);
                applyStyle('color', e.target.value);
              }}
              className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
            />
          </div>
          <div className="flex items-center justify-between p-2 rounded-xl bg-brand-bg border border-brand-border">
            <span className="text-[11px] text-brand-muted">Bg</span>
            <input
              type="color"
              value={bgColor.startsWith('#') ? bgColor : '#1A1A1B'}
              onChange={(e) => {
                setBgColor(e.target.value);
                applyStyle('background-color', e.target.value);
              }}
              className="w-6 h-6 rounded cursor-pointer bg-transparent border-0"
            />
          </div>
        </div>
        {!isImage && (
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-brand-muted whitespace-nowrap">Font Size (px)</span>
            <input
              type="number"
              min="10"
              max="96"
              value={fontSize}
              onChange={(e) => {
                setFontSize(e.target.value);
                if (e.target.value) applyStyle('font-size', `${e.target.value}px`);
              }}
              placeholder="e.g. 16"
              className="w-full p-1.5 rounded-lg bg-brand-bg border border-brand-border text-brand-text text-xs focus:border-brand-accent focus:outline-none"
            />
          </div>
        )}
      </div>
    </div>
  );
}
