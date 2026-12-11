import React, { useState, useEffect } from 'react';
import {
  Flame,
  Calendar,
  Clock,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { eventService } from '../services/api';

const DEFAULT_EVENT_TARGET_DATE = '2027-01-31T06:00:00.000+05:30';
const DEFAULT_DISPLAY_DATE = 'Sunday, 31 Jan 2027';

const calculateTimeLeft = (targetDate = DEFAULT_EVENT_TARGET_DATE) => {
  const parsed = Date.parse(targetDate);
  const eventTime = Number.isNaN(parsed) ? Date.parse(DEFAULT_EVENT_TARGET_DATE) : parsed;
  const difference = eventTime - Date.now();

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
  };
};

const formatDisplayDate = (rawDate) => {
  if (!rawDate) return DEFAULT_DISPLAY_DATE;
  const d = new Date(rawDate);
  if (Number.isNaN(d.getTime())) return DEFAULT_DISPLAY_DATE;
  if (d.getUTCFullYear() <= 2026 || (d.getUTCFullYear() === 2027 && d.getUTCMonth() === 0 && d.getUTCDate() === 24)) {
    return DEFAULT_DISPLAY_DATE;
  }
  return d.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
};

const AMBIENT_PARTICLES = Array.from({ length: 32 }, (_, i) => ({
  id: i,
  left: `${(((i * 37 + 11) % 97) + 1.5).toFixed(1)}%`,
  top: `${(((i * 53 + 7) % 83) + 1.0).toFixed(1)}%`,
  opacity: (0.2 + ((i * 19) % 60) / 100).toFixed(2),
  size: i % 5 === 0 ? 4 : 2,
}));

export const MarathonComingSoonPage = () => {
  const [targetDate, setTargetDate] = useState(DEFAULT_EVENT_TARGET_DATE);
  const [displayDate, setDisplayDate] = useState(DEFAULT_DISPLAY_DATE);
  const [eventTimeLabel, setEventTimeLabel] = useState('6:00 AM Flag-off');
  const [slogan, setSlogan] = useState('WE RISE • WE RUN • WE RESIST');
  const [timeLeft, setTimeLeft] = useState(() => calculateTimeLeft(DEFAULT_EVENT_TARGET_DATE));

  useEffect(() => {
    document.title = 'Coming Soon | Anti-Drug Movement Mini-Marathon Run 2027 - Adoni';

    eventService
      .getConfig()
      .then((res) => {
        const cfg = res.data?.data;
        if (!cfg) return;
        const parsed = cfg.eventDate ? new Date(cfg.eventDate) : null;
        const isStaleDate =
          !parsed ||
          Number.isNaN(parsed.getTime()) ||
          parsed.getUTCFullYear() <= 2026 ||
          (parsed.getUTCFullYear() === 2027 && parsed.getUTCMonth() === 0 && parsed.getUTCDate() === 24);
        const resolvedDate = isStaleDate ? DEFAULT_EVENT_TARGET_DATE : cfg.eventDate;
        setTargetDate(resolvedDate);
        setDisplayDate(formatDisplayDate(resolvedDate));
        if (cfg.slogan && !/YOUR LIFE/i.test(cfg.slogan)) {
          setSlogan(cfg.slogan.replace(/\.\s*/g, ' • ').replace(/\s*•\s*$/, ''));
        }
        if (cfg.eventTime) {
          setEventTimeLabel(
            cfg.eventTime.toLowerCase().includes('flag')
              ? cfg.eventTime
              : `${cfg.eventTime.replace(/\s*onwards/i, '')} Flag-off`
          );
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const immediate = setTimeout(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 0);
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetDate));
    }, 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, [targetDate]);

  const formatUnit = (num) => String(num).padStart(2, '0');

  return (
    <div className="min-h-screen w-full bg-[#07162D] text-white selection:bg-[#F0441D] selection:text-white relative overflow-hidden flex flex-col justify-between font-sans">
      <div className="absolute top-[-15%] left-[20%] w-[500px] h-[500px] bg-[#F0441D]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[10%] w-[550px] h-[550px] bg-[#06B6D4]/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute top-[40%] left-[-10%] w-[400px] h-[400px] bg-[#FFD12D]/10 rounded-full blur-[120px] pointer-events-none" />

      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        {AMBIENT_PARTICLES.map((p) => (
          <span
            key={p.id}
            className="absolute rounded-full bg-[#FFD12D] animate-pulse"
            style={{
              left: p.left,
              top: p.top,
              opacity: p.opacity,
              width: `${p.size}px`,
              height: `${p.size}px`,
            }}
          />
        ))}
      </div>

      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-white/10 border border-white/20 p-2 flex items-center justify-center backdrop-blur-md shadow-lg">
            <Flame className="w-6 h-6 text-[#F0441D]" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-[#F0441D] block">
              CHINMAYA MISSION & CHYK
            </span>
            <span className="text-xs sm:text-sm font-extrabold text-white block">
              ADONI, ANDHRA PRADESH
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-16 text-center space-y-8 my-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F0441D]/20 border border-[#F0441D]/40 text-[#F0441D] text-xs font-black tracking-widest uppercase shadow-lg">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>{slogan}</span>
        </div>

        <div className="space-y-3">
          <h1 className="text-3xl sm:text-5xl md:text-6xl font-black font-heading tracking-tight leading-[1.1] text-white">
            ANTI-DRUG MOVEMENT <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F0441D] via-[#FFD12D] to-[#06B6D4] whitespace-nowrap inline-block">
              MINI&#8209;MARATHON RUN 2027
            </span>
          </h1>

          <p className="text-base sm:text-xl font-bold text-[#F6D9BA] max-w-2xl mx-auto pt-2">
            Something powerful is brewing in Adoni. The road is being prepared and registrations are opening soon.
          </p>
        </div>

        <div className="max-w-xl mx-auto p-4 sm:p-6 rounded-3xl bg-white/5 border border-white/15 backdrop-blur-xl shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs font-extrabold uppercase tracking-wider text-slate-300">
            <span className="flex items-center gap-1.5 text-[#06B6D4]">
              <Calendar className="w-4 h-4" />
              <span>{displayDate}</span>
            </span>
            <span className="flex items-center gap-1.5 text-[#FFD12D]">
              <Clock className="w-4 h-4" />
              <span>{eventTimeLabel}</span>
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 sm:gap-4">
            {[
              { label: 'Days', val: timeLeft.days, color: 'text-[#F0441D]' },
              { label: 'Hours', val: timeLeft.hours, color: 'text-[#FFD12D]' },
              { label: 'Minutes', val: timeLeft.minutes, color: 'text-[#06B6D4]' },
              { label: 'Seconds', val: timeLeft.seconds, color: 'text-emerald-400' },
            ].map((unit) => (
              <div
                key={unit.label}
                className="p-3 sm:p-4 rounded-2xl bg-black/40 border border-white/10 flex flex-col items-center justify-center shadow-inner"
              >
                <span className={`text-2xl sm:text-4xl font-black font-mono leading-none ${unit.color}`}>
                  {formatUnit(unit.val)}
                </span>
                <span className="text-[10px] sm:text-xs font-bold uppercase tracking-wider text-slate-400 mt-1">
                  {unit.label}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-center gap-2 text-xs font-semibold text-slate-300">
            <MapPin className="w-4 h-4 text-[#F0441D]" />
            <span>Starting from Municipal High School to Chinmaya Mission, Adoni</span>
          </div>
        </div>
      </main>

      <footer className="relative z-10 w-full py-5 text-center text-xs text-slate-400 border-t border-white/10">
        <p>
          An initiative by <strong>Chinmaya Mission, Adoni</strong> & <strong>Chinmaya Yuva Kendra, Adoni</strong>
        </p>
        <p className="text-[11px] text-slate-500 mt-0.5">
          © 2027 Anti-Drug Movement Mini-Marathon. All rights reserved.
        </p>
      </footer>
    </div>
  );
};

export default MarathonComingSoonPage;

