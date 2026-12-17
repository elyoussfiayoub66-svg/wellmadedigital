import { NextResponse } from 'next/server';
import { testBrevoConnection } from '@/lib/email-marketing/brevo';

export async function POST() {
  const result = await testBrevoConnection();
  return NextResponse.json(result, { status: result.connected ? 200 : 200 });
}

export async function GET() {
  const result = await testBrevoConnection();
  return NextResponse.json(result);
}
