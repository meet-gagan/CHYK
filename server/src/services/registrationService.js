import crypto from 'crypto';
import Registration from '../models/Registration.js';
import MarathonRegistration from '../models/MarathonRegistration.js';
import BulkBatch from '../models/BulkBatch.js';
import { generateRegistrationId } from '../utils/registrationIdGenerator.js';
import { syncRegistrationToGoogleSheets } from '../config/googleSheets.js';
import { normalizeEmail, isValidEmail } from '../utils/validationUtils.js';

/**
 * Generate unique, unguessable entry pass identifier
 * Example: PASS-CMA2026IN01-A7E4D9
 */
export const generateEntryPassId = (registrationId) => {
  const randomSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PASS-${registrationId}-${randomSuffix}`;
};

/**
 * Clean and normalize a 10-digit Indian phone number
 */
const sanitizePhone = (phone) => {
  if (!phone) return '';
  let clean = String(phone).replace(/\D/g, '');
  if (clean.startsWith('91') && clean.length > 10) {
    clean = clean.slice(2);
  }
  return clean;
};

/**
 * Calculate age accurately from Date of Birth
 */
const calculateAgeFromDob = (dobString) => {
  if (!dobString) return null;
  const birthDate = new Date(dobString);
  if (isNaN(birthDate.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age >= 0 ? age : null;
};

/**
 * Normalize registration type filter for queries
 */
const normalizeTypeQuery = (type) => {
  if (!type || type === 'ALL' || type === 'all') return null;
  const upper = String(type).toUpperCase();
  if (upper === 'INDIVIDUAL' || upper === 'FORM' || upper === 'IN') {
    return {
      $or: [
        { registrationType: { $in: ['individual', 'FORM'] } },
        { registrationId: { $regex: /^CMA\d{4}IN/i } },
      ],
    };
  }
  if (upper === 'SCHOOL_COLLEGE' || upper === 'SCHOOL' || upper === 'COLLEGE' || upper === 'SC') {
    return {
      $or: [
        { registrationType: { $in: ['school_college', 'SCHOOL_COLLEGE'] } },
        { registrationId: { $regex: /^CMA\d{4}SC/i } },
      ],
    };
  }
  return null;
};

export const registrationService = {
  /**
   * Create an Individual Registration (or delegates to Group Registration if a friend is included)
   * Format: CMA + YEAR + IN + INDEX (e.g. CMA2026IN01)
   */
  async createIndividualRegistration(data, userId = null, options = {}) {
    // If multiple friends or single friend data is provided, route through group registration
    const friendsArray = Array.isArray(data.friends) && data.friends.length > 0
      ? data.friends
      : (data.friend && typeof data.friend === 'object' && Object.keys(data.friend).length > 0)
      ? [data.friend]
      : null;

    if (friendsArray && friendsArray.length > 0) {
      return this.createGroupRegistration(data.primary || data, friendsArray, userId, options);
    }

    const {
      fullName,
      studentName,
      name,
      email,
      age,
      dob,
      dateOfBirth,
      standard,
      profession,
      isStudent = true,
      institutionName,
      schoolName,
      school,
      contactNumber,
      parentPhone,
      phone,
      tShirtSize,
      size,
    } = data;

    const finalName = (fullName || studentName || name || '').trim();
    if (!finalName) {
      throw new Error('Full Name is required.');
    }

    const normalizedEmail = normalizeEmail(email || options.actorEmail || '');
    if (!isValidEmail(normalizedEmail)) {
      throw new Error('Please provide a valid Email Address.');
    }

    const rawPhone = contactNumber || parentPhone || phone || '';
    const cleanPhone = sanitizePhone(rawPhone);
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      throw new Error('Please provide a valid 10-digit Indian mobile number starting with 6-9.');
    }

    const rawSize = (tShirtSize || size || 'M').toUpperCase();
    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    const finalSize = validSizes.includes(rawSize) ? rawSize : 'M';

    const finalInstitution = (institutionName || schoolName || school || 'N/A').trim();
    const rawDob = (dob || dateOfBirth || '').toString().trim();
    let parsedDob = null;
    let computedAge = null;
    if (rawDob) {
      const d = new Date(rawDob);
      if (!isNaN(d.getTime())) {
        parsedDob = d;
        computedAge = calculateAgeFromDob(rawDob);
      }
    }
    const parsedAge = age ? parseInt(age, 10) : computedAge;
    const finalStandard = standard ? String(standard).trim() : null;
    const finalProfession = profession ? String(profession).trim() : null;

    // Duplicate submission guard (15 seconds window for exact same student & phone)
    const fifteenSecondsAgo = new Date(Date.now() - 15 * 1000);
    const existingRecent = await MarathonRegistration.findOne({
      fullName: finalName,
      contactNumber: cleanPhone,
      email: normalizedEmail,
      createdAt: { $gte: fifteenSecondsAgo },
    });
    if (existingRecent) {
      return existingRecent;
    }

    // Atomically generate sequential ID (e.g. CMA2026IN01)
    const { registrationId, year, index } = await generateRegistrationId('individual');
    const entryPassId = generateEntryPassId(registrationId);

    const registration = new MarathonRegistration({
      registrationId,
      registrationYear: year,
      registrationIndex: index,
      userId,
      marathonUserId: options.isMarathonUser ? userId : null,
      registeredBy: userId,
      entryPassId,
      fullName: finalName,
      email: normalizedEmail,
      age: isNaN(parsedAge) ? null : parsedAge,
      dob: rawDob || null,
      standard: finalStandard,
      profession: finalProfession,
      dateOfBirth: parsedDob,
      isStudent: Boolean(isStudent),
      institutionName: finalInstitution,
      contactNumber: cleanPhone,
      tShirtSize: finalSize,
      registrationType: 'individual',
      institutionType: 'OTHER',
      status: 'CONFIRMED',
    });

    await registration.save();

    // Trigger Google Sheets sync in background
    syncRegistrationToGoogleSheets(registration)
      .then(async (syncResult) => {
        try {
          registration.googleSheetsSync = syncResult;
          await registration.save();
        } catch (e) {}
      })
      .catch(() => {});

    return registration;
  },

  /**
   * Create a Group Registration (Primary User + 1 to 10 Friends)
   * Atomically registers distinct participants linked by a unique groupId.
   * All participants receive distinct sequential registration IDs and unique entry pass IDs.
   */
  async createGroupRegistration(primaryData, friendsInput, userId = null, options = {}) {
    const friendsList = Array.isArray(friendsInput) ? friendsInput : [friendsInput];
    if (friendsList.length === 0) {
      throw new Error('At least one friend must be included for group registration.');
    }
    if (friendsList.length > 10) {
      throw new Error('A maximum of 10 friends can be added per registration.');
    }

    const primaryName = (primaryData.fullName || primaryData.name || '').trim();
    if (!primaryName) {
      throw new Error('Participant 1 (Your) Full Name is required.');
    }
    const primaryEmail = normalizeEmail(primaryData.email || options.actorEmail || '');
    if (!isValidEmail(primaryEmail)) {
      throw new Error('Participant 1 (Your) valid Email Address is required.');
    }
    const primaryPhone = sanitizePhone(primaryData.contactNumber || primaryData.phone || '');
    if (primaryPhone.length !== 10 || !/^[6-9]/.test(primaryPhone)) {
      throw new Error('Participant 1 (Your) valid 10-digit mobile number starting with 6-9 is required.');
    }
    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    const rawPrimarySize = (primaryData.tShirtSize || primaryData.size || 'M').toUpperCase();
    const primarySize = validSizes.includes(rawPrimarySize) ? rawPrimarySize : 'M';
    const rawPrimaryDob = (primaryData.dob || primaryData.dateOfBirth || '').toString().trim();
    let parsedPrimaryDob = null;
    let computedPrimaryAge = null;
    if (rawPrimaryDob) {
      const d = new Date(rawPrimaryDob);
      if (!isNaN(d.getTime())) {
        parsedPrimaryDob = d;
        computedPrimaryAge = calculateAgeFromDob(rawPrimaryDob);
      }
    }
    const parsedPrimaryAge = primaryData.age ? parseInt(primaryData.age, 10) : computedPrimaryAge;
    const primaryStandard = primaryData.standard ? String(primaryData.standard).trim() : null;
    const primaryProfession = primaryData.profession ? String(primaryData.profession).trim() : null;
    const primaryInstitution = (primaryData.institutionName || primaryData.schoolName || 'N/A').trim();

    const validatedFriends = [];
    for (let i = 0; i < friendsList.length; i++) {
      const friendData = friendsList[i];
      const friendNum = i + 1;
      const friendName = (friendData.fullName || friendData.name || '').trim();
      if (!friendName) {
        throw new Error(`Participant ${friendNum + 1} (Friend ${friendNum}) Full Name is required.`);
      }
      let friendEmail = '';
      if (friendData.email && String(friendData.email).trim()) {
        friendEmail = normalizeEmail(friendData.email);
        if (!isValidEmail(friendEmail)) {
          throw new Error(`Participant ${friendNum + 1} (Friend ${friendNum}) Email Address is invalid.`);
        }
      }
      const friendPhone = sanitizePhone(friendData.contactNumber || friendData.phone || '');
      if (friendPhone.length !== 10 || !/^[6-9]/.test(friendPhone)) {
        throw new Error(`Participant ${friendNum + 1} (Friend ${friendNum}) valid 10-digit mobile number starting with 6-9 is required.`);
      }
      const rawFriendSize = (friendData.tShirtSize || friendData.size || 'M').toUpperCase();
      const friendSize = validSizes.includes(rawFriendSize) ? rawFriendSize : 'M';
      const rawFriendDob = (friendData.dob || friendData.dateOfBirth || '').toString().trim();
      let parsedFriendDob = null;
      let computedFriendAge = null;
      if (rawFriendDob) {
        const d = new Date(rawFriendDob);
        if (!isNaN(d.getTime())) {
          parsedFriendDob = d;
          computedFriendAge = calculateAgeFromDob(rawFriendDob);
        }
      }
      const parsedFriendAge = friendData.age ? parseInt(friendData.age, 10) : computedFriendAge;
      const friendStandard = friendData.standard ? String(friendData.standard).trim() : null;
      const friendProfession = friendData.profession ? String(friendData.profession).trim() : null;
      const friendInstitution = (friendData.institutionName || friendData.schoolName || 'N/A').trim();

      validatedFriends.push({
        friendName,
        friendEmail,
        friendPhone,
        friendSize,
        friendDob: rawFriendDob || null,
        parsedFriendDob,
        parsedFriendAge,
        friendStandard,
        friendProfession,
        friendInstitution,
        isStudent: Boolean(friendData.isStudent),
      });
    }

    const fifteenSecondsAgo = new Date(Date.now() - 15 * 1000);
    const existingRecentPrimary = await MarathonRegistration.findOne({
      fullName: primaryName,
      contactNumber: primaryPhone,
      email: primaryEmail,
      createdAt: { $gte: fifteenSecondsAgo },
    });
    if (existingRecentPrimary && existingRecentPrimary.groupId) {
      const existingFriends = await MarathonRegistration.find({
        groupId: existingRecentPrimary.groupId,
        groupRole: 'friend',
      }).sort({ registrationIndex: 1 });
      if (existingFriends && existingFriends.length > 0) {
        return {
          isGroup: true,
          groupId: existingRecentPrimary.groupId,
          primary: existingRecentPrimary,
          friend: existingFriends[0],
          friends: existingFriends,
          participants: [existingRecentPrimary, ...existingFriends],
        };
      }
    }

    const groupYear = new Date().getFullYear();
    const groupRandom = crypto.randomBytes(3).toString('hex').toUpperCase();
    const groupId = `GRP-${groupYear}-${Date.now().toString(36).toUpperCase()}-${groupRandom}`;

    const idGen1 = await generateRegistrationId('individual');
    const entryPassId1 = generateEntryPassId(idGen1.registrationId);

    const reg1 = new MarathonRegistration({
      registrationId: idGen1.registrationId,
      registrationYear: idGen1.year,
      registrationIndex: idGen1.index,
      userId,
      marathonUserId: options.isMarathonUser ? userId : null,
      registeredBy: userId,
      groupId,
      groupRole: 'primary',
      entryPassId: entryPassId1,
      fullName: primaryName,
      email: primaryEmail,
      age: isNaN(parsedPrimaryAge) ? null : parsedPrimaryAge,
      dob: rawPrimaryDob || null,
      dateOfBirth: parsedPrimaryDob,
      standard: primaryStandard,
      profession: primaryProfession,
      isStudent: Boolean(primaryData.isStudent),
      institutionName: primaryInstitution,
      contactNumber: primaryPhone,
      tShirtSize: primarySize,
      registrationType: 'individual',
      institutionType: 'OTHER',
      status: 'CONFIRMED',
    });

    const friendRegistrations = [];
    for (const vf of validatedFriends) {
      const idGenFriend = await generateRegistrationId('individual');
      const entryPassIdFriend = generateEntryPassId(idGenFriend.registrationId);

      const regFriend = new MarathonRegistration({
        registrationId: idGenFriend.registrationId,
        registrationYear: idGenFriend.year,
        registrationIndex: idGenFriend.index,
        userId: null,
        marathonUserId: options.isMarathonUser ? userId : null,
        registeredBy: userId,
        groupId,
        groupRole: 'friend',
        entryPassId: entryPassIdFriend,
        fullName: vf.friendName,
        email: vf.friendEmail || '',
        age: isNaN(vf.parsedFriendAge) ? null : vf.parsedFriendAge,
        dob: vf.friendDob,
        dateOfBirth: vf.parsedFriendDob,
        standard: vf.friendStandard,
        profession: vf.friendProfession,
        isStudent: vf.isStudent,
        institutionName: vf.friendInstitution,
        contactNumber: vf.friendPhone,
        tShirtSize: vf.friendSize,
        registrationType: 'individual',
        institutionType: 'OTHER',
        status: 'CONFIRMED',
      });
      friendRegistrations.push(regFriend);
    }

    const savedRecords = [];
    try {
      await reg1.save();
      savedRecords.push(reg1);
      for (const rf of friendRegistrations) {
        await rf.save();
        savedRecords.push(rf);
      }
    } catch (saveErr) {
      console.error('[Group Registration Rollback] Removing saved records due to failure:', saveErr.message);
      for (const rec of savedRecords) {
        await MarathonRegistration.findByIdAndDelete(rec._id).catch(() => {});
      }
      throw new Error(`Failed to save friend registration: ${saveErr.message}`);
    }

    for (const rec of savedRecords) {
      syncRegistrationToGoogleSheets(rec).catch(() => {});
    }

    return {
      isGroup: true,
      groupId,
      primary: reg1,
      friend: friendRegistrations[0],
      friends: friendRegistrations,
      participants: [reg1, ...friendRegistrations],
    };
  },

  /**
   * Create a Single School / College Registration
   * Format: CMA + YEAR + SC + INDEX (e.g. CMA2026SC01)
   */
  async createSchoolCollegeRegistration(data, userId = null, options = {}) {
    const {
      fullName,
      studentName,
      name,
      email,
      age,
      standard,
      institutionName,
      schoolName,
      school,
      institutionType = 'SCHOOL',
      contactNumber,
      parentPhone,
      phone,
      tShirtSize,
      size,
      contactPersonName,
      batchId = null,
      dateOfBirth,
    } = data;

    const finalName = (fullName || studentName || name || '').trim();
    if (!finalName) {
      throw new Error('Student name is required.');
    }

    let normalizedEmail = '';
    if (email && String(email).trim()) {
      normalizedEmail = normalizeEmail(email);
      if (!isValidEmail(normalizedEmail)) {
        throw new Error('Please provide a valid Email Address.');
      }
    } else if (options.actorEmail) {
      const candidate = normalizeEmail(options.actorEmail);
      if (isValidEmail(candidate)) normalizedEmail = candidate;
    }

    const rawPhone = contactNumber || parentPhone || phone || '';
    const cleanPhone = sanitizePhone(rawPhone);
    if (cleanPhone.length !== 10 || !/^[6-9]/.test(cleanPhone)) {
      throw new Error('Please provide a valid 10-digit Indian mobile number.');
    }

    const rawSize = (tShirtSize || size || 'M').toUpperCase();
    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    const finalSize = validSizes.includes(rawSize) ? rawSize : 'M';

    const finalInstitution = (institutionName || schoolName || school || '').trim();
    if (!finalInstitution) {
      throw new Error('School/College name is required.');
    }

    const parsedAge = age ? parseInt(age, 10) : null;
    const finalStandard = standard ? String(standard).trim() : null;

    let parsedDob = null;
    if (dateOfBirth) {
      const d = new Date(dateOfBirth);
      if (!isNaN(d.getTime())) parsedDob = d;
    }

    // Atomically generate sequential ID (e.g. CMA2026SC01)
    const { registrationId, year, index } = await generateRegistrationId('school_college');
    const entryPassId = generateEntryPassId(registrationId);

    const registration = new MarathonRegistration({
      registrationId,
      registrationYear: year,
      registrationIndex: index,
      userId,
      marathonUserId: options.isMarathonUser ? userId : null,
      registeredBy: userId,
      entryPassId,
      fullName: finalName,
      email: normalizedEmail,
      age: isNaN(parsedAge) ? null : parsedAge,
      standard: finalStandard,
      dateOfBirth: parsedDob,
      isStudent: true,
      institutionName: finalInstitution,
      contactNumber: cleanPhone,
      tShirtSize: finalSize,
      registrationType: 'school_college',
      institutionType: institutionType === 'COLLEGE' ? 'COLLEGE' : 'SCHOOL',
      batchId,
      contactPersonName: contactPersonName ? contactPersonName.trim() : null,
      status: 'CONFIRMED',
    });

    await registration.save();

    // Background sync
    syncRegistrationToGoogleSheets(registration)
      .then(async (syncResult) => {
        try {
          registration.googleSheetsSync = syncResult;
          await registration.save();
        } catch (e) {}
      })
      .catch(() => {});

    return registration;
  },

  /**
   * Bulk Registration for School / College
   * Iterates through student rows and assigns sequential CMA...SC... IDs
   */
  async createBulkSchoolCollegeRegistrations({
    contactPersonName,
    phone,
    institutionType,
    institutionName,
    students,
    file,
    userId = null,
    isMarathonUser = false,
  }) {
    if (!contactPersonName || !phone || !institutionName) {
      throw new Error('Contact person name, phone number, and institution name are required.');
    }

    const cleanContactPhone = sanitizePhone(phone);
    if (cleanContactPhone.length !== 10 || !/^[6-9]/.test(cleanContactPhone)) {
      throw new Error('Please provide a valid 10-digit Indian contact phone number.');
    }

    if (!Array.isArray(students) || students.length === 0) {
      throw new Error('No student records provided for bulk registration.');
    }

    const year = new Date().getFullYear();
    const batchRandom = Math.floor(1000 + Math.random() * 9000);
    const batchId = `BATCH-${year}-${batchRandom}`;

    const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'];
    let validCount = 0;
    let failedCount = 0;
    const createdRegistrations = [];

    for (const st of students) {
      const studentName = (
        st.fullName ||
        st.name ||
        st['Student Name'] ||
        st['student name'] ||
        st['Full Name'] ||
        st['FULL NAME'] ||
        ''
      ).trim();

      if (!studentName) {
        failedCount++;
        continue;
      }

      const stPhone = sanitizePhone(
        st.phone ||
        st.contactNumber ||
        st["Parent's Phone Number"] ||
        st['Parent Phone'] ||
        cleanContactPhone
      );
      const studentPhone = stPhone.length === 10 ? stPhone : cleanContactPhone;

      const rawSize = (st.tShirtSize || st.size || st['T-Shirt Size'] || 'M').toString().trim().toUpperCase();
      const studentSize = validSizes.includes(rawSize) ? rawSize : 'M';

      const studentAge = st.age || st['Age'] ? parseInt(st.age || st['Age'], 10) : null;
      const studentStandard = (st.standard || st['Standard / Class'] || st['Class'] || '').toString().trim() || null;
      const studentSchool = (st.school || st['School / College'] || institutionName).toString().trim();

      const stEmailRaw = st.email || st.Email || st['Email Address'] || st['EMAIL'] || '';
      const stEmailNorm = normalizeEmail(stEmailRaw);
      const studentEmail = stEmailNorm && isValidEmail(stEmailNorm) ? stEmailNorm : '';

      // Atomically generate sequential CMA...SC... ID
      const { registrationId, year: regYear, index: regIndex } = await generateRegistrationId('school_college');
      const entryPassId = generateEntryPassId(registrationId);

      const reg = new MarathonRegistration({
        registrationId,
        registrationYear: regYear,
        registrationIndex: regIndex,
        userId,
        marathonUserId: isMarathonUser ? userId : null,
        registeredBy: userId,
        entryPassId,
        fullName: studentName,
        email: studentEmail,
        age: isNaN(studentAge) ? null : studentAge,
        standard: studentStandard,
        isStudent: true,
        institutionName: studentSchool || institutionName.trim(),
        contactNumber: studentPhone,
        tShirtSize: studentSize,
        registrationType: 'school_college',
        institutionType: institutionType === 'COLLEGE' ? 'COLLEGE' : 'SCHOOL',
        batchId,
        contactPersonName: contactPersonName.trim(),
        status: 'CONFIRMED',
      });

      await reg.save();
      createdRegistrations.push(reg);
      validCount++;

      // Background Google Sheets sync
      syncRegistrationToGoogleSheets(reg)
        .then(async (syncResult) => {
          try {
            reg.googleSheetsSync = syncResult;
            await reg.save();
          } catch (e) {}
        })
        .catch(() => {});
    }

    // Save BulkBatch metadata record
    const bulkBatch = new BulkBatch({
      batchId,
      institutionName: institutionName.trim(),
      institutionType: institutionType === 'COLLEGE' ? 'COLLEGE' : 'SCHOOL',
      contactPersonName: contactPersonName.trim(),
      phone: cleanContactPhone,
      totalStudents: students.length,
      validRecords: validCount,
      failedRecords: failedCount,
      fileName: file ? file.originalname : `Batch_${batchId}.csv`,
      fileMimeType: file ? file.mimetype : 'text/csv',
      fileSize: file ? file.size : 0,
      fileData: file && file.buffer ? file.buffer.toString('base64') : null,
    });

    await bulkBatch.save();

    return {
      batchId,
      totalStudents: students.length,
      validCount,
      failedCount,
      bulkBatch,
      createdRegistrations,
    };
  },

  /**
   * Query registrations with filters, search, and pagination
   */
  async getRegistrations({
    type,
    search,
    standard,
    size,
    institution,
    page = 1,
    limit = 20,
    sortBy = 'createdAt',
    order = 'desc',
  } = {}) {
    const query = { status: 'CONFIRMED' };

    // Registration Type Filter (All, Individual, School/College)
    const typeCondition = normalizeTypeQuery(type);
    if (typeCondition) {
      Object.assign(query, typeCondition);
    }

    // Search across ID, Name, Email, Phone, Institution, Standard
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      const searchConditions = [
        { registrationId: searchRegex },
        { fullName: searchRegex },
        { email: searchRegex },
        { contactNumber: searchRegex },
        { institutionName: searchRegex },
        { standard: searchRegex },
      ];
      if (query.$or) {
        query.$and = [{ $or: query.$or }, { $or: searchConditions }];
        delete query.$or;
      } else {
        query.$or = searchConditions;
      }
    }

    // Standard / Class Filter
    if (standard && standard !== 'ALL') {
      query.standard = standard.trim();
    }

    // T-Shirt Size Filter
    if (size && size !== 'ALL') {
      query.tShirtSize = size.toUpperCase();
    }

    // Institution Filter
    if (institution && institution !== 'ALL') {
      query.institutionName = new RegExp(institution.trim(), 'i');
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 20);
    const skip = (pageNum - 1) * limitNum;
    const sortOrder = order === 'asc' ? 1 : -1;
    const sortObj = { [sortBy]: sortOrder };
    const fetchWindow = skip + limitNum;

    const [marathonItems, legacyItems, marathonTotal, legacyTotal] = await Promise.all([
      MarathonRegistration.find(query).sort(sortObj).limit(fetchWindow).lean(),
      Registration.find(query).sort(sortObj).limit(fetchWindow).lean(),
      MarathonRegistration.countDocuments(query),
      Registration.countDocuments(query),
    ]);

    const mergedMap = new Map();
    for (const item of [...marathonItems, ...legacyItems]) {
      if (item?.registrationId && !mergedMap.has(item.registrationId)) {
        mergedMap.set(item.registrationId, item);
      }
    }

    const sortedItems = Array.from(mergedMap.values()).sort((a, b) => {
      const valA = a[sortBy] ?? a.createdAt;
      const valB = b[sortBy] ?? b.createdAt;
      if (valA instanceof Date || sortBy === 'createdAt') {
        return (new Date(valA) - new Date(valB)) * sortOrder;
      }
      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * sortOrder;
      }
      return String(valA || '').localeCompare(String(valB || '')) * sortOrder;
    });

    const items = sortedItems.slice(skip, skip + limitNum);
    const total = Math.max(marathonTotal + legacyTotal, sortedItems.length);

    return {
      items,
      pagination: {
        total,
        page: pageNum,
        pages: Math.ceil(total / limitNum) || 1,
        limit: limitNum,
      },
    };
  },

  /**
   * Get single registration by registrationId, entryPassId, or _id
   */
  async getRegistrationById(id) {
    if (!id) return null;
    const cleaned = String(id).trim();
    const idFilter = {
      $or: [
        { registrationId: cleaned.toUpperCase() },
        { entryPassId: cleaned.toUpperCase() },
      ],
    };

    let reg = await MarathonRegistration.findOne(idFilter);
    if (!reg && cleaned.match(/^[0-9a-fA-F]{24}$/)) {
      reg = await MarathonRegistration.findById(cleaned);
    }
    if (!reg) {
      reg = await Registration.findOne(idFilter);
    }
    if (!reg && cleaned.match(/^[0-9a-fA-F]{24}$/)) {
      reg = await Registration.findById(cleaned);
    }
    return reg;
  },

  /**
   * Verify an Entry Pass by registration ID or entry pass ID.
   * Returns safe participant and event details for display / QR scanning.
   */
  async verifyEntryPass(passIdentifier) {
    if (!passIdentifier) {
      throw new Error('Entry pass identifier is required.');
    }
    const reg = await this.getRegistrationById(passIdentifier);
    if (!reg) {
      return {
        isValid: false,
        message: 'Invalid entry pass. No registration found.',
      };
    }

    const isConfirmed = reg.status === 'CONFIRMED';
    return {
      isValid: isConfirmed,
      status: reg.status,
      registrationId: reg.registrationId,
      entryPassId: reg.entryPassId || `PASS-${reg.registrationId}`,
      fullName: reg.fullName,
      tShirtSize: reg.tShirtSize,
      isStudent: reg.isStudent,
      institutionName: reg.institutionName,
      standard: reg.standard,
      profession: reg.profession,
      contactNumber: reg.contactNumber ? `+91 ${reg.contactNumber.replace(/^\+?91/, '').slice(-4).padStart(10, '•')}` : '—',
      groupId: reg.groupId || null,
      groupRole: reg.groupRole || null,
      event: 'ANTI-DRUG MOVEMENT MINI-MARATHON RUN 2027',
      date: 'Sunday, 24 January 2027',
      venue: 'Chinmaya Mission, Adoni, Andhra Pradesh',
      message: isConfirmed ? 'Entry pass verified and active.' : `Entry pass is ${reg.status}.`,
    };
  },

  /**
   * Update registration fields (Registration ID is immutable!)
   */
  async updateRegistration(id, updateData) {
    const reg = await this.getRegistrationById(id);
    if (!reg) {
      throw new Error(`Registration not found with ID: ${id}`);
    }

    // Only allow updating editable fields
    if (updateData.fullName !== undefined) reg.fullName = String(updateData.fullName).trim();
    if (updateData.email !== undefined) {
      const trimmed = String(updateData.email || '').trim();
      if (!trimmed) {
        reg.email = '';
      } else {
        const normEmail = normalizeEmail(trimmed);
        if (!isValidEmail(normEmail)) {
          throw new Error('Please provide a valid Email Address.');
        }
        reg.email = normEmail;
      }
    }
    if (updateData.profession !== undefined) {
      reg.profession = updateData.profession ? String(updateData.profession).trim() : null;
    }
    if (updateData.age !== undefined) {
      const parsed = parseInt(updateData.age, 10);
      reg.age = isNaN(parsed) ? null : parsed;
    }
    if (updateData.standard !== undefined) {
      reg.standard = updateData.standard ? String(updateData.standard).trim() : null;
    }
    if (updateData.contactNumber !== undefined) {
      const phone = sanitizePhone(updateData.contactNumber);
      if (phone.length === 10) reg.contactNumber = phone;
    }
    if (updateData.institutionName !== undefined) {
      reg.institutionName = String(updateData.institutionName).trim();
    }
    if (updateData.tShirtSize !== undefined) {
      const sz = String(updateData.tShirtSize).toUpperCase();
      if (['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL'].includes(sz)) {
        reg.tShirtSize = sz;
      }
    }
    if (updateData.status !== undefined) {
      if (['CONFIRMED', 'CANCELLED'].includes(updateData.status)) {
        reg.status = updateData.status;
      }
    }
    if (updateData.dateOfBirth !== undefined) {
      const d = new Date(updateData.dateOfBirth);
      if (!isNaN(d.getTime())) reg.dateOfBirth = d;
    }

    await reg.save();
    return reg;
  },

  /**
   * Delete a registration record.
   * Atomic counter is NOT decremented, preserving ID sequence.
   */
  async deleteRegistration(id) {
    const cleaned = String(id).trim();
    const query = cleaned.match(/^[0-9a-fA-F]{24}$/)
      ? { $or: [{ registrationId: cleaned.toUpperCase() }, { _id: cleaned }] }
      : { registrationId: cleaned.toUpperCase() };

    let deleted = await MarathonRegistration.findOneAndDelete(query);
    if (!deleted) {
      deleted = await Registration.findOneAndDelete(query);
    }
    if (!deleted) {
      throw new Error(`Registration not found with ID: ${id}`);
    }
    return deleted;
  },

  /**
   * Dynamic Database Summary Calculation across marathon_signups & historical registrations
   */
  async getSummary(year) {
    const baseMatch = { status: 'CONFIRMED' };
    if (year) {
      baseMatch.registrationYear = parseInt(year, 10);
    }

    const individualFilter = {
      ...baseMatch,
      $or: [
        { registrationType: { $in: ['individual', 'FORM'] } },
        { registrationId: { $regex: /^CMA\d{4}IN/i } },
      ],
    };

    const scFilter = {
      ...baseMatch,
      $or: [
        { registrationType: { $in: ['school_college', 'SCHOOL_COLLEGE'] } },
        { registrationId: { $regex: /^CMA\d{4}SC/i } },
      ],
    };

    const [
      mTotal,
      lTotal,
      mInd,
      lInd,
      mSc,
      lSc,
      mSizes,
      lSizes,
      mClasses,
      lClasses,
    ] = await Promise.all([
      MarathonRegistration.countDocuments(baseMatch),
      Registration.countDocuments(baseMatch),
      MarathonRegistration.countDocuments(individualFilter),
      Registration.countDocuments(individualFilter),
      MarathonRegistration.countDocuments(scFilter),
      Registration.countDocuments(scFilter),
      MarathonRegistration.aggregate([{ $match: baseMatch }, { $group: { _id: '$tShirtSize', count: { $sum: 1 } } }]),
      Registration.aggregate([{ $match: baseMatch }, { $group: { _id: '$tShirtSize', count: { $sum: 1 } } }]),
      MarathonRegistration.aggregate([
        { $match: { ...baseMatch, standard: { $nin: [null, '', 'N/A', 'NA'] } } },
        { $group: { _id: '$standard', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Registration.aggregate([
        { $match: { ...baseMatch, standard: { $nin: [null, '', 'N/A', 'NA'] } } },
        { $group: { _id: '$standard', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
    ]);

    const totalRegistrations = mTotal + lTotal;
    const individualRegistrations = mInd + lInd;
    const schoolCollegeRegistrations = mSc + lSc;

    const tshirtSizes = {
      XS: 0,
      S: 0,
      M: 0,
      L: 0,
      XL: 0,
      XXL: 0,
      XXXL: 0,
    };

    let totalTshirts = 0;
    [...mSizes, ...lSizes].forEach((item) => {
      if (item._id) {
        const sizeKey = String(item._id).trim().toUpperCase();
        tshirtSizes[sizeKey] = (tshirtSizes[sizeKey] || 0) + item.count;
        totalTshirts += item.count;
      }
    });

    const classWise = {};
    [...mClasses, ...lClasses].forEach((item) => {
      if (item._id) {
        const cls = String(item._id).trim();
        classWise[cls] = (classWise[cls] || 0) + item.count;
      }
    });

    return {
      totalRegistrations,
      individualRegistrations,
      schoolCollegeRegistrations,
      classWise,
      tshirtSizes: {
        S: tshirtSizes.S,
        M: tshirtSizes.M,
        L: tshirtSizes.L,
        XL: tshirtSizes.XL,
        XS: tshirtSizes.XS,
        XXL: tshirtSizes.XXL,
        XXXL: tshirtSizes.XXXL,
      },
      totalTshirts,
    };
  },

  /**
   * Fast counts summary across marathon_signups & historical registrations
   */
  async getCounts() {
    const indFilter = {
      status: 'CONFIRMED',
      $or: [
        { registrationType: { $in: ['individual', 'FORM'] } },
        { registrationId: { $regex: /^CMA\d{4}IN/i } },
      ],
    };
    const scFilter = {
      status: 'CONFIRMED',
      $or: [
        { registrationType: { $in: ['school_college', 'SCHOOL_COLLEGE'] } },
        { registrationId: { $regex: /^CMA\d{4}SC/i } },
      ],
    };

    const [mTotal, lTotal, mInd, lInd, mSc, lSc] = await Promise.all([
      MarathonRegistration.countDocuments({ status: 'CONFIRMED' }),
      Registration.countDocuments({ status: 'CONFIRMED' }),
      MarathonRegistration.countDocuments(indFilter),
      Registration.countDocuments(indFilter),
      MarathonRegistration.countDocuments(scFilter),
      Registration.countDocuments(scFilter),
    ]);

    return {
      total: mTotal + lTotal,
      individual: mInd + lInd,
      schoolCollege: mSc + lSc,
    };
  },
};

export default registrationService;
