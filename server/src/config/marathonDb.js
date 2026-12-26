import mongoose from 'mongoose';

export const MARATHON_DB_NAME =
  (process.env.MARATHON_DB_NAME || 'marathon_signups').trim() || 'marathon_signups';

export const getMarathonDb = () => {
  return mongoose.connection.useDb(MARATHON_DB_NAME, { useCache: true });
};

export const ensureMarathonIndexes = async () => {
  try {
    const db = getMarathonDb();
    const usersModel = db.models.MarathonUser;
    const regModel = db.models.MarathonRegistration;

    if (usersModel) {
      await usersModel.syncIndexes();
    }
    if (regModel) {
      await regModel.syncIndexes();
    }
  } catch (err) {
    console.warn(`[MarathonDB] Index sync notice (${MARATHON_DB_NAME}):`, err.message);
  }
};
