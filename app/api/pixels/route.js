import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { DEFAULT_PIXEL_CONFIG, mergePixelConfig } from '@/lib/tracking/pixels';

const isMissingTableError = (error) => {
  if (!error) return false;
  return (
    error.code === '42P01' ||
    error.code === 'PGRST205' ||
    error.message?.includes('pixel_configs')
  );
};

export async function GET() {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('pixel_configs')
      .select('*')
      .order('created_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      if (isMissingTableError(error)) {
        return NextResponse.json({
          config: DEFAULT_PIXEL_CONFIG,
          dbTableMissing: true,
        });
      }
      throw error;
    }

    return NextResponse.json({
      config: mergePixelConfig(data || DEFAULT_PIXEL_CONFIG),
      dbTableMissing: false,
    });
  } catch (error) {
    console.error('Error fetching pixel configs:', error);
    return NextResponse.json({
      config: DEFAULT_PIXEL_CONFIG,
      dbTableMissing: true,
      error: error.message,
    });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const merged = mergePixelConfig(body);

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = {
      facebook: merged.facebook,
      tiktok: merged.tiktok,
      events: merged.events,
      updated_at: new Date().toISOString(),
    };

    // Check if a row already exists
    const { data: existing, error: fetchError } = await supabase
      .from('pixel_configs')
      .select('id')
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      if (isMissingTableError(fetchError)) {
        return NextResponse.json({
          config: merged,
          dbTableMissing: true,
          savedLocallyOnly: true,
        });
      }
      throw fetchError;
    }

    let savedData;
    if (existing?.id) {
      const { data, error } = await supabase
        .from('pixel_configs')
        .update(payload)
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      savedData = data;
    } else {
      const { data, error } = await supabase
        .from('pixel_configs')
        .insert([payload])
        .select()
        .single();
      if (error) throw error;
      savedData = data;
    }

    return NextResponse.json({
      config: mergePixelConfig(savedData),
      dbTableMissing: false,
    });
  } catch (error) {
    console.error('Error saving pixel configs:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save pixel configuration' },
      { status: 500 }
    );
  }
}
