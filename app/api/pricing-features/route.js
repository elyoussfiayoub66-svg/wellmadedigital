import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return createClient(url, key);
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, category, price, pricing_type = 'fixed' } = body;

    if (!name || !category || price === undefined || isNaN(Number(price))) {
      return NextResponse.json({ error: 'Name, category, and valid price are required.' }, { status: 400 });
    }

    const id = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 40) + '_' + Math.random().toString(36).slice(2, 6);

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('pricing_features')
      .insert([{ id, name: name.trim(), category: category.trim(), price: Number(price), pricing_type }])
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ feature: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, name, category, price, pricing_type } = body;

    if (!id) {
      return NextResponse.json({ error: 'Feature id is required.' }, { status: 400 });
    }

    const updates = {};
    if (name !== undefined) updates.name = name.trim();
    if (category !== undefined) updates.category = category.trim();
    if (price !== undefined && !isNaN(Number(price))) updates.price = Number(price);
    if (pricing_type !== undefined) updates.pricing_type = pricing_type;

    const supabase = getAdminClient();
    const { data, error } = await supabase
      .from('pricing_features')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ feature: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Feature id is required.' }, { status: 400 });
    }

    const supabase = getAdminClient();
    const { error } = await supabase
      .from('pricing_features')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
