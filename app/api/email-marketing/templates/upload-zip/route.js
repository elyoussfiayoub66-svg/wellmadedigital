import { NextResponse } from 'next/server';
import JSZip from 'jszip';

const ALLOWED_IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.gif', '.webp', '.svg'];
const MAX_ZIP_BYTES = 10 * 1024 * 1024; // 10MB

function isSafePath(entryName) {
  if (!entryName) return false;
  if (entryName.includes('..') || entryName.startsWith('/') || entryName.startsWith('\\')) return false;
  if (/^[a-zA-Z]:/.test(entryName)) return false;
  return true;
}

function sanitizeHtml(html) {
  // Strip <script> tags, <iframe>, <object>, <embed>, and inline on* event handlers
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<(object|embed)\b[^>]*>.*?<\/\1>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, 'blocked:');
}

function getMimeType(filename) {
  const lower = filename.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ ok: false, error: 'No ZIP file provided' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength > MAX_ZIP_BYTES) {
      return NextResponse.json({ ok: false, error: 'ZIP file exceeds 10MB limit' }, { status: 400 });
    }

    const zip = await JSZip.loadAsync(arrayBuffer);
    const entries = Object.keys(zip.files).filter((name) => !zip.files[name].dir && isSafePath(name));

    const htmlFiles = entries.filter((name) => name.toLowerCase().endsWith('.html') || name.toLowerCase().endsWith('.htm'));
    if (htmlFiles.length === 0) {
      return NextResponse.json({ ok: false, error: 'No HTML file found inside the ZIP archive' }, { status: 400 });
    }

    // Prefer index.html, otherwise first HTML file
    const mainHtmlPath =
      htmlFiles.find((f) => f.toLowerCase().endsWith('index.html')) || htmlFiles[0];

    let rawHtml = await zip.files[mainHtmlPath].async('string');

    // Inline CSS files if referenced
    const cssFiles = entries.filter((name) => name.toLowerCase().endsWith('.css'));
    const cssContents = [];
    for (const cssPath of cssFiles) {
      const cssText = await zip.files[cssPath].async('string');
      cssContents.push(cssText);
    }

    // Resolve image assets to base64 data URLs for safe preview & portability
    const assetsMap = {};
    for (const entryName of entries) {
      const lower = entryName.toLowerCase();
      if (ALLOWED_IMAGE_EXT.some((ext) => lower.endsWith(ext))) {
        const base64 = await zip.files[entryName].async('base64');
        const mime = getMimeType(entryName);
        const dataUrl = `data:${mime};base64,${base64}`;
        assetsMap[entryName] = dataUrl;
        const basename = entryName.split('/').pop();
        if (basename && !assetsMap[basename]) {
          assetsMap[basename] = dataUrl;
        }
      }
    }

    // Replace relative image src attributes
    let resolvedHtml = rawHtml.replace(/src=["']([^"']+)["']/gi, (match, srcVal) => {
      if (srcVal.startsWith('http://') || srcVal.startsWith('https://') || srcVal.startsWith('data:')) {
        return match;
      }
      const cleanSrc = srcVal.replace(/^\.?\//, '');
      const basename = cleanSrc.split('/').pop();
      const resolved = assetsMap[cleanSrc] || assetsMap[basename];
      return resolved ? `src="${resolved}"` : match;
    });

    if (cssContents.length > 0 && !resolvedHtml.includes(cssContents[0].slice(0, 30))) {
      const styleBlock = `<style>\n${cssContents.join('\n')}\n</style>`;
      if (resolvedHtml.includes('</head>')) {
        resolvedHtml = resolvedHtml.replace('</head>', `${styleBlock}\n</head>`);
      } else {
        resolvedHtml = `${styleBlock}\n${resolvedHtml}`;
      }
    }

    const sanitizedHtml = sanitizeHtml(resolvedHtml);

    return NextResponse.json({
      ok: true,
      zipFilename: file.name,
      mainHtmlPath,
      htmlContent: sanitizedHtml,
      originalHtml: rawHtml,
      assetsCount: Object.keys(assetsMap).length,
      cssCount: cssContents.length,
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Failed to parse ZIP archive' }, { status: 500 });
  }
}
