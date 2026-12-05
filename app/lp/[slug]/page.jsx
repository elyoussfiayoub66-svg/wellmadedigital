import { createClient } from '@supabase/supabase-js';
import { notFound } from 'next/navigation';
import LPClientRuntime from '@/components/lp/LPClientRuntime';

// Create a server-side Supabase client for static generation / fetching
const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const { data } = await supabase
    .from('landing_pages')
    .select('title')
    .eq('slug', resolvedParams.slug)
    .single();
    
  return {
    title: data?.title || 'Landing Page',
  };
}

export default async function CustomLandingPage({ params }) {
  const resolvedParams = await params;
  const { slug } = resolvedParams;

  const { data: page, error } = await supabase
    .from('landing_pages')
    .select('id, html_content, css_content, title')
    .eq('slug', slug)
    .single();

  if (error || !page) {
    notFound();
  }

  let pureHtml = page.html_content || '';
  let pureJs = '';

  if (pureHtml.includes('<!--GJS_JS_START-->')) {
    const parts = pureHtml.split('<!--GJS_JS_START-->');
    pureHtml = parts[0];
    if (parts[1]) {
      pureJs = parts[1].split('<!--GJS_JS_END-->')[0];
    }
  }

  return (
    <div className="grapesjs-page min-h-screen bg-[#0E0E0F] text-[#F7F5F0] font-sans antialiased">
      <style dangerouslySetInnerHTML={{ __html: `
        html, body { background-color: #0E0E0F; color: #F7F5F0; font-family: Inter, system-ui, -apple-system, sans-serif; margin: 0; padding: 0; }
        * { box-sizing: border-box; }
        .lp-video-wrapper { position: relative; width: 100%; padding-bottom: 56.25%; height: 0; overflow: hidden; }
        .lp-video-wrapper iframe, .lp-video-wrapper video { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }
        ${page.css_content || ''}
      ` }} />
      <div dangerouslySetInnerHTML={{ __html: pureHtml }} />
      {pureJs && <script dangerouslySetInnerHTML={{ __html: pureJs }} />}
      <LPClientRuntime landingPageId={page.id} slug={slug} />
    </div>
  );
}
