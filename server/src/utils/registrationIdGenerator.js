import RegistrationCounter from '../models/RegistrationCounter.js';
import Registration from '../models/Registration.js';
import MarathonRegistration from '../models/MarathonRegistration.js';

const NORMALIZED_TYPE_MAP = {
  individual: { code: 'IN', counterType: 'individual' },
  IN: { code: 'IN', counterType: 'individual' },
  FORM: { code: 'IN', counterType: 'individual' },
  school_college: { code: 'SC', counterType: 'school_college' },
  SC: { code: 'SC', counterType: 'school_college' },
  SCHOOL_COLLEGE: { code: 'SC', counterType: 'school_college' },
};

export const generateRegistrationId = async (type, year) => {
  const mapping = NORMALIZED_TYPE_MAP[type];
  if (!mapping) {
    throw new Error(`Invalid registration type: ${type}. Must be 'individual' or 'school_college'.`);
  }

  const registrationYear = year || new Date().getFullYear();
  const { code: typeCode, counterType } = mapping;

  let counter = await RegistrationCounter.findOneAndUpdate(
    { year: registrationYear, type: counterType },
    { $inc: { lastIndex: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );

  let index = counter.lastIndex;
  let paddedIndex = String(index).padStart(2, '0');
  let registrationId = `CMA${registrationYear}${typeCode}${paddedIndex}`;

  for (let attempt = 0; attempt < 15; attempt++) {
    const [existsInLegacy, existsInMarathon] = await Promise.all([
      Registration.exists({ registrationId }),
      MarathonRegistration.exists({ registrationId }),
    ]);
    if (!existsInLegacy && !existsInMarathon) {
      break;
    }
    counter = await RegistrationCounter.findOneAndUpdate(
      { year: registrationYear, type: counterType },
      { $inc: { lastIndex: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );
    index = counter.lastIndex;
    paddedIndex = String(index).padStart(2, '0');
    registrationId = `CMA${registrationYear}${typeCode}${paddedIndex}`;
  }

  return {
    registrationId,
    year: registrationYear,
    index,
    normalizedType: counterType,
  };
};

export const getCurrentIndex = async (type, year) => {
  const mapping = NORMALIZED_TYPE_MAP[type];
  if (!mapping) return 0;
  const registrationYear = year || new Date().getFullYear();
  const counter = await RegistrationCounter.findOne({
    year: registrationYear,
    type: mapping.counterType,
  });
  return counter ? counter.lastIndex : 0;
};
