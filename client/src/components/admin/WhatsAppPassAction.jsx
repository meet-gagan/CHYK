import React from 'react';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  buildRegistrationWhatsAppUrl,
  buildWhatsAppPassMessage,
  formatWhatsAppPhone,
} from '../../utils/whatsappPassUtils';

export const WhatsAppPassAction = ({
  registration,
  eventConfig = null,
  variant = 'icon',
  label = 'Send Pass on WhatsApp',
  className = '',
  onOpenWhatsApp,
  onInvalidPhone,
}) => {
  const waUrl = buildRegistrationWhatsAppUrl(registration, eventConfig);
  const message = buildWhatsAppPassMessage(registration, eventConfig);
  const waPhone = formatWhatsAppPhone(registration?.contactNumber || registration?.phone);
  const displayPhone = waPhone ? `+${waPhone.slice(0, 2)} ${waPhone.slice(2)}` : '';

  const handleClick = () => {
    onOpenWhatsApp?.(registration, {
      waUrl,
      message,
      waPhone,
      displayPhone,
    });
  };

  if (!waUrl) {
    return (
      <button
        type="button"
        onClick={() => onInvalidPhone?.(registration)}
        disabled={!onInvalidPhone}
        title="No valid phone number available for WhatsApp"
        className={
          variant === 'button'
            ? `inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-slate-500/20 text-slate-400 text-xs font-bold cursor-not-allowed opacity-60 ${className}`
            : `p-1.5 rounded-lg bg-[var(--bg-tertiary)] text-[var(--text-muted)] cursor-not-allowed opacity-50 ${className}`
        }
      >
        <WhatsAppIcon className="w-4 h-4" />
        {variant === 'button' && <span>{label}</span>}
      </button>
    );
  }

  return (
    <a
      href={waUrl}
      onClick={handleClick}
      title={`Open WhatsApp App to send pass to ${displayPhone}`}
      aria-label={`Send pass on WhatsApp App to ${registration?.fullName || displayPhone}`}
      className={
        variant === 'button'
          ? `inline-flex items-center gap-2 py-2 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-extrabold shadow-sm transition-colors text-decoration-none cursor-pointer ${className}`
          : `inline-flex items-center justify-center p-1.5 rounded-lg bg-[#25D366]/15 text-[#25D366] hover:bg-[#25D366] hover:text-white transition-colors cursor-pointer ${className}`
      }
    >
      <WhatsAppIcon className="w-4 h-4" />
      {variant === 'button' && <span>{label}</span>}
    </a>
  );
};

export default WhatsAppPassAction;
