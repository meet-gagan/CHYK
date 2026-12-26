export const DEFAULT_LINEAGE_MEMBERS = [
  {
    itemId: 'lead-founder',
    id: 'founder',
    role: 'FOUNDER',
    name: 'Chinmayananda Saraswati',
    honorific: 'Pujya Gurudev Swami Chinmayananda Saraswati',
    description: 'The visionary founder whose teachings continue to inspire generations.',
    extendedBio:
      'Pujya Gurudev Swami Chinmayananda Saraswati (1916–1993) was one of the foremost spiritual leaders and teachers of Vedanta in the modern era. Through his dynamic lectures, insightful commentaries on the Upanishads and Bhagavad Gita, and compassionate guidance, he revitalized spiritual education across India and globally.',
    largeImage: '/assets/leadership/swami-chinmayananda.png',
    thumbImage: '/assets/leadership/swami-chinmayananda-thumb.jpg',
    isFounder: true,
  },
  {
    itemId: 'lead-former-head',
    id: 'former-head',
    role: 'Former Global Head',
    name: 'Pujya Swami Tejomayananda',
    honorific: 'Pujya Swami Tejomayananda (Guruji)',
    description:
      "A respected spiritual guide who has contributed to the continuation of Chinmaya Mission's teachings.",
    extendedBio:
      'Pujya Swami Tejomayananda served as the worldwide head of Chinmaya Mission from 1993 to 2017. A poet, philosopher, and profound teacher of Vedanta, Guruji steered the Mission through global expansion while deepening its educational, spiritual, and rural welfare initiatives.',
    largeImage: '/assets/leadership/swami-tejomayananda-official.jpg',
    thumbImage: '/assets/leadership/swami-tejomayananda-thumb.jpg',
  },
  {
    itemId: 'lead-present-head',
    id: 'present-head',
    role: 'Global Head',
    name: 'Pujya Swami Swaroopananda',
    honorific: 'Pujya Swami Swaroopananda',
    description: "Guiding the Mission's spiritual vision and activities.",
    extendedBio:
      'Pujya Swami Swaroopananda is the current worldwide head of Chinmaya Mission. Internationally renowned for his contemporary and inspiring discourses, Swamiji guides hundreds of Chinmaya Mission centers, schools, and youth projects across the world.',
    largeImage: '/assets/leadership/swami-swaroopananda-official.jpg',
    thumbImage: '/assets/leadership/swami-swaroopananda-thumb.jpg',
  },
  {
    itemId: 'lead-resident',
    id: 'resident-acharya',
    role: 'RESIDENT BRAHMACHARI',
    name: 'Brahmachari Narayana Chaitanya',
    honorific: 'Brahmachari Narayana Chaitanya',
    description: 'Serving as the resident of Chinmaya Mission.',
    extendedBio:
      'Serving as the dedicated resident of Chinmaya Mission, coordinating spiritual discourses, youth mentoring programs, daily temple pujas, and community welfare initiatives across the region.',
    largeImage: '/assets/leadership/narayana-chaitanya.jpg',
    thumbImage: '/assets/leadership/narayana-chaitanya-thumb.jpg',
  },
];

export const DEFAULT_OFFICE_BEARERS = [
  { itemId: 'mc-president', designation: 'PRESIDENT', name: 'Yaggati Pratap', badge: 'president' },
  { itemId: 'mc-vp', designation: 'VICE PRESIDENT', name: 'Vitta Radhika', badge: 'row' },
  { itemId: 'mc-sec', designation: 'SECRETARY', name: 'Medehal Raghunath', badge: 'row' },
  { itemId: 'mc-jsec-1', designation: 'JOINT SECRETARY', name: 'Br. Narayana Chaitanya', badge: 'row' },
  { itemId: 'mc-jsec-2', designation: 'JOINT SECRETARY', name: 'K.G. Ramesh', badge: 'row' },
  { itemId: 'mc-treasurer', designation: 'TREASURER', name: 'M. Jagadeesh Chandra Bose', badge: 'treasurer' },
];

export const DEFAULT_HONORARY_MEMBERS = [
  { itemId: 'hon-1', name: 'Vitta Ramesh' },
  { itemId: 'hon-2', name: 'Adappa Mohan Reddy' },
  { itemId: 'hon-3', name: 'H. Sujatha' },
];

export const DEFAULT_COMMITTEE_MEMBERS = [
  { itemId: 'cm-1', name: 'E. Sreenivasulu' },
  { itemId: 'cm-2', name: 'B. Sreenivas Setty' },
  { itemId: 'cm-3', name: 'K. Bhagya Lakshmi' },
  { itemId: 'cm-4', name: 'K. Jaya Lakshmi' },
  { itemId: 'cm-5', name: 'U. Jyothi' },
  { itemId: 'cm-6', name: 'P. Ramesh Kummar' },
  { itemId: 'cm-7', name: 'T. G. Murali' },
];

const getSectionById = (sections, sectionId) =>
  Array.isArray(sections) ? sections.find((s) => s?.sectionId === sectionId) : null;

const getFieldValue = (section, key, fallback = '') => {
  const field = Array.isArray(section?.fields) ? section.fields.find((f) => f?.key === key) : null;
  const val = field?.value;
  return typeof val === 'string' && val.trim() ? val.trim() : fallback;
};

const sortItems = (items = []) =>
  [...items].sort((a, b) => (Number(a?.order) || 0) - (Number(b?.order) || 0));

export const extractLineageMembers = (sections) => {
  const heroSec = getSectionById(sections, 'leadership_hero');
  if (!heroSec || !Array.isArray(heroSec.items)) {
    return DEFAULT_LINEAGE_MEMBERS;
  }

  return sortItems(heroSec.items).map((item, idx) => {
    const base =
      DEFAULT_LINEAGE_MEMBERS.find((m) => m.itemId === item.itemId || m.id === item.itemId) ||
      DEFAULT_LINEAGE_MEMBERS[idx] ||
      {};
    const isResidentFallbackName =
      item.itemId === 'lead-founder' && item.title === 'Swami Chinmayananda Saraswati';
    const resolvedName = isResidentFallbackName
      ? base.name
      : (item.title || base.name || '').trim();
    const resolvedRole =
      (item.badge && item.badge.trim()) ||
      base.role ||
      (item.subtitle || '').trim() ||
      'LEADERSHIP';
    return {
      ...base,
      itemId: item.itemId || base.itemId || `lead-${idx + 1}`,
      id: base.id || item.itemId || `lead-${idx + 1}`,
      role: resolvedRole,
      name: resolvedName,
      subtitle: (item.subtitle || base.honorific || resolvedName).trim(),
      description: (item.description || base.description || '').trim(),
      largeImage: base.largeImage || item.imageUrl || '/assets/leadership/swami-chinmayananda.png',
      thumbImage: base.thumbImage || item.imageUrl || '/assets/leadership/swami-chinmayananda-thumb.jpg',
    };
  });
};

export const extractCommitteeState = (sections) => {
  const bearersSec = getSectionById(sections, 'managing_committee_bearers');
  const honorarySec = getSectionById(sections, 'honorary_members');
  const committeeSec = getSectionById(sections, 'committee_members');

  const bearersList =
    bearersSec && Array.isArray(bearersSec.items)
      ? sortItems(bearersSec.items).map((item, idx) => ({
          itemId: item.itemId || `bearer-${idx + 1}`,
          name: (item.title || '').trim(),
          designation: (item.subtitle || '').trim(),
          badge:
            item.badge ||
            (/president/i.test(item.subtitle || '') && !/vice/i.test(item.subtitle || '')
              ? 'president'
              : /treasurer/i.test(item.subtitle || '')
              ? 'treasurer'
              : 'row'),
        }))
      : DEFAULT_OFFICE_BEARERS;

  const president = bearersList.find((b) => b.badge === 'president') || null;
  const treasurer = bearersList.find((b) => b.badge === 'treasurer') || null;
  const officeBearers = bearersList.filter((b) => b !== president && b !== treasurer);

  const honoraryMembers =
    honorarySec && Array.isArray(honorarySec.items)
      ? sortItems(honorarySec.items).map((item, idx) => ({
          itemId: item.itemId || `hon-${idx + 1}`,
          name: (item.title || '').trim(),
        }))
      : DEFAULT_HONORARY_MEMBERS;

  const committeeMembers =
    committeeSec && Array.isArray(committeeSec.items)
      ? sortItems(committeeSec.items).map((item, idx) => ({
          itemId: item.itemId || `cm-${idx + 1}`,
          name: (item.title || '').trim(),
        }))
      : DEFAULT_COMMITTEE_MEMBERS;

  return {
    centerLabel: getFieldValue(bearersSec, 'centerLabel', 'OUR CENTER'),
    heading: getFieldValue(bearersSec, 'heading', 'MANAGING COMMITTEE'),
    subtitle: getFieldValue(
      bearersSec,
      'subtitle',
      'Working together for a stronger community and a brighter future'
    ),
    footerTagline: getFieldValue(bearersSec, 'footerTagline', 'TRADITION • SERVICE • TOGETHERNESS'),
    honoraryHeading: getFieldValue(honorarySec, 'heading', 'HONORARY MEMBERS'),
    committeeHeading: getFieldValue(committeeSec, 'heading', 'COMMITTEE MEMBERS'),
    bearers: bearersList,
    president,
    officeBearers,
    treasurer,
    honoraryMembers,
    committeeMembers,
  };
};
