import Footer from '../models/Footer.js';

export const normalizeWebsite = (rawWebsite) => {
  const val = (rawWebsite || 'chinmaya').toString().trim().toLowerCase();
  return val === 'marathon' ? 'marathon' : 'chinmaya';
};

const BASE_CONTACT = {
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
};

export const getDefaultFooterConfig = (rawWebsite = 'chinmaya') => {
  const website = normalizeWebsite(rawWebsite);

  if (website === 'marathon') {
    return {
      website: 'marathon',
      isEnabled: true,
      disabledMessage: '',
      brand: {
        title: 'ANTI-DRUG 2027',
        description:
          '"WE RISE. WE RUN. WE RESIST." — A youth-focused anti-drug movement inspiring health, strength, purpose, and clean living across Adoni.',
        logoUrl: '',
      },
      organizedBy: {
        heading: 'ORGANIZED BY:',
        text: 'Chinmaya Mission, Adoni & Chinmaya Yuva Kendra, Adoni',
      },
      initiativeBy: {
        heading: 'AN INITIATIVE BY',
        text: 'CHINMAYA YUVA KENDRA, ADONI',
      },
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
        ...BASE_CONTACT,
        address: { ...BASE_CONTACT.address },
        phoneNumbers: [...BASE_CONTACT.phoneNumbers],
        emails: [...BASE_CONTACT.emails],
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
      pledge: {
        heading: 'Our Motto',
        title: 'TO GIVE MAXIMUM HAPPINESS',
        description:
          '"To give maximum happiness to the maximum number of people for the maximum time is our motto." — Pujya Gurudev Swami Chinmayananda',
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
  }

  return {
    website: 'chinmaya',
    isEnabled: true,
    disabledMessage: '',
    brand: {
      title: 'CHINMAYA MISSION, ADONI',
      description:
        'A spiritual and cultural organisation established in 1992, dedicated to sharing timeless Vedic wisdom, human values, and inspiring individuals to lead purposeful lives.',
      logoUrl: '',
    },
    organizedBy: {
      heading: 'FOUNDED UNDER PUJYA GURUDEV:',
      text: 'Chinmaya Mission, Adoni & Chinmaya Yuva Kendra, Adoni',
    },
    initiativeBy: {
      heading: 'An Initiative By',
      text: 'CHINMAYA YUVA KENDRA, ADONI',
    },
    quickNavigation: {
      heading: 'QUICK NAVIGATION',
      links: [
        { label: 'Home', url: '/', openInNewTab: false, enabled: true, displayOrder: 1 },
        { label: 'About Us', url: '/chinmaya-mission-adoni', openInNewTab: false, enabled: true, displayOrder: 2 },
        { label: 'Activities', url: '/activities', openInNewTab: false, enabled: true, displayOrder: 3 },
      ],
    },
    contact: {
      ...BASE_CONTACT,
      address: { ...BASE_CONTACT.address },
      phoneNumbers: [...BASE_CONTACT.phoneNumbers],
      emails: [...BASE_CONTACT.emails],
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
    pledge: {
      heading: 'Our Motto',
      title: 'TO GIVE MAXIMUM HAPPINESS',
      description:
        '"To give maximum happiness to the maximum number of people for the maximum time is our motto." — Pujya Gurudev Swami Chinmayananda',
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
      cardBackgroundColor: 'rgba(255, 255, 255, 0.05)',
      cardBorderColor: 'rgba(255, 255, 255, 0.1)',
    },
  };
};

export const defaultFooterConfig = getDefaultFooterConfig('chinmaya');

const buildConfigFromLegacy = (website, legacyDoc) => {
  const defaults = getDefaultFooterConfig(website);
  if (!legacyDoc) return defaults;

  const legacyContact = legacyDoc.contact || {};
  return {
    ...defaults,
    isEnabled: legacyDoc.isEnabled ?? defaults.isEnabled,
    disabledMessage: legacyDoc.disabledMessage ?? defaults.disabledMessage,
    contact: {
      ...defaults.contact,
      address: {
        ...defaults.contact.address,
        ...legacyContact.address,
      },
      phoneNumbers:
        Array.isArray(legacyContact.phoneNumbers) && legacyContact.phoneNumbers.length > 0
          ? legacyContact.phoneNumbers
          : defaults.contact.phoneNumbers,
      emails:
        Array.isArray(legacyContact.emails) && legacyContact.emails.length > 0
          ? legacyContact.emails
          : defaults.contact.emails,
      googleMapsUrl: legacyContact.googleMapsUrl ?? defaults.contact.googleMapsUrl,
      whatsappNumber: legacyContact.whatsappNumber ?? defaults.contact.whatsappNumber,
      websiteUrl: legacyContact.websiteUrl ?? defaults.contact.websiteUrl,
    },
  };
};

const hydrateFooterDoc = (rawDoc, website) => {
  const defaults = getDefaultFooterConfig(website);
  if (!rawDoc) return defaults;
  const plain = typeof rawDoc.toObject === 'function' ? rawDoc.toObject() : { ...rawDoc };

  const hasConnect =
    plain.connectWithUs &&
    (plain.connectWithUs.heading ||
      plain.connectWithUs.description ||
      (Array.isArray(plain.connectWithUs.socialLinks) && plain.connectWithUs.socialLinks.length > 0));

  const hasInitiative = plain.initiativeBy && (plain.initiativeBy.heading || plain.initiativeBy.text);

  return {
    ...defaults,
    ...plain,
    website,
    quickNavigation: {
      ...defaults.quickNavigation,
      ...plain.quickNavigation,
      links: Array.isArray(plain.quickNavigation?.links)
        ? plain.quickNavigation.links
        : defaults.quickNavigation.links,
    },
    contact: {
      ...defaults.contact,
      ...plain.contact,
      address: {
        ...defaults.contact.address,
        ...plain.contact?.address,
      },
      phoneNumbers: Array.isArray(plain.contact?.phoneNumbers)
        ? plain.contact.phoneNumbers
        : defaults.contact.phoneNumbers,
      emails: Array.isArray(plain.contact?.emails)
        ? plain.contact.emails
        : defaults.contact.emails,
    },
    connectWithUs: hasConnect
      ? {
          ...defaults.connectWithUs,
          ...plain.connectWithUs,
          socialLinks: Array.isArray(plain.connectWithUs.socialLinks)
            ? plain.connectWithUs.socialLinks
            : defaults.connectWithUs.socialLinks,
        }
      : defaults.connectWithUs,
    initiativeBy: hasInitiative
      ? {
          ...defaults.initiativeBy,
          ...plain.initiativeBy,
        }
      : defaults.initiativeBy,
    bottomFooter: {
      ...defaults.bottomFooter,
      ...plain.bottomFooter,
      privacyPolicy: {
        ...defaults.bottomFooter.privacyPolicy,
        ...plain.bottomFooter?.privacyPolicy,
      },
      termsConditions: {
        ...defaults.bottomFooter.termsConditions,
        ...plain.bottomFooter?.termsConditions,
      },
    },
    appearance: {
      ...defaults.appearance,
      ...plain.appearance,
    },
  };
};

const ensureWebsiteFooter = async (website, userId = null) => {
  let footer = await Footer.findOne({ website });
  if (!footer) {
    const legacy = await Footer.findOne({
      $or: [{ website: { $exists: false } }, { website: null }, { website: '' }],
    }).lean();
    const seed = buildConfigFromLegacy(website, legacy);
    footer = await Footer.create({
      ...seed,
      website,
      createdBy: userId || undefined,
      updatedBy: userId || undefined,
    });
  }
  return footer;
};

// @desc    Get public active footer configuration for a website
// @route   GET /api/footer?website=chinmaya|marathon
// @access  Public
export const getPublicFooter = async (req, res) => {
  const website = normalizeWebsite(req.query.website);
  try {
    res.set('Cache-Control', 'no-store');
    let footer = await Footer.findOne({ website }).lean();
    if (!footer) {
      const legacy = await Footer.findOne({
        $or: [{ website: { $exists: false } }, { website: null }, { website: '' }],
      }).lean();
      footer = buildConfigFromLegacy(website, legacy);
    } else {
      footer = hydrateFooterDoc(footer, website);
    }
    res.json({
      success: true,
      data: footer,
    });
  } catch (error) {
    console.error('[Get Public Footer Error]:', error.message);
    res.json({
      success: true,
      data: getDefaultFooterConfig(website),
    });
  }
};

// @desc    Get admin footer configuration for a specific website
// @route   GET /api/footer/admin?website=chinmaya|marathon
// @access  Private/Admin
export const getAdminFooter = async (req, res) => {
  const website = normalizeWebsite(req.query.website);
  try {
    res.set('Cache-Control', 'no-store');
    const footer = await ensureWebsiteFooter(website, req.user?._id);
    res.json({
      success: true,
      data: hydrateFooterDoc(footer, website),
    });
  } catch (error) {
    console.error('[Get Admin Footer Error]:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve footer configuration.',
    });
  }
};

// @desc    Get both Chinmaya Mission and Marathon admin footer configurations
// @route   GET /api/footer/admin/all
// @access  Private/Admin
export const getAllAdminFooters = async (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    const [chinmayaDoc, marathonDoc] = await Promise.all([
      ensureWebsiteFooter('chinmaya', req.user?._id),
      ensureWebsiteFooter('marathon', req.user?._id),
    ]);
    res.json({
      success: true,
      data: {
        chinmaya: hydrateFooterDoc(chinmayaDoc, 'chinmaya'),
        marathon: hydrateFooterDoc(marathonDoc, 'marathon'),
      },
    });
  } catch (error) {
    console.error('[Get All Admin Footers Error]:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve footer configurations.',
    });
  }
};

// @desc    Create footer configuration for a website
// @route   POST /api/footer/admin
// @access  Private/Admin
export const createFooter = async (req, res) => {
  const website = normalizeWebsite(req.query.website || req.body?.website);
  try {
    const existing = await Footer.findOne({ website });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Footer configuration for '${website}' already exists. Use update endpoint.`,
      });
    }

    const newFooter = await Footer.create({
      ...getDefaultFooterConfig(website),
      ...req.body,
      website,
      createdBy: req.user?._id,
      updatedBy: req.user?._id,
    });

    res.status(201).json({
      success: true,
      message: 'Footer configuration created successfully.',
      data: hydrateFooterDoc(newFooter, website),
    });
  } catch (error) {
    console.error('[Create Footer Error]:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to create footer configuration.',
    });
  }
};

// @desc    Update footer configuration for a specific website
// @route   PUT /api/footer/admin?website=chinmaya|marathon
// @access  Private/Admin
export const updateFooter = async (req, res) => {
  const website = normalizeWebsite(req.query.website || req.body?.website);
  try {
    let footer = await Footer.findOne({ website });

    const { _id, __v, createdAt: _createdAt, updatedAt: _updatedAt, createdBy: _createdBy, ...cleanBody } = req.body || {};
    cleanBody.website = website;

    if (cleanBody.contact && typeof cleanBody.contact === 'object') {
      if (Array.isArray(cleanBody.contact.phoneNumbers)) {
        cleanBody.contact.phoneNumbers = cleanBody.contact.phoneNumbers
          .map((p) => (typeof p === 'string' ? p.trim() : ''))
          .filter(Boolean);
      }
      if (Array.isArray(cleanBody.contact.emails)) {
        cleanBody.contact.emails = cleanBody.contact.emails
          .map((em) => (typeof em === 'string' ? em.trim() : ''))
          .filter(Boolean);
      }
    }

    if (cleanBody.connectWithUs && Array.isArray(cleanBody.connectWithUs.socialLinks)) {
      cleanBody.connectWithUs.socialLinks = cleanBody.connectWithUs.socialLinks
        .filter((s) => s && (s.platform || s.label))
        .map((s) => ({
          platform: (s.platform || s.label || 'Link').trim(),
          label: (s.label || s.platform || '').trim(),
          url: (s.url || '').trim(),
          enabled: s.enabled !== false,
        }));
    }

    if (cleanBody.quickNavigation && Array.isArray(cleanBody.quickNavigation.links)) {
      cleanBody.quickNavigation.links = cleanBody.quickNavigation.links
        .filter((l) => l && l.label && l.label.trim())
        .map((l, idx) => ({
          label: l.label.trim(),
          url: (l.url || '/').trim() || '/',
          openInNewTab: Boolean(l.openInNewTab),
          enabled: l.enabled !== false,
          displayOrder: Number.isFinite(Number(l.displayOrder)) ? Number(l.displayOrder) : idx + 1,
        }));
    }

    const updateData = {
      ...cleanBody,
      website,
      updatedBy: req.user?._id,
    };

    if (!footer) {
      footer = await Footer.create({
        ...getDefaultFooterConfig(website),
        ...updateData,
        website,
        createdBy: req.user?._id,
      });
    } else {
      footer = await Footer.findByIdAndUpdate(
        footer._id,
        { $set: updateData },
        { new: true, runValidators: true }
      );
    }

    res.json({
      success: true,
      message: `${website === 'marathon' ? 'Marathon' : 'Chinmaya Mission'} footer configuration updated successfully.`,
      data: hydrateFooterDoc(footer, website),
    });
  } catch (error) {
    console.error('[Update Footer Error]:', error.message);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to update footer configuration.',
    });
  }
};

// @desc    Delete / reset footer configuration
// @route   DELETE /api/footer/admin/:id
// @access  Private/Admin
export const deleteFooter = async (req, res) => {
  try {
    const { id } = req.params;
    const website = req.query.website ? normalizeWebsite(req.query.website) : null;
    if (id && id !== 'default') {
      await Footer.findByIdAndDelete(id);
    } else if (website) {
      await Footer.findOneAndDelete({ website });
    } else {
      await Footer.findOneAndDelete({ website: 'chinmaya' });
    }

    res.json({
      success: true,
      message: 'Footer configuration reset to defaults successfully.',
    });
  } catch (error) {
    console.error('[Delete Footer Error]:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to delete footer configuration.',
    });
  }
};
