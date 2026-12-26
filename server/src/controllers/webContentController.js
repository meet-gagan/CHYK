import WebContent from '../models/WebContent.js';
import { DEFAULT_WEBSITE_PAGES } from '../utils/webContentSeedData.js';
import { uploadToR2 } from '../config/r2.js';

const ensureSeedPagesForWebsite = async (website) => {
  const seedPages = DEFAULT_WEBSITE_PAGES[website];
  if (!seedPages || seedPages.length === 0) return;

  try {
    for (const seedPage of seedPages) {
      const existing = await WebContent.findOne({ website, pageSlug: seedPage.pageSlug });
      if (!existing) {
        await WebContent.create(seedPage);
        console.log(`[WebContent] Created default page '${seedPage.pageSlug}' for website '${website}'`);
      } else if (existing.isSystemPage) {
        let modified = false;
        const existingSectionIds = new Set((existing.sections || []).map((s) => s.sectionId));
        for (const defaultSec of seedPage.sections || []) {
          if (!existingSectionIds.has(defaultSec.sectionId)) {
            existing.sections.push(defaultSec);
            modified = true;
          }
        }
        if (modified) {
          await existing.save();
          console.log(`[WebContent] Synced new sections into existing '${seedPage.pageSlug}' for website '${website}'`);
        }
      }
    }
  } catch (err) {
    console.error(`[WebContent] Seed error for website ${website}:`, err.message);
  }
};

const normalizeMasamText = (text) =>
  text.replace(/\bMagha Masa\b/g, 'Magha Masam').replace(/\b([A-Za-z]+) Masa\b/g, '$1 Masam');

const LETS_CONNECT_CARDS = [
  { id: 'contact_info', defaultName: 'Chinmaya Mission Incharge' },
  { id: 'contact_card_2', defaultName: 'Temple Incharge' },
  { id: 'contact_card_3', defaultName: 'Temple Incharge' },
];

const ensureLetsConnectContactPersons = (page) => {
  if (!page) return false;
  let modified = false;
  LETS_CONNECT_CARDS.forEach(({ id, defaultName }) => {
    const sec = (page.sections || []).find((s) => s.sectionId === id);
    if (sec && Array.isArray(sec.fields)) {
      const hasPerson = sec.fields.some((f) => f.key === 'contactPerson' || f.key === 'name');
      if (!hasPerson) {
        const phoneIdx = sec.fields.findIndex((f) => f.key === 'phone');
        const newField = {
          key: 'contactPerson',
          label: 'Name',
          type: 'text',
          value: defaultName,
          placeholder: 'Enter name...',
        };
        if (phoneIdx !== -1) {
          sec.fields.splice(phoneIdx, 0, newField);
        } else {
          sec.fields.push(newField);
        }
        modified = true;
      }
    }
  });
  return modified;
};

const COMMITTEE_SECTION_IDS = ['managing_committee_bearers', 'honorary_members', 'committee_members'];

const ensureWhoAreWeCommitteeSections = (page) => {
  if (!page || page.pageSlug !== 'who-are-we') return false;
  const existingIds = new Set((page.sections || []).map((s) => s.sectionId));
  const hasAnyCommitteeSection = COMMITTEE_SECTION_IDS.some((id) => existingIds.has(id));
  if (hasAnyCommitteeSection) return false;
  const seedWho = (DEFAULT_WEBSITE_PAGES[page.website] || []).find((p) => p.pageSlug === 'who-are-we');
  if (!seedWho) return false;
  let modified = false;
  for (const seedSec of seedWho.sections || []) {
    if (COMMITTEE_SECTION_IDS.includes(seedSec.sectionId) && !existingIds.has(seedSec.sectionId)) {
      page.sections.push(seedSec);
      modified = true;
    }
  }
  return modified;
};

export const buildFieldsMap = (sections = []) => {
  const map = {};
  sections.forEach((sec) => {
    if (!sec || !sec.sectionId) return;

    const rawItems = sec.items || [];
    let filteredItems = rawItems;

    if (sec.sectionId === 'upcoming_events') {
      const mapped = rawItems
        .filter(
          (item) =>
            item &&
            item.itemId !== 'event-marathon' &&
            !item.title?.toLowerCase().includes('marathon')
        )
        .map((item) => {
          const copy = typeof item?.toObject === 'function' ? item.toObject() : { ...item };
          const titleLower = (copy.title || '').toLowerCase();
          const cleanTitle = titleLower.replace(/\s+/g, '');

          if (cleanTitle.includes('sacredpooja')) {
            copy.title = (copy.title && !copy.title.toLowerCase().includes('sacred')) ? copy.title : 'Magamasam Poojallu';
          }
          if (cleanTitle.includes('magamasa') || cleanTitle.includes('magamasam')) {
            copy.title = copy.title || 'Magamasam Poojallu';
            copy.subtitle = copy.subtitle || 'Rudra Abhishekam, Rudra Homam, Siva Parvathi Kalyanam & Amavasya Poojalu';
            copy.dateOrYear = copy.dateOrYear || 'FEB 07 To March 08';
            copy.imageUrl = copy.imageUrl || '/assets/magamasam-poojallu.jpg';
          } else if (titleLower.includes('rama navami')) {
            if (!copy.imageUrl || copy.imageUrl.includes('rama-navami-procession')) {
              copy.imageUrl = '/assets/rama-navami.jpg';
            }
            if (!copy.description) {
              copy.description = `Sri Rama Navami Celebrations\n\nDate: 15 April 2027\n\nLet us celebrate Sri Rama Navami with devotion and joy!\n\nJoin us for the following special events:\n\n•  Sri Sita Rama Kalyanam: Enjoy the beautiful wedding ceremony of Lord Sri Rama and Goddess Sita.\n•  Annadanam: All devotees are invited to take part in the Annadanam.\n•  Sri Sita Rama Pallaki Seva (Evening): Join us for the evening procession of Lord Sri Rama and Goddess Sita in a beautifully decorated palanquin(Pallaki Seva).\n\nLet us come together and celebrate this special day with love and devotion.\n\nMay Lord Sri Rama and Goddess Sita bless everyone with happiness and peace.\n\nAll devotees are welcome!`;
            }
          } else if (titleLower.includes('hanuman')) {
            if (!copy.imageUrl) {
              copy.imageUrl = '/assets/hanuman-jayanthi.png';
            }
          } else if (titleLower.includes('krishna')) {
            if (!copy.imageUrl) {
              copy.imageUrl = '/assets/krishna-janmashtami.jpg';
            }
          }
          return copy;
        });

      const seenTitles = new Set();
      filteredItems = [];
      mapped.forEach((item) => {
        const clean = (item.title || '').toLowerCase().replace(/\s+/g, '');
        const key = clean.includes('magamasam') ? 'magamasam' : item.itemId || clean;
        if (!seenTitles.has(key)) {
          seenTitles.add(key);
          filteredItems.push(item);
        }
      });
    }

    if (Array.isArray(filteredItems)) {
      filteredItems.forEach((item) => {
        ['title', 'subtitle', 'period', 'description'].forEach((k) => {
          if (typeof item[k] === 'string') {
            item[k] = normalizeMasamText(item[k]);
          }
        });
      });
    }

    map[sec.sectionId] = {
      _name: sec.name,
      _isEnabled: sec.isEnabled !== false,
      items: filteredItems,
    };

    if (Array.isArray(sec.fields)) {
      sec.fields.forEach((f) => {
        if (f && f.key) {
          let val = f.value;
          if (typeof val === 'string') {
            val = normalizeMasamText(val);
          }
          if (sec.sectionId === 'hero' && f.key === 'portraitImage') {
            if (
              !val ||
              typeof val !== 'string' ||
              val.startsWith('data:') ||
              val.includes('cutout') ||
              val.includes('suitable-bg')
            ) {
              val = '/assets/swami-chinmayananda-golden-tree.jpg';
            }
          }
          if (sec.sectionId === 'marathon_hero' && f.key === 'imageUrl') {
            if (
              !val ||
              typeof val !== 'string' ||
              val.startsWith('data:') ||
              /\/assets\/images\/hero-runners-(?:graphic|chyk-2026)\.png$/i.test(val)
            ) {
              val = 'https://pub-a82fda4a509e40dd884a6e855b6486db.r2.dev/chinmaya/media/hero_graphics/hero-runners-graphic_2f091148.jpg';
            }
          }
          if (sec.sectionId === 'contact_info' && f.key === 'heading') {
            if (!val) {
              val = "Let's Connect With";
            }
          }
          if (sec.sectionId === 'ongoing_events' && f.key === 'eyebrow' && val === 'DEVOTIONAL CELEBRATIONS') {
            val = '';
          }
          map[sec.sectionId][f.key] = val;
        }
      });
    }
  });
  return map;
};

export const getWebsites = async (req, res) => {
  try {
    const isProd = process.env.NODE_ENV === 'production';
    const chinmayaUrl =
      process.env.CLIENT_URL ||
      (isProd ? 'https://chinmayamissionadoni.org' : 'http://localhost:5176');
    const marathonUrl =
      process.env.MARATHON_URL ||
      (isProd ? 'https://marathon.chinmayamissionadoni.org' : 'http://localhost:5175');

    const websites = [
      {
        id: 'chinmaya',
        name: 'Chinmaya Mission Website',
        domain: 'chinmayamissionadoni.org',
        url: chinmayaUrl,
        description: 'Main spiritual, cultural, and community website for Chinmaya Mission & CHYK, Adoni.',
      },
      {
        id: 'marathon',
        name: 'Marathon Website',
        domain: 'marathon.chinmayamissionadoni.org',
        url: marathonUrl,
        description: 'Official portal for Anti-Drug Movement Marathon Run 2027, passes & registrations.',
      },
    ];

    res.json({ success: true, data: websites });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getPagesByWebsite = async (req, res) => {
  try {
    const { website } = req.query;
    if (!website || !['chinmaya', 'marathon'].includes(website)) {
      return res.status(400).json({
        success: false,
        message: "Invalid or missing 'website' parameter. Must be 'chinmaya' or 'marathon'.",
      });
    }

    const isSubAdmin = (req.user?.role || '').toLowerCase() === 'subadmin';
    if (isSubAdmin && website !== 'chinmaya') {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Sub-admin access is restricted to Committee Members page.',
      });
    }

    await ensureSeedPagesForWebsite(website);

    const filter = isSubAdmin ? { website, pageSlug: 'who-are-we' } : { website };
    const pages = await WebContent.find(filter)
      .select('pageSlug pageTitle route isSystemPage status sections seo updatedAt createdAt')
      .sort({ isSystemPage: -1, createdAt: 1 })
      .lean();

    const transformed = pages.map((p) => ({
      _id: p._id,
      website: p.website,
      pageSlug: p.pageSlug,
      pageTitle: p.pageTitle,
      route: p.route,
      isSystemPage: p.isSystemPage,
      status: p.status,
      sectionCount: p.sections?.length || 0,
      fieldCount: (p.sections || []).reduce((acc, s) => acc + (s.fields?.length || 0) + (s.items?.length || 0), 0),
      seo: p.seo,
      updatedAt: p.updatedAt,
    }));

    res.json({ success: true, data: transformed });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getPageById = async (req, res) => {
  try {
    let page = await WebContent.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ success: false, message: 'Page content not found' });
    }
    const isSubAdmin = (req.user?.role || '').toLowerCase() === 'subadmin';
    if (isSubAdmin && (page.website !== 'chinmaya' || page.pageSlug !== 'who-are-we')) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Sub-admin can only access Committee Members content.',
      });
    }
    if (page.pageSlug === 'lets-connect') {
      const existingSectionIds = new Set((page.sections || []).map((s) => s.sectionId));
      if (!existingSectionIds.has('contact_card_2') || !existingSectionIds.has('contact_card_3')) {
        await ensureSeedPagesForWebsite(page.website);
        page = await WebContent.findById(req.params.id);
      }
      if (ensureLetsConnectContactPersons(page) && typeof page.save === 'function') {
        await page.save();
      }
    } else if (page.pageSlug === 'home') {
      const existingSectionIds = new Set((page.sections || []).map((s) => s.sectionId));
      if (!existingSectionIds.has('ongoing_events')) {
        await ensureSeedPagesForWebsite(page.website);
        page = await WebContent.findById(req.params.id);
      }
    } else if (page.pageSlug === 'who-are-we') {
      if (ensureWhoAreWeCommitteeSections(page) && typeof page.save === 'function') {
        await page.save();
      }
    }
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.json({ success: true, data: page });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const createPage = async (req, res) => {
  try {
    const { website, pageSlug, pageTitle, route, sections = [], seo = {} } = req.body;

    if (!website || !['chinmaya', 'marathon'].includes(website)) {
      return res.status(400).json({ success: false, message: "Valid 'website' is required ('chinmaya' or 'marathon')." });
    }

    if (!pageTitle || !pageTitle.trim()) {
      return res.status(400).json({ success: false, message: 'Page title is required.' });
    }

    const cleanSlug = (pageSlug || pageTitle)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const cleanRoute = (route || `/${cleanSlug}`).trim();

    const existing = await WebContent.findOne({ website, pageSlug: cleanSlug });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: `A page with slug '${cleanSlug}' already exists on ${website === 'chinmaya' ? 'Chinmaya Mission' : 'Marathon'} website.`,
      });
    }

    const newPage = new WebContent({
      website,
      pageSlug: cleanSlug,
      pageTitle: pageTitle.trim(),
      route: cleanRoute,
      isSystemPage: false,
      status: 'PUBLISHED',
      sections,
      seo,
      lastUpdatedBy: req.user?._id,
    });

    await newPage.save();

    res.status(201).json({
      success: true,
      message: `Page '${newPage.pageTitle}' created successfully`,
      data: newPage,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const updatePage = async (req, res) => {
  try {
    const { pageTitle, route, status, sections, seo } = req.body;

    const page = await WebContent.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ success: false, message: 'Page content not found' });
    }
    const isSubAdmin = (req.user?.role || '').toLowerCase() === 'subadmin';
    if (isSubAdmin && (page.website !== 'chinmaya' || page.pageSlug !== 'who-are-we')) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: Sub-admin can only edit Committee Members content.',
      });
    }

    const updateFields = {
      lastUpdatedBy: req.user?._id,
    };

    if (!isSubAdmin && pageTitle && pageTitle.trim()) updateFields.pageTitle = pageTitle.trim();
    if (!isSubAdmin && route && route.trim()) updateFields.route = route.trim();
    if (!isSubAdmin && status && ['PUBLISHED', 'DRAFT'].includes(status)) updateFields.status = status;
    if (Array.isArray(sections)) updateFields.sections = sections;
    if (!isSubAdmin && seo && typeof seo === 'object') updateFields.seo = seo;

    const updated = await WebContent.findByIdAndUpdate(
      req.params.id,
      { $set: updateFields },
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: `Content for '${updated.pageTitle}' saved and published successfully`,
      data: updated,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deletePage = async (req, res) => {
  try {
    const page = await WebContent.findById(req.params.id);
    if (!page) {
      return res.status(404).json({ success: false, message: 'Page not found' });
    }

    if (page.isSystemPage) {
      return res.status(403).json({
        success: false,
        message: `Core system page '${page.pageTitle}' is protected and cannot be deleted. You may edit its content or mark it as DRAFT.`,
      });
    }

    await WebContent.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: `Page '${page.pageTitle}' deleted successfully`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const uploadPageImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please select an image file to upload.' });
    }

    const { folder = 'chinmaya/website_cms' } = req.body;
    const result = await uploadToR2(req.file.buffer, folder, req.file.mimetype, req.file.originalname);

    res.json({
      success: true,
      message: 'Image uploaded successfully',
      data: {
        url: result.url,
        publicId: result.public_id,
        fileName: result.fileName || req.file.originalname,
        fileSize: result.fileSize || req.file.size,
        mimeType: result.mimeType || req.file.mimetype,
      },
    });
  } catch (err) {
    console.error('[Upload Page Image Error]:', err.message);
    res.status(500).json({ success: false, message: err.message || 'Image upload failed' });
  }
};

export const getPublicWebContent = async (req, res) => {
  try {
    const { website, pageSlug } = req.params;

    let page = await WebContent.findOne({ website, pageSlug, status: 'PUBLISHED' }).lean();

    if (!page) {
      await ensureSeedPagesForWebsite(website);
      page = await WebContent.findOne({ website, pageSlug }).lean();
    } else if (pageSlug === 'lets-connect') {
      const existingSectionIds = new Set((page.sections || []).map((s) => s.sectionId));
      if (!existingSectionIds.has('contact_card_2') || !existingSectionIds.has('contact_card_3')) {
        await ensureSeedPagesForWebsite(website);
        page = await WebContent.findOne({ website, pageSlug }).lean();
      }
      if (ensureLetsConnectContactPersons(page)) {
        WebContent.updateOne({ website, pageSlug }, { $set: { sections: page.sections } }).catch(() => {});
      }
    } else if (pageSlug === 'home') {
      const existingSectionIds = new Set((page.sections || []).map((s) => s.sectionId));
      if (!existingSectionIds.has('ongoing_events')) {
        await ensureSeedPagesForWebsite(website);
        page = await WebContent.findOne({ website, pageSlug }).lean();
      }
    } else if (pageSlug === 'who-are-we') {
      if (ensureWhoAreWeCommitteeSections(page)) {
        WebContent.updateOne({ website, pageSlug }, { $set: { sections: page.sections } }).catch(() => {});
      }
    }

    if (!page) {
      return res.status(404).json({
        success: false,
        message: `Page '${pageSlug}' not found on website '${website}'`,
      });
    }

    const fieldsMap = buildFieldsMap(page.sections);

    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.json({
      success: true,
      data: {
        _id: page._id,
        website: page.website,
        pageSlug: page.pageSlug,
        pageTitle: page.pageTitle,
        route: page.route,
        seo: page.seo,
        sections: page.sections,
        fieldsMap,
        updatedAt: page.updatedAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
