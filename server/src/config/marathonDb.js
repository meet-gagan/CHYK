import mongoose from 'mongoose';

export const MARATHON_DB_NAME =
  (process.env.MARATHON_DB_NAME || 'marathon_signups').trim() || 'marathon_signups';

/**
 * Returns the dedicated Mongoose database handle for the Mini-Marathon 2026
 * database (`marathon_signups`) reusing the primary authenticated MongoDB
 * connection pool without opening duplicate connections.
 */
export const getMarathonDb = () => {
  return mongoose.connection.useDb(MARATHON_DB_NAME, { useCache: true });
};

/**
 * Ensures critical unique and query indexes exist inside `marathon_signups`.
 * Safe to invoke after MongoDB connects (logs non-fatal errors cleanly).
 */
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
    console.warn(`⚠️ [MarathonDB] Index sync notice (${MARATHON_DB_NAME}):`, err.message);
  }
};
