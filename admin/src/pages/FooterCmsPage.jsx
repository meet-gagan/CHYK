import React, { useState, useEffect } from 'react';
import { adminFooterService } from '../services/adminApi';
import {
  Save,
  RotateCcw,
  Eye,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ChevronRight,
  CheckCircle,
  AlertCircle,
  Settings,
  Link as LinkIcon,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
  Globe,
  Power,
  Share2,
  Award,
  Palette,
  MessageSquare,
} from 'lucide-react';

const DEFAULT_FOOTERS = {
  chinmaya: {
    website: 'chinmaya',
    isEnabled: true,
    disabledMessage: '',
    quickNavigation: {
      heading: 'QUICK NAVIGATION',
      links: [
        { label: 'Home', url: '/', openInNewTab: false, enabled: true, displayOrder: 1 },
        { label: 'About Us', url: '/chinmaya-mission-adoni', openInNewTab: false, enabled: true, displayOrder: 2 },
        { label: 'Activities', url: '/activities', openInNewTab: false, enabled: true, displayOrder: 3 },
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
        'Stay connected with Chinmaya Mission, Adoni. Follow our official channels for daily updates, satsangs, and youth programs.',
      socialLinks: [
        { platform: 'YouTube', label: 'YouTube', url: 'https://www.youtube.com/@ChinmayaMissionAdoni', enabled: true },
        { platform: 'Instagram', label: 'Instagram', url: 'https://www.instagram.com/chinmayamission_adoni?srtk=ZDNlZDc0MzIxNw==', enabled: true },
        { platform: 'WhatsApp', label: 'WhatsApp Community', url: 'https://chat.whatsapp.com/Hd0DpUk36qSGIQ6UTULvke?mode=hq2tcli', enabled: true },
        { platform: 'Facebook', label: 'Facebook', url: 'https://www.facebook.com/share/1CLMkw18LN/?mibextid=wwXIfr', enabled: true },
      ],
    },
    initiativeBy: {
      heading: 'An Initiative By',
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
      accentColor: '#FF7B00',
      dividerColor: 'rgba(255, 255, 255, 0.1)',
    },
  },
  marathon: {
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
          url: 'https://chinmayamissionadoni.org',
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
        { platform: 'YouTube', label: 'YouTube', url: 'https://www.youtube.com/@ChinmayaMissionAdoni', enabled: true },
        { platform: 'Instagram', label: 'Instagram', url: 'https://www.instagram.com/chykadoni?avpt=ZDNlZDc0MzIxNw==', enabled: true },
        { platform: 'WhatsApp', label: 'WhatsApp Community', url: 'https://chat.whatsapp.com/Hd0DpUk36qSGIQ6UTULvke?mode=hq2tcli', enabled: true },
        { platform: 'Facebook', label: 'Facebook', url: 'https://www.facebook.com/share/1CLMkw18LN/?mibextid=wwXIfr', enabled: true },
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
    },
  },
};

const getDefaultForWebsite = (website) =>
  JSON.parse(JSON.stringify(DEFAULT_FOOTERS[website === 'marathon' ? 'marathon' : 'chinmaya']));

const WEBSITE_CARDS = [
  {
    id: 'chinmaya',
    title: 'Chinmaya Mission Footer',
    badge: 'Main Website • Port 5176',
    subtitle:
      'Manage Quick Navigation links, Location & Contact details, Connect With Us social channels, Initiative By, Bottom Copyright, and Footer colors for the Chinmaya Mission website.',
    badgeClass: 'bg-[#00B4D8]/15 text-[#00B4D8]',
    borderHover: 'hover:border-[#00B4D8]',
    ctaClass: 'text-[#00B4D8]',
  },
  {
    id: 'marathon',
    title: 'Marathon Footer',
    badge: 'Marathon Website • Port 5175',
    subtitle:
      'Manage Quick Navigation links, Location & Contact details, Connect With Us social channels, Initiative By, Bottom Copyright, and Footer colors for the Marathon website.',
    badgeClass: 'bg-[#FF7B00]/15 text-[#FF7B00]',
    borderHover: 'hover:border-[#FF7B00]',
    ctaClass: 'text-[#FF7B00]',
  },
];

const YouTubeSvg = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

const InstagramSvg = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const WhatsAppSvg = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M17.472 14.382c-.301-.15-1.78-.878-2.056-.979-.276-.1-.476-.15-.677.15-.2.3-.777.979-.953 1.18-.175.2-.351.226-.652.075-.3-.15-1.27-.468-2.42-1.493-.894-.798-1.498-1.784-1.674-2.085-.175-.301-.019-.464.132-.614.136-.135.301-.351.452-.527.15-.175.2-.301.3-.502.101-.2.05-.376-.025-.526-.075-.15-.677-1.631-.928-2.235-.245-.589-.494-.509-.677-.518-.176-.01-.376-.01-.577-.01-.2 0-.527.075-.803.376-.276.301-1.053 1.029-1.053 2.511 0 1.482 1.079 2.912 1.23 3.113.15.2 2.122 3.24 5.141 4.544.718.31 1.279.496 1.716.635.722.23 1.379.197 1.9-.12.58-.352 1.78-1.029 2.031-2.023.251-.994.251-1.846.176-2.024-.075-.177-.276-.277-.577-.428zM12.04 2C6.516 2 2.026 6.49 2.026 12.015c0 1.91.536 3.693 1.464 5.223L2 22.026l4.929-1.45a9.98 9.98 0 0 0 5.111 1.439h.004c5.523 0 10.014-4.49 10.014-10.015C22.058 6.49 17.564 2 12.04 2zm0 18.293h-.003a8.28 8.28 0 0 1-4.225-1.155l-.303-.18-3.14.924.939-3.06-.197-.314a8.27 8.27 0 0 1-1.27-4.493c0-4.57 3.72-8.29 8.296-8.29 2.215 0 4.298.864 5.864 2.43 1.567 1.567 2.43 3.65 2.43 5.865 0 4.572-3.72 8.273-8.496 8.273z" />
  </svg>
);

const FacebookSvg = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const FooterPreview = ({ data, website }) => {
  const footerData = data || getDefaultForWebsite(website);

  if (footerData.isEnabled === false) {
    return (
      <div className="bg-[#0B2340] text-slate-400 py-6 px-4 text-center text-xs font-semibold">
        {footerData.disabledMessage || 'Footer is currently disabled (hidden on public website).'}
      </div>
    );
  }

  const {
    quickNavigation = footerData.quickNavigation,
    contact = footerData.contact,
    connectWithUs = footerData.connectWithUs,
    initiativeBy = footerData.initiativeBy,
    bottomFooter = footerData.bottomFooter,
    appearance = footerData.appearance,
  } = footerData;

  const navLinks = (quickNavigation?.links || [])
    .filter((l) => l && l.enabled !== false && l.label)
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));

  const address = contact?.address || {};
  const cityPin = [(address.city || '').trim(), (address.pincode || '').trim()].filter(Boolean).join(' - ');
  const addressLines = [address.line1?.trim(), address.line2?.trim(), cityPin || null].filter(Boolean);
  const phones = (contact?.phoneNumbers || []).map((p) => (typeof p === 'string' ? p.trim() : '')).filter(Boolean);
  const emails = (contact?.emails || []).map((em) => (typeof em === 'string' ? em.trim() : '')).filter(Boolean);
  const socialItems = (connectWithUs?.socialLinks || []).filter((s) => s && s.enabled !== false && s.url?.trim());

  const footerStyle = {
    backgroundColor: appearance?.backgroundColor || '#0B2340',
    color: appearance?.textColor || '#CBD5E1',
    borderColor: appearance?.dividerColor || 'rgba(255, 255, 255, 0.1)',
  };
  const headingStyle = { color: appearance?.headingColor || '#FFC107' };
  const accentStyle = { color: appearance?.accentColor || (website === 'marathon' ? '#F4511E' : '#FF7B00') };

  const resolveSocialIcon = (platform) => {
    const k = (platform || '').toLowerCase();
    if (k.includes('youtube')) return YouTubeSvg;
    if (k.includes('insta')) return InstagramSvg;
    if (k.includes('whats')) return WhatsAppSvg;
    if (k.includes('face')) return FacebookSvg;
    return Globe;
  };

  return (
    <footer style={footerStyle} className="border-t pt-8 pb-6 px-6">
      <div
        className={`grid grid-cols-1 md:grid-cols-2 ${
          website === 'marathon' ? 'lg:grid-cols-4' : 'lg:grid-cols-12'
        } gap-8 mb-6 items-start`}
      >
        <div className={`${website === 'marathon' ? '' : 'lg:col-span-4'} space-y-3`}>
          <h4 style={headingStyle} className="text-xs font-extrabold tracking-wider uppercase font-heading">
            {quickNavigation?.heading || 'QUICK NAVIGATION'}
          </h4>
          <ul className="space-y-2 text-xs font-semibold list-none p-0 m-0">
            {navLinks.map((link, idx) => (
              <li key={idx}>
                <span style={link.label?.toLowerCase().includes('marathon') ? accentStyle : undefined}>
                  {link.label}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className={`${website === 'marathon' ? '' : 'lg:col-span-5'} space-y-3`}>
          <h4 style={headingStyle} className="text-xs font-extrabold tracking-wider uppercase font-heading">
            {contact?.heading || 'LOCATION & CONTACT'}
          </h4>
          <div className="space-y-2.5 text-xs opacity-90">
            <div className="flex items-start gap-2">
              <MapPin style={accentStyle} className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                {addressLines.map((line, idx) => (
                  <p key={idx} className="m-0">{line}</p>
                ))}
              </div>
            </div>
            {phones.length > 0 && (
              <div className="flex items-start gap-2">
                <Phone className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <div className="flex flex-col gap-1">
                  {phones.map((p, idx) => (
                    <span key={idx}>{p}</span>
                  ))}
                </div>
              </div>
            )}
            {emails.length > 0 && (
              <p className="flex items-center gap-2 m-0">
                <Mail className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <span>{emails.join(', ')}</span>
              </p>
            )}
            {(contact?.googleMapsUrl || contact?.whatsappNumber) && (
              <div className="flex flex-wrap gap-2 pt-1">
                {contact?.googleMapsUrl && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-white">
                    <Globe className="w-3 h-3 text-cyan-400" />
                    <span>View Map</span>
                  </span>
                )}
                {contact?.whatsappNumber && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
                    <MessageSquare className="w-3 h-3" />
                    <span>WhatsApp</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className={`${website === 'marathon' ? '' : 'lg:col-span-3'} space-y-3`}>
          <h4 style={headingStyle} className="text-xs font-extrabold tracking-wider uppercase font-heading">
            {connectWithUs?.heading || 'CONNECT WITH US'}
          </h4>
          {connectWithUs?.description && (
            <p className="text-xs text-slate-300 leading-relaxed m-0">{connectWithUs.description}</p>
          )}
          {socialItems.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {socialItems.map((item, idx) => {
                const Icon = resolveSocialIcon(item.platform || item.label);
                return (
                  <span
                    key={idx}
                    title={item.label || item.platform}
                    className="w-9 h-9 rounded-xl bg-white/10 text-slate-200 border border-white/15 flex items-center justify-center"
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                );
              })}
            </div>
          )}

          {website === 'chinmaya' && (initiativeBy?.heading || initiativeBy?.text) && (
            <div className="pt-2">
              {initiativeBy?.heading && (
                <span style={headingStyle} className="text-[11px] font-extrabold tracking-wider uppercase block">
                  {initiativeBy.heading}
                </span>
              )}
              {initiativeBy?.text && (
                <p className="text-white font-extrabold text-xs m-0 mt-0.5 tracking-wider uppercase">
                  {initiativeBy.text}
                </p>
              )}
            </div>
          )}
        </div>

        {website === 'marathon' && (
          <div className="space-y-3">
            <h4 style={headingStyle} className="text-xs font-extrabold tracking-wider uppercase font-heading">
              {initiativeBy?.heading || 'AN INITIATIVE BY'}
            </h4>
            {initiativeBy?.text && (
              <p className="text-white font-extrabold text-xs tracking-wider uppercase m-0">
                {initiativeBy.text}
              </p>
            )}
          </div>
        )}
      </div>

      <div
        style={{ borderColor: appearance?.dividerColor || 'rgba(255, 255, 255, 0.1)' }}
        className="pt-4 border-t flex flex-col sm:flex-row items-center justify-between text-[11px] opacity-75 gap-2"
      >
        <p className="m-0">{bottomFooter?.copyrightText || 'Copyright © Chinmaya Yuva Kendra Adoni | All Rights Reserved'}</p>
        <div className="flex items-center gap-3">
          {bottomFooter?.termsConditions?.url && <span>{bottomFooter.termsConditions.label || 'Terms & Conditions'}</span>}
          {bottomFooter?.termsConditions?.url && bottomFooter?.privacyPolicy?.url && <span>|</span>}
          {bottomFooter?.privacyPolicy?.url && <span>{bottomFooter.privacyPolicy.label || 'Privacy Policy'}</span>}
        </div>
      </div>
    </footer>
  );
};

export const FooterCmsPage = () => {
  const [selectedWebsite, setSelectedWebsite] = useState(null);
  const [footersMap, setFootersMap] = useState({
    chinmaya: getDefaultForWebsite('chinmaya'),
    marathon: getDefaultForWebsite('marathon'),
  });
  const [form, setForm] = useState(getDefaultForWebsite('chinmaya'));
  const [loading, setLoading] = useState(true);
  const [loadingWebsite, setLoadingWebsite] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newLink, setNewLink] = useState({ label: '', url: '', openInNewTab: false, enabled: true });
  const [newSocial, setNewSocial] = useState({ platform: 'YouTube', label: '', url: '', enabled: true });
  const [feedback, setFeedback] = useState({ type: null, message: '' });

  const fetchAllFooters = async () => {
    setLoading(true);
    try {
      const res = await adminFooterService.getAllAdminFooters();
      if (res.data?.success && res.data?.data) {
        setFootersMap({
          chinmaya: res.data.data.chinmaya || getDefaultForWebsite('chinmaya'),
          marathon: res.data.data.marathon || getDefaultForWebsite('marathon'),
        });
      }
    } catch {
      console.warn('Using default footer templates');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllFooters();
  }, []);

  const handleSelectWebsite = async (websiteId) => {
    setSelectedWebsite(websiteId);
    setNewPhone('');
    setNewEmail('');
    setNewLink({ label: '', url: '', openInNewTab: false, enabled: true });
    setNewSocial({ platform: 'YouTube', label: '', url: '', enabled: true });
    setShowPreview(true);
    setFeedback({ type: null, message: '' });
    setForm(footersMap[websiteId] || getDefaultForWebsite(websiteId));
    setLoadingWebsite(true);

    try {
      const res = await adminFooterService.getAdminFooter(websiteId);
      if (res.data?.success && res.data?.data) {
        setForm(res.data.data);
        setFootersMap((prev) => ({ ...prev, [websiteId]: res.data.data }));
      }
    } catch {
      setFeedback({ type: 'error', message: 'Failed to load footer configuration.' });
    } finally {
      setLoadingWebsite(false);
    }
  };

  const broadcastUpdate = () => {
    try {
      localStorage.removeItem('cached_main_footer_data_v6');
      localStorage.removeItem('cached_main_footer_data_v7');
      localStorage.removeItem('cached_footer_data');
      localStorage.removeItem('cached_marathon_footer_data_v2');
      localStorage.setItem('cms_last_updated', Date.now().toString());
      window.dispatchEvent(new Event('cms_updated'));
    } catch {}
  };

  const persistFooter = async (nextForm, successMsg) => {
    if (!selectedWebsite) return false;
    setSaving(true);
    setFeedback({ type: null, message: '' });
    try {
      const mergedPhones = (nextForm.contact?.phoneNumbers || []).map((p) => (p || '').trim()).filter(Boolean);
      const mergedEmails = (nextForm.contact?.emails || []).map((em) => (em || '').trim()).filter(Boolean);

      const payload = {
        ...nextForm,
        website: selectedWebsite,
        contact: {
          ...nextForm.contact,
          phoneNumbers: mergedPhones,
          emails: mergedEmails,
        },
      };

      const res = await adminFooterService.updateFooter(payload, selectedWebsite);
      if (res.data?.success) {
        const updated = res.data.data;
        if (!updated?.website || updated.website !== selectedWebsite) {
          setFeedback({
            type: 'error',
            message: `Backend server at ${res.config?.baseURL || 'API'} is running an older Footer API without multi-website support. Please restart/redeploy the backend server.`,
          });
          return false;
        }
        setForm(updated);
        setFootersMap((prev) => ({ ...prev, [selectedWebsite]: updated }));
        broadcastUpdate();
        setFeedback({
          type: 'success',
          message:
            successMsg ||
            `${selectedWebsite === 'marathon' ? 'Marathon' : 'Chinmaya Mission'} Footer CMS settings published live!`,
        });
        return true;
      }
      return false;
    } catch {
      setFeedback({ type: 'error', message: 'Failed to update footer configuration.' });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateNestedState = (section, field, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value,
      },
    }));
  };

  const updateAddressState = (field, value) => {
    setForm((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        address: {
          ...prev.contact?.address,
          [field]: value,
        },
      },
    }));
  };

  const handleAddLink = () => {
    if (!newLink.label.trim() || !newLink.url.trim()) return;
    const links = [...(form.quickNavigation?.links || [])];
    links.push({
      label: newLink.label.trim(),
      url: newLink.url.trim(),
      openInNewTab: Boolean(newLink.openInNewTab),
      enabled: newLink.enabled !== false,
      displayOrder: links.length + 1,
    });
    updateNestedState('quickNavigation', 'links', links);
    setNewLink({ label: '', url: '', openInNewTab: false, enabled: true });
  };

  const handleUpdateLink = (index, field, value) => {
    const links = (form.quickNavigation?.links || []).map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    updateNestedState('quickNavigation', 'links', links);
  };

  const handleDeleteLink = (index) => {
    const links = (form.quickNavigation?.links || []).filter((_, i) => i !== index);
    updateNestedState('quickNavigation', 'links', links);
  };

  const handleMoveLink = (index, direction) => {
    const links = [...(form.quickNavigation?.links || [])];
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= links.length) return;
    const temp = links[index];
    links[index] = links[targetIndex];
    links[targetIndex] = temp;
    updateNestedState(
      'quickNavigation',
      'links',
      links.map((item, idx) => ({ ...item, displayOrder: idx + 1 }))
    );
  };

  const handleUpdateSocial = (index, field, value) => {
    const links = (form.connectWithUs?.socialLinks || []).map((item, idx) =>
      idx === index ? { ...item, [field]: value } : item
    );
    updateNestedState('connectWithUs', 'socialLinks', links);
  };

  const handleAddSocial = () => {
    if (!newSocial.url.trim()) return;
    const links = [...(form.connectWithUs?.socialLinks || [])];
    links.push({
      platform: newSocial.platform.trim() || 'Website',
      label: newSocial.label.trim() || newSocial.platform.trim() || 'Social',
      url: newSocial.url.trim(),
      enabled: true,
    });
    updateNestedState('connectWithUs', 'socialLinks', links);
    setNewSocial({ platform: 'YouTube', label: '', url: '', enabled: true });
  };

  const handleDeleteSocial = (index) => {
    const links = (form.connectWithUs?.socialLinks || []).filter((_, i) => i !== index);
    updateNestedState('connectWithUs', 'socialLinks', links);
  };

  const handleAddPhone = async () => {
    const cleaned = newPhone.trim();
    if (!cleaned) return;
    const nextForm = {
      ...form,
      contact: {
        ...form.contact,
        phoneNumbers: [...(form.contact?.phoneNumbers || []), cleaned],
      },
    };
    setForm(nextForm);
    setNewPhone('');
    await persistFooter(nextForm, 'Contact phone number saved live!');
  };

  const handleDeletePhone = async (idx) => {
    const nextForm = {
      ...form,
      contact: {
        ...form.contact,
        phoneNumbers: (form.contact?.phoneNumbers || []).filter((_, i) => i !== idx),
      },
    };
    setForm(nextForm);
    await persistFooter(nextForm, 'Contact phone number removed live!');
  };

  const handleAddEmail = async () => {
    const cleaned = newEmail.trim();
    if (!cleaned) return;
    const nextForm = {
      ...form,
      contact: {
        ...form.contact,
        emails: [...(form.contact?.emails || []), cleaned],
      },
    };
    setForm(nextForm);
    setNewEmail('');
    await persistFooter(nextForm, 'Contact email saved live!');
  };

  const handleDeleteEmail = async (idx) => {
    const nextForm = {
      ...form,
      contact: {
        ...form.contact,
        emails: (form.contact?.emails || []).filter((_, i) => i !== idx),
      },
    };
    setForm(nextForm);
    await persistFooter(nextForm, 'Contact email removed live!');
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    const existingLinks = form.quickNavigation?.links || [];
    const pendingLinks =
      newLink.label.trim() && newLink.url.trim()
        ? [
            ...existingLinks,
            {
              label: newLink.label.trim(),
              url: newLink.url.trim(),
              openInNewTab: Boolean(newLink.openInNewTab),
              enabled: newLink.enabled !== false,
              displayOrder: existingLinks.length + 1,
            },
          ]
        : existingLinks;
    const existingSocials = form.connectWithUs?.socialLinks || [];
    const pendingSocials = newSocial.url.trim()
      ? [
          ...existingSocials,
          {
            platform: newSocial.platform.trim() || 'Website',
            label: newSocial.label.trim() || newSocial.platform.trim() || 'Social',
            url: newSocial.url.trim(),
            enabled: true,
          },
        ]
      : existingSocials;

    const ok = await persistFooter({
      ...form,
      quickNavigation: {
        ...form.quickNavigation,
        links: pendingLinks,
      },
      connectWithUs: {
        ...form.connectWithUs,
        socialLinks: pendingSocials,
      },
      contact: {
        ...form.contact,
        phoneNumbers: [
          ...(form.contact?.phoneNumbers || []),
          ...(newPhone.trim() ? [newPhone.trim()] : []),
        ],
        emails: [
          ...(form.contact?.emails || []),
          ...(newEmail.trim() ? [newEmail.trim()] : []),
        ],
      },
    });
    if (ok) {
      setNewPhone('');
      setNewEmail('');
      if (newLink.label.trim() && newLink.url.trim()) {
        setNewLink({ label: '', url: '', openInNewTab: false, enabled: true });
      }
      if (newSocial.url.trim()) {
        setNewSocial({ platform: 'YouTube', label: '', url: '', enabled: true });
      }
    }
  };

  const handleResetDefaults = async () => {
    if (!selectedWebsite) return;
    const label = selectedWebsite === 'marathon' ? 'Marathon' : 'Chinmaya Mission';
    if (!window.confirm(`Reset the ${label} footer back to default values?`)) return;
    await persistFooter(getDefaultForWebsite(selectedWebsite), `${label} footer reset to defaults!`);
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-4">
        <div className="w-10 h-10 rounded-full border-4 border-[#00B4D8] border-t-transparent animate-spin mx-auto" />
        <p className="text-xs font-bold text-[#94A3B8] uppercase tracking-wider">
          Loading Footer CMS Settings...
        </p>
      </div>
    );
  }

  if (!selectedWebsite) {
    return (
      <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-black tracking-widest text-[#00B4D8] uppercase">
              WEBSITE FOOTER CMS
            </span>
            <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
              FOOTER SETTINGS &amp; MANAGEMENT
            </h2>
            <p className="text-xs text-[#94A3B8] font-medium">
              Select a website footer card below to manage its live links, contact details, social channels, and styling
            </p>
          </div>

          <button
            onClick={fetchAllFooters}
            disabled={loading}
            className="btn-secondary text-xs py-2 px-3.5 self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Reload</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {WEBSITE_CARDS.map((card) => {
            const cfg = footersMap[card.id] || getDefaultForWebsite(card.id);
            const navCount = (cfg.quickNavigation?.links || []).filter((l) => l.enabled !== false).length;
            const phoneCount = (cfg.contact?.phoneNumbers || []).length;
            const socialCount = (cfg.connectWithUs?.socialLinks || []).filter((s) => s.enabled !== false).length;
            const isEnabled = cfg.isEnabled !== false;

            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleSelectWebsite(card.id)}
                className={`group text-left p-7 rounded-3xl bg-[#1C2541] border-2 border-white/10 ${card.borderHover} transition-all duration-300 shadow-xl hover:-translate-y-1 cursor-pointer flex flex-col justify-between space-y-6`}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className={`px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${card.badgeClass}`}>
                      {card.badge}
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                        isEnabled
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                          : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                      }`}
                    >
                      {isEnabled ? 'ACTIVE (ON)' : 'DISABLED (OFF)'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-2xl font-black font-heading text-white">{card.title}</h3>
                    <p className="text-xs text-[#94A3B8] font-medium leading-relaxed">{card.subtitle}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <span className="px-3 py-1 rounded-xl bg-[#0B132B] border border-white/10 text-[11px] font-bold text-white">
                      {navCount} Quick Links
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-[#0B132B] border border-white/10 text-[11px] font-bold text-white">
                      {phoneCount} Contact Numbers
                    </span>
                    <span className="px-3 py-1 rounded-xl bg-[#0B132B] border border-white/10 text-[11px] font-bold text-white">
                      {socialCount} Social Channels
                    </span>
                  </div>
                </div>

                <div className={`pt-4 border-t border-white/10 flex items-center justify-between text-xs font-extrabold uppercase tracking-wider ${card.ctaClass}`}>
                  <span>Open {card.title}</span>
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const activeCardMeta = WEBSITE_CARDS.find((c) => c.id === selectedWebsite) || WEBSITE_CARDS[0];
  const otherWebsiteId = selectedWebsite === 'chinmaya' ? 'marathon' : 'chinmaya';
  const otherCardTitle = otherWebsiteId === 'chinmaya' ? 'Chinmaya Mission Footer' : 'Marathon Footer';

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in">
      <div className="p-5 sm:p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setSelectedWebsite(null);
                fetchAllFooters();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0B132B] border border-white/15 text-xs font-bold text-white hover:border-[#00B4D8] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>All Footers</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectWebsite(otherWebsiteId)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
            >
              <span>Switch to {otherCardTitle}</span>
            </button>
          </div>
          <div>
            <span className={`text-[11px] font-black uppercase tracking-wider ${activeCardMeta.ctaClass}`}>
              {activeCardMeta.badge}
            </span>
            <h2 className="text-2xl font-black font-heading text-white">{activeCardMeta.title}</h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setShowPreview(!showPreview)}
            className="btn-secondary text-xs py-2 px-3.5"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showPreview ? 'Hide Live Preview' : 'Preview Footer'}</span>
          </button>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="p-2.5 rounded-xl border border-white/15 text-[#94A3B8] hover:text-white transition-colors cursor-pointer"
            title="Reset Defaults"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving || loadingWebsite}
            className="btn-primary text-xs py-2.5 px-5"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing...' : 'Save & Publish Footer'}</span>
          </button>
        </div>
      </div>

      {feedback.message && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/15 border border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {loadingWebsite ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 rounded-full border-4 border-[#00B4D8] border-t-transparent animate-spin mx-auto" />
          <p className="text-xs font-bold text-[#94A3B8] uppercase">Loading {activeCardMeta.title}...</p>
        </div>
      ) : (
        <>
          {showPreview && (
            <div className="p-4 rounded-3xl bg-[#1C2541] border-2 border-[#00B4D8]/30 space-y-3">
              <div className="flex items-center justify-between px-2">
                <span className="text-xs font-black uppercase text-[#00B4D8] tracking-wider">
                  LIVE {selectedWebsite === 'marathon' ? 'MARATHON WEBSITE' : 'CHINMAYA MISSION'} FOOTER PREVIEW
                </span>
                <span className="text-[10px] text-[#94A3B8] font-bold">
                  Matches live {selectedWebsite === 'marathon' ? 'Marathon' : 'Chinmaya Mission'} layout
                </span>
              </div>
              <div className="rounded-2xl overflow-hidden border border-white/10">
                <FooterPreview data={form} website={selectedWebsite} />
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 text-xs">
            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="text-sm font-black font-heading text-[#FF7B00] uppercase tracking-wider flex items-center gap-2">
                  <Power className="w-4 h-4" />
                  <span>A. Footer Status &amp; Visibility</span>
                </h3>
                <label className="flex items-center gap-2.5 cursor-pointer text-white font-bold">
                  <span>{form.isEnabled !== false ? 'ENABLED (ON)' : 'DISABLED (OFF)'}</span>
                  <input
                    type="checkbox"
                    checked={form.isEnabled !== false}
                    onChange={(e) => setForm((prev) => ({ ...prev, isEnabled: e.target.checked }))}
                    className="w-4 h-4 accent-[#FF7B00]"
                  />
                </label>
              </div>
              {form.isEnabled === false && (
                <div>
                  <label className="block font-bold text-[#94A3B8] mb-1">Disabled Notice Message (Optional):</label>
                  <input
                    type="text"
                    value={form.disabledMessage || ''}
                    onChange={(e) => setForm((prev) => ({ ...prev, disabledMessage: e.target.value }))}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                    placeholder="e.g. Website updates in progress..."
                  />
                </div>
              )}
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <h3 className="text-sm font-black font-heading text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                  <LinkIcon className="w-4 h-4" />
                  <span>B. Quick Navigation Links</span>
                </h3>
                <input
                  type="text"
                  value={form.quickNavigation?.heading || ''}
                  onChange={(e) => updateNestedState('quickNavigation', 'heading', e.target.value)}
                  className="py-1.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-bold text-white"
                  placeholder="Section Heading"
                />
              </div>

              <div className="space-y-2.5">
                {(form.quickNavigation?.links || []).map((link, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-[#0B132B] border border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2.5"
                  >
                    <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
                      <span className="w-6 h-6 rounded-lg bg-[#1C2541] flex items-center justify-center text-[10px] font-extrabold text-[#FF7B00]">
                        {idx + 1}
                      </span>
                      <input
                        type="text"
                        value={link.label || ''}
                        onChange={(e) => handleUpdateLink(idx, 'label', e.target.value)}
                        placeholder="Label"
                        className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 font-bold text-white flex-1"
                      />
                      <input
                        type="text"
                        value={link.url || ''}
                        onChange={(e) => handleUpdateLink(idx, 'url', e.target.value)}
                        placeholder="/route or https://..."
                        className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 text-white w-44"
                      />
                    </div>
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      <label className="flex items-center gap-1 text-white font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={link.enabled !== false}
                          onChange={(e) => handleUpdateLink(idx, 'enabled', e.target.checked)}
                          className="accent-[#FF7B00]"
                        />
                        <span>Active</span>
                      </label>
                      <label className="flex items-center gap-1 text-white font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={link.openInNewTab || false}
                          onChange={(e) => handleUpdateLink(idx, 'openInNewTab', e.target.checked)}
                          className="accent-[#FF7B00]"
                        />
                        <span>New Tab</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleMoveLink(idx, -1)}
                        disabled={idx === 0}
                        className="p-1.5 rounded-lg bg-[#1C2541] text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveLink(idx, 1)}
                        disabled={idx === (form.quickNavigation?.links?.length || 0) - 1}
                        className="p-1.5 rounded-lg bg-[#1C2541] text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteLink(idx)}
                        className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-2xl bg-[#0B132B] border border-white/10 flex flex-col sm:flex-row items-center gap-2.5">
                <span className="font-extrabold text-[#FF7B00] uppercase whitespace-nowrap">Add Link:</span>
                <input
                  type="text"
                  placeholder="Label"
                  value={newLink.label}
                  onChange={(e) => setNewLink({ ...newLink, label: e.target.value })}
                  className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 text-white flex-1 w-full"
                />
                <input
                  type="text"
                  placeholder="URL (/path)"
                  value={newLink.url}
                  onChange={(e) => setNewLink({ ...newLink, url: e.target.value })}
                  className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 text-white w-full sm:w-44"
                />
                <button type="button" onClick={handleAddLink} className="btn-primary py-2 px-4 whitespace-nowrap">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Link</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <h3 className="text-sm font-black font-heading text-[#FF7B00] uppercase tracking-wider flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>C. Location &amp; Contact Details</span>
                </h3>
                <input
                  type="text"
                  value={form.contact?.heading || ''}
                  onChange={(e) => updateNestedState('contact', 'heading', e.target.value)}
                  className="py-1.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-bold text-white"
                  placeholder="Section Heading"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block font-bold text-white uppercase mb-1">Address Line 1</label>
                  <input
                    type="text"
                    value={form.contact?.address?.line1 || ''}
                    onChange={(e) => updateAddressState('line1', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Address Line 2</label>
                  <input
                    type="text"
                    value={form.contact?.address?.line2 || ''}
                    onChange={(e) => updateAddressState('line2', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">City</label>
                  <input
                    type="text"
                    value={form.contact?.address?.city || ''}
                    onChange={(e) => updateAddressState('city', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">PIN Code</label>
                  <input
                    type="text"
                    value={form.contact?.address?.pincode || ''}
                    onChange={(e) => updateAddressState('pincode', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">State</label>
                  <input
                    type="text"
                    value={form.contact?.address?.state || ''}
                    onChange={(e) => updateAddressState('state', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <label className="font-bold text-white uppercase flex items-center gap-2">
                  <Phone className="w-4 h-4 text-[#00B4D8]" />
                  <span>Contact Phone Numbers</span>
                </label>
                <div className="space-y-2">
                  {(form.contact?.phoneNumbers || []).map((phone, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={phone}
                        onChange={(e) => {
                          const updated = [...(form.contact?.phoneNumbers || [])];
                          updated[idx] = e.target.value;
                          updateNestedState('contact', 'phoneNumbers', updated);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                      />
                      <button
                        type="button"
                        onClick={() => handleDeletePhone(idx)}
                        className="p-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add new phone number (e.g. +91 8825611612)"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddPhone();
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                  <button type="button" onClick={handleAddPhone} className="btn-secondary py-2 px-3.5 text-xs font-bold cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Phone</span>
                  </button>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-white/10">
                <label className="font-bold text-white uppercase flex items-center gap-2">
                  <Mail className="w-4 h-4 text-emerald-400" />
                  <span>Contact Email Addresses</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {(form.contact?.emails || []).map((email, idx) => (
                    <div key={idx} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white">
                      <span>{email}</span>
                      <button type="button" onClick={() => handleDeleteEmail(idx)} className="text-red-400 hover:text-red-300 font-bold cursor-pointer">
                        ×
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="email"
                    placeholder="Add email (e.g. contact@chinmayamissionadoni.org)"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddEmail();
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                  <button type="button" onClick={handleAddEmail} className="btn-secondary py-2 px-3.5 text-xs font-bold cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Email</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Google Maps URL (Optional)</label>
                  <input
                    type="text"
                    value={form.contact?.googleMapsUrl || ''}
                    onChange={(e) => updateNestedState('contact', 'googleMapsUrl', e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">WhatsApp Number (Optional)</label>
                  <input
                    type="text"
                    value={form.contact?.whatsappNumber || ''}
                    onChange={(e) => updateNestedState('contact', 'whatsappNumber', e.target.value)}
                    placeholder="+919876543210"
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <h3 className="text-sm font-black font-heading text-[#00B4D8] uppercase tracking-wider flex items-center gap-2">
                  <Share2 className="w-4 h-4" />
                  <span>D. Connect With Us &amp; Social Channels</span>
                </h3>
                <input
                  type="text"
                  value={form.connectWithUs?.heading || ''}
                  onChange={(e) => updateNestedState('connectWithUs', 'heading', e.target.value)}
                  className="py-1.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-bold text-white"
                  placeholder="Section Heading"
                />
              </div>

              <div>
                <label className="block font-bold text-white uppercase mb-1">Description</label>
                <textarea
                  rows="2"
                  value={form.connectWithUs?.description || ''}
                  onChange={(e) => updateNestedState('connectWithUs', 'description', e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                />
              </div>

              <div className="space-y-2.5">
                {(form.connectWithUs?.socialLinks || []).map((item, idx) => (
                  <div key={idx} className="p-3 rounded-2xl bg-[#0B132B] border border-white/10 flex flex-col sm:flex-row items-center gap-2.5">
                    <input
                      type="text"
                      value={item.platform || ''}
                      onChange={(e) => handleUpdateSocial(idx, 'platform', e.target.value)}
                      placeholder="Platform"
                      className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 font-bold text-white w-full sm:w-32"
                    />
                    <input
                      type="text"
                      value={item.url || ''}
                      onChange={(e) => handleUpdateSocial(idx, 'url', e.target.value)}
                      placeholder="https://..."
                      className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 text-white flex-1 w-full"
                    />
                    <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
                      <label className="flex items-center gap-1 text-white font-semibold cursor-pointer">
                        <input
                          type="checkbox"
                          checked={item.enabled !== false}
                          onChange={(e) => handleUpdateSocial(idx, 'enabled', e.target.checked)}
                          className="accent-[#00B4D8]"
                        />
                        <span>Active</span>
                      </label>
                      <button type="button" onClick={() => handleDeleteSocial(idx)} className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/15">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 rounded-2xl bg-[#0B132B] border border-white/10 flex flex-col sm:flex-row items-center gap-2.5">
                <select
                  value={newSocial.platform}
                  onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })}
                  className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 font-bold text-white w-full sm:w-32"
                >
                  <option value="YouTube">YouTube</option>
                  <option value="Instagram">Instagram</option>
                  <option value="WhatsApp">WhatsApp</option>
                  <option value="Facebook">Facebook</option>
                  <option value="Website">Website</option>
                </select>
                <input
                  type="text"
                  placeholder="Social URL (https://...)"
                  value={newSocial.url}
                  onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })}
                  className="py-2 px-3 rounded-xl bg-[#1C2541] border border-white/10 text-white flex-1 w-full"
                />
                <button type="button" onClick={handleAddSocial} className="btn-primary py-2 px-4 whitespace-nowrap">
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Channel</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <h3 className="text-sm font-black font-heading text-amber-400 uppercase tracking-wider border-b border-white/10 pb-2 flex items-center gap-2">
                <Award className="w-4 h-4" />
                <span>E. An Initiative By</span>
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Heading</label>
                  <input
                    type="text"
                    value={form.initiativeBy?.heading || ''}
                    onChange={(e) => updateNestedState('initiativeBy', 'heading', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Organization Text</label>
                  <input
                    type="text"
                    value={form.initiativeBy?.text || ''}
                    onChange={(e) => updateNestedState('initiativeBy', 'text', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <h3 className="text-sm font-black font-heading text-purple-400 uppercase tracking-wider border-b border-white/10 pb-2 flex items-center gap-2">
                <Settings className="w-4 h-4" />
                <span>F. Bottom Footer &amp; Copyright</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Copyright Text</label>
                  <input
                    type="text"
                    value={form.bottomFooter?.copyrightText || ''}
                    onChange={(e) => updateNestedState('bottomFooter', 'copyrightText', e.target.value)}
                    className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white"
                  />
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Terms Label &amp; URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.bottomFooter?.termsConditions?.label || ''}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bottomFooter: {
                            ...prev.bottomFooter,
                            termsConditions: { ...prev.bottomFooter?.termsConditions, label: e.target.value },
                          },
                        }))
                      }
                      className="w-1/2 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                    />
                    <input
                      type="text"
                      value={form.bottomFooter?.termsConditions?.url || ''}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bottomFooter: {
                            ...prev.bottomFooter,
                            termsConditions: { ...prev.bottomFooter?.termsConditions, url: e.target.value },
                          },
                        }))
                      }
                      className="w-1/2 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                    />
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-white uppercase mb-1">Privacy Label &amp; URL</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={form.bottomFooter?.privacyPolicy?.label || ''}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bottomFooter: {
                            ...prev.bottomFooter,
                            privacyPolicy: { ...prev.bottomFooter?.privacyPolicy, label: e.target.value },
                          },
                        }))
                      }
                      className="w-1/2 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                    />
                    <input
                      type="text"
                      value={form.bottomFooter?.privacyPolicy?.url || ''}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          bottomFooter: {
                            ...prev.bottomFooter,
                            privacyPolicy: { ...prev.bottomFooter?.privacyPolicy, url: e.target.value },
                          },
                        }))
                      }
                      className="w-1/2 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 text-white"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
              <h3 className="text-sm font-black font-heading text-indigo-400 uppercase tracking-wider border-b border-white/10 pb-2 flex items-center gap-2">
                <Palette className="w-4 h-4" />
                <span>G. Appearance &amp; Colors</span>
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[
                  { key: 'backgroundColor', label: 'Background', fallback: '#0B2340' },
                  { key: 'textColor', label: 'Text Color', fallback: '#CBD5E1' },
                  { key: 'headingColor', label: 'Heading Color', fallback: '#FFC107' },
                  { key: 'accentColor', label: 'Accent Color', fallback: selectedWebsite === 'marathon' ? '#F4511E' : '#FF7B00' },
                ].map(({ key, label, fallback }) => (
                  <div key={key} className="space-y-1.5">
                    <label className="block font-bold text-[#94A3B8]">{label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={form.appearance?.[key] || fallback}
                        onChange={(e) => updateNestedState('appearance', key, e.target.value)}
                        className="w-8 h-8 rounded-lg cursor-pointer border-0 bg-transparent"
                      />
                      <span className="font-mono text-white">{form.appearance?.[key] || fallback}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary w-full justify-center py-3 text-xs font-bold"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Publishing Changes...' : `Save & Publish ${activeCardMeta.title}`}</span>
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
};

export default FooterCmsPage;
