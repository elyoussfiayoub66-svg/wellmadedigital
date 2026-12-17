// Modular Brevo API Integration (Server-side only — never import in client components)

const BREVO_BASE_URL = 'https://api.brevo.com/v3';

export function getBrevoApiKey() {
  return process.env.BREVO_API_KEY || '';
}

export async function testBrevoConnection() {
  const apiKey = getBrevoApiKey();
  if (!apiKey) {
    return {
      connected: false,
      configured: false,
      error: 'BREVO_API_KEY is not set in environment variables (.env.local).',
    };
  }

  try {
    const res = await fetch(`${BREVO_BASE_URL}/account`, {
      method: 'GET',
      headers: {
        accept: 'application/json',
        'api-key': apiKey,
      },
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      // Scoped Brevo API keys may not have `account` permission; verify via /senders instead
      if (res.status === 401 || res.status === 403) {
        const sendersRes = await fetch(`${BREVO_BASE_URL}/senders`, {
          method: 'GET',
          headers: { accept: 'application/json', 'api-key': apiKey },
        });
        if (sendersRes.ok) {
          const sendersData = await sendersRes.json().catch(() => ({}));
          const primarySender = sendersData.senders?.[0];
          return {
            connected: true,
            configured: true,
            account: {
              email: primarySender?.email || 'Scoped API Key',
              plan: 'transactional',
            },
          };
        }
      }
      return {
        connected: false,
        configured: true,
        error: errBody.message || `Brevo API returned HTTP ${res.status}`,
      };
    }

    const data = await res.json();
    return {
      connected: true,
      configured: true,
      account: {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        companyName: data.companyName,
        plan: data.plan?.[0]?.type || 'free',
        credits: data.plan?.[0]?.credits ?? null,
      },
    };
  } catch (err) {
    return {
      connected: false,
      configured: true,
      error: err.message || 'Network error connecting to Brevo API',
    };
  }
}

export async function sendBrevoTransactionalEmail({
  senderName,
  senderEmail,
  toEmail,
  toName,
  subject,
  htmlContent,
  replyToEmail,
  tags = [],
}) {
  const apiKey = getBrevoApiKey();
  if (!apiKey) {
    return {
      ok: false,
      configured: false,
      error: 'BREVO_API_KEY is not configured in .env.local',
    };
  }

  const payload = {
    sender: {
      name: senderName || 'PRIME CRM',
      email: senderEmail,
    },
    to: [{ email: toEmail, name: toName || toEmail }],
    subject,
    htmlContent,
    ...(replyToEmail ? { replyTo: { email: replyToEmail } } : {}),
    ...(tags.length > 0 ? { tags } : {}),
  };

  const res = await fetch(`${BREVO_BASE_URL}/smtp/email`, {
    method: 'POST',
    headers: {
      accept: 'application/json',
      'content-type': 'application/json',
      'api-key': apiKey,
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      configured: true,
      status: res.status,
      error: data.message || `Brevo send failed (${res.status})`,
    };
  }

  return {
    ok: true,
    configured: true,
    messageId: data.messageId,
  };
}
