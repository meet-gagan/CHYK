import React, { useState } from 'react';
import { Calendar, Lock, ChevronDown, ChevronUp } from 'lucide-react';

export const MAGHA_MASAM_DATE_LABEL = '7 February – 8 March 2027';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const MONTHS_2027 = [
  {
    name: 'February 2027',
    year: 2027,
    monthIndex: 1,
    highlightStart: 7,
    highlightEnd: 28,
  },
  {
    name: 'March 2027',
    year: 2027,
    monthIndex: 2,
    highlightStart: 1,
    highlightEnd: 8,
  },
];

function buildMonthCells(year, monthIndex) {
  const firstDayOfWeek = new Date(year, monthIndex, 1).getDay();
  const totalDays = new Date(year, monthIndex + 1, 0).getDate();
  const cells = [];

  for (let i = 0; i < firstDayOfWeek; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= totalDays; day += 1) {
    cells.push(day);
  }
  return cells;
}

/**
 * Displays the locked 7 February – 8 March 2027 Magha Masam schedule and expands
 * a read-only calendar highlighting all 30 seva dates on click.
 */
export function MaghaMasamDateSchedule() {
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);

  return (
    <div className="space-y-2 sm:col-span-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
        Seva Date <span className="text-red-500">*</span>
      </label>

      <button
        type="button"
        onClick={() => setIsCalendarOpen((prev) => !prev)}
        aria-expanded={isCalendarOpen}
        className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-orange-50/70 border border-orange-300 rounded-xl hover:bg-orange-50 focus:outline-none focus:ring-2 focus:ring-[var(--orange)] transition-all cursor-pointer relative flex items-center justify-between gap-2 text-left"
      >
        <Calendar className="w-4 h-4 text-[var(--orange)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        <span className="font-bold text-[#0A192F] truncate">
          {MAGHA_MASAM_DATE_LABEL}
        </span>
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white border border-orange-200 text-[11px] font-bold text-[var(--orange)] shrink-0">
          <Lock className="w-3 h-3" />
          <span>{isCalendarOpen ? 'Hide Dates' : 'View Dates'}</span>
          {isCalendarOpen ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </span>
      </button>

      <p className="text-[11px] text-slate-500 font-medium">
        Fixed 30-day Magha Masam schedule (7 February to 8 March 2027). Click above to view highlighted dates — dates cannot be changed or selected individually.
      </p>

      {isCalendarOpen && (
        <div className="mt-2 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-orange-50/60 via-white to-amber-50/40 border border-orange-200 shadow-md space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-orange-100">
            <div>
              <h4 className="text-xs sm:text-sm font-extrabold text-[#0A192F] uppercase tracking-wide">
                Magha Masam Poojalu Dates (30 Days)
              </h4>
              <p className="text-[11px] text-slate-600 font-medium">
                Highlighted: 7 February – 8 March 2027 (Display only — selection disabled)
              </p>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-100 text-[#9A3412] text-[10px] font-extrabold uppercase tracking-wider border border-orange-200">
              <Lock className="w-3 h-3" />
              Fixed Schedule
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {MONTHS_2027.map((month) => {
              const cells = buildMonthCells(month.year, month.monthIndex);

              return (
                <div
                  key={month.name}
                  className="bg-white rounded-xl border border-slate-200 p-3.5 shadow-xs space-y-2.5"
                >
                  <div className="text-center font-heading font-bold text-sm text-[#0A192F] pb-1.5 border-b border-slate-100">
                    {month.name}
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                    {WEEKDAYS.map((wd) => (
                      <span
                        key={wd}
                        className="text-[10px] font-bold uppercase text-slate-400 py-1"
                      >
                        {wd}
                      </span>
                    ))}

                    {cells.map((day, idx) => {
                      if (day === null) {
                        return <span key={`empty-${idx}`} className="h-7" />;
                      }

                      const isHighlighted =
                        day >= month.highlightStart && day <= month.highlightEnd;
                      const isBoundary =
                        (month.monthIndex === 1 && day === 7) ||
                        (month.monthIndex === 2 && day === 8);

                      return (
                        <button
                          key={day}
                          type="button"
                          disabled
                          aria-disabled="true"
                          tabIndex={-1}
                          title={
                            isHighlighted
                              ? `${day} ${month.name} — Included in 30-Day Seva (Non-selectable)`
                              : `${day} ${month.name} — Unavailable`
                          }
                          className={`h-7 w-full rounded-lg text-[11px] flex items-center justify-center select-none cursor-not-allowed ${
                            isBoundary
                              ? 'bg-[var(--orange)] text-white font-black ring-2 ring-orange-300 shadow-xs'
                              : isHighlighted
                              ? 'bg-orange-100 text-[#9A3412] font-bold border border-orange-200/80'
                              : 'text-slate-300 bg-slate-50/50 font-medium'
                          }`}
                        >
                          {day}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-slate-600">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-[var(--orange)] inline-block" />
                <span>Start (7 Feb) &amp; End (8 Mar)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-orange-100 border border-orange-200 inline-block" />
                <span>30-Day Pooja Period</span>
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsCalendarOpen(false)}
              className="px-3 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-bold text-[11px] cursor-pointer transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default MaghaMasamDateSchedule;
