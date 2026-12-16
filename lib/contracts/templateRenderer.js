export const DEFAULT_SECTIONS = [
  {
    id: 'sec-1',
    headline: '1. Scope of Work',
    content:
      '<p>Provider agrees to deliver the digital services, web development, and consulting solutions as discussed and agreed upon during the discovery meeting for <strong>{{agency_name}}</strong>.</p>',
  },
  {
    id: 'sec-2',
    headline: '2. Deposit & Payment Terms',
    content:
      '<ul><li><strong>Deposit:</strong> Due upon signing to reserve project start date.</li><li><strong>Final Balance:</strong> Due upon project completion and delivery.</li></ul>',
  },
  {
    id: 'sec-3',
    headline: '3. Revisions & Changes',
    content:
      '<p>Client may request reasonable revisions within the agreed scope. Additional scope changes will be quoted separately.</p>',
  },
  {
    id: 'sec-4',
    headline: '4. Confidentiality & Acceptance',
    content:
      '<p>Both parties agree to keep all sensitive business information confidential. By signing below, both parties agree to the terms outlined in this Agreement.</p>',
  },
];

export function sectionsToHtml(sections = DEFAULT_SECTIONS) {
  return (sections || DEFAULT_SECTIONS)
    .map(
      (sec) => `
      <div style="margin-bottom: 18px;">
        <h3 style="font-size: 14px; font-weight: 700; color: #1C1917; margin: 0 0 6px 0;">${sec.headline || ''}</h3>
        <div style="font-size: 13px; line-height: 1.6; color: #3F3A36;">${sec.content || ''}</div>
      </div>`
    )
    .join('\n');
}

export const DEFAULT_TEMPLATE_CONTENT = sectionsToHtml(DEFAULT_SECTIONS);

export function renderContractContent(templateContent, data = {}) {
  const {
    client_name = 'Client',
    agency_name = 'Agency',
    client_email = '',
    client_phone = '',
    company_name = 'Wellmade Digital',
    project_name = 'Digital Project',
    project_value = '$0',
    deposit_amount = '$0',
    final_amount = '$0',
    start_date = 'TBD',
    delivery_date = 'TBD',
    date = new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
  } = data;

  return (templateContent || DEFAULT_TEMPLATE_CONTENT)
    .replace(/\{\{client_name\}\}/g, client_name || 'Client')
    .replace(/\{\{agency_name\}\}/g, agency_name || client_name || 'Agency')
    .replace(/\{\{client_email\}\}/g, client_email || '')
    .replace(/\{\{client_phone\}\}/g, client_phone || '')
    .replace(/\{\{company_name\}\}/g, company_name || 'Wellmade Digital')
    .replace(/\{\{project_name\}\}/g, project_name || 'Digital Project')
    .replace(/\{\{project_value\}\}/g, project_value || '$0')
    .replace(/\{\{deposit_amount\}\}/g, deposit_amount || '$0')
    .replace(/\{\{final_amount\}\}/g, final_amount || '$0')
    .replace(/\{\{start_date\}\}/g, start_date || 'TBD')
    .replace(/\{\{delivery_date\}\}/g, delivery_date || 'TBD')
    .replace(/\{\{date\}\}/g, date);
}
