import React from 'react';

/**
 * Vector emblem matching the Mini-Marathon 2027 center header badge:
 * Golden laurel wreath, orange-gold runner silhouette, and crimson base ribbons.
 */
export const MarathonEmblem = ({ className = 'w-11 h-11' }) => (
  <svg
    viewBox="0 0 80 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Left laurel wreath arc */}
    <g fill="#E59B23">
      <ellipse cx="14" cy="40" rx="5.5" ry="2.4" transform="rotate(35 14 40)" />
      <ellipse cx="10.5" cy="33" rx="5.5" ry="2.4" transform="rotate(20 10.5 33)" />
      <ellipse cx="10" cy="25.5" rx="5.5" ry="2.4" transform="rotate(5 10 25.5)" />
      <ellipse cx="12" cy="18.5" rx="5.2" ry="2.2" transform="rotate(-12 12 18.5)" />
      <ellipse cx="16.5" cy="12.5" rx="4.8" ry="2.1" transform="rotate(-28 16.5 12.5)" />
      <ellipse cx="22.5" cy="8.5" rx="4.3" ry="2" transform="rotate(-45 22.5 8.5)" />
      <ellipse cx="18.5" cy="46.5" rx="5.5" ry="2.3" transform="rotate(48 18.5 46.5)" />
      <path d="M22 50C12 42 8 28 14 14" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </g>

    {/* Right laurel wreath arc */}
    <g fill="#E59B23">
      <ellipse cx="66" cy="40" rx="5.5" ry="2.4" transform="rotate(-35 66 40)" />
      <ellipse cx="69.5" cy="33" rx="5.5" ry="2.4" transform="rotate(-20 69.5 33)" />
      <ellipse cx="70" cy="25.5" rx="5.5" ry="2.4" transform="rotate(-5 70 25.5)" />
      <ellipse cx="68" cy="18.5" rx="5.2" ry="2.2" transform="rotate(12 68 18.5)" />
      <ellipse cx="63.5" cy="12.5" rx="4.8" ry="2.1" transform="rotate(28 63.5 12.5)" />
      <ellipse cx="57.5" cy="8.5" rx="4.3" ry="2" transform="rotate(45 57.5 8.5)" />
      <ellipse cx="61.5" cy="46.5" rx="5.5" ry="2.3" transform="rotate(-48 61.5 46.5)" />
      <path d="M58 50C68 42 72 28 66 14" stroke="#D97706" strokeWidth="1.8" strokeLinecap="round" fill="none" />
    </g>

    {/* Runner silhouette */}
    <circle cx="43.5" cy="14" r="4.8" fill="#EB6B1F" />
    <path
      d="M40.5 21.5L32.5 25L27.5 22.5C26.2 21.8 25 22.5 25.4 23.8L30.5 28.8L37.5 26.8L35 36.2L26.5 44.5L23 50.8C22.4 52 23.6 52.8 24.8 52L33.5 45.8L40 39.2L44.2 46.2L47.5 55.2C48 56.5 49.6 56.2 49.8 54.8L48.5 44.5L42.8 35.8L45 27.5L51.8 30.8L56.5 27.2C57.5 26.4 56.8 25 55.5 25.2L50.8 26.8L43.5 21.2C42.5 20.6 41.5 20.8 40.5 21.5Z"
      fill="url(#runnerGrad)"
    />

    {/* Sweeping red-orange track ribbons at base */}
    <path
      d="M11 61C22 50 40 49 69 57.5C50 53.5 29 55 15 64.5L11 61Z"
      fill="#DE2E1B"
    />
    <path
      d="M21 65.5C33 58 49 57.5 67 63.5C50 61.2 34 62.5 24 68L21 65.5Z"
      fill="#F04A24"
    />

    <defs>
      <linearGradient id="runnerGrad" x1="25" y1="14" x2="55" y2="56" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F7A71C" />
        <stop offset="100%" stopColor="#EA461B" />
      </linearGradient>
    </defs>
  </svg>
);

export default MarathonEmblem;
