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

const MemberPlaqueCard = ({
  sectionId,
  member,
  showDesignation = false,
  isPresident = false,
  editable,
  saving,
  editingKey,
  confirmDeleteKey,
  editValues,
  setEditValues,
  onStartEdit,
  onCancelEdit,
  onStartDelete,
  onCancelDelete,
  onUpdateMember,
  onDeleteMember,
  className = '',
}) => {
  const key = `${sectionId}:${member.itemId}`;
  const isEditing = editable && editingKey === key;
  const isConfirming = editable && confirmDeleteKey === key;

  return (
    <article
      className={`mc-card flex flex-col items-center justify-center text-center ${
        isPresident ? 'p-6 sm:p-7' : 'p-4 sm:p-5 min-h-[104px]'
      } ${className}`}
    >
      <CardCorners />
      {isEditing ? (
        <div className="relative z-10 w-full space-y-2 mt-1">
          {showDesignation && (
            <input
              type="text"
              value={editValues.subtitle}
              onChange={(e) => setEditValues({ ...editValues, subtitle: e.target.value })}
              placeholder="Designation"
              className="w-full px-2.5 py-1.5 rounded-lg border border-[#B49350] bg-white mc-designation text-xs sm:text-sm text-center uppercase focus:outline-none"
            />
          )}
          <input
            type="text"
            value={editValues.title}
            onChange={(e) => setEditValues({ ...editValues, title: e.target.value })}
            placeholder="Member Name"
            className="w-full px-2.5 py-1.5 rounded-lg border border-[#B49350] bg-white mc-name-serif mc-text-navy text-base sm:text-lg font-bold text-center leading-snug focus:outline-none"
          />
          <div className="flex items-center justify-center gap-1.5 pt-1">
            <button
              type="button"
              disabled={saving || !editValues.title.trim()}
              onClick={async () => {
                await onUpdateMember(sectionId, member.itemId, {
                  title: editValues.title.trim(),
                  ...(showDesignation ? { subtitle: editValues.subtitle.trim() } : {}),
                });
                onCancelEdit();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-bold cursor-pointer disabled:opacity-50"
            >
              <Check className="w-3 h-3" />
              <span>Update</span>
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
            >
              <X className="w-3 h-3" />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <>
          {showDesignation && member.designation && (
            <span
              className={`${
                isPresident ? 'text-xs sm:text-sm' : 'text-[11px] sm:text-xs'
              } mc-designation uppercase`}
            >
              {member.designation}
            </span>
          )}
          <CardDivider className={isPresident ? 'my-2.5 w-20' : showDesignation ? 'my-2 w-16' : 'my-1.5 w-14'} />
          <div
            className={`${
              isPresident
                ? 'text-xl sm:text-2xl md:text-[26px]'
                : showDesignation
                ? 'text-base sm:text-lg'
                : 'text-sm sm:text-base'
            } font-bold mc-name-serif mc-text-navy leading-snug`}
          >
            {member.name}
          </div>
          {editable && (
            <div className="relative z-10 mt-2.5 flex items-center justify-center gap-1.5">
              {isConfirming ? (
                <>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={async () => {
                      await onDeleteMember(sectionId, member.itemId);
                      onCancelDelete();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    type="button"
                    onClick={onCancelDelete}
                    className="px-2.5 py-1 rounded-lg bg-slate-200 text-slate-800 text-[11px] font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => onStartEdit(sectionId, member)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1B362A]/10 hover:bg-[#1B362A] text-[#1B362A] hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartDelete(sectionId, member)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-500/10 hover:bg-red-600 text-red-700 hover:text-white text-[11px] font-bold transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </>
              )}
            </div>
          )}
        </>
      )}
    </article>
  );
};

export const ManagingCommitteeSection = ({
  sections,
  editable = false,
  saving = false,
  onUpdateMember,
  onDeleteMember,
  onAddMember,
}) => {
  const committee = extractCommitteeState(sections);
  const [editingKey, setEditingKey] = useState(null);
  const [editValues, setEditValues] = useState({ title: '', subtitle: '' });
  const [confirmDeleteKey, setConfirmDeleteKey] = useState(null);
  const [addingSection, setAddingSection] = useState(null);
  const [addValues, setAddValues] = useState({ title: '', subtitle: '' });

  const startEdit = (sectionId, item) => {
    setConfirmDeleteKey(null);
    setAddingSection(null);
    setEditingKey(`${sectionId}:${item.itemId}`);
    setEditValues({
      title: item.name || '',
      subtitle: item.designation || '',
    });
  };

  const startDelete = (sectionId, item) => {
    setEditingKey(null);
    setConfirmDeleteKey(`${sectionId}:${item.itemId}`);
  };

  const submitAdd = async (e, sectionId, includeDesignation) => {
    e.preventDefault();
    if (!addValues.title.trim()) return;
    await onAddMember(sectionId, {
      title: addValues.title.trim(),
      subtitle: includeDesignation ? addValues.subtitle.trim() : '',
    });
    setAddingSection(null);
    setAddValues({ title: '', subtitle: '' });
  };

  const cardSharedProps = {
    editable,
    saving,
    editingKey,
    confirmDeleteKey,
    editValues,
    setEditValues,
    onStartEdit: startEdit,
    onCancelEdit: () => setEditingKey(null),
    onStartDelete: startDelete,
    onCancelDelete: () => setConfirmDeleteKey(null),
    onUpdateMember,
    onDeleteMember,
  };

  const renderThreeColGrid = (sectionId, list) =>
    list.map((member, idx) => {
      const isLast = idx === list.length - 1;
      const centerLg = isLast && list.length % 3 === 1 ? 'lg:col-start-2' : '';
      const centerSm =
        isLast && list.length % 2 === 1
          ? 'sm:col-span-2 sm:max-w-[calc(50%-0.5rem)] sm:mx-auto sm:w-full lg:col-span-1 lg:max-w-none'
          : '';
      return (
        <MemberPlaqueCard
          key={member.itemId}
          sectionId={sectionId}
          member={member}
          className={`${centerLg} ${centerSm}`}
          {...cardSharedProps}
        />
      );
    });

  const renderAddForm = (sectionId, includeDesignation, label) => {
    if (!editable) return null;
    if (addingSection !== sectionId) {
      return (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => {
              setEditingKey(null);
              setConfirmDeleteKey(null);
              setAddingSection(sectionId);
              setAddValues({ title: '', subtitle: includeDesignation ? 'JOINT SECRETARY' : '' });
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-dashed border-[#B49350] bg-white/70 hover:bg-white text-[#1B362A] text-xs font-bold transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        </div>
      );
    }

    return (
      <form
        onSubmit={(e) => submitAdd(e, sectionId, includeDesignation)}
        className="mt-4 max-w-md mx-auto p-4 rounded-2xl bg-white/90 border border-[#B49350]/50 shadow-sm space-y-2.5"
      >
        {includeDesignation && (
          <input
            type="text"
            value={addValues.subtitle}
            onChange={(e) => setAddValues({ ...addValues, subtitle: e.target.value })}
            placeholder="Role (e.g. JOINT SECRETARY)"
            className="w-full px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-xs mc-designation uppercase bg-white focus:outline-none"
          />
        )}
        <input
          type="text"
          required
          value={addValues.title}
          onChange={(e) => setAddValues({ ...addValues, title: e.target.value })}
          placeholder="Member Full Name *"
          className="w-full px-3 py-1.5 rounded-xl border border-[#B49350]/60 text-sm font-bold mc-name-serif mc-text-navy bg-white focus:outline-none"
        />
        <div className="flex items-center justify-end gap-2">
          <button
            type="submit"
            disabled={saving || !addValues.title.trim()}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
          >
            Save Member
          </button>
          <button
            type="button"
            onClick={() => setAddingSection(null)}
            className="px-3 py-1.5 rounded-xl bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
        </div>
      </form>
    );
  };

  return (
    <section
      aria-label="Managing Committee"
      className="mc-section rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-12 space-y-10 sm:space-y-12 relative overflow-hidden"
    >
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="text-center space-y-3 max-w-2xl mx-auto">
          <div className="flex items-center justify-center gap-3 sm:gap-4 w-full">
            <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-r from-transparent via-[#B49350]/80 to-[#B49350]" />
            <LotusIcon className="w-6 h-6 sm:w-8 sm:h-8 shrink-0 text-[#B49350]" color="#B49350" />
            <span className="h-[1px] w-12 sm:w-20 bg-gradient-to-l from-transparent via-[#B49350]/80 to-[#B49350]" />
          </div>

          <p className="text-xs sm:text-sm mc-designation uppercase">
            {committee.centerLabel}
          </p>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mc-heading-serif mc-text-navy tracking-wide">
            {committee.heading}
          </h2>

          <div className="flex items-center justify-center gap-2 pt-0.5" aria-hidden="true">
            <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-r from-transparent to-[#B49350]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350]" />
            <span className="w-12 sm:w-16 h-[1.5px] bg-[#B49350]" />
            <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350]" />
            <span className="w-8 sm:w-12 h-[1px] bg-gradient-to-l from-transparent to-[#B49350]" />
          </div>

          <p className="text-sm sm:text-base mc-text-subtitle font-medium leading-relaxed">
            {committee.subtitle}
          </p>
        </header>

        <div className="space-y-6">
          {committee.president && (
            <div className="flex justify-center">
              <MemberPlaqueCard
                sectionId="managing_committee_bearers"
                member={committee.president}
                showDesignation
                isPresident
                className="w-full max-w-md"
                {...cardSharedProps}
              />
            </div>
          )}

          {committee.officeBearers.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {committee.officeBearers.map((member, idx) => {
                const isLastOdd =
                  idx === committee.officeBearers.length - 1 &&
                  committee.officeBearers.length % 2 === 1;
                return (
                  <MemberPlaqueCard
                    key={member.itemId}
                    sectionId="managing_committee_bearers"
                    member={member}
                    showDesignation
                    className={
                      isLastOdd
                        ? 'md:col-span-2 md:max-w-[calc(50%-0.5rem)] md:mx-auto md:w-full'
                        : ''
                    }
                    {...cardSharedProps}
                  />
                );
              })}
            </div>
          )}

          {committee.treasurer && (
            <div className="flex justify-center">
              <MemberPlaqueCard
                sectionId="managing_committee_bearers"
                member={committee.treasurer}
                showDesignation
                className="w-full max-w-md"
                {...cardSharedProps}
              />
            </div>
          )}

          {renderAddForm('managing_committee_bearers', true, 'Add Office Bearer')}
        </div>

        <div className="space-y-6 pt-2">
          <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
            <div className="flex items-center gap-1.5 flex-1 justify-end">
              <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#B49350]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
            </div>
            <h3 className="mc-heading-serif text-sm sm:text-lg md:text-xl font-bold tracking-wider mc-text-navy uppercase text-center px-1 sm:px-2 shrink-0">
              {committee.honoraryHeading}
            </h3>
            <div className="flex items-center gap-1.5 flex-1 justify-start">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
              <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#B49350]" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-4xl mx-auto">
            {renderThreeColGrid('honorary_members', committee.honoraryMembers)}
          </div>
          {renderAddForm('honorary_members', false, 'Add Honorary Member')}
        </div>

        <div className="space-y-6 pt-2">
          <div className="flex items-center justify-center gap-3 sm:gap-4 max-w-md mx-auto">
            <div className="flex items-center gap-1.5 flex-1 justify-end">
              <span className="h-[1px] w-full bg-gradient-to-r from-transparent to-[#B49350]" />
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
            </div>
            <h3 className="mc-heading-serif text-sm sm:text-lg md:text-xl font-bold tracking-wider mc-text-navy uppercase text-center px-1 sm:px-2 shrink-0">
              {committee.committeeHeading}
            </h3>
            <div className="flex items-center gap-1.5 flex-1 justify-start">
              <span className="w-1.5 h-1.5 rotate-45 bg-[#B49350] shrink-0" />
              <span className="h-[1px] w-full bg-gradient-to-l from-transparent to-[#B49350]" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 max-w-4xl mx-auto">
            {renderThreeColGrid('committee_members', committee.committeeMembers)}
          </div>
          {renderAddForm('committee_members', false, 'Add Committee Member')}
        </div>

        <div className="pt-6 sm:pt-8 border-t border-[#B49350]/30 flex flex-col items-center justify-center gap-2.5">
          <LotusIcon className="w-5 h-5 sm:w-6 sm:h-6 text-[#B49350]" color="#B49350" />
          <span className="mc-heading-serif text-[11px] sm:text-xs font-semibold tracking-[0.25em] text-[#9A7632] uppercase text-center">
            {committee.footerTagline}
          </span>
        </div>
      </div>
    </section>
  );
};
