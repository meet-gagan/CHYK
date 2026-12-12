import path from 'path';
import convert from 'heic-convert';

const HEIC_BRANDS = new Set([
  'heic',
  'heix',
  'hevc',
  'hevx',
  'mif1',
  'msf1',
  'heim',
  'heis',
  'hevm',
  'hevs',
]);

const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

/**
 * Inspects ISO-BMFF magic bytes to detect HEIC/HEIF content regardless of filename extension.
 */
export const isHeicBuffer = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const ftyp = buffer.toString('ascii', 4, 8);
  if (ftyp !== 'ftyp') return false;
  const majorBrand = buffer.toString('ascii', 8, 12).toLowerCase();
  if (HEIC_BRANDS.has(majorBrand)) return true;

  // Check compatible brands list starting at byte 16
  const boxSize = Math.min(buffer.readUInt32BE(0), buffer.length, 128);
  for (let offset = 16; offset + 4 <= boxSize; offset += 4) {
    const compatBrand = buffer.toString('ascii', offset, offset + 4).toLowerCase();
    if (HEIC_BRANDS.has(compatBrand)) return true;
  }
  return false;
};

/**
 * Detects standard browser-native raster image signatures from magic bytes.
 */
export const detectNativeImageFormat = (buffer) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { mimeType: 'image/jpeg', ext: '.jpg' };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { mimeType: 'image/png', ext: '.png' };
  }
  const head3 = buffer.toString('ascii', 0, 3);
  if (head3 === 'GIF') {
    return { mimeType: 'image/gif', ext: '.gif' };
  }
  if (
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return { mimeType: 'image/webp', ext: '.webp' };
  }
  return null;
};

const replaceExtension = (filename, newExt) => {
  const safeName = (filename || 'upload').trim() || 'upload';
  const currentExt = path.extname(safeName);
  const base = currentExt ? safeName.slice(0, -currentExt.length) : safeName;
  return `${base || 'upload'}${newExt}`;
};

/**
 * Normalizes uploaded image buffers so HEIC/HEIF images (including HEIC files
 * renamed to .jpg/.jpeg) are converted to universal JPEG before storage.
 */
export const normalizeImageForWeb = async (
  buffer,
  mimeType = 'image/jpeg',
  originalName = 'upload'
) => {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    return { buffer, mimeType, originalName, converted: false };
  }

  const lowerMime = (mimeType || '').toLowerCase();
  if (
    lowerMime.startsWith('video/') ||
    lowerMime === 'application/pdf' ||
    lowerMime === 'image/svg+xml' ||
    /\.(mp4|webm|ogg|ogv|mov|mkv|avi|m4v|pdf|svg)$/i.test(originalName || '')
  ) {
    return { buffer, mimeType, originalName, converted: false };
  }

  // Check native raster formats first (handles e.g. a real JPEG named .heic or mismatched MIME)
  const nativeFormat = detectNativeImageFormat(buffer);
  if (nativeFormat) {
    const ext = path.extname(originalName || '').toLowerCase();
    const fixedName =
      ext === '.heic' || ext === '.heif' || !ext
        ? replaceExtension(originalName, nativeFormat.ext)
        : originalName;
    const fixedMime =
      HEIC_MIME_TYPES.has(lowerMime) || !lowerMime || lowerMime === 'application/octet-stream'
        ? nativeFormat.mimeType
        : mimeType;
    return {
      buffer,
      mimeType: fixedMime,
      originalName: fixedName,
      converted: false,
    };
  }

  const looksLikeHeic =
    isHeicBuffer(buffer) ||
    HEIC_MIME_TYPES.has(lowerMime) ||
    /\.(heic|heif)$/i.test(originalName || '');

  if (!looksLikeHeic) {
    return { buffer, mimeType, originalName, converted: false };
  }

  try {
    const converted = await convert({
      buffer,
      format: 'JPEG',
      quality: 0.92,
    });
    const outBuffer = Buffer.isBuffer(converted) ? converted : Buffer.from(converted);
    return {
      buffer: outBuffer,
      mimeType: 'image/jpeg',
      originalName: replaceExtension(originalName, '.jpg'),
      converted: true,
    };
  } catch (err) {
    const publicErr = new Error(
      `Unable to process HEIC image "${originalName || 'file'}". Please verify the file is a valid HEIC/HEIF image or convert it to JPG/PNG.`
    );
    publicErr.status = 400;
    publicErr.isPublic = true;
    publicErr.cause = err;
    throw publicErr;
  }
};
