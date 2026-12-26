import multer from 'multer';

const storage = multer.memoryStorage();

const IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'image/avif',
  'image/heic',
  'image/heif',
  'image/heic-sequence',
  'image/heif-sequence',
];

const VIDEO_TYPES = ['video/mp4', 'video/webm', 'video/ogg', 'video/quicktime'];

const IMAGE_EXT_REGEX = /\.(jpe?g|png|webp|gif|svg|avif|heic|heif)$/i;
const VIDEO_EXT_REGEX = /\.(mp4|webm|ogg|ogv|mov|m4v)$/i;

const isAllowedImageFile = (file) => {
  const mime = (file?.mimetype || '').toLowerCase();
  const name = file?.originalname || '';
  if (IMAGE_TYPES.includes(mime)) return true;
  if (
    IMAGE_EXT_REGEX.test(name) &&
    (!mime || mime.startsWith('image/') || mime === 'application/octet-stream')
  ) {
    return true;
  }
  return false;
};

const isAllowedVideoFile = (file) => {
  const mime = (file?.mimetype || '').toLowerCase();
  const name = file?.originalname || '';
  if (VIDEO_TYPES.includes(mime)) return true;
  if (
    VIDEO_EXT_REGEX.test(name) &&
    (!mime || mime.startsWith('video/') || mime === 'application/octet-stream')
  ) {
    return true;
  }
  return false;
};

const DOCUMENT_TYPES = [
  'text/csv',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/pdf',
];

const createPublicUploadError = (message) => {
  const err = new Error(message);
  err.status = 400;
  err.isPublic = true;
  return err;
};

const imageFilter = (req, file, cb) => {
  if (isAllowedImageFile(file)) {
    cb(null, true);
  } else {
    cb(createPublicUploadError(`Only image files (JPG, PNG, WEBP, GIF, SVG, AVIF, HEIC) are allowed. Received: ${file.mimetype || file.originalname}`), false);
  }
};

const imageOrVideoFilter = (req, file, cb) => {
  if (isAllowedImageFile(file) || isAllowedVideoFile(file)) {
    cb(null, true);
  } else {
    cb(createPublicUploadError(`Only image or video files are allowed. Received: ${file.mimetype || file.originalname}`), false);
  }
};

const documentFilter = (req, file, cb) => {
  const allowed = DOCUMENT_TYPES.includes(file.mimetype) || file.originalname.match(/\.(csv|xls|xlsx|pdf)$/i);
  if (allowed) {
    cb(null, true);
  } else {
    cb(new Error('Only .csv, .xls, .xlsx, and .pdf files are allowed'), false);
  }
};

const anyFileFilter = (req, file, cb) => cb(null, true);

export const uploadSingleImage = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: imageFilter,
}).single('image');

export const uploadSingleMedia = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: imageOrVideoFilter,
}).single('file');

export const uploadMultipleMedia = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: imageOrVideoFilter,
}).fields([
  { name: 'files', maxCount: 50 },
  { name: 'file', maxCount: 1 },
  { name: 'image', maxCount: 1 },
  { name: 'cover', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 },
]);

export const uploadSpreadsheet = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: documentFilter,
}).single('file');

export const uploadAnyFile = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 },
  fileFilter: anyFileFilter,
}).single('file');
