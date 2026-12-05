import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const lpId = searchParams.get('lpId') || 'ALL';
    const range = searchParams.get('range') || '30d';

    let sinceIso = null;
    if (range !== 'all') {
      const days = range === '24h' ? 1 : range === '7d' ? 7 : range === '90d' ? 90 : 30;
      sinceIso = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
    }

    // 1. Fetch all landing pages with assignee profile
    const { data: pages, error: pagesError } = await supabase
      .from('landing_pages')
      .select('id, title, slug, assigned_user_id, created_at, updated_at, profiles(id, full_name)')
      .order('created_at', { ascending: false });

    if (pagesError && pagesError.code === '42P01') {
      return NextResponse.json({ dbTableMissing: true, pages: [] });
    }
    if (pagesError) throw pagesError;

    // 2. Fetch views
    let viewsQuery = supabase
      .from('lp_views')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000);
    if (lpId !== 'ALL') viewsQuery = viewsQuery.eq('landing_page_id', lpId);
    if (sinceIso) viewsQuery = viewsQuery.gte('created_at', sinceIso);
    const { data: views, error: viewsError } = await viewsQuery;

    if (viewsError && (viewsError.code === '42P01' || viewsError.code === 'PGRST205')) {
      return NextResponse.json({
        dbTableMissing: true,
        pages: pages || [],
      });
    }

    // 3. Fetch form sessions (started, abandoned, submitted)
    let sessionsQuery = supabase
      .from('lp_form_sessions')
      .select('*')
      .order('last_activity', { ascending: false })
      .limit(1000);
    if (lpId !== 'ALL') sessionsQuery = sessionsQuery.eq('landing_page_id', lpId);
    if (sinceIso) sessionsQuery = sessionsQuery.gte('started_at', sinceIso);
    const { data: formSessions } = await sessionsQuery;

    // 4. Fetch leads linked to LPs
    let leadsQuery = supabase
      .from('leads')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000);
    if (lpId !== 'ALL') {
      leadsQuery = leadsQuery.eq('landing_page_id', lpId);
    } else {
      leadsQuery = leadsQuery.not('landing_page_id', 'is', null);
    }
    if (sinceIso) leadsQuery = leadsQuery.gte('created_at', sinceIso);
    const { data: leads } = await leadsQuery;

    const safeViews = views || [];
    const safeSessions = formSessions || [];
    const safeLeads = leads || [];
    const safePages = pages || [];

    // Compute per-LP breakdown
    const pageStats = safePages.map((p) => {
      const pViews = safeViews.filter((v) => v.landing_page_id === p.id || v.lp_slug === p.slug);
      const uniqueViewers = new Set(pViews.map((v) => v.visitor_id)).size;
      const pSessions = safeSessions.filter((s) => s.landing_page_id === p.id || s.lp_slug === p.slug);
      const pUnsubmitted = pSessions.filter((s) => s.status !== 'SUBMITTED');
      const pSubmittedSessions = pSessions.filter((s) => s.status === 'SUBMITTED');
      const pLeads = safeLeads.filter((l) => l.landing_page_id === p.id || l.lp_slug === p.slug);

      const submittedCount = Math.max(pLeads.length, pSubmittedSessions.length);
      const totalViews = pViews.length;
      const cvr = totalViews > 0 ? Number(((submittedCount / totalViews) * 100).toFixed(2)) : 0;
      const uniqueCvr = uniqueViewers > 0 ? Number(((submittedCount / uniqueViewers) * 100).toFixed(2)) : 0;
      const formStarts = pSessions.length;
      const abandonRate = formStarts > 0 ? Number(((pUnsubmitted.length / formStarts) * 100).toFixed(1)) : 0;
      const avgDuration =
        totalViews > 0
          ? Math.round(pViews.reduce((acc, v) => acc + (v.duration_seconds || 0), 0) / totalViews)
          : 0;
      const avgScroll =
        totalViews > 0
          ? Math.round(pViews.reduce((acc, v) => acc + (v.max_scroll_pct || 0), 0) / totalViews)
          : 0;

      return {
        id: p.id,
        title: p.title,
        slug: p.slug,
        assignee: p.profiles?.full_name || 'Unassigned',
        assigned_user_id: p.assigned_user_id,
        totalViews,
        uniqueViewers,
        formStarts,
        unsubmittedCount: pUnsubmitted.length,
        submittedCount,
        cvr,
        uniqueCvr,
        abandonRate,
        avgDuration,
        avgScroll,
      };
    });

    // Overall summary
    const totalViews = safeViews.length;
    const uniqueViewers = new Set(safeViews.map((v) => v.visitor_id)).size;
    const unsubmittedForms = safeSessions.filter((s) => s.status !== 'SUBMITTED');
    const submittedCount = Math.max(
      safeLeads.length,
      safeSessions.filter((s) => s.status === 'SUBMITTED').length
    );
    const cvr = totalViews > 0 ? Number(((submittedCount / totalViews) * 100).toFixed(2)) : 0;
    const uniqueCvr = uniqueViewers > 0 ? Number(((submittedCount / uniqueViewers) * 100).toFixed(2)) : 0;
    const formStarts = safeSessions.length;
    const abandonRate = formStarts > 0 ? Number(((unsubmittedForms.length / formStarts) * 100).toFixed(1)) : 0;

    return NextResponse.json({
      dbTableMissing: false,
      summary: {
        totalViews,
        uniqueViewers,
        formStarts,
        unsubmittedCount: unsubmittedForms.length,
        submittedCount,
        cvr,
        uniqueCvr,
        abandonRate,
      },
      pages: safePages,
      pageStats,
      views: safeViews,
      unsubmittedForms,
      leads: safeLeads,
    });
  } catch (error) {
    console.error('Error fetching LP stats:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
