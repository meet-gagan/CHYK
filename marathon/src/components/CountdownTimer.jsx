import React, { useState, useEffect } from 'react';
import { Clock, MapPin } from 'lucide-react';

const DEFAULT_TARGET_DATE = '2027-01-31T06:00:00.000+05:30';

function getTimeLeft(targetDate) {
  const parsed = Date.parse(targetDate);
  const eventTime = Number.isNaN(parsed) ? Date.parse(DEFAULT_TARGET_DATE) : parsed;
  const difference = eventTime - Date.now();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isEventPassed: true };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isEventPassed: false,
  };
}

export const CountdownTimer = ({ targetDate = DEFAULT_TARGET_DATE }) => {
  const [timeLeft, setTimeLeft] = useState(() => getTimeLeft(targetDate));

  useEffect(() => {
    const immediate = setTimeout(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 0);
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft(targetDate));
    }, 1000);

    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, [targetDate]);

  const formatUnit = (num) => String(num).padStart(2, '0');

  return (
    <div className="w-full max-w-5xl mx-auto px-3 sm:px-6 py-2 sm:py-3">
      <div className="glass-card p-4 sm:p-6 md:p-7 rounded-2xl sm:rounded-3xl border-l-4 sm:border-l-6 border-l-[var(--orange)] relative overflow-hidden shadow-lg w-full">
        
        <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-[var(--orange)]/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -left-20 -top-20 w-64 h-64 bg-[var(--cyan)]/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row items-center justify-between gap-4 sm:gap-6 lg:gap-8 relative z-10 w-full">
          
          <div className="text-center lg:text-left space-y-1 sm:space-y-1.5">
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-black font-heading text-[var(--text-primary)] tracking-tight">
              31 JANUARY <span className="text-[var(--orange)]">2027</span>
            </h3>
            <p className="text-xs sm:text-sm font-bold text-[var(--text-muted)] flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-0.5">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[var(--cyan)] flex-shrink-0" />
                <span>6:00 AM ONWARDS</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[var(--orange)] flex-shrink-0" />
                <span>ADONI, ANDHRA PRADESH</span>
              </span>
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-3 md:gap-3.5 w-full lg:w-auto">
            {[
              { label: 'DAYS', value: formatUnit(timeLeft.days), color: 'text-[var(--orange)]' },
              { label: 'HOURS', value: formatUnit(timeLeft.hours), color: 'text-[var(--yellow)]' },
              { label: 'MINUTES', value: formatUnit(timeLeft.minutes), color: 'text-[var(--cyan)]' },
              { label: 'SECONDS', value: formatUnit(timeLeft.seconds), color: 'text-[var(--green)]' },
            ].map((unit) => (
              <div
                key={unit.label}
                className="flex flex-col items-center justify-center p-2.5 sm:p-3.5 md:p-4 rounded-xl sm:rounded-2xl bg-white border border-[rgba(11,35,64,0.08)] shadow-sm min-w-[58px] sm:min-w-[76px] md:min-w-[88px] transition-transform hover:scale-105 duration-200"
              >
                <span className={`text-2xl sm:text-3xl md:text-4xl font-black font-heading tracking-tight ${unit.color}`}>
                  {unit.value}
                </span>
                <span className="text-[9px] sm:text-[10px] md:text-[11px] font-black text-[var(--text-muted)] uppercase tracking-wider mt-1">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};
