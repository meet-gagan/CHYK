import React, { useState } from 'react';
import { Pencil, Trash2, Check, X, Plus } from 'lucide-react';
import { extractCommitteeState } from '../utils/whoAreWeData';
import './ManagingCommittee.css';

const LotusIcon = ({ className = 'w-6 h-6', color = '#B49350' }) => (
  <svg
    viewBox="0 0 100 70"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M50 8 C50 8 58 25 58 42 C58 50 54 55 50 56 C46 55 42 50 42 42 C42 25 50 8 50 8 Z"
      fill={color}
    />
    <path
      d="M50 18 C58 26 72 34 72 45 C72 52 66 56 60 56 C55 56 52 53 50 50 C48 53 45 56 40 56 C34 56 28 52 28 45 C28 34 42 26 50 18 Z"
      fill={color}
      opacity="0.88"
    />
    <path
      d="M50 28 C62 34 84 40 84 50 C84 56 78 59 72 59 C65 59 58 55 54 50 C52 53 48 55 46 55 C42 55 35 59 28 59 C22 59 16 56 16 50 C16 40 38 34 50 28 Z"
      fill={color}
      opacity="0.75"
    />
    <path
      d="M36 57 C42 61 58 61 64 57 C61 61 56 63 50 63 C44 63 39 61 36 57 Z"
      fill={color}
    />
    <circle cx="50" cy="46" r="2.5" fill="#FAF6EE" />
  </svg>
);

const CardDivider = ({ className = 'my-2' }) => (
  <div
    className={`flex items-center justify-center gap-1.5 w-16 mx-auto ${className}`}
    aria-hidden="true"
  >
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent to-[#B49350]/60" />
    <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350]/80 shrink-0" />
    <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent to-[#B49350]/60" />
  </div>
);

const CardCorners = () => (
  <>
    <div className="mc-card-inner" aria-hidden="true" />
    <span className="mc-corner mc-corner-tl" aria-hidden="true" />
    <span className="mc-corner mc-corner-tr" aria-hidden="true" />
    <span className="mc-corner mc-corner-bl" aria-hidden="true" />
    <span className="mc-corner mc-corner-br" aria-hidden="true" />
  </>
);

const MemberCardActions = ({
  editable,
  isEditing,
  isConfirmingDelete,
  saving,
  onStartEdit,
  onRequestDelete,
  onConfirmDelete,
  onCancelDelete,
}) => {
  if (!editable || isEditing) return null;

  if (isConfirmingDelete) {
    return (
      <div className="relative z-10 mt-2.5 flex items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={onConfirmDelete}
          disabled={saving}
          className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
        >
          Confirm Delete
        </button>
        <button
          type="button"
          onClick={onCancelDelete}
          disabled={saving}
          className="px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="relative z-10 mt-2.5 flex items-center justify-center gap-1.5">
      <button
        type="button"
        onClick={onStartEdit}
        disabled={saving}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B362A]/10 hover:bg-[#1B362A] text-[#1B362A] hover:text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
      >
        <Pencil className="w-3 h-3" />
        <span>Edit</span>
      </button>
      <button
        type="button"
        onClick={onRequestDelete}
        disabled={saving}
        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-700 hover:text-white text-[11px] font-bold transition-colors cursor-pointer disabled:opacity-50"
      >
        <Trash2 className="w-3 h-3" />
        <span>Delete</span>
      </button>
    </div>
  );
};

export const ManagingCommittee = ({
  sections = null,
  editable = false,
  saving = false,
  onUpdateMember,
  onDeleteMember,
  onAddMember,
}) => {
  const data = extractCommitteeState(sections);
  const [editingKey, setEditingKey] = useState(null);
  const [draftName, setDraftName] = useState('');
  const [draftDesignation, setDraftDesignation] = useState('');
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null);
  const [addingSection, setAddingSection] = useState(null);
  const [newName, setNewName] = useState('');
  const [newDesignation, setNewDesignation] = useState('');

  const beginEdit = (key, name, designation = '') => {
    setConfirmDeleteKey(null);
    setEditingKey(key);
    setDraftName(name || '');
    setDraftDesignation(designation || '');
  };

  const cancelEdit = () => {
    setEditingKey(null);
    setDraftName('');
    setDraftDesignation('');
  };

  const submitEdit = async (sectionId, itemId, includeDesignation) => {
    const cleanName = draftName.trim();
    if (!cleanName || !onUpdateMember) return;
    await onUpdateMember(sectionId, itemId, {
      title: cleanName,
      ...(includeDesignation ? { subtitle: draftDesignation.trim() || 'OFFICE BEARER' } : {}),
    });
    cancelEdit();
  };

  const confirmDelete = async (sectionId, itemId) => {
    if (!onDeleteMember) return;
    await onDeleteMember(sectionId, itemId);
    setConfirmDeleteKey(null);
  };

  const openAddForm = (sectionId, defaultDesignation = '') => {
    setAddingSection(sectionId);
    setNewName('');
    setNewDesignation(defaultDesignation);
  };

  const submitAdd = async (e, sectionId, includeDesignation) => {
    e.preventDefault();
    const cleanName = newName.trim();
    if (!cleanName || !onAddMember) return;
    await onAddMember(sectionId, {
      title: cleanName,
      ...(includeDesignation ? { subtitle: newDesignation.trim() || 'MEMBER', badge: 'row' } : {}),
    });
    setAddingSection(null);
    setNewName('');
    setNewDesignation('');
  };

  const renderInlineEditor = (sectionId, itemId, includeDesignation) => (
    <div className="relative z-10 w-full space-y-2 mt-1">
      {includeDesignation && (
        <input
          type="text"
          value={draftDesignation}
          onChange={(e) => setDraftDesignation(e.target.value)}
          placeholder="Designation"
          className="w-full px-2.5 py-1.5 rounded-lg border border-[#B49350] bg-white mc-designation text-xs sm:text-sm text-center uppercase focus:outline-none"
        />
      )}
      <input
        type="text"
        value={draftName}
        onChange={(e) => setDraftName(e.target.value)}
        placeholder="Member Name"
        className="w-full px-2.5 py-1.5 rounded-lg border border-[#B49350] bg-white mc-name-serif mc-text-navy text-base sm:text-lg font-bold text-center leading-snug focus:outline-none"
      />
      <div className="flex items-center justify-center gap-1.5">
        <button
          type="button"
          disabled={saving || !draftName.trim()}
          onClick={() => submitEdit(sectionId, itemId, includeDesignation)}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
        >
          <Check className="w-3 h-3" />
          <span>Update</span>
        </button>
        <button
          type="button"
          disabled={saving}
          onClick={cancelEdit}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-[11px] font-bold cursor-pointer"
        >
          <X className="w-3 h-3" />
          <span>Cancel</span>
        </button>
      </div>
    </div>
  );

  return (
    <section
      aria-label="Managing Committee"
      className="mc-section rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 space-y-10 sm:space-y-12 relative overflow-hidden transition-all duration-300"
    >
      <header className="text-center space-y-3 max-w-2xl mx-auto">
        <div className="flex items-center justify-center gap-3 sm:gap-4 w-full">
          <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#B49350]/80 to-[#B49350]" />
          <LotusIcon className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 text-[#B49350]" color="#B49350" />
          <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#B49350]/80 to-[#B49350]" />
        </div>

        <p className="text-xs sm:text-sm mc-designation uppercase">
          {data.centerLabel}
        </p>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mc-heading-serif mc-text-navy tracking-wide">
          {data.heading}
        </h2>

        <div className="flex items-center justify-center gap-2 pt-0.5" aria-hidden="true">
          <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-r from-transparent to-[#B49350]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350]" />
          <span className="w-12 sm:w-16 h-[1.5px] bg-[#B49350]" />
          <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350]" />
          <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-l from-transparent to-[#B49350]" />
        </div>

        <p className="text-sm sm:text-base mc-text-subtitle font-medium leading-relaxed">
          {data.subtitle}
        </p>
      </header>

      <div className="space-y-6 sm:space-y-8">
        {data.president && (
          <div className="flex justify-center">
            <article className="mc-card w-full max-w-md p-6 sm:p-7 flex flex-col items-center justify-center text-center">
              <CardCorners />
              {editingKey === `managing_committee_bearers:${data.president.itemId}` ? (
                renderInlineEditor('managing_committee_bearers', data.president.itemId, true)
              ) : (
                <>
                  <span className="text-xs sm:text-sm mc-designation uppercase">
                    {data.president.designation}
                  </span>
                  <CardDivider className="my-2.5 w-20" />
                  <h3 className="text-xl sm:text-2xl md:text-[26px] font-bold mc-name-serif mc-text-navy leading-snug">
                    {data.president.name}
                  </h3>
                  <MemberCardActions
                    editable={editable}
                    isEditing={false}
                    isConfirmingDelete={confirmDeleteKey === `managing_committee_bearers:${data.president.itemId}`}
                    saving={saving}
                    onStartEdit={() =>
                      beginEdit(
                        `managing_committee_bearers:${data.president.itemId}`,
                        data.president.name,
                        data.president.designation
                      )
                    }
                    onRequestDelete={() => setConfirmDeleteKey(`managing_committee_bearers:${data.president.itemId}`)}
                    onConfirmDelete={() => confirmDelete('managing_committee_bearers', data.president.itemId)}
                    onCancelDelete={() => setConfirmDeleteKey(null)}
                  />
                </>
              )}
            </article>
          </div>
        )}

        {data.officeBearers.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {data.officeBearers.map((member, index) => {
              const key = `managing_committee_bearers:${member.itemId || index}`;
              const isEditing = editingKey === key;
              return (
                <article
                  key={member.itemId || index}
                  className="mc-card p-4 sm:p-5 flex flex-col items-center justify-center text-center min-h-[110px]"
                >
                  <CardCorners />
                  {isEditing ? (
                    renderInlineEditor('managing_committee_bearers', member.itemId, true)
                  ) : (
                    <>
                      <span className="text-[11px] sm:text-xs mc-designation uppercase">
                        {member.designation}
                      </span>
                      <CardDivider className="my-2 w-16" />
                      <h3 className="text-base sm:text-lg font-bold mc-name-serif mc-text-navy leading-snug">
                        {member.name}
                      </h3>
                      <MemberCardActions
                        editable={editable}
                        isEditing={false}
                        isConfirmingDelete={confirmDeleteKey === key}
                        saving={saving}
                        onStartEdit={() => beginEdit(key, member.name, member.designation)}
                        onRequestDelete={() => setConfirmDeleteKey(key)}
                        onConfirmDelete={() => confirmDelete('managing_committee_bearers', member.itemId)}
                        onCancelDelete={() => setConfirmDeleteKey(null)}
                      />
                    </>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {data.treasurer && (
          <div className="flex justify-center">
            <article className="mc-card w-full sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.9375rem)] max-w-xs p-4 sm:p-5 flex flex-col items-center justify-center text-center min-h-[110px]">
              <CardCorners />
              {editingKey === `managing_committee_bearers:${data.treasurer.itemId}` ? (
                renderInlineEditor('managing_committee_bearers', data.treasurer.itemId, true)
              ) : (
                <>
                  <span className="text-[11px] sm:text-xs mc-designation uppercase">
                    {data.treasurer.designation}
                  </span>
                  <CardDivider className="my-2 w-16" />
                  <h3 className="text-base sm:text-lg font-bold mc-name-serif mc-text-navy leading-snug">
                    {data.treasurer.name}
                  </h3>
                  <MemberCardActions
                    editable={editable}
                    isEditing={false}
                    isConfirmingDelete={confirmDeleteKey === `managing_committee_bearers:${data.treasurer.itemId}`}
                    saving={saving}
                    onStartEdit={() =>
                      beginEdit(
                        `managing_committee_bearers:${data.treasurer.itemId}`,
                        data.treasurer.name,
                        data.treasurer.designation
                      )
                    }
                    onRequestDelete={() => setConfirmDeleteKey(`managing_committee_bearers:${data.treasurer.itemId}`)}
                    onConfirmDelete={() => confirmDelete('managing_committee_bearers', data.treasurer.itemId)}
                    onCancelDelete={() => setConfirmDeleteKey(null)}
                  />
                </>
              )}
            </article>
          </div>
        )}

        {editable && (
          <div className="flex justify-center pt-1">
            {addingSection === 'managing_committee_bearers' ? (
              <form
                onSubmit={(e) => submitAdd(e, 'managing_committee_bearers', true)}
                className="flex flex-wrap items-center justify-center gap-2 p-3 rounded-2xl bg-white/90 border border-[#B49350]/50 shadow-sm"
              >
                <input
                  type="text"
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                  placeholder="Role (e.g. JOINT SECRETARY)"
                  className="px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-xs mc-designation uppercase bg-white focus:outline-none"
                />
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Member Full Name *"
                  className="px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-sm font-bold mc-name-serif mc-text-navy bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Save Office Bearer
                </button>
                <button
                  type="button"
                  onClick={() => setAddingSection(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => openAddForm('managing_committee_bearers', 'JOINT SECRETARY')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#B49350] text-xs font-bold text-[#1B362A] bg-white/70 hover:bg-white cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Office Bearer</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
          <div className="flex items-center gap-1.5 flex-1 justify-end">
            <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#B49350]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
          </div>
          <h3 className="mc-heading-serif text-sm sm:text-lg md:text-xl font-bold tracking-wider mc-text-navy uppercase text-center px-1 sm:px-2 shrink-0">
            {data.honoraryHeading}
          </h3>
          <div className="flex items-center gap-1.5 flex-1 justify-start">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
            <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#B49350]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 max-w-4xl mx-auto">
          {data.honoraryMembers.map((member, index) => {
            const key = `honorary_members:${member.itemId || index}`;
            const isEditing = editingKey === key;
            return (
              <article
                key={member.itemId || index}
                className="mc-card p-4 sm:p-5 flex flex-col items-center justify-center text-center min-h-[96px] sm:min-h-[104px]"
              >
                <CardCorners />
                {isEditing ? (
                  renderInlineEditor('honorary_members', member.itemId, false)
                ) : (
                  <>
                    <CardDivider className="my-1.5 w-14" />
                    <h4 className="text-sm sm:text-base font-bold mc-name-serif mc-text-navy leading-snug">
                      {member.name}
                    </h4>
                    <MemberCardActions
                      editable={editable}
                      isEditing={false}
                      isConfirmingDelete={confirmDeleteKey === key}
                      saving={saving}
                      onStartEdit={() => beginEdit(key, member.name)}
                      onRequestDelete={() => setConfirmDeleteKey(key)}
                      onConfirmDelete={() => confirmDelete('honorary_members', member.itemId)}
                      onCancelDelete={() => setConfirmDeleteKey(null)}
                    />
                  </>
                )}
              </article>
            );
          })}
        </div>

        {editable && (
          <div className="flex justify-center">
            {addingSection === 'honorary_members' ? (
              <form
                onSubmit={(e) => submitAdd(e, 'honorary_members', false)}
                className="flex flex-wrap items-center justify-center gap-2 p-3 rounded-2xl bg-white/90 border border-[#B49350]/50 shadow-sm"
              >
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Honorary Member Name *"
                  className="px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-sm font-bold mc-name-serif mc-text-navy bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Add Honorary Member
                </button>
                <button
                  type="button"
                  onClick={() => setAddingSection(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => openAddForm('honorary_members')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#B49350] text-xs font-bold text-[#1B362A] bg-white/70 hover:bg-white cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Honorary Member</span>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="space-y-6 pt-2">
        <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
          <div className="flex items-center gap-1.5 flex-1 justify-end">
            <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#B49350]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
          </div>
          <h3 className="mc-heading-serif text-sm sm:text-lg md:text-xl font-bold tracking-wider mc-text-navy uppercase text-center px-1 sm:px-2 shrink-0">
            {data.committeeHeading}
          </h3>
          <div className="flex items-center gap-1.5 flex-1 justify-start">
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
            <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#B49350]" />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 sm:gap-6 max-w-4xl mx-auto">
          {data.committeeMembers.map((member, index) => {
            const count = data.committeeMembers.length;
            const isLast = index === count - 1;
            const centerDesktopLast = count % 3 === 1 && isLast;
            const centerTabletLast = count % 2 === 1 && isLast;
            const key = `committee_members:${member.itemId || index}`;
            const isEditing = editingKey === key;

            return (
              <article
                key={member.itemId || index}
                className={`mc-card p-4 sm:p-5 flex flex-col items-center justify-center text-center min-h-[96px] sm:min-h-[104px] ${
                  centerDesktopLast ? 'md:col-start-2' : ''
                } ${
                  centerTabletLast
                    ? 'sm:max-md:col-span-2 sm:max-md:max-w-xs sm:max-md:mx-auto sm:max-md:w-full'
                    : ''
                }`}
              >
                <CardCorners />
                {isEditing ? (
                  renderInlineEditor('committee_members', member.itemId, false)
                ) : (
                  <>
                    <CardDivider className="my-1.5 w-14" />
                    <h4 className="text-sm sm:text-base font-bold mc-name-serif mc-text-navy leading-snug">
                      {member.name}
                    </h4>
                    <MemberCardActions
                      editable={editable}
                      isEditing={false}
                      isConfirmingDelete={confirmDeleteKey === key}
                      saving={saving}
                      onStartEdit={() => beginEdit(key, member.name)}
                      onRequestDelete={() => setConfirmDeleteKey(key)}
                      onConfirmDelete={() => confirmDelete('committee_members', member.itemId)}
                      onCancelDelete={() => setConfirmDeleteKey(null)}
                    />
                  </>
                )}
              </article>
            );
          })}
        </div>

        {editable && (
          <div className="flex justify-center">
            {addingSection === 'committee_members' ? (
              <form
                onSubmit={(e) => submitAdd(e, 'committee_members', false)}
                className="flex flex-wrap items-center justify-center gap-2 p-3 rounded-2xl bg-white/90 border border-[#B49350]/50 shadow-sm"
              >
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Committee Member Name *"
                  className="px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-sm font-bold mc-name-serif mc-text-navy bg-white focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={saving}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  Add Committee Member
                </button>
                <button
                  type="button"
                  onClick={() => setAddingSection(null)}
                  className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => openAddForm('committee_members')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#B49350] text-xs font-bold text-[#1B362A] bg-white/70 hover:bg-white cursor-pointer transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Committee Member</span>
              </button>
            )}
          </div>
        )}
      </div>

      <footer className="pt-6 sm:pt-8 border-t border-[#B49350]/30 flex flex-col items-center justify-center gap-2.5">
        <LotusIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#B49350]" color="#B49350" />
        <p className="mc-heading-serif text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-[#9A7632] uppercase text-center">
          {data.footerTagline}
        </p>
      </footer>
    </section>
  );
};

export default ManagingCommittee;
