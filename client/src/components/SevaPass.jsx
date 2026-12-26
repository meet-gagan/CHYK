import React from 'react';
import { Calendar, CheckCircle2, MapPin } from 'lucide-react';
import { formatSevaPassDate, isSevaBookingConfirmed } from '../utils/sevaPassUtils';

export const SevaPass = ({ booking, id = 'official-seva-pass' }) => {
  if (!booking || !isSevaBookingConfirmed(booking)) return null;

  const isContribution = booking.bookingType === 'DEVOTEE_CONTRIBUTION';
  const passId = booking.bookingId || booking.refId || '—';
  const devoteeName = booking.devoteeName || booking.name || '—';
  const rawPhone = String(booking.phone || booking.phoneNumber || '').replace(/^\+?91/, '').trim();
  const formattedPhone = rawPhone ? `+91  ${rawPhone}` : '—';
  const templeName = booking.templeName || 'Chinmaya Mission, Adoni';
  const sevaName = booking.sevaName || booking.pujaName || 'Sacred Seva';
  const sevaDate = isContribution
    ? formatSevaPassDate(booking.date || booking.createdAt)
    : formatSevaPassDate(booking.date);
  const confirmedSource = booking.confirmedAt || booking.updatedAt || booking.createdAt;
  const confirmedDate = confirmedSource
    ? new Date(confirmedSource).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Verified';
  const statusLabel = booking.status === 'COMPLETED' ? 'COMPLETED' : 'CONFIRMED';

  return (
    <div
      id={id}
      className="seva-pass-container"
      style={{
        backgroundColor: '#ffffff',
        width: '100%',
        maxWidth: '480px',
        margin: '0 auto',
        boxSizing: 'border-box',
        borderRadius: '24px',
        border: '2px solid #d97706',
        padding: '24px',
        color: '#0f172a',
        boxShadow: '0 12px 36px rgba(15, 23, 42, 0.08)',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
      }}
    >
      <div style={{ borderBottom: '1px solid #fde68a', paddingBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          <div style={{ flexShrink: 0, width: '44px', display: 'flex', justifyContent: 'flex-start' }}>
            <img
              src="/assets/logos/logo-2.png"
              alt="Chinmaya Mission"
              width="40"
              height="54"
              style={{ width: '40px', height: '54px', objectFit: 'contain', display: 'block' }}
              crossOrigin="anonymous"
            />
          </div>

          <div style={{ flex: 1, textAlign: 'center', padding: '0 4px' }}>
            <div
              style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: '#b45309',
                textTransform: 'uppercase',
              }}
            >
              ॥ श्री चिन्मय मिशन आधोनी ॥
            </div>
            <h2
              style={{
                fontSize: '16px',
                fontWeight: 900,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                color: '#0f172a',
                margin: '2px 0 0 0',
                lineHeight: 1.2,
              }}
            >
              CHINMAYA MISSION, ADONI
            </h2>
            <p
              style={{
                fontSize: '11px',
                fontWeight: 700,
                color: '#15803d',
                letterSpacing: '0.14em',
                textTransform: 'uppercase',
                margin: '4px 0 0 0',
              }}
            >
              {isContribution ? 'OFFICIAL CONTRIBUTION PASS' : 'OFFICIAL SEVA PASS'}
            </p>
          </div>

          <div style={{ flexShrink: 0, width: '48px', display: 'flex', justifyContent: 'flex-end' }}>
            <img
              src="/assets/logos/chyk-logo.png"
              alt="CHYK"
              width="46"
              height="36"
              style={{ width: '46px', height: '36px', objectFit: 'contain', display: 'block' }}
              crossOrigin="anonymous"
            />
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: '14px',
          backgroundColor: '#fffbeb',
          border: '1px solid #fcd34d',
          borderRadius: '14px',
          padding: '12px 14px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: '10px',
        }}
      >
        <div style={{ minWidth: 0, flex: 1 }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#b45309',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'block',
            }}
          >
            {isContribution ? 'CONTRIBUTION CAUSE' : 'SEVA OFFERING'}
          </span>
          <div
            style={{
              fontSize: '15px',
              fontWeight: 900,
              color: '#0f172a',
              marginTop: '2px',
              lineHeight: 1.3,
              wordBreak: 'break-word',
            }}
          >
            {sevaName}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '5px',
              marginTop: '5px',
              fontSize: '11px',
              fontWeight: 600,
              color: '#475569',
            }}
          >
            <MapPin style={{ width: '13px', height: '13px', color: '#ea580c', flexShrink: 0 }} />
            <span>{templeName}</span>
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <span
            style={{
              fontSize: '10px',
              fontWeight: 800,
              color: '#b45309',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'block',
            }}
          >
            AMOUNT
          </span>
          <div
            style={{
              fontSize: '18px',
              fontWeight: 900,
              color: '#0f172a',
              marginTop: '2px',
            }}
          >
            ₹{Number(booking.amount || 0).toLocaleString('en-IN')}
          </div>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '4px',
              padding: '2px 8px',
              borderRadius: '9999px',
              backgroundColor: '#dcfce7',
              color: '#15803d',
              fontSize: '10px',
              fontWeight: 800,
            }}
          >
            <CheckCircle2 style={{ width: '11px', height: '11px' }} />
            <span>{statusLabel}</span>
          </span>
        </div>
      </div>

      <div
        style={{
          backgroundColor: '#f8fafc',
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          padding: '16px',
          marginTop: '14px',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            columnGap: '16px',
            rowGap: '12px',
            textAlign: 'left',
          }}
        >
          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              PASS / BOOKING ID
            </span>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 900,
                color: '#0f172a',
                fontFamily: 'monospace',
                letterSpacing: '0.04em',
                marginTop: '2px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '4px',
                wordBreak: 'break-all',
              }}
            >
              {passId}
            </div>
          </div>

          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              DEVOTEE NAME
            </span>
            <div
              style={{
                fontSize: '14px',
                fontWeight: 800,
                color: '#0f172a',
                marginTop: '2px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '4px',
                wordBreak: 'break-word',
              }}
            >
              {devoteeName}
            </div>
          </div>

          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              PHONE NUMBER
            </span>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#0f172a',
                fontFamily: 'monospace',
                marginTop: '2px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '4px',
              }}
            >
              {formattedPhone}
            </div>
          </div>

          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              {isContribution ? 'CONTRIBUTION DATE' : 'SEVA DATE'}
            </span>
            <div
              style={{
                fontSize: '13px',
                fontWeight: 800,
                color: '#0f172a',
                marginTop: '2px',
                borderBottom: '1px solid #e2e8f0',
                paddingBottom: '4px',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
              }}
            >
              <Calendar style={{ width: '13px', height: '13px', color: '#ea580c', flexShrink: 0 }} />
              <span>{sevaDate}</span>
            </div>
          </div>

          {(booking.gotram || booking.nakshatra) && (
            <div style={{ gridColumn: 'span 2' }}>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: 700,
                  color: '#b45309',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  display: 'block',
                }}
              >
                SANKALPA (GOTRAM{booking.nakshatra ? ' / NAKSHATRA' : ''})
              </span>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#0f172a',
                  marginTop: '2px',
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '4px',
                }}
              >
                {[booking.gotram, booking.nakshatra].filter(Boolean).join(' • ')}
              </div>
            </div>
          )}

          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              UTR / PAYMENT REF
            </span>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#334155',
                fontFamily: 'monospace',
                marginTop: '2px',
                wordBreak: 'break-all',
              }}
            >
              {booking.utrId || 'Verified'}
            </div>
          </div>

          <div>
            <span
              style={{
                fontSize: '10px',
                fontWeight: 700,
                color: '#b45309',
                letterSpacing: '0.08em',
                textTransform: 'uppercase',
                display: 'block',
              }}
            >
              ADMIN CONFIRMED ON
            </span>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 800,
                color: '#15803d',
                marginTop: '2px',
              }}
            >
              {confirmedDate}
            </div>
          </div>
        </div>
      </div>

      <p
        style={{
          fontSize: '11px',
          fontWeight: 600,
          color: '#475569',
          textAlign: 'center',
          margin: '14px 0 0 0',
          lineHeight: 1.4,
        }}
      >
        {isContribution
          ? 'Thank you for your sacred contribution to Chinmaya Mission, Adoni.'
          : 'Please present this confirmed pass at the temple counter on the day of your Seva.'}
      </p>

      <div style={{ width: '75%', margin: '10px auto 8px auto', borderTop: '1px solid #fde68a' }} />

      <p
        style={{
          fontSize: '9px',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.14em',
          color: '#b45309',
          textAlign: 'center',
          margin: 0,
        }}
      >
        CHINMAYA MISSION • ADONI • +91 94402 85859
      </p>
    </div>
  );
};

export default SevaPass;
