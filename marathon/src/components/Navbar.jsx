import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LeftLogo } from './common/LogoGroup';
import {
  Menu,
  X,
  LogOut,
  ChevronDown,
  User,
  Activity,
  MessageSquare,
  Film,
  HeartPulse,
  ArrowRight,
} from 'lucide-react';

export const Navbar = () => {
  const {
    normalUser,
    logoutUser,
    logout,
    isUserAuthenticated,
    openAuthModal,
  } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Your Thoughts', path: '/your-thoughts', isLive: true },
    { name: "FAQ's", path: '/faqs' },
    { name: 'Udaan', path: '/udaan', icon: 'udaan' },
    { name: 'Wellness Centers', path: '/wellness-centers', icon: 'wellness' },
  ];

  const handleRegisterClick = (e) => {
    if (e) e.preventDefault();
    if (!isUserAuthenticated) {
      openAuthModal('signup', '/register');
    } else {
      navigate('/register');
    }
  };

  const handleLogout = () => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
    if (logoutUser) logoutUser();
    else logout();
    navigate('/');
  };

  useEffect(() => {
    setUserDropdownOpen(false);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(event.target)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isActive = (path) => {
    if (path.startsWith('/#')) {
      return location.hash === path.substring(1);
    }
    if (path === '/about') {
      return ['/about', '/about-us', '/about-the-marathon', '/about-the-mini-marathon'].includes(location.pathname);
    }
    if (path === '/your-thoughts') {
      return ['/your-thoughts', '/story-board', '/storyboard'].includes(location.pathname);
    }
    if (path === '/udaan') {
      return location.pathname === '/udaan' || location.pathname === '/videos';
    }
    if (path === '/faqs') {
      return location.pathname === '/faqs' || location.pathname === '/faq';
    }
    if (path === '/wellness-centers') {
      return location.pathname === '/wellness-centers' || location.pathname === '/wellness';
    }
    return location.pathname === path;
  };

  const firstName = (normalUser?.fullName || normalUser?.full_name || '').trim().split(' ')[0] || 'Account';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 w-full bg-white text-[#1F2937] border-b border-slate-200 transition-colors duration-200">
      {/* SECTION A: TOP HEADER */}
      <div className="w-full max-w-[1440px] mx-auto px-3 sm:px-5 lg:px-8 h-[60px] lg:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-3 lg:gap-6">
        {/* LEFT SECTION: Chinmaya Mission Logo */}
        <div className="justify-self-start flex items-center shrink-0 min-w-0">
          <LeftLogo />
        </div>

        {/* CENTER SECTION: MINI-MARATHON 2027 / Anti-Drug Movement Run */}
        <Link
          to="/"
          className="justify-self-center flex items-center justify-center min-w-0 no-underline group"
          aria-label="Mini-Marathon 2027 Home"
        >
          <div className="flex flex-col items-center justify-center text-center min-w-0">
            <span className="font-heading font-extrabold text-[13px] sm:text-[16px] lg:text-[18px] xl:text-[21px] tracking-[0.03em] text-[#111827] leading-[1.1] whitespace-nowrap">
              MINI-MARATHON <span className="text-[#E84118]">2027</span>
            </span>
            <span className="flex items-center justify-center gap-2 mt-1 w-full">
              <span className="hidden sm:block flex-1 max-w-[36px] h-[1px] bg-[#C85A32]/70" aria-hidden="true" />
              <span className="text-[9.5px] sm:text-[10.5px] xl:text-[12px] italic font-medium text-[#2D2422] tracking-wide whitespace-nowrap leading-none">
                Anti-Drug Movement Run
              </span>
              <span className="hidden sm:block flex-1 max-w-[36px] h-[1px] bg-[#C85A32]/70" aria-hidden="true" />
            </span>
          </div>
        </Link>

        {/* RIGHT SECTION: REGISTER NOW | Sign In | Sign Up | Chyk */}
        <div className="justify-self-end flex items-center shrink-0">
          <div className="hidden lg:flex items-center gap-2 xl:gap-3">
            <button
              type="button"
              onClick={handleRegisterClick}
              className="px-3.5 xl:px-5 py-1.5 xl:py-2 rounded-full bg-[#E84118] hover:bg-[#D13610] text-white text-[11px] xl:text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors border border-[#E84118]"
            >
              <span>REGISTER NOW</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>

            {isUserAuthenticated && normalUser ? (
              <div className="relative" ref={userDropdownRef}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen((prev) => !prev)}
                  className="px-3 xl:px-3.5 py-1.5 rounded-full bg-white hover:bg-orange-50/70 border border-[#DFCBB2] hover:border-[#E84118] text-[#1F2937] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                >
                  <span className="w-5 h-5 rounded-full bg-[#E84118] text-white flex items-center justify-center text-[10px] font-bold">
                    {firstName.charAt(0).toUpperCase()}
                  </span>
                  <span className="max-w-[90px] truncate">{firstName}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50">
                    <div className="px-4 py-2 border-b border-slate-100">
                      <p className="text-xs font-bold text-[#111827] truncate">
                        {normalUser.fullName || normalUser.full_name}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {normalUser.email || normalUser.phone}
                      </p>
                    </div>
                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#1F2937] hover:bg-orange-50 hover:text-[#E84118] no-underline"
                    >
                      <User className="w-3.5 h-3.5" />
                      <span>My Profile</span>
                    </Link>
                    <Link
                      to="/my-activity"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-[#1F2937] hover:bg-orange-50 hover:text-[#E84118] no-underline"
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>My Activity &amp; Passes</span>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 text-left cursor-pointer border-t border-slate-100 mt-1 pt-2"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2.5 xl:gap-3.5">
                <Link
                  to="/login"
                  className="px-1.5 py-1 text-[12.5px] xl:text-[13.5px] font-medium text-[#1F2937] hover:text-[#E84118] transition-colors whitespace-nowrap no-underline"
                >
                  Sign In
                </Link>
                <span className="h-4 w-px bg-slate-200" aria-hidden="true" />
                <Link
                  to="/signup"
                  className="px-1.5 py-1 text-[12.5px] xl:text-[13.5px] font-medium text-[#1F2937] hover:text-[#E84118] transition-colors whitespace-nowrap no-underline"
                >
                  Sign Up
                </Link>
              </div>
            )}

            <span className="h-7 w-px bg-slate-200 mx-0.5 xl:mx-1.5" aria-hidden="true" />
          </div>

          <Link to="/" className="hidden lg:flex items-center shrink-0 no-underline" title="Chinmaya Yuva Kendra">
            <img
              src="/assets/logos/chyk-logo.png"
              alt="CHYK Logo"
              style={{ height: '30px', maxHeight: '30px', width: 'auto', objectFit: 'contain', display: 'block' }}
              className="shrink-0"
            />
          </Link>

          {/* Mobile / Tablet right logo & menu button */}
          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <img
              src="/assets/logos/chyk-logo.png"
              alt="CHYK Logo"
              style={{ height: '18px', maxHeight: '18px', width: 'auto', objectFit: 'contain', display: 'block' }}
              className="hidden sm:block shrink-0"
            />
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-xl border border-slate-200 bg-white text-[#1F2937] hover:border-[#E84118] hover:text-[#E84118] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* SECTION B (DESKTOP): MAIN NAVIGATION BAR */}
      <nav
        aria-label="Mini-Marathon Main Navigation"
        className="hidden lg:block w-full bg-white border-t border-slate-200/90 h-[46px]"
      >
        <div className="max-w-[1440px] mx-auto px-6 h-full flex items-center justify-center gap-7 xl:gap-10">
          {navLinks.map((link) => {
            const active = isActive(link.path);
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`relative h-full inline-flex items-center gap-1.5 text-[13.5px] xl:text-[14px] tracking-wide transition-colors whitespace-nowrap no-underline ${
                  active
                    ? 'text-[#E84118] font-semibold'
                    : 'text-[#1F2937] font-medium hover:text-[#E84118]'
                }`}
              >
                {link.icon === 'udaan' && (
                  <Film className="w-4 h-4 text-[#DF2B2B] shrink-0" />
                )}
                {link.icon === 'wellness' && (
                  <HeartPulse className="w-4 h-4 text-[#DB2777] shrink-0" />
                )}
                <span>{link.name}</span>
                {link.isLive && (
                  <span className="ml-1 px-1.5 py-[2px] rounded bg-[#EC5B4E] text-white text-[9px] font-extrabold uppercase tracking-wider leading-none">
                    LIVE
                  </span>
                )}
                {active && (
                  <span
                    className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-[#E84118] rounded-t-full"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* MOBILE / TABLET SECONDARY BAR: Always keep Register Now, Sign In, Sign Up accessible */}
      <div className="lg:hidden w-full bg-white border-t border-slate-200/80 h-[44px] px-2 sm:px-4 flex items-center justify-center gap-1.5 sm:gap-2.5 overflow-x-auto">
        <button
          type="button"
          onClick={handleRegisterClick}
          className="px-3 sm:px-4 py-1.5 rounded-full bg-[#E84118] hover:bg-[#D13610] text-white text-[10.5px] sm:text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0"
        >
          <span>REGISTER NOW</span>
          <ArrowRight className="w-3 h-3 stroke-[2.5]" />
        </button>

        {isUserAuthenticated && normalUser ? (
          <>
            <Link
              to="/profile"
              className="px-3 py-1 rounded-full bg-white border border-[#DFCBB2] text-[#1F2937] text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap no-underline shrink-0"
            >
              <User className="w-3 h-3 text-[#E84118]" />
              <span className="max-w-[85px] truncate">{firstName}</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="px-3 py-1 rounded-full bg-[#FCECE9] border border-[#F3C5BC] text-[#1F2937] text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap cursor-pointer shrink-0"
            >
              <LogOut className="w-3 h-3 text-[#E84118]" />
              <span>Sign Out</span>
            </button>
          </>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <Link
              to="/login"
              className="px-1.5 py-1 text-[11.5px] sm:text-xs font-medium text-[#1F2937] hover:text-[#E84118] whitespace-nowrap no-underline"
            >
              Sign In
            </Link>
            <span className="h-3.5 w-px bg-slate-200" aria-hidden="true" />
            <Link
              to="/signup"
              className="px-1.5 py-1 text-[11.5px] sm:text-xs font-medium text-[#1F2937] hover:text-[#E84118] whitespace-nowrap no-underline"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>

      {/* MOBILE / TABLET DRAWER MENU */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-slate-200 shadow-xl px-4 py-4 space-y-3 max-h-[calc(100vh-104px)] overflow-y-auto">
          <nav className="flex flex-col space-y-1" aria-label="Mobile Navigation">
            {navLinks.map((link) => {
              const active = isActive(link.path);
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-sm no-underline transition-colors ${
                    active
                      ? 'bg-[#FCECE9] text-[#E84118] font-bold'
                      : 'text-[#1F2937] font-medium hover:bg-slate-50'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    {link.icon === 'udaan' && <Film className="w-4 h-4 text-[#DF2B2B]" />}
                    {link.icon === 'wellness' && <HeartPulse className="w-4 h-4 text-[#DB2777]" />}
                    {link.isLive && <MessageSquare className="w-4 h-4 text-[#E84118]" />}
                    <span>{link.name}</span>
                  </span>
                  {link.isLive && (
                    <span className="px-2 py-0.5 rounded bg-[#EC5B4E] text-white text-[10px] font-extrabold uppercase tracking-wider">
                      LIVE
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {isUserAuthenticated && (
            <div className="pt-2 border-t border-slate-200 grid grid-cols-2 gap-2">
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#1F2937] no-underline"
              >
                <User className="w-3.5 h-3.5 text-[#E84118]" />
                <span>My Profile</span>
              </Link>
              <Link
                to="/my-activity"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center gap-1.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-[#1F2937] no-underline"
              >
                <Activity className="w-3.5 h-3.5 text-[#E84118]" />
                <span>My Activity</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};

export default Navbar;
