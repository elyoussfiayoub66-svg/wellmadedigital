'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { CheckCircle2, Download, PenTool, Type, Eraser, ArrowRight, ShieldCheck } from 'lucide-react';
import { downloadContractPDF } from '@/lib/contracts/pdfGenerator';
import ContractDocumentView from '@/components/contracts/ContractDocumentView';

function getDeviceFingerprint() {
  if (typeof window === 'undefined') return 'unknown';
  const nav = window.navigator;
  const scr = window.screen;
  const raw = [
    nav.userAgent,
    nav.language,
    nav.platform,
    nav.hardwareConcurrency || '',
    nav.maxTouchPoints || 0,
    `${scr.width}x${scr.height}x${scr.colorDepth}`,
    Intl.DateTimeFormat().resolvedOptions().timeZone || '',
  ].join('|');

  // Simple deterministic hash + readable summary
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `fp_${Math.abs(hash).toString(16)}_${nav.platform || 'device'}_${scr.width}x${scr.height}`;
}

export default function PublicContractSignPage() {
  const { token } = useParams();
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Signing flow state
  const [step, setStep] = useState('read'); // 'read' | 'sign' | 'done'
  const [signMode, setSignMode] = useState('draw'); // 'draw' | 'type'
  const [typedName, setTypedName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Canvas refs
  const canvasRef = useRef(null);
  const isDrawingRef = useRef(false);
  const hasDrawnRef = useRef(false);

  useEffect(() => {
    const fetchContract = async () => {
      if (!token) return;
      const supabase = createClient();
      const { data, error: fetchErr } = await supabase
        .from('contracts')
        .select('*')
        .eq('magic_token', token)
        .maybeSingle();

      if (fetchErr || !data) {
        setError('Contract not found or link is invalid.');
      } else {
        setContract(data);
        setTypedName(data.agency_name || data.client_name || '');
        if (data.status === 'signed') {
          setStep('done');
        }
      }
      setLoading(false);
    };
    fetchContract();
  }, [token]);

  // Canvas drawing handlers (supports both mouse & finger touch)
  const getCoords = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e) => {
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#111827';
    isDrawingRef.current = true;
    hasDrawnRef.current = true;
  };

  const draw = (e) => {
    if (!isDrawingRef.current) return;
    e.preventDefault();
    const ctx = canvasRef.current.getContext('2d');
    const { x, y } = getCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const endDraw = () => {
    isDrawingRef.current = false;
  };

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    hasDrawnRef.current = false;
  };

  const handleSubmitSignature = async () => {
    let signatureData = '';
    let signerName = contract.client_name || contract.agency_name || 'Client';

    if (signMode === 'draw') {
      if (!hasDrawnRef.current) {
        alert('Please draw your signature before submitting.');
        return;
      }
      signatureData = canvasRef.current.toDataURL('image/png');
    } else {
      if (!typedName.trim()) {
        alert('Please type your full name or agency name.');
        return;
      }
      signatureData = typedName.trim();
      signerName = typedName.trim();
    }

    setSubmitting(true);
    try {
      const fingerprint = getDeviceFingerprint();
      const res = await fetch('/api/contracts/sign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          signature_type: signMode,
          signature_data: signatureData,
          signer_name: signerName,
          device_fingerprint: fingerprint,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Failed to submit signature.');
        return;
      }
      setContract(data.contract);
      setStep('done');
    } catch (err) {
      console.error(err);
      alert('Network error while submitting signature.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="text-gray-500 text-sm">Loading contract...</div>
      </div>
    );
  }

  if (error || !contract) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-2xl shadow-sm border max-w-md w-full text-center space-y-2">
          <h1 className="text-xl font-bold text-gray-900">Invalid Contract Link</h1>
          <p className="text-sm text-gray-500">{error || 'This contract could not be found.'}</p>
        </div>
      </div>
    );
  }

  const accentColor = contract.custom_styles?.accentColor || '#6B1D1D';

  return (
    <div className="min-h-screen bg-[#151519] py-8 px-4 sm:px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Editorial Contract Document (exact same UI design as template) */}
        <ContractDocumentView contract={contract} />

        {/* Action Footer */}
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 border border-gray-200">
          {step === 'read' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="text-sm text-gray-600">
                Please review the agreement above carefully before signing.
              </p>
              <button
                onClick={() => setStep('sign')}
                style={{ backgroundColor: accentColor }}
                className="w-full sm:w-auto px-6 py-3 rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-opacity shadow-sm"
              >
                Continue to Sign <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === 'sign' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold text-gray-900">Sign Contract</h2>
                <div className="flex bg-gray-200 p-1 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setSignMode('draw')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      signMode === 'draw' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" /> Draw (Finger / Mouse)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSignMode('type')}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium flex items-center gap-1.5 transition-colors ${
                      signMode === 'type' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-600'
                    }`}
                  >
                    <Type className="w-3.5 h-3.5" /> Type Name / Agency
                  </button>
                </div>
              </div>

              {signMode === 'draw' ? (
                <div className="space-y-2">
                  <div className="relative bg-white border-2 border-dashed border-gray-300 rounded-xl overflow-hidden">
                    <canvas
                      ref={canvasRef}
                      width={600}
                      height={180}
                      onMouseDown={startDraw}
                      onMouseMove={draw}
                      onMouseUp={endDraw}
                      onMouseLeave={endDraw}
                      onTouchStart={startDraw}
                      onTouchMove={draw}
                      onTouchEnd={endDraw}
                      className="w-full h-44 touch-none cursor-crosshair"
                    />
                    <button
                      type="button"
                      onClick={clearCanvas}
                      className="absolute top-2 right-2 px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-xs flex items-center gap-1"
                    >
                      <Eraser className="w-3.5 h-3.5" /> Clear
                    </button>
                  </div>
                  <p className="text-xs text-gray-500">Use your finger or mouse to sign inside the box.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  <input
                    type="text"
                    value={typedName}
                    onChange={(e) => setTypedName(e.target.value)}
                    placeholder="Type your Full Name or Agency Name"
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 bg-white text-gray-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {typedName && (
                    <div className="p-4 bg-white border rounded-xl text-center">
                      <p className="text-xs text-gray-400 mb-1">Signature Preview</p>
                      <p className="text-3xl font-serif italic text-gray-900">{typedName}</p>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs text-gray-500">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  Your IP address and device fingerprint will be recorded for verification.
                </div>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitSignature}
                  style={{ backgroundColor: accentColor }}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl text-white font-semibold text-sm hover:opacity-90 disabled:opacity-50 transition-opacity"
                >
                  {submitting ? 'Submitting...' : 'Submit Signature'}
                </button>
              </div>
            </div>
          )}

          {step === 'done' && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
                <div>
                  <h3 className="font-bold text-gray-900">Contract Signed Successfully</h3>
                  <p className="text-xs text-gray-500">
                    Recorded on {new Date(contract.signed_at).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => downloadContractPDF(contract)}
                className="w-full sm:w-auto px-5 py-2.5 bg-gray-900 text-white rounded-xl text-sm font-medium flex items-center justify-center gap-2 hover:bg-gray-800"
              >
                <Download className="w-4 h-4" /> Download Signed PDF
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
