import React, { useState } from 'react';
import { Check, Copy, ExternalLink, X } from 'lucide-react';

export const WhatsAppDispatchBanner = ({ dispatch, onDismiss }) => {
  const [copied, setCopied] = useState(false);

  if (!dispatch) return null;

  const { registration, displayPhone, waUrl, message } = dispatch;
  const recipientLabel = registration?.fullName || registration?.registrationId || 'Participant';

  const handleCopy = async () => {
    if (!message || !navigator?.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  return (
    <div className="p-3.5 rounded-2xl border bg-emerald-500/15 border-emerald-500/30 text-emerald-500 text-xs font-bold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-1">
        <p>
          Opening WhatsApp App for {recipientLabel}
          {displayPhone ? ` (${displayPhone})` : ''} with Entry Pass (
          {registration?.registrationId || 'Pass'}) ready to send.
        </p>
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {waUrl && (
            <a
              href={waUrl}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#25D366] text-white text-[11px] font-extrabold hover:bg-[#20bd5a] transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              <span>Open WhatsApp App</span>
            </a>
          )}
          {message && (
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[var(--text-primary)] text-[11px] font-bold hover:border-[var(--cyan)] transition-colors cursor-pointer"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3 text-[var(--cyan)]" />}
              <span>{copied ? 'Copied!' : 'Copy Pass Message'}</span>
            </button>
          )}
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notice"
          className="self-start sm:self-center p-1 rounded-lg hover:bg-black/10 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default WhatsAppDispatchBanner;
