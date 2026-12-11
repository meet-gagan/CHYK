import React, { useState, useRef, useEffect } from 'react';
import { CheckCircle, Download, Printer, X, Users, User } from 'lucide-react';
import { EntryPass } from './EntryPass';
import { downloadEntryPassAsImage, printEntryPass } from '../utils/entryPassGenerator';

/**
 * Registration Success & Entry Pass Modal
 * Supports both individual participant passes and group (user + friend) passes.
 */
export const EntryPassModal = ({ data, eventConfig, onClose }) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const isSavingRef = useRef(false);
  const successTimerRef = useRef(null);

  const isGroup = Boolean(data?.isGroup || (Array.isArray(data?.participants) && data.participants.length > 1));
  const participantsList = isGroup
    ? data.participants
    : data?.registrationId
    ? [data]
    : [];

  const [activeParticipantIndex, setActiveParticipantIndex] = useState(0);
  const safeActiveIndex = activeParticipantIndex < participantsList.length ? activeParticipantIndex : 0;
  const activeRecord = participantsList[safeActiveIndex] || participantsList[0] || data;

  useEffect(() => {
    return () => {
      if (successTimerRef.current) {
        clearTimeout(successTimerRef.current);
      }
    };
  }, []);

  if (!data) return null;

  const handleSaveActivePass = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isSavingRef.current || downloading) return;

    isSavingRef.current = true;
    setDownloading(true);

    try {
      const filename = activeRecord?.registrationId || 'mini-marathon-entry-pass';
      const success = await downloadEntryPassAsImage('official-entry-pass', filename);
      if (success) {
        setDownloadSuccess(true);
        if (successTimerRef.current) clearTimeout(successTimerRef.current);
        successTimerRef.current = setTimeout(() => setDownloadSuccess(false), 4000);
      }
    } catch (err) {
      console.error('Failed to download entry pass:', err);
      printEntryPass();
    } finally {
      setDownloading(false);
      isSavingRef.current = false;
    }
  };

  const handlePrint = () => {
    printEntryPass();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md overflow-y-auto animate-in fade-in">
      
      <style>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #official-entry-pass, #official-entry-pass * {
            visibility: visible !important;
          }
          #official-entry-pass {
            position: absolute !important;
            left: 50% !important;
            top: 20px !important;
            transform: translateX(-50%) !important;
            width: 480px !important;
            margin: 0 auto !important;
            border: 2px solid #ea580c !important;
            box-shadow: none !important;
            background-color: #ffffff !important;
            page-break-inside: avoid !important;
          }
          @page {
            size: portrait;
            margin: 1cm;
          }
        }
      `}</style>

      <div className="bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-[32px] max-w-xl w-full p-6 sm:p-8 relative shadow-2xl space-y-6 my-auto">
        
        <button
          type="button"
          onClick={onClose}
          aria-label="Close entry pass modal"
          className="absolute top-5 right-5 p-2 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)] hover:text-red-500 transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 pt-1">
          <div className="w-14 h-14 rounded-full bg-emerald-500/15 border-2 border-emerald-500 text-emerald-500 flex items-center justify-center mx-auto animate-bounce">
            <CheckCircle className="w-8 h-8" />
          </div>

          <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-500 font-extrabold text-[11px] tracking-widest uppercase">
            {isGroup ? 'GROUP REGISTRATION SUCCESSFUL!' : 'REGISTRATION SUCCESSFUL!'}
          </span>

          <h2 className="text-xl sm:text-2xl font-black font-heading text-[var(--text-primary)]">
            {isGroup ? `${participantsList.length} Participants Confirmed` : 'Registration Confirmed'}
          </h2>

          {isGroup && participantsList.length > 1 && (
            <div className="pt-2">
              <p className="text-xs font-bold text-[var(--text-muted)] mb-2">
                Select a participant pass to view or save:
              </p>
              <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto bg-[var(--bg-tertiary)] p-1.5 rounded-2xl border border-[var(--border-color)]">
                {participantsList.map((p, idx) => (
                  <button
                    key={p.registrationId || idx}
                    type="button"
                    onClick={() => setActiveParticipantIndex(idx)}
                    className={`flex-1 min-w-[130px] py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                      safeActiveIndex === idx
                        ? 'bg-[var(--orange)] text-white shadow-md'
                        : 'text-[var(--text-primary)] hover:bg-[var(--bg-secondary)]'
                    }`}
                  >
                    {idx === 0 ? <User className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5" />}
                    <span className="truncate">
                      {idx === 0
                        ? `You (${p.fullName?.split(' ')[0] || 'Primary'})`
                        : `Friend ${idx} (${p.fullName?.split(' ')[0] || 'Friend'})`}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center justify-center gap-2 pt-1">
            <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">
              {isGroup ? `${safeActiveIndex === 0 ? 'Your' : `Friend ${safeActiveIndex}'s`} Pass ID:` : 'Registration ID:'}
            </span>
            <span className="text-base sm:text-lg font-black font-mono text-[var(--orange)] bg-[var(--orange)]/10 px-3 py-0.5 rounded-lg border border-[var(--orange)]/30">
              {activeRecord?.registrationId}
            </span>
          </div>

          <p className="text-xs text-[var(--text-muted)] font-medium max-w-sm mx-auto">
            {isGroup
              ? 'Each participant has a separate unique entry pass and registration ID. Please save each participant pass.'
              : 'Your registration is confirmed. Please save or download your official Entry Pass below.'}
          </p>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={handleSaveActivePass}
            disabled={downloading}
            className={`w-full btn-primary justify-center py-4 text-base font-extrabold shadow-xl transition-all flex items-center gap-2.5 bg-gradient-to-r from-[var(--orange)] to-amber-600 text-white ${
              downloading ? 'opacity-50 pointer-events-none cursor-not-allowed' : 'hover:scale-[1.01]'
            }`}
          >
            <Download className={`w-5 h-5 ${downloading ? 'animate-bounce' : ''}`} />
            <span>
              {downloading
                ? 'GENERATING ENTRY PASS...'
                : isGroup
                ? `Save Pass for ${activeRecord?.fullName || (safeActiveIndex === 0 ? 'Participant 1' : 'Participant 2')}`
                : 'Save Entry Pass'}
            </span>
          </button>

          <div className="flex items-center justify-between text-xs px-1">
            <button
              onClick={handlePrint}
              type="button"
              className="text-[var(--text-muted)] hover:text-[var(--cyan)] font-bold flex items-center gap-1.5 transition-colors"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / Save as PDF</span>
            </button>

            {downloadSuccess && (
              <span className="text-emerald-500 font-extrabold text-[11px] flex items-center gap-1 animate-pulse">
                <CheckCircle className="w-3.5 h-3.5" /> Saved to Downloads!
              </span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-[var(--border-color)]">
          <EntryPass
            id="official-entry-pass"
            registration={activeRecord}
            eventConfig={eventConfig}
          />
        </div>

      </div>
    </div>
  );
};

export default EntryPassModal;
