import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_TEMPLATE_CONTENT, renderContractContent } from '@/lib/contracts/templateRenderer';

export async function POST(req) {
  try {
    const body = await req.json();
    const { lead_id, appointment_id, client_name, agency_name, client_email, client_phone } = body;

    if (!lead_id && !client_name) {
      return NextResponse.json({ error: 'lead_id or client_name is required' }, { status: 400 });
    }

    const supabase = await createClient();

    // Avoid duplicate contracts for the same lead if one already exists
    if (lead_id) {
      const { data: existing } = await supabase
        .from('contracts')
        .select('id, magic_token, status')
        .eq('lead_id', lead_id)
        .limit(1)
        .maybeSingle();

      if (existing) {
        return NextResponse.json({ contract: existing, alreadyExists: true });
      }
    }

    // Fetch active template
    const { data: activeTemplate } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('is_active', true)
      .limit(1)
      .maybeSingle();

    // Fetch contract settings (admin signature & company name)
    const { data: settings } = await supabase
      .from('contract_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    const templateContent = activeTemplate?.content || DEFAULT_TEMPLATE_CONTENT;
    const customStyles = activeTemplate?.custom_styles || {
      primaryColor: '#1a1a1a',
      accentColor: '#4f46e5',
      headerTitle: 'SERVICE AGREEMENT',
    };

    // Fetch latest project for this lead (if any) to coordinate price & invoices
    let project = null;
    if (lead_id) {
      const { data: projData } = await supabase
        .from('projects')
        .select('id, name, value, start_date, delivery_date, status')
        .eq('lead_id', lead_id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      project = projData;
    }

    const projectValNum = Number(project?.value || 0);
    const fmtMoney = (n) => `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

    const renderedContent = renderContractContent(templateContent, {
      client_name,
      agency_name,
      client_email,
      client_phone,
      company_name: settings?.company_name || 'Wellmade Digital',
      project_name: project?.name || 'Digital Project',
      project_value: fmtMoney(projectValNum),
      deposit_amount: fmtMoney(projectValNum * 0.5),
      final_amount: fmtMoney(projectValNum * 0.5),
      start_date: project?.start_date || 'TBD',
      delivery_date: project?.delivery_date || 'TBD',
    });

    const magicToken = crypto.randomUUID().replace(/-/g, '');
    const title = activeTemplate?.name
      ? `${activeTemplate.name} - ${agency_name || client_name || 'Client'}`
      : `Service Agreement - ${agency_name || client_name || 'Client'}`;

    const { data: contract, error } = await supabase
      .from('contracts')
      .insert({
        lead_id: lead_id || null,
        appointment_id: appointment_id || null,
        project_id: project?.id || null,
        project_value: projectValNum,
        template_id: activeTemplate?.id || null,
        title,
        client_name: client_name || null,
        agency_name: agency_name || null,
        client_email: client_email || null,
        client_phone: client_phone || null,
        rendered_content: renderedContent,
        custom_styles: customStyles,
        admin_signature_url: settings?.admin_signature_url || null,
        status: 'waiting_for_signature',
        magic_token: magicToken,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating contract:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ contract, created: true });
  } catch (err) {
    console.error('Auto-generate contract error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
