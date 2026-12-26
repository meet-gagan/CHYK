import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle, Download, Printer, X } from 'lucide-react';
import { SevaPass } from './SevaPass';
import { downloadSevaPassAsImage, printEntryPass } from '../utils/entryPassGenerator';
import { isSevaBookingConfirmed } from '../utils/sevaPassUtils';

export const SevaPassModal = ({ booking, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const isSavingRef = useRef(false);

  const canRender = Boolean(booking && isSevaBookingConfirmed(booking));

  useEffect(() => {
    if (!canRender) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [canRender, onClose]);

  if (!canRender || typeof document === 'undefined') return null;

  const isContribution = booking.bookingType === 'DEVOTEE_CONTRIBUTION';
  const passId = booking.bookingId || booking.refId || '—';

  const handleDownloadPass = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isSavingRef.current || downloading) return;

    isSavingRef.current = true;
    setDownloading(true);
    try {
      const success = await downloadSevaPassAsImage('official-seva-pass', booking);
      if (success) {
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Failed to download Seva Pass:', err);
      printEntryPass();
    } finally {
      setDownloading(false);
      isSavingRef.current = false;
    }
  };

  return createPortal(
    <div
      id="seva-pass-modal-portal"
      className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-black/75 backdrop-blur-sm overflow-y-auto animate-in fade-in"
      onClick={onClose}
    >
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
          html, body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body > *:not(#seva-pass-modal-portal) {
            display: none !important;
          }
          #seva-pass-modal-portal {
            position: static !important;
            inset: auto !important;
            background: #ffffff !important;
            padding: 0 !important;
            display: block !important;
          }
          #seva-pass-modal-portal .seva-pass-no-print {
            display: none !important;
          }
          #seva-pass-modal-portal .seva-pass-dialog {
            border: none !important;
            box-shadow: none !important;
            background: #ffffff !important;
            padding: 0 !important;
            max-width: 100% !important;
          }
          #official-seva-pass {
            margin: 0 auto !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>

      <div
        className="seva-pass-dialog bg-white border border-slate-200 rounded-[28px] max-w-xl w-full p-5 sm:p-7 relative shadow-2xl space-y-5 my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="seva-pass-no-print absolute top-4 right-4 p-2 rounded-full bg-slate-100 text-slate-500 hover:text-red-500 hover:bg-red-50 transition-colors cursor-pointer"
          title="Close"
          aria-label="Close pass modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="seva-pass-no-print text-center space-y-1.5 pt-1">
          <div className="w-12 h-12 rounded-full bg-emerald-50 border-2 border-emerald-500 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle className="w-7 h-7" />
          </div>

          <span className="inline-block px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold text-[10px] tracking-widest uppercase">
            ADMIN CONFIRMED
          </span>

          <h2 className="text-xl sm:text-2xl font-black font-heading text-slate-900">
            {isContribution ? 'Official Contribution Pass' : 'Official Seva Booking Pass'}
          </h2>

          <div className="flex items-center justify-center gap-2 pt-0.5">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pass ID:
            </span>
            <span className="text-sm font-black font-mono text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-lg border border-amber-200">
              {passId}
            </span>
          </div>
        </div>

        <div className="seva-pass-no-print space-y-2">
          <button
            type="button"
            onClick={handleDownloadPass}
            disabled={downloading}
            className={`w-full py-3.5 px-5 rounded-2xl font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-2 bg-gradient-to-r from-[var(--orange,#ea580c)] to-amber-600 text-white cursor-pointer ${
              downloading ? 'opacity-60 cursor-not-allowed' : 'hover:scale-[1.01]'
            }`}
          >
            <Download className={`w-4 h-4 ${downloading ? 'animate-bounce' : ''}`} />
            <span>{downloading ? 'GENERATING PASS...' : 'Download Pass (PNG)'}</span>
          </button>

          <div className="flex items-center justify-between text-xs px-1">
            <button
              type="button"
              onClick={printEntryPass}
              className="text-slate-600 hover:text-[var(--orange)] font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>

            {downloadSuccess && (
              <span className="text-emerald-600 font-extrabold text-[11px] flex items-center gap-1">
                <CheckCircle className="w-3.5 h-3.5" /> Pass saved to Downloads!
              </span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <p className="seva-pass-no-print text-[10px] font-black uppercase tracking-wider text-slate-400 text-center mb-3">
            OFFICIAL PASS PREVIEW
          </p>
          <div className="overflow-x-auto py-1">
            <SevaPass id="official-seva-pass" booking={booking} />
          </div>
        </div>

        <div className="seva-pass-no-print pt-1 text-center">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-900 transition-colors py-1 cursor-pointer"
          >
            Done &amp; Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default SevaPassModal;
