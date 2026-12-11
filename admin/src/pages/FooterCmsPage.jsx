import React, { useState, useEffect } from 'react';
import { adminFooterService } from '../services/adminApi';
import {
  Save,
  RotateCcw,
  Eye,
  Trash2,
  Plus,
  CheckCircle,
  AlertCircle,
  Settings,
  Phone,
  Mail,
  MapPin,
  RefreshCw,
} from 'lucide-react';

const DEFAULT_FORM_DATA = {
  isEnabled: true,
  brand: {
    title: 'ANTI-DRUG 2026',
    description:
      '"WE RISE. WE RUN. WE RESIST." — A youth-focused anti-drug movement inspiring health, strength, purpose, and clean living across Adoni.',
    logoUrl: '',
  },
  organizedBy: {
    heading: 'ORGANIZED BY:',
    text: 'Chinmaya Mission, Adoni & Chinmaya Yuva Kendra, Adoni',
  },
  quickNavigation: {
    heading: 'QUICK NAVIGATION',
    links: [
      { label: 'Home', url: '/', openInNewTab: false, enabled: true, displayOrder: 1 },
      { label: 'About Us', url: '/about', openInNewTab: false, enabled: true, displayOrder: 2 },
      { label: 'Activities Gallery', url: '/activities', openInNewTab: false, enabled: true, displayOrder: 3 },
      { label: "Let's Connect", url: '/lets-connect', openInNewTab: false, enabled: true, displayOrder: 4 },
      { label: 'Marathon Registration', url: '/register', openInNewTab: false, enabled: true, displayOrder: 5 },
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
  },
};

export const FooterCmsPage = () => {
  const [form, setForm] = useState(DEFAULT_FORM_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [newPhone, setNewPhone] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [feedback, setFeedback] = useState({ type: null, message: '' });

  const fetchFooter = async () => {
    setLoading(true);
    try {
      const res = await adminFooterService.getAdminFooter();
      if (res.data?.success && res.data?.data) {
        setForm(res.data.data);
      }
    } catch (err) {
      console.warn('Using default footer template');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFooter();
  }, []);

  const persistFooter = async (nextForm, successMsg = 'Footer CMS settings published live successfully!') => {
    setSaving(true);
    setFeedback({ type: null, message: '' });
    try {
      const mergedPhones = (nextForm.contact?.phoneNumbers || [])
        .map((p) => (p || '').trim())
        .filter(Boolean);
      const mergedEmails = (nextForm.contact?.emails || [])
        .map((em) => (em || '').trim())
        .filter(Boolean);

      const payload = {
        ...nextForm,
        contact: {
          ...nextForm.contact,
          phoneNumbers: mergedPhones,
          emails: mergedEmails,
        },
      };

      const res = await adminFooterService.updateFooter(payload);
      if (res.data?.success) {
        if (res.data?.data) setForm(res.data.data);
        setFeedback({ type: 'success', message: successMsg });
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

  const handleUpdatePhone = (idx, value) => {
    setForm((prev) => {
      const updated = [...(prev.contact?.phoneNumbers || [])];
      updated[idx] = value;
      return {
        ...prev,
        contact: { ...prev.contact, phoneNumbers: updated },
      };
    });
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
    e.preventDefault();
    const ok = await persistFooter({
      ...form,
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
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black tracking-widest text-[#00B4D8] uppercase">
            WEBSITE FOOTER CMS
          </span>
          <h2 className="text-2xl sm:text-3xl font-black font-heading text-white">
            FOOTER SETTINGS & CONTACT DETAILS
          </h2>
          <p className="text-xs text-[#94A3B8] font-medium">
            Manage organization address, contact numbers, email addresses, and footer links
          </p>
        </div>

        <button
          onClick={fetchFooter}
          disabled={loading}
          className="btn-secondary text-xs py-2 px-3.5 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Reload</span>
        </button>
      </div>

      {feedback.message && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center gap-2.5 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-400'
              : 'bg-red-500/15 border border-red-500/30 text-red-400'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle className="w-4 h-4" />
          ) : (
            <AlertCircle className="w-4 h-4" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-xs">
        <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
          <h3 className="text-sm font-black font-heading text-[#00B4D8] uppercase tracking-wider border-b border-white/10 pb-2">
            1. Brand Description & Tagline
          </h3>

          <div>
            <label className="block font-bold text-white uppercase mb-1">
              Footer Title
            </label>
            <input
              type="text"
              value={form.brand?.title || ''}
              onChange={(e) => setForm({ ...form, brand: { ...form.brand, title: e.target.value } })}
              className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>

          <div>
            <label className="block font-bold text-white uppercase mb-1">
              Footer Summary Text
            </label>
            <textarea
              rows="3"
              value={form.brand?.description || ''}
              onChange={(e) => setForm({ ...form, brand: { ...form.brand, description: e.target.value } })}
              className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#00B4D8]"
            />
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-[#1C2541] border border-white/10 shadow-xl space-y-4">
          <h3 className="text-sm font-black font-heading text-[#FF7B00] uppercase tracking-wider border-b border-white/10 pb-2">
            2. Location & Contact Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-white uppercase mb-1">
                Address Line 1
              </label>
              <input
                type="text"
                value={form.contact?.address?.line1 || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contact: {
                      ...form.contact,
                      address: { ...form.contact.address, line1: e.target.value },
                    },
                  })
                }
                className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#FF7B00]"
              />
            </div>

            <div>
              <label className="block font-bold text-white uppercase mb-1">
                Address Line 2
              </label>
              <input
                type="text"
                value={form.contact?.address?.line2 || ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    contact: {
                      ...form.contact,
                      address: { ...form.contact.address, line2: e.target.value },
                    },
                  })
                }
                className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#FF7B00]"
              />
            </div>

            <div>
              <label className="block font-bold text-white uppercase mb-1">
                City & PIN Code
              </label>
              <input
                type="text"
                value={`${form.contact?.address?.city || 'Adoni'}, ${form.contact?.address?.pincode || '518301'}`}
                onChange={(e) => {
                  const parts = e.target.value.split(',');
                  setForm({
                    ...form,
                    contact: {
                      ...form.contact,
                      address: {
                        ...form.contact.address,
                        city: (parts[0] || '').trim(),
                        pincode: (parts[1] || '').trim(),
                      },
                    },
                  });
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#FF7B00]"
              />
            </div>

            <div>
              <label className="block font-bold text-white uppercase mb-1">
                State & Country
              </label>
              <input
                type="text"
                value={`${form.contact?.address?.state || 'Andhra Pradesh'}, ${form.contact?.address?.country || 'India'}`}
                onChange={(e) => {
                  const parts = e.target.value.split(',');
                  setForm({
                    ...form,
                    contact: {
                      ...form.contact,
                      address: {
                        ...form.contact.address,
                        state: (parts[0] || '').trim(),
                        country: (parts[1] || '').trim(),
                      },
                    },
                  });
                }}
                className="w-full py-2.5 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#FF7B00]"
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
                    onChange={(e) => handleUpdatePhone(idx, e.target.value)}
                    placeholder={`Contact Number ${idx + 1} (e.g. +91 98765 43210)`}
                    className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#00B4D8]"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeletePhone(idx)}
                    className="p-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/25 hover:bg-red-500/25 transition-colors cursor-pointer"
                    title="Remove phone number"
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
                className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#00B4D8]"
              />
              <button
                type="button"
                onClick={handleAddPhone}
                className="btn-secondary py-2 px-3.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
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
                <div
                  key={idx}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0B132B] border border-white/10 text-xs font-semibold text-white"
                >
                  <span>{email}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteEmail(idx)}
                    className="text-red-400 hover:text-red-300 font-bold cursor-pointer"
                  >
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
                className="flex-1 py-2 px-3 rounded-xl bg-[#0B132B] border border-white/10 font-semibold text-white focus:outline-none focus:border-[#00B4D8]"
              />
              <button
                type="button"
                onClick={handleAddEmail}
                className="btn-secondary py-2 px-3.5 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Email</span>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary w-full justify-center py-3 text-xs font-bold"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Publishing Changes...' : 'Save & Publish Footer CMS'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

export default FooterCmsPage;
