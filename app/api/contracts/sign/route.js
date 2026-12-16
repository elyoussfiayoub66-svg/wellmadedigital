import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(req) {
  try {
    const body = await req.json();
    const { token, signature_type, signature_data, signer_name, device_fingerprint } = body;

    if (!token || !signature_type || !signature_data) {
      return NextResponse.json(
        { error: 'Missing required signature fields' },
        { status: 400 }
      );
    }

    // Extract client IP address from headers
    const forwardedFor = req.headers.get('x-forwarded-for');
    const realIp = req.headers.get('x-real-ip');
    const clientIp = forwardedFor
      ? forwardedFor.split(',')[0].trim()
      : realIp || 'unknown';

    const supabase = await createClient();

    // Find contract by magic_token
    const { data: contract, error: fetchError } = await supabase
      .from('contracts')
      .select('id, status')
      .eq('magic_token', token)
      .maybeSingle();

    if (fetchError || !contract) {
      return NextResponse.json({ error: 'Contract not found' }, { status: 404 });
    }

    if (contract.status === 'signed') {
      return NextResponse.json({ error: 'Contract is already signed' }, { status: 400 });
    }

    const { data: updated, error: updateError } = await supabase
      .from('contracts')
      .update({
        status: 'signed',
        signature_type,
        signature_data,
        signer_name: signer_name || (signature_type === 'type' ? signature_data : 'Client'),
        signer_ip: clientIp,
        signer_fingerprint: device_fingerprint || 'unknown',
        signed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', contract.id)
      .select()
      .single();

    if (updateError) {
      console.error('Error signing contract:', updateError);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ contract: updated });
  } catch (err) {
    console.error('Sign contract error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
