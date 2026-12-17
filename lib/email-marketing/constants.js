// Shared constants for PRIME CRM Email Marketing

export const DEFAULT_BEAUTY_NICHES = [
  'Beauty Institutes',
  'Aesthetic & Treatment Centres',
  'Hair Salons',
  'Nail & Brow Studios',
  'Laser & Skin Care Clinics',
  'Day Spas & Wellness',
];

export const PERSONALIZATION_VARIABLES = [
  { key: '{{first_name}}', label: 'First Name', defaultFallback: 'there' },
  { key: '{{last_name}}', label: 'Last Name', defaultFallback: '' },
  { key: '{{business_name}}', label: 'Business Name', defaultFallback: 'your studio' },
  { key: '{{city}}', label: 'City', defaultFallback: 'your area' },
  { key: '{{niche}}', label: 'Niche', defaultFallback: 'beauty & wellness' },
  { key: '{{sender_name}}', label: 'Sender Name', defaultFallback: 'PRIME Team' },
];

export function renderTemplateWithFallbacks(htmlOrText, contact = {}, senderName = 'PRIME Team', fallbacks = {}) {
  if (!htmlOrText) return '';
  const ownerParts = (contact.owner_name || '').trim().split(/\s+/);
  const firstName = contact.first_name || ownerParts[0] || fallbacks.first_name || 'there';
  const lastName = contact.last_name || ownerParts.slice(1).join(' ') || fallbacks.last_name || '';
  const businessName = contact.business_name || fallbacks.business_name || 'your studio';
  const city = contact.city || fallbacks.city || 'your area';
  const niche = contact.niche || fallbacks.niche || 'beauty & wellness';
  const sender = senderName || fallbacks.sender_name || 'PRIME Team';

  return htmlOrText
    .replace(/\{\{\s*first_name\s*\}\}/gi, firstName)
    .replace(/\{\{\s*last_name\s*\}\}/gi, lastName)
    .replace(/\{\{\s*business_name\s*\}\}/gi, businessName)
    .replace(/\{\{\s*city\s*\}\}/gi, city)
    .replace(/\{\{\s*niche\s*\}\}/gi, niche)
    .replace(/\{\{\s*sender_name\s*\}\}/gi, sender);
}
