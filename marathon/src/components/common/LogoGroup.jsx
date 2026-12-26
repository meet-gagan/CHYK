import React from 'react';
import { Link } from 'react-router-dom';

const LOGO_1 = '/assets/logos/logo-1.png';

export const LeftLogo = ({ className = '' }) => {
  return (
    <Link
      to="/"
      className={`flex items-center group text-decoration-none focus:outline-none ${className}`}
      aria-label="Chinmaya Mission, Adoni"
    >
      <img
        src={LOGO_1}
        alt="Chinmaya Mission, Adoni"
        loading="eager"
        decoding="async"
        style={{ height: '42px', maxHeight: '42px', width: 'auto', objectFit: 'contain', display: 'block' }}
        className="transition-transform duration-300 group-hover:scale-105 filter drop-shadow-sm shrink-0"
        onError={(e) => {
          e.target.onerror = null;
          e.target.style.display = 'none';
        }}
      />
    </Link>
  );
};

export const LogoGroup = LeftLogo;

export default LogoGroup;

