import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { footerService } from '../services/api';
import { MapPin, Phone, Mail, Globe, MessageSquare } from 'lucide-react';

const MAIN_SITE_URL = import.meta.env.VITE_MAIN_SITE_URL || 'https://chinmayamissionadoni.org';

// Official Platform Social Media Logos
const YouTubeIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const InstagramIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const WhatsAppIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.979-.276-.1-.476-.15-.677.15-.2.3-.777.979-.953 1.18-.175.2-.351.226-.652.075-.3-.15-1.27-.468-2.42-1.493-.894-.798-1.498-1.784-1.674-2.085-.175-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.2-.301.3-.502.101-.2.05-.376-.025-.526-.075-.15-.677-1.631-.928-2.235-.245-.589-.494-.509-.677-.518-.176-.01-.376-.01-.577-.01-.2 0-.527.075-.803.376-.276.301-1.053 1.029-1.053 2.511 0 1.482 1.079 2.912 1.23 3.113.15.2 2.122 3.24 5.141 4.544.718.31 1.279.496 1.716.635.722.23 1.379.197 1.9-.12.58-.352 1.78-1.029 2.031-2.023.251-.994.251-1.846.176-2.024-.075-.177-.276-.277-.577-.428zM12.04 2C6.516 2 2.026 6.49 2.026 12.015c0 1.91.536 3.693 1.464 5.223L2 22.026l4.929-1.45a9.98 9.98 0 0 0 5.111 1.439h.004c5.523 0 10.014-4.49 10.014-10.015C22.058 6.49 17.564 2 12.04 2zm0 18.293h-.003a8.28 8.28 0 0 1-4.225-1.155l-.303-.18-3.14.924.939-3.06-.197-.314a8.27 8.27 0 0 1-1.27-4.493c0-4.57 3.72-8.29 8.296-8.29 2.215 0 4.298.864 5.864 2.43 1.567 1.567 2.43 3.65 2.43 5.865 0 4.572-3.72 8.273-8.496 8.273z" />
  </svg>
);

const FacebookIcon = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const SOCIAL_META = {
  youtube: {
    icon: YouTubeIcon,
    hoverBg: 'hover:bg-[#FF0000] hover:border-[#FF0000]',
  },
  instagram: {
    icon: InstagramIcon,
    hoverBg: 'hover:bg-gradient-to-tr hover:from-[#F58529] hover:via-[#DD2A7B] hover:to-[#8134AF] hover:border-transparent',
  },
  whatsapp: {
    icon: WhatsAppIcon,
    hoverBg: 'hover:bg-[#25D366] hover:border-[#25D366]',
  },
  facebook: {
    icon: FacebookIcon,
    hoverBg: 'hover:bg-[#1877F2] hover:border-[#1877F2]',
  },
};

export const MARATHON_FALLBACK_FOOTER = {
  website: 'marathon',
  isEnabled: true,
  disabledMessage: '',
  quickNavigation: {
    heading: 'QUICK NAVIGATION',
    links: [
      { label: 'Home', url: '/', openInNewTab: false, enabled: true, displayOrder: 1 },
      { label: 'FAQs', url: '/faqs', openInNewTab: false, enabled: true, displayOrder: 2 },
      { label: 'Your Thoughts & Stories', url: '/your-thoughts', openInNewTab: false, enabled: true, displayOrder: 3 },
      {
        label: 'Chinmaya Mission Site',
        url: MAIN_SITE_URL,
        openInNewTab: true,
        enabled: true,
        displayOrder: 4,
      },
    ],
  },
  contact: {
    heading: 'LOCATION & CONTACT',
    address: {
      line1: 'Chinmaya Cultural Complex,',
      line2: 'Near Arts College Road,',
      city: 'Adoni',
      pincode: '518301.',
      state: 'Andhra Pradesh',
      country: 'India',
    },
    phoneNumbers: ['+91 8825611612', '+91 8111869368'],
    emails: ['contact@chinmayamissionadoni.org'],
    googleMapsUrl: '',
    whatsappNumber: '',
    websiteUrl: '',
  },
  connectWithUs: {
    heading: 'CONNECT WITH US',
    description:
      'Follow our movement updates, announcements, mini-marathon media, and community stories.',
    socialLinks: [
      {
        platform: 'YouTube',
        label: 'YouTube',
        url: 'https://www.youtube.com/@ChinmayaMissionAdoni',
        enabled: true,
      },
      {
        platform: 'Instagram',
        label: 'Instagram',
        url: 'https://www.instagram.com/chykadoni?avpt=ZDNlZDc0MzIxNw==',
        enabled: true,
      },
      {
        platform: 'WhatsApp',
        label: 'WhatsApp Community',
        url: 'https://chat.whatsapp.com/Hd0DpUk36qSGIQ6UTULvke?mode=hq2tcli',
        enabled: true,
      },
      {
        platform: 'Facebook',
        label: 'Facebook',
        url: 'https://www.facebook.com/share/1CLMkw18LN/?mibextid=wwXIfr',
        enabled: true,
      },
    ],
  },
  initiativeBy: {
    heading: 'AN INITIATIVE BY',
    text: 'CHINMAYA YUVA KENDRA, ADONI',
  },
  bottomFooter: {
    copyrightText: 'Copyright © Chinmaya Yuva Kendra Adoni | All Rights Reserved',
    privacyPolicy: { label: 'Privacy Policy', url: '/privacy' },
    termsConditions: { label: 'Terms & Conditions', url: '/terms' },
  },
  appearance: {
    backgroundColor: '#0B2340',
    textColor: '#CBD5E1',
    headingColor: '#FFC107',
    accentColor: '#F4511E',
    dividerColor: 'rgba(255, 255, 255, 0.1)',
    cardBackgroundColor: 'rgba(255, 255, 255, 0.05)',
    cardBorderColor: 'rgba(255, 255, 255, 0.1)',
  },
};

function normalizeMarathonFooter(rawData) {
  if (!rawData || typeof rawData !== 'object') return MARATHON_FALLBACK_FOOTER;

  // Guard against un-migrated legacy single-DB documents that carried Chinmaya-only links
  const isLegacyUnscoped = !rawData.website;
  if (isLegacyUnscoped) {
    const legacyFilteredLinks = Array.isArray(rawData.quickNavigation?.links)
      ? rawData.quickNavigation.links.filter((l) => {
          const url = (l?.url || '').toLowerCase();
          return (
            l?.label &&
            !url.includes('/what-we-do') &&
            !url.includes('/chinmaya-mission-adoni') &&
            !url.includes('/activities') &&
            !url.includes('/lets-connect') &&
            !url.includes('/sanjeevaraya') &&
            !url.includes('/ssmt') &&
            !url.includes('/sswt')
          );
        })
      : [];

    return {
      ...MARATHON_FALLBACK_FOOTER,
      isEnabled: rawData.isEnabled ?? true,
      disabledMessage: rawData.disabledMessage ?? '',
      quickNavigation: {
        ...MARATHON_FALLBACK_FOOTER.quickNavigation,
        ...rawData.quickNavigation,
        links: legacyFilteredLinks.length > 0 ? legacyFilteredLinks : MARATHON_FALLBACK_FOOTER.quickNavigation.links,
      },
      contact: rawData.contact
        ? {
            ...MARATHON_FALLBACK_FOOTER.contact,
            ...rawData.contact,
            heading: rawData.contact.heading || 'LOCATION & CONTACT',
            address: {
              ...MARATHON_FALLBACK_FOOTER.contact.address,
              ...rawData.contact.address,
            },
          }
        : MARATHON_FALLBACK_FOOTER.contact,
      bottomFooter: {
        ...MARATHON_FALLBACK_FOOTER.bottomFooter,
        ...rawData.bottomFooter,
        privacyPolicy: {
          ...MARATHON_FALLBACK_FOOTER.bottomFooter.privacyPolicy,
          ...rawData.bottomFooter?.privacyPolicy,
        },
        termsConditions: {
          ...MARATHON_FALLBACK_FOOTER.bottomFooter.termsConditions,
          ...rawData.bottomFooter?.termsConditions,
        },
      },
      appearance: {
        ...MARATHON_FALLBACK_FOOTER.appearance,
        ...rawData.appearance,
      },
    };
  }

  return {
    ...MARATHON_FALLBACK_FOOTER,
    ...rawData,
    quickNavigation: {
      ...MARATHON_FALLBACK_FOOTER.quickNavigation,
      ...rawData.quickNavigation,
      links: Array.isArray(rawData.quickNavigation?.links)
        ? rawData.quickNavigation.links
        : MARATHON_FALLBACK_FOOTER.quickNavigation.links,
    },
    contact: {
      ...MARATHON_FALLBACK_FOOTER.contact,
      ...rawData.contact,
      address: {
        ...MARATHON_FALLBACK_FOOTER.contact.address,
        ...rawData.contact?.address,
      },
      phoneNumbers: Array.isArray(rawData.contact?.phoneNumbers)
        ? rawData.contact.phoneNumbers
        : MARATHON_FALLBACK_FOOTER.contact.phoneNumbers,
      emails: Array.isArray(rawData.contact?.emails)
        ? rawData.contact.emails
        : MARATHON_FALLBACK_FOOTER.contact.emails,
    },
    connectWithUs: {
      ...MARATHON_FALLBACK_FOOTER.connectWithUs,
      ...rawData.connectWithUs,
      socialLinks: Array.isArray(rawData.connectWithUs?.socialLinks)
        ? rawData.connectWithUs.socialLinks
        : MARATHON_FALLBACK_FOOTER.connectWithUs.socialLinks,
    },
    initiativeBy: {
      ...MARATHON_FALLBACK_FOOTER.initiativeBy,
      ...rawData.initiativeBy,
    },
    bottomFooter: {
      ...MARATHON_FALLBACK_FOOTER.bottomFooter,
      ...rawData.bottomFooter,
      privacyPolicy: {
        ...MARATHON_FALLBACK_FOOTER.bottomFooter.privacyPolicy,
        ...rawData.bottomFooter?.privacyPolicy,
      },
      termsConditions: {
        ...MARATHON_FALLBACK_FOOTER.bottomFooter.termsConditions,
        ...rawData.bottomFooter?.termsConditions,
      },
    },
    appearance: {
      ...MARATHON_FALLBACK_FOOTER.appearance,
      ...rawData.appearance,
    },
  };
}

export const Footer = ({ overrideData = null }) => {
  const [footerData, setFooterData] = useState(() => {
    if (overrideData) return normalizeMarathonFooter(overrideData);
    try {
      localStorage.removeItem('cached_footer_data');
      const cached = localStorage.getItem('cached_marathon_footer_data_v2');
      return cached ? normalizeMarathonFooter(JSON.parse(cached)) : MARATHON_FALLBACK_FOOTER;
    } catch {
      return MARATHON_FALLBACK_FOOTER;
    }
  });

  const loadFooter = () => {
    if (overrideData) {
      setFooterData(normalizeMarathonFooter(overrideData));
      return;
    }

    footerService
      .getPublicFooter('marathon')
      .then((res) => {
        if (res.data?.success && res.data?.data) {
          const normalized = normalizeMarathonFooter(res.data.data);
          setFooterData(normalized);
          try {
            localStorage.setItem('cached_marathon_footer_data_v2', JSON.stringify(normalized));
          } catch {}
        }
      })
      .catch(() => {
        // keep fallback or existing state
      });
  };

  useEffect(() => {
    loadFooter();

    const handleCmsUpdate = (e) => {
      if (e.type === 'storage' && e.key && e.key !== 'cms_last_updated') return;
      if (e.type === 'visibilitychange' && document.visibilityState !== 'visible') return;
      loadFooter();
    };

    window.addEventListener('cms_updated', handleCmsUpdate);
    window.addEventListener('storage', handleCmsUpdate);
    window.addEventListener('focus', handleCmsUpdate);
    document.addEventListener('visibilitychange', handleCmsUpdate);

    return () => {
      window.removeEventListener('cms_updated', handleCmsUpdate);
      window.removeEventListener('storage', handleCmsUpdate);
      window.removeEventListener('focus', handleCmsUpdate);
      document.removeEventListener('visibilitychange', handleCmsUpdate);
    };
  }, [overrideData]);

  if (footerData.isEnabled === false) {
    if (footerData.disabledMessage) {
      return (
        <footer className="bg-[var(--bg-dark-section)] text-slate-400 py-6 px-4 text-center text-xs font-semibold border-t border-[var(--border-color)]">
          <p>{footerData.disabledMessage}</p>
        </footer>
      );
    }
    return null;
  }

  const {
    quickNavigation = MARATHON_FALLBACK_FOOTER.quickNavigation,
    contact = MARATHON_FALLBACK_FOOTER.contact,
    connectWithUs = MARATHON_FALLBACK_FOOTER.connectWithUs,
    initiativeBy = MARATHON_FALLBACK_FOOTER.initiativeBy,
    bottomFooter = MARATHON_FALLBACK_FOOTER.bottomFooter,
    appearance = MARATHON_FALLBACK_FOOTER.appearance,
  } = footerData;

  const navLinks = (quickNavigation.links || [])
    .filter((link) => link && link.enabled !== false && link.label)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const contactHeading =
    !contact.heading || contact.heading === 'EVENT LOCATION & CONTACT'
      ? 'LOCATION & CONTACT'
      : contact.heading;

  const address = contact.address || {};
  const cityPin = [
    (address.city || '').trim(),
    (address.pincode || '').trim(),
  ]
    .filter(Boolean)
    .join(' - ');

  const addressLines = [
    address.line1?.trim(),
    address.line2?.trim(),
    cityPin || null,
  ].filter(Boolean);

  if (addressLines.length === 0) {
    addressLines.push('Chinmaya Cultural Complex,', 'Near Arts College Road,', 'Adoni - 518301.');
  }

  const phonesToDisplay = (contact.phoneNumbers || [])
    .map((p) => (typeof p === 'string' ? p.trim() : ''))
    .filter(Boolean);

  const emailsToDisplay = (contact.emails || [])
    .map((em) => (typeof em === 'string' ? em.trim() : ''))
    .filter(Boolean);

  const socialItems = (connectWithUs?.socialLinks || []).filter(
    (s) => s && s.enabled !== false && s.url?.trim()
  );

  const footerStyle = {
    backgroundColor: appearance?.backgroundColor || '#0B2340',
    color: appearance?.textColor || '#CBD5E1',
    borderColor: appearance?.dividerColor || 'rgba(255, 255, 255, 0.1)',
  };

  const headingStyle = {
    color: appearance?.headingColor || '#FFC107',
  };

  const accentStyle = {
    color: appearance?.accentColor || '#F4511E',
  };

  return (
    <footer
      style={footerStyle}
      className="border-t pt-8 pb-6 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10 mb-6">
          
          <div className="space-y-3">
            <h4
              style={headingStyle}
              className="text-xs sm:text-sm font-extrabold tracking-wider uppercase font-heading"
            >
              {quickNavigation.heading || 'QUICK NAVIGATION'}
            </h4>
            <ul className="space-y-2 text-xs font-semibold list-none p-0">
              {navLinks.map((link, idx) => {
                const isLocalUrl = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|\?|#|$)/i.test(link.url || '');
                const isOnLocalhost =
                  typeof window !== 'undefined' &&
                  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
                const hasValidUrl =
                  Boolean(link.url) &&
                  !link.url.includes('localhost:5176') &&
                  (!isLocalUrl || isOnLocalhost);
                const resolvedUrl = hasValidUrl
                  ? link.url
                  : link.label?.toLowerCase().includes('chinmaya mission') ||
                    link.label?.toLowerCase().includes('main mission')
                  ? MAIN_SITE_URL
                  : '/';
                const isExternal = resolvedUrl.startsWith('http');
                const isHighlight =
                  resolvedUrl === '/register' || link.label?.toLowerCase().includes('marathon');

                return (
                  <li key={idx}>
                    {isExternal ? (
                      <a
                        href={resolvedUrl}
                        target={link.openInNewTab ? '_blank' : '_self'}
                        rel="noopener noreferrer"
                        className="hover:underline transition-colors text-decoration-none"
                        style={isHighlight ? accentStyle : undefined}
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        to={resolvedUrl || '/'}
                        target={link.openInNewTab ? '_blank' : '_self'}
                        rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                        onClick={() => {
                          if (!link.openInNewTab) {
                            window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
                          }
                        }}
                        className={`transition-colors text-decoration-none ${
                          isHighlight ? 'font-extrabold hover:underline' : 'hover:text-white'
                        }`}
                        style={isHighlight ? accentStyle : undefined}
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="space-y-3">
            <h4
              style={headingStyle}
              className="text-xs sm:text-sm font-extrabold tracking-wider uppercase font-heading"
            >
              {contactHeading}
            </h4>
            <div className="space-y-2.5 text-xs opacity-90">
              <div className="flex items-start gap-2 leading-relaxed">
                <MapPin style={accentStyle} className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  {addressLines.map((line, idx) => (
                    <p key={idx} className="m-0 leading-normal">{line}</p>
                  ))}
                </div>
              </div>

              {phonesToDisplay.length > 0 && (
                <div className="flex items-start gap-2">
                  <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
                    {phonesToDisplay.map((phone, idx) => {
                      const telDigits = phone.replace(/[^\d+]/g, '');
                      return telDigits ? (
                        <a
                          key={idx}
                          href={`tel:${telDigits}`}
                          className="hover:text-white transition-colors text-decoration-none font-medium"
                        >
                          {phone}
                        </a>
                      ) : (
                        <span key={idx}>{phone}</span>
                      );
                    })}
                  </div>
                </div>
              )}

              {emailsToDisplay.length > 0 && (
                <p className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span>{emailsToDisplay.join(', ')}</span>
                </p>
              )}

              <div className="flex flex-wrap gap-2 pt-2">
                {contact.googleMapsUrl && (
                  <a
                    href={contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-white hover:bg-white/20 text-decoration-none"
                  >
                    <Globe className="w-3 h-3 text-cyan-400" />
                    <span>View Map</span>
                  </a>
                )}
                {contact.whatsappNumber && (
                  <a
                    href={`https://wa.me/${contact.whatsappNumber.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[10px] font-bold text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30 text-decoration-none"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <h4
              style={headingStyle}
              className="text-xs sm:text-sm font-extrabold tracking-wider uppercase font-heading"
            >
              {connectWithUs?.heading || 'CONNECT WITH US'}
            </h4>
            {connectWithUs?.description && (
              <p className="text-xs text-slate-300 font-medium leading-relaxed">
                {connectWithUs.description}
              </p>
            )}
            {socialItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {socialItems.map((item, idx) => {
                  const key = (item.platform || item.label || '').toLowerCase().trim();
                  const meta =
                    SOCIAL_META[key] ||
                    (key.includes('youtube')
                      ? SOCIAL_META.youtube
                      : key.includes('insta')
                      ? SOCIAL_META.instagram
                      : key.includes('whats')
                      ? SOCIAL_META.whatsapp
                      : key.includes('face')
                      ? SOCIAL_META.facebook
                      : null);
                  const Icon = meta?.icon || Globe;
                  const hoverBg = meta?.hoverBg || 'hover:bg-white/20';
                  const ariaLabel = item.label || item.platform || 'Social link';

                  return (
                    <a
                      key={item._id || `${key}-${idx}`}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={ariaLabel}
                      title={ariaLabel}
                      className={`group w-10 h-10 rounded-xl bg-white/10 text-slate-200 border border-white/15 flex items-center justify-center transition-all duration-300 hover:scale-110 hover:shadow-lg ${hoverBg} focus:outline-none focus:ring-2 focus:ring-[var(--orange)] focus:ring-offset-2 focus:ring-offset-[#0B2340]`}
                    >
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:scale-110" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h4
              style={headingStyle}
              className="text-xs sm:text-sm font-extrabold tracking-wider uppercase font-heading"
            >
              {initiativeBy?.heading || 'AN INITIATIVE BY'}
            </h4>
            {initiativeBy?.text && (
              <p className="text-white font-extrabold text-xs sm:text-sm leading-snug tracking-wider uppercase">
                {initiativeBy.text}
              </p>
            )}
          </div>

        </div>

        <div
          style={{ borderColor: appearance?.dividerColor || 'rgba(255, 255, 255, 0.1)' }}
          className="pt-5 border-t flex flex-col sm:flex-row items-center justify-between text-xs opacity-75 gap-3"
        >
          <p>
            {bottomFooter.copyrightText || 'Copyright © Chinmaya Yuva Kendra Adoni | All Rights Reserved'}
          </p>
          <div className="flex items-center gap-3">
            {bottomFooter.termsConditions?.url && (
              <Link to={bottomFooter.termsConditions.url} className="hover:text-white text-decoration-none">
                {bottomFooter.termsConditions.label || 'Terms & Conditions'}
              </Link>
            )}
            {bottomFooter.termsConditions?.url && bottomFooter.privacyPolicy?.url && <span>|</span>}
            {bottomFooter.privacyPolicy?.url && (
              <Link to={bottomFooter.privacyPolicy.url} className="hover:text-white text-decoration-none">
                {bottomFooter.privacyPolicy.label || 'Privacy Policy'}
              </Link>
            )}
          </div>
        </div>

      </div>
    </footer>
  );
};

export default Footer;
