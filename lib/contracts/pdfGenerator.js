import { jsPDF } from 'jspdf';

/**
 * Strips HTML tags into readable plain text with line breaks for jsPDF.
 */
function htmlToStructuredLines(html) {
  if (!html) return [];
  const withBreaks = html
    .replace(/<\/(h[1-6]|p|div|li|tr)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');

  return withBreaks
    .split('\n')
    .map((line) => line.trim())
    .filter((line, idx, arr) => line.length > 0 || (idx > 0 && arr[idx - 1].length > 0));
}

export function downloadContractPDF(contract) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 50;
  const maxWidth = pageWidth - margin * 2;
  let y = 55;

  const styles = contract.custom_styles || {};
  const accentColor = styles.accentColor || '#4f46e5';
  const headerTitle = styles.headerTitle || contract.title || 'SERVICE AGREEMENT';

  // Header bar
  doc.setFillColor(accentColor);
  doc.rect(0, 0, pageWidth, 12, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor('#111827');
  doc.text(headerTitle, margin, y);
  y += 22;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor('#6b7280');
  doc.text(
    `Client: ${contract.client_name || 'N/A'}  |  Agency: ${contract.agency_name || 'N/A'}  |  Status: ${
      contract.status === 'signed' ? 'SIGNED' : 'WAITING FOR SIGNATURE'
    }`,
    margin,
    y
  );
  y += 16;

  doc.setDrawColor('#e5e7eb');
  doc.line(margin, y, pageWidth - margin, y);
  y += 24;

  // Body content
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor('#1f2937');

  const lines = htmlToStructuredLines(contract.rendered_content);
  for (const line of lines) {
    if (!line) {
      y += 8;
      continue;
    }
    const wrapped = doc.splitTextToSize(line, maxWidth);
    if (y + wrapped.length * 15 > pageHeight - 160) {
      doc.addPage();
      y = 50;
    }
    doc.text(wrapped, margin, y);
    y += wrapped.length * 15 + 4;
  }

  // Ensure space for signatures
  if (y > pageHeight - 180) {
    doc.addPage();
    y = 60;
  } else {
    y += 20;
  }

  doc.setDrawColor('#e5e7eb');
  doc.line(margin, y, pageWidth - margin, y);
  y += 24;

  const colWidth = (maxWidth - 30) / 2;
  const rightColX = margin + colWidth + 30;

  // Provider (Admin) Signature
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor('#374151');
  doc.text('PROVIDER SIGNATURE', margin, y);

  // Client Signature
  doc.text('CLIENT SIGNATURE', rightColX, y);
  y += 12;

  // Admin signature image if present
  if (contract.admin_signature_url) {
    try {
      doc.addImage(contract.admin_signature_url, 'PNG', margin, y, 140, 50);
    } catch {
      doc.setFont('helvetica', 'italic');
      doc.text('[Provider Signature on File]', margin, y + 25);
    }
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor('#9ca3af');
    doc.text('No signature image uploaded', margin, y + 25);
  }

  // Client signature if signed
  if (contract.status === 'signed') {
    if (contract.signature_type === 'draw' && contract.signature_data) {
      try {
        doc.addImage(contract.signature_data, 'PNG', rightColX, y, 140, 50);
      } catch {
        doc.text(contract.signer_name || 'Signed', rightColX, y + 25);
      }
    } else if (contract.signature_data) {
      doc.setFont('times', 'italic');
      doc.setFontSize(18);
      doc.setTextColor('#111827');
      doc.text(contract.signature_data, rightColX, y + 30);
    }
  } else {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(10);
    doc.setTextColor('#9ca3af');
    doc.text('Waiting for client signature...', rightColX, y + 25);
  }

  y += 62;
  doc.setDrawColor('#d1d5db');
  doc.line(margin, y, margin + colWidth, y);
  doc.line(rightColX, y, rightColX + colWidth, y);
  y += 14;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor('#6b7280');
  doc.text('Authorized Representative', margin, y);

  if (contract.status === 'signed') {
    const signedDate = contract.signed_at
      ? new Date(contract.signed_at).toLocaleString()
      : '';
    doc.text(`Signed by: ${contract.signer_name || contract.client_name || 'Client'}`, rightColX, y);
    y += 12;
    doc.text(`Date: ${signedDate}`, rightColX, y);
    y += 12;
    if (contract.signer_ip) {
      doc.text(`IP Address: ${contract.signer_ip}`, rightColX, y);
      y += 12;
    }
    if (contract.signer_fingerprint) {
      doc.text(`Device Fingerprint: ${contract.signer_fingerprint.slice(0, 36)}`, rightColX, y);
    }
  } else {
    doc.text(`Client: ${contract.client_name || 'Pending'}`, rightColX, y);
  }

  const safeName = (contract.agency_name || contract.client_name || 'contract')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-');
  doc.save(`${safeName}-contract.pdf`);
}
