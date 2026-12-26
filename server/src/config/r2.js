import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import dotenv from 'dotenv';
import path from 'path';
import crypto from 'crypto';
import { normalizeImageForWeb } from '../utils/imageConverter.js';

dotenv.config();

const isR2Configured = () =>
  !!(
    process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET_NAME &&
    process.env.R2_ACCOUNT_ID !== 'your_r2_account_id'
  );

let r2Client = null;

if (isR2Configured()) {
  r2Client = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
  console.log('[R2] Cloudflare R2 storage configured for production.');
} else {
  console.log('[R2] Running without R2 credentials — uploads will use local data URI fallback (Development).');
}

const buildObjectKey = (folder, originalName = 'upload', mimeType = 'image/jpeg') => {
  const ext =
    path.extname(originalName).toLowerCase() ||
    (mimeType.includes('png')
      ? '.png'
      : mimeType.includes('gif')
      ? '.gif'
      : mimeType.includes('webp')
      ? '.webp'
      : mimeType.includes('svg')
      ? '.svg'
      : mimeType.includes('avif')
      ? '.avif'
      : mimeType.includes('pdf')
      ? '.pdf'
      : '.jpg');
  const rawBase = path
    .basename(originalName, path.extname(originalName))
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '_')
    .replace(/^_+|_+$/g, '')
    .substring(0, 40);
  const base = rawBase || 'upload';
  const rand = crypto.randomBytes(4).toString('hex');
  const cleanFolder = folder.replace(/\/+$/, '');
  return `${cleanFolder}/${base}_${rand}${ext}`;
};

const getPublicUrl = (key) => {
  const base = (process.env.R2_PUBLIC_URL || '').replace(/\/+$/, '');
  if (base) return `${base}/${key}`;
  return `https://pub-${process.env.R2_ACCOUNT_ID}.r2.dev/${key}`;
};

export const uploadToR2 = async (buffer, folder = 'chinmaya_assets', mimeType = 'image/jpeg', originalName = 'upload') => {
  const normalized = await normalizeImageForWeb(buffer, mimeType, originalName);
  const finalBuffer = normalized.buffer;
  const finalMimeType = normalized.mimeType || mimeType;
  const finalOriginalName = normalized.originalName || originalName;

  if (!isR2Configured()) {
    const base64Str = finalBuffer.toString('base64');
    const dataUrl = `data:${finalMimeType};base64,${base64Str}`;
    const devKey = buildObjectKey(folder, finalOriginalName, finalMimeType);
    return {
      url: dataUrl,
      public_id: `dev_${devKey}`,
      mimeType: finalMimeType,
      fileSize: finalBuffer.length,
      fileName: finalOriginalName,
    };
  }

  const key = buildObjectKey(folder, finalOriginalName, finalMimeType);

  const command = new PutObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
    Body: finalBuffer,
    ContentType: finalMimeType,
    CacheControl: 'public, max-age=31536000, immutable',
  });

  await r2Client.send(command);

  return {
    url: getPublicUrl(key),
    public_id: key,
    mimeType: finalMimeType,
    fileSize: finalBuffer.length,
    fileName: finalOriginalName,
  };
};

export const uploadToCloudinary = uploadToR2;

export const deleteFromR2 = async (key) => {
  if (!isR2Configured() || !key || key.startsWith('dev_') || key.startsWith('data:')) return;

  try {
    const command = new DeleteObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
    });
    await r2Client.send(command);
    console.log(`[R2] Deleted object: ${key}`);
  } catch (err) {
    console.error(`[R2] Failed to delete object ${key}:`, err.message);
  }
};

export const getPresignedUrl = async (key, expiresIn = 900) => {
  if (!isR2Configured()) return null;

  const command = new GetObjectCommand({
    Bucket: process.env.R2_BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(r2Client, command, { expiresIn });
};

export { isR2Configured };
export default r2Client;
