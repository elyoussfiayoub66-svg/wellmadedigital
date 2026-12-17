import { NextResponse } from 'next/server';
import { sendBrevoTransactionalEmail } from '@/lib/email-marketing/brevo';
import { renderTemplateWithFallbacks } from '@/lib/email-marketing/constants';

export async function POST(req) {
  try {
    const body = await req.json();
    const { toEmail, senderName, senderEmail, subject, htmlContent, sampleContact } = body;

    if (!toEmail || !subject || !htmlContent) {
      return NextResponse.json(
        { ok: false, error: 'Missing required fields: toEmail, subject, htmlContent' },
        { status: 400 }
      );
    }

    const renderedSubject = renderTemplateWithFallbacks(subject, sampleContact || {}, senderName);
    const renderedHtml = renderTemplateWithFallbacks(htmlContent, sampleContact || {}, senderName);

    const result = await sendBrevoTransactionalEmail({
      senderName: senderName || 'PRIME CRM',
      senderEmail: senderEmail || 'noreply@primecrm.local',
      toEmail,
      toName: toEmail,
      subject: `[TEST] ${renderedSubject}`,
      htmlContent: renderedHtml,
      tags: ['test-email'],
    });

    return NextResponse.json(result, { status: result.ok ? 200 : 400 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
