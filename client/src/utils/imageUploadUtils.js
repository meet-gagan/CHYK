const HEIC_MIME_TYPES = new Set([
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
]);

const HEIC_EXT_REGEX = /\.(heic|heif)$/i;
const SUPPORTED_IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|svg|avif|heic|heif)$/i;

export const ACCEPTED_GALLERY_IMAGE_FORMATS =
  'image/jpeg,image/png,image/webp,image/jpg,image/gif,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif';

export const ACCEPTED_MEDIA_IMAGE_FORMATS =
  'image/jpeg,image/png,image/webp,image/svg+xml,image/gif,image/avif,image/heic,image/heif,.jpg,.jpeg,.png,.webp,.svg,.gif,.avif,.heic,.heif';

export const ACCEPTED_ANY_IMAGE_FORMATS = 'image/*,.heic,.heif';

export const isHeicFile = (file) => {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  return HEIC_MIME_TYPES.has(mime) || HEIC_EXT_REGEX.test(file.name || '');
};

export const isSupportedImageFile = (file) => {
  if (!file) return false;
  const mime = (file.type || '').toLowerCase();
  return mime.startsWith('image/') || SUPPORTED_IMAGE_EXT_REGEX.test(file.name || '');
};

const replaceExtWithJpg = (filename = 'image.jpg') => {
  const safe = (filename || 'image').trim() || 'image';
  const dotIdx = safe.lastIndexOf('.');
  const base = dotIdx > 0 ? safe.slice(0, dotIdx) : safe;
  return `${base}.jpg`;
};

const tryNativeHeicToJpeg = async (file) => {
  if (typeof window === 'undefined' || typeof createImageBitmap !== 'function') {
    return null;
  }
  let bitmap = null;
  try {
    bitmap = await createImageBitmap(file);
    if (!bitmap || !bitmap.width || !bitmap.height) return null;

    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(bitmap, 0, 0);

    const jpegBlob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.92)
    );
    if (!jpegBlob || jpegBlob.size === 0) return null;

    return new File([jpegBlob], replaceExtWithJpg(file.name), {
      type: 'image/jpeg',
      lastModified: file.lastModified || Date.now(),
    });
  } catch {
    return null;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      try {
        bitmap.close();
      } catch {}
    }
  }
};

/**
 * Converts a HEIC/HEIF File to a standard browser-displayable JPEG File.
 * Uses native decoding when available (Safari) and falls back to heic2any (Chrome/Brave/Firefox).
 * If browser-side conversion fails, returns the original file so the backend converts it.
 */
export const prepareImageForUpload = async (file) => {
  if (!file || !isHeicFile(file)) return file;

  const nativeConverted = await tryNativeHeicToJpeg(file);
  if (nativeConverted) return nativeConverted;

  try {
    const mod = await import('heic2any');
    const heic2any = mod.default || mod;
    const result = await heic2any({
      blob: file,
      toType: 'image/jpeg',
      quality: 0.92,
    });
    const outBlob = Array.isArray(result) ? result[0] : result;
    if (outBlob instanceof Blob && outBlob.size > 0) {
      return new File([outBlob], replaceExtWithJpg(file.name), {
        type: 'image/jpeg',
        lastModified: file.lastModified || Date.now(),
      });
    }
  } catch (err) {
    console.warn('[HEIC] Client conversion fallback to server conversion:', err?.message || err);
  }

  return file;
};

/**
 * Sequentially prepares multiple selected image files for upload without spiking browser memory.
 */
export const prepareImagesForUpload = async (files = []) => {
  const prepared = [];
  for (const file of files) {
    prepared.push(await prepareImageForUpload(file));
  }
  return prepared;
};
