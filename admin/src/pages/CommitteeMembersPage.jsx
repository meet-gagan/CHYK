import React, { useState, useEffect, useCallback } from 'react';
import { adminWebContentService } from '../services/adminApi';
import { ManagingCommitteeSection } from '../components/ManagingCommitteeSection';
import { extractLineageMembers } from '../utils/whoAreWeData';
import {
  Users,
  RefreshCw,
  ExternalLink,
  Pencil,
  Trash2,
  Check,
  X,
  Plus,
  Eye,
  CheckCircle,
  AlertCircle,
  User,
  Flame,
} from 'lucide-react';

const LeaderThumb = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-20 h-24 rounded-xl bg-[#EADBCC] flex items-center justify-center text-[#554B3E]">
        <User className="w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="w-20 h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
      <img
        src={src}
        alt={alt}
        onError={() => setFailed(true)}
        className="w-full h-full object-cover"
      />
    </div>
  );
};

export const CommitteeMembersPage = () => {
  const isLocalhost =
    typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
  const mainSiteUrl = isLocalhost
    ? 'http://localhost:5176'
    : import.meta.env.VITE_MAIN_SITE_URL || 'https://chinmayamissionadoni.org';

  const [pageDoc, setPageDoc] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [previewOnly, setPreviewOnly] = useState(false);
  const [notification, setNotification] = useState(null);

  const [editingHeader, setEditingHeader] = useState(false);
  const [headerForm, setHeaderForm] = useState({ title: '', subtitle: '', overview: '' });

  const [editingLeadId, setEditingLeadId] = useState(null);
  const [leadForm, setLeadForm] = useState({ role: '', name: '', description: '' });
  const [confirmDeleteLeadId, setConfirmDeleteLeadId] = useState(null);
  const [addingLead, setAddingLead] = useState(false);
  const [newLeadForm, setNewLeadForm] = useState({ role: '', name: '', description: '' });

  const showToast = useCallback((type, text) => {
    setNotification({ type, text });
    setTimeout(() => setNotification(null), 4500);
  }, []);

  const loadWhoAreWePage = useCallback(async () => {
    setLoading(true);
    try {
      const listRes = await adminWebContentService.getPages('chinmaya');
      const pages = listRes.data?.data || [];
      const target = pages.find((p) => p.pageSlug === 'who-are-we');
      if (!target?._id) {
        const pubRes = await adminWebContentService.getPublicPage('chinmaya', 'who-are-we');
        if (pubRes.data?.success && pubRes.data?.data) {
          setPageDoc(pubRes.data.data);
        }
        return;
      }
      const detailRes = await adminWebContentService.getPageById(target._id);
      if (detailRes.data?.success && detailRes.data?.data) {
        setPageDoc(detailRes.data.data);
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to load Who We Are page data.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadWhoAreWePage();
  }, [loadWhoAreWePage]);

  const persistSections = async (nextSections, successMessage) => {
    if (!pageDoc?._id) {
      showToast('error', 'Unable to save: page ID not found.');
      return;
    }
    setSaving(true);
    try {
      const res = await adminWebContentService.updatePage(pageDoc._id, { sections: nextSections });
      if (res.data?.success && res.data?.data) {
        setPageDoc(res.data.data);
        try {
          const pubRes = await adminWebContentService.getPublicPage('chinmaya', 'who-are-we');
          if (pubRes.data?.success && pubRes.data?.data) {
            localStorage.setItem('cached_cms_chinmaya_who_are_we', JSON.stringify(pubRes.data.data));
          } else {
            localStorage.removeItem('cached_cms_chinmaya_who_are_we');
          }
          localStorage.setItem('cms_last_updated', Date.now().toString());
        } catch {}
        window.dispatchEvent(new Event('cms_updated'));
        showToast('success', successMessage || 'Updated Who We Are page successfully.');
      }
    } catch (err) {
      showToast('error', err.response?.data?.message || 'Failed to update Who We Are page.');
    } finally {
      setSaving(false);
    }
  };

  const heroSec = (pageDoc?.sections || []).find((s) => s.sectionId === 'leadership_hero');
  const getHeroField = (key, fallback = '') =>
    heroSec?.fields?.find((f) => f.key === key)?.value || fallback;

  const pageTitle = getHeroField('title', 'Who We Are — Chinmaya Mission, Adoni');
  const pageSubtitle = getHeroField('subtitle', 'CHINMAYA MISSION');
  const pageOverview = getHeroField(
    'overview',
    'Carrying forward the vision of Pujya Gurudev Swami Chinmayananda\nwith the guidance of the worldwide head and dedicated local leadership in Adoni.'
  );

  const openHeaderEditor = () => {
    setHeaderForm({
      title: pageTitle,
      subtitle: pageSubtitle,
      overview: pageOverview,
    });
    setEditingHeader(true);
  };

  const saveHeaderChanges = async (e) => {
    e.preventDefault();
    const nextSections = (pageDoc?.sections || []).map((sec) => {
      if (sec.sectionId !== 'leadership_hero') return sec;
      const updatedFields = (sec.fields || []).map((field) => {
        if (field.key === 'title') return { ...field, value: headerForm.title.trim() };
        if (field.key === 'subtitle') return { ...field, value: headerForm.subtitle.trim() };
        if (field.key === 'overview') return { ...field, value: headerForm.overview };
        return field;
      });
      return { ...sec, fields: updatedFields };
    });
    await persistSections(nextSections, 'Updated Who We Are page header.');
    setEditingHeader(false);
  };

  const handleUpdateMember = async (sectionId, itemId, changes) => {
    const nextSections = (pageDoc?.sections || []).map((sec) => {
      if (sec.sectionId !== sectionId) return sec;
      const nextItems = (sec.items || []).map((item) =>
        item.itemId === itemId
          ? {
              ...item,
              ...(changes.title !== undefined ? { title: changes.title } : {}),
              ...(changes.subtitle !== undefined ? { subtitle: changes.subtitle } : {}),
              ...(changes.description !== undefined ? { description: changes.description } : {}),
              ...(changes.badge !== undefined ? { badge: changes.badge } : {}),
            }
          : item
      );
      return { ...sec, items: nextItems };
    });
    await persistSections(nextSections, `Updated "${changes.title}" on Who We Are page.`);
  };

  const handleDeleteMember = async (sectionId, itemId) => {
    let removedName = 'member';
    const nextSections = (pageDoc?.sections || []).map((sec) => {
      if (sec.sectionId !== sectionId) return sec;
      const target = (sec.items || []).find((i) => i.itemId === itemId);
      if (target?.title) removedName = target.title;
      return {
        ...sec,
        items: (sec.items || []).filter((item) => item.itemId !== itemId),
      };
    });
    await persistSections(nextSections, `Deleted "${removedName}" from Who We Are page.`);
  };

  const handleAddMember = async (sectionId, payload) => {
    const prefix =
      sectionId === 'managing_committee_bearers'
        ? 'mc'
        : sectionId === 'honorary_members'
        ? 'hon'
        : sectionId === 'leadership_hero'
        ? 'lead'
        : 'cm';
    const nextItem = {
      itemId: `${prefix}-${Date.now()}`,
      title: payload.title,
      subtitle: payload.subtitle || '',
      description: payload.description || '',
      badge: payload.badge || '',
      order: 999,
    };
    const nextSections = (pageDoc?.sections || []).map((sec) => {
      if (sec.sectionId !== sectionId) return sec;
      const items = [...(sec.items || []), { ...nextItem, order: (sec.items || []).length + 1 }];
      return { ...sec, items };
    });
    await persistSections(nextSections, `Added "${payload.title}" to Who We Are page.`);
  };

  const resolveThumbUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http://') || url.startsWith('https://')) return url;
    return `${mainSiteUrl}${url}`;
  };

  const lineageMembers = extractLineageMembers(pageDoc?.sections);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[var(--cyan)] mb-1">
              <Users className="w-5 h-5" />
              <span className="text-xs font-black uppercase tracking-widest font-heading">
                WHO WE ARE PAGE MANAGEMENT
              </span>
            </div>
            <h1 className="text-2xl font-black font-heading text-[var(--text-primary)]">
              Committee Members
            </h1>
            <p className="text-xs text-[var(--text-muted)] mt-1">
              Displays the live Who We Are page below. Click Edit, Update, Delete, or Add Member on any section to update names immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl bg-[var(--bg-tertiary)] p-1 border border-[var(--border-color)]">
              <button
                type="button"
                onClick={() => setPreviewOnly(false)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  !previewOnly
                    ? 'bg-[var(--cyan)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Mode</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewOnly(true)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  previewOnly
                    ? 'bg-[var(--orange)] text-white shadow-sm'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Page View</span>
              </button>
            </div>

            <button
              type="button"
              onClick={loadWhoAreWePage}
              disabled={loading || saving}
              className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <a
              href={`${mainSiteUrl}/who-are-we`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary py-2 px-3.5 text-xs flex items-center gap-1.5"
            >
              <span>Open Live Page</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {notification && (
          <div
            className={`p-3.5 rounded-2xl text-xs font-bold flex items-center justify-between border ${
              notification.type === 'error'
                ? 'bg-red-500/15 border-red-500/30 text-red-400'
                : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
            }`}
          >
            <div className="flex items-center gap-2">
              {notification.type === 'error' ? (
                <AlertCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{notification.text}</span>
            </div>
            <button type="button" onClick={() => setNotification(null)} className="cursor-pointer p-1">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="p-16 text-center rounded-3xl bg-[var(--bg-secondary)] border border-[var(--border-color)] space-y-3">
          <div className="w-8 h-8 border-2 border-[var(--cyan)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-[var(--text-muted)]">Loading Who We Are page...</p>
        </div>
      ) : (
        <div
          className="rounded-3xl bg-[#F8F3E8] border border-[#E7DFD3] shadow-xl p-5 sm:p-8 lg:p-10 space-y-10 text-[#1B362A]"
          style={{ fontFamily: "'Plus Jakarta Sans', sans-serif" }}
        >
          <div className="max-w-4xl mx-auto space-y-8 sm:space-y-10">
            <header className="text-center space-y-2 relative">
              {editingHeader ? (
                <form
                  onSubmit={saveHeaderChanges}
                  className="max-w-2xl mx-auto p-5 rounded-2xl bg-white border border-[#C89B59] shadow-md space-y-3 text-left"
                >
                  <div>
                    <label className="text-[11px] font-bold text-[#A26E33] uppercase block mb-1">
                      Tagline
                    </label>
                    <input
                      type="text"
                      value={headerForm.subtitle}
                      onChange={(e) => setHeaderForm({ ...headerForm, subtitle: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-xs sm:text-sm font-extrabold tracking-widest text-[#A26E33] uppercase"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#A26E33] uppercase block mb-1">
                      Page Title
                    </label>
                    <input
                      type="text"
                      value={headerForm.title}
                      onChange={(e) => setHeaderForm({ ...headerForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-xl sm:text-2xl font-extrabold text-[#1B362A] tracking-tight font-heading"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-[#A26E33] uppercase block mb-1">
                      Overview
                    </label>
                    <textarea
                      rows={3}
                      value={headerForm.overview}
                      onChange={(e) => setHeaderForm({ ...headerForm, overview: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-sm sm:text-base text-[#526558] font-medium leading-relaxed"
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Update Header
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingHeader(false)}
                      className="px-4 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  <p className="text-xs sm:text-sm font-extrabold tracking-widest text-[#A26E33] uppercase">
                    {pageSubtitle.replace(/[·,]\s*ADONI/gi, '').trim()}
                  </p>
                  <h2 className="text-3xl sm:text-4xl font-extrabold text-[#1B362A] tracking-tight font-heading">
                    {pageTitle.replace(/Who Are We/i, 'Who We Are')}
                  </h2>
                  <p className="text-sm sm:text-base text-[#526558] font-medium max-w-3xl mx-auto leading-relaxed whitespace-pre-line">
                    {pageOverview}
                  </p>
                  <div className="w-16 h-1 bg-[#C89B59] rounded-full mx-auto mt-2" />
                  {!previewOnly && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={openHeaderEditor}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#C89B59]/50 text-xs font-bold text-[#1B362A] hover:bg-[#1B362A] hover:text-white transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Edit Who We Are Header</span>
                      </button>
                    </div>
                  )}
                </>
              )}
            </header>

            <section aria-label="Leadership & Local Mission" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
                <h3 className="text-xl sm:text-2xl font-bold text-[#1F3D2F] font-heading">
                  Leadership &amp; Local Mission
                </h3>
                {!previewOnly && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddingLead(true);
                      setNewLeadForm({ role: '', name: '', description: '' });
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[#C89B59] bg-white text-xs font-bold text-[#1B362A] hover:bg-[#FAF6EE] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Leadership Name</span>
                  </button>
                )}
              </div>

              {addingLead && !previewOnly && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!newLeadForm.name.trim()) return;
                    await handleAddMember('leadership_hero', {
                      title: newLeadForm.name.trim(),
                      subtitle: newLeadForm.role.trim() || 'Spiritual Leadership',
                      badge: newLeadForm.role.trim() || 'LEADERSHIP',
                      description: newLeadForm.description.trim(),
                    });
                    setAddingLead(false);
                  }}
                  className="p-4 rounded-2xl bg-white border border-[#C89B59] space-y-3 shadow-sm"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newLeadForm.role}
                      onChange={(e) => setNewLeadForm({ ...newLeadForm, role: e.target.value })}
                      placeholder="Role (e.g. Global Head)"
                      className="px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-[11px] font-bold tracking-wider uppercase text-[#A26E33]"
                    />
                    <input
                      type="text"
                      required
                      value={newLeadForm.name}
                      onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                      placeholder="Full Name *"
                      className="px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-lg font-bold text-[#143224] font-heading"
                    />
                  </div>
                  <input
                    type="text"
                    value={newLeadForm.description}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, description: e.target.value })}
                    placeholder="Short description"
                    className="w-full px-3 py-2 rounded-xl border border-[#E7DFD3] bg-white text-xs sm:text-sm text-[#4E6155] leading-relaxed"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                    >
                      Save Member
                    </button>
                    <button
                      type="button"
                      onClick={() => setAddingLead(false)}
                      className="px-3.5 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-4">
                {lineageMembers.map((member) => {
                  const key = member.itemId || member.id;
                  const isEditingThis = editingLeadId === key;
                  const isDeletingThis = confirmDeleteLeadId === key;

                  return (
                    <article
                      key={key}
                      className="bg-white rounded-2xl border border-[#E7DFD3] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm"
                    >
                      <div className="shrink-0">
                        <LeaderThumb src={resolveThumbUrl(member.thumbImage)} alt={member.name} />
                      </div>

                      <div className="flex-1 min-w-0">
                        {isEditingThis ? (
                          <div className="space-y-2.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={leadForm.role}
                                onChange={(e) => setLeadForm({ ...leadForm, role: e.target.value })}
                                placeholder="Role"
                                className="px-3 py-1.5 rounded-xl border border-[#C89B59] bg-white text-[11px] font-bold tracking-wider uppercase text-[#A26E33]"
                              />
                              <input
                                type="text"
                                value={leadForm.name}
                                onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                                placeholder="Name"
                                className="px-3 py-1.5 rounded-xl border border-[#C89B59] bg-white text-lg font-bold text-[#143224] font-heading"
                              />
                            </div>
                            <input
                              type="text"
                              value={leadForm.description}
                              onChange={(e) => setLeadForm({ ...leadForm, description: e.target.value })}
                              placeholder="Description"
                              className="w-full px-3 py-1.5 rounded-xl border border-[#C89B59] bg-white text-xs sm:text-sm text-[#4E6155] leading-relaxed"
                            />
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={saving || !leadForm.name.trim()}
                                onClick={async () => {
                                  await handleUpdateMember('leadership_hero', key, {
                                    title: leadForm.name.trim(),
                                    badge: leadForm.role.trim(),
                                    description: leadForm.description.trim(),
                                  });
                                  setEditingLeadId(null);
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>Update</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingLeadId(null)}
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                                <span>Cancel</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <p className="text-[11px] font-bold tracking-wider text-[#A26E33] uppercase">
                              {member.role}
                            </p>
                            <h4 className="text-lg font-bold text-[#143224] font-heading">
                              {member.name}
                            </h4>
                            <p className="text-xs sm:text-sm text-[#4E6155] leading-relaxed">
                              {member.description}
                            </p>
                          </>
                        )}
                      </div>

                      {!previewOnly && !isEditingThis && (
                        <div className="flex sm:flex-col items-center gap-2 shrink-0">
                          {isDeletingThis ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={saving}
                                onClick={async () => {
                                  await handleDeleteMember('leadership_hero', key);
                                  setConfirmDeleteLeadId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLeadId(null)}
                                className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setConfirmDeleteLeadId(null);
                                  setEditingLeadId(key);
                                  setLeadForm({
                                    role: member.role || '',
                                    name: member.name || '',
                                    description: member.description || '',
                                  });
                                }}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1B362A]/10 hover:bg-[#1B362A] text-[#1B362A] hover:text-white text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteLeadId(key)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-700 hover:text-white text-xs font-bold transition-colors cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </>
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </section>

            <ManagingCommitteeSection
              sections={pageDoc?.sections}
              editable={!previewOnly}
              saving={saving}
              onUpdateMember={handleUpdateMember}
              onDeleteMember={handleDeleteMember}
              onAddMember={handleAddMember}
            />

            <footer className="pt-4 border-t border-[#E7DFD3] flex items-center justify-between text-xs text-[#6C7B71]">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-[#A26E33]" />
                <span>Chinmaya Mission &amp; Yuva Kendra (CHYK)</span>
              </div>
              <span className="font-semibold">Live Who We Are Preview</span>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
