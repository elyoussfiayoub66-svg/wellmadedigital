'use client';

export default function ContractDocumentView({ contract, companyName = 'Wellmade Digital' }) {
  if (!contract) return null;

  const styles = contract.custom_styles || {};
  const paperColor = styles.paperColor || '#F5F2EB';
  const accentColor = styles.accentColor || '#6B1D1D';
  const headerTitle = styles.headerTitle || 'CONTRACT';
  const formattedDate = contract.created_at
    ? new Date(contract.created_at).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });

  return (
    <div
      className="rounded-xl overflow-hidden text-[#1C1917] border border-[#1C1917]/10"
      style={{ backgroundColor: paperColor }}
    >
      <div className="flex min-h-[540px]">
        {/* Left Vertical Accent Column */}
        <div className="w-20 sm:w-28 shrink-0 border-r border-[#1C1917]/15 flex flex-col items-center justify-between py-8 px-2">
          <div className="text-center">
            <div
              className="text-2xl font-serif italic font-bold tracking-tight"
              style={{ color: accentColor }}
            >
              WD
            </div>
            <div className="text-[8px] uppercase tracking-widest text-[#1C1917]/60 mt-0.5">
              {companyName}
            </div>
          </div>

          <div
            className="font-extrabold tracking-[0.22em] text-2xl sm:text-4xl select-none"
            style={{
              color: accentColor,
              writingMode: 'vertical-rl',
              transform: 'rotate(180deg)',
            }}
          >
            {headerTitle}
          </div>

          <div className="h-4" />
        </div>

        {/* Right Content Column */}
        <div className="flex-1 p-6 sm:p-10 space-y-6">
          {/* Metadata Header */}
          <div className="text-xs space-y-1.5 text-[#1C1917]/85 pb-5 border-b border-[#1C1917]/20">
            <div>
              <strong>Client Name:</strong> {contract.client_name || 'N/A'}
            </div>
            {contract.client_email && (
              <div>
                <strong>Client Email:</strong> {contract.client_email}
              </div>
            )}
            {contract.agency_name && (
              <div>
                <strong>Agency / Company:</strong> {contract.agency_name}
              </div>
            )}
            <div>
              <strong>Date:</strong> {formattedDate}
            </div>
            <div>
              <strong>Prepared By:</strong> {companyName}
            </div>
          </div>

          {/* Contract Body */}
          <div
            className="prose prose-sm max-w-none text-[#3F3A36]"
            dangerouslySetInnerHTML={{ __html: contract.rendered_content }}
          />

          {/* Signatures */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-[#1C1917]/20">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1917]/60 mb-2">
                Provider Signature
              </p>
              {contract.admin_signature_url ? (
                <img
                  src={contract.admin_signature_url}
                  alt="Provider Signature"
                  className="h-14 object-contain"
                />
              ) : (
                <p className="text-xs italic text-[#1C1917]/40">Authorized Provider</p>
              )}
            </div>

            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#1C1917]/60 mb-2">
                Client Signature
              </p>
              {contract.status === 'signed' ? (
                <div>
                  {contract.signature_type === 'draw' ? (
                    <img
                      src={contract.signature_data}
                      alt="Client Signature"
                      className="h-14 object-contain"
                    />
                  ) : (
                    <p className="text-2xl font-serif italic text-[#1C1917]">
                      {contract.signature_data}
                    </p>
                  )}
                  <p className="text-[11px] text-[#1C1917]/65 mt-1">
                    Signed by {contract.signer_name} on{' '}
                    {new Date(contract.signed_at).toLocaleString()}
                  </p>
                  {contract.signer_ip && (
                    <p className="text-[10px] text-[#1C1917]/45">
                      IP: {contract.signer_ip} | Fingerprint:{' '}
                      {contract.signer_fingerprint?.slice(0, 24)}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-xs italic text-[#1C1917]/40">Waiting for client signature...</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
