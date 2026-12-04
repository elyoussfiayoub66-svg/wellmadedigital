import { NextResponse } from 'next/server';
import {
  getAvailableSlotsForEmail,
  TARGET_CALENDAR_EMAIL,
} from '@/lib/booking/calendar';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const dateStr = searchParams.get('date');
    const email = searchParams.get('email') || TARGET_CALENDAR_EMAIL;

    if (!dateStr) {
      return NextResponse.json(
        { error: 'Missing parameter date' },
        { status: 400, headers: { 'Cache-Control': 'no-store, max-age=0' } }
      );
    }

    const result = await getAvailableSlotsForEmail({ email, dateStr });

    if (result.error) {
      return NextResponse.json(
        { error: result.error, availableSlots: [] },
        {
          status: result.status || 500,
          headers: { 'Cache-Control': 'no-store, max-age=0' },
        }
      );
    }

    return NextResponse.json(
      {
        date: result.date,
        email,
        availableSlots: result.availableSlots,
      },
      {
        headers: { 'Cache-Control': 'no-store, max-age=0' },
      }
    );
  } catch (error) {
    console.error('Unhandled error in availability route:', error);
    return NextResponse.json(
      { error: 'Internal Server Error', details: error.message },
      { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    );
  }
}
