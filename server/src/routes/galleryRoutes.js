import express from 'express';
import {
  getPublicFolders,
  getPublicFolder,
  getPublicFolderMedia,
  getAdminFolders,
  getAdminFolderById,
  createFolder,
  updateFolder,
  toggleFolderStatus,
  deleteFolder,
  getAdminFolderMedia,
  uploadFolderMedia,
  updateMediaItem,
  deleteMediaItem,
  reorderFolderMedia,
} from '../controllers/galleryController.js';
import { protect } from '../middleware/authMiddleware.js';
import { requireAdminOrPermission } from '../middleware/adminMiddleware.js';
import { uploadSingleMedia, uploadMultipleMedia } from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.get('/folders/public', getPublicFolders);
router.get('/folders/public/:idOrSlug', getPublicFolder);
router.get('/folders/public/:idOrSlug/media', getPublicFolderMedia);

router.get('/folders', protect, requireAdminOrPermission('gallery'), getAdminFolders);
router.get('/folders/:id', protect, requireAdminOrPermission('gallery'), getAdminFolderById);
router.post('/folders', protect, requireAdminOrPermission('gallery'), uploadSingleMedia, createFolder);
router.put('/folders/:id', protect, requireAdminOrPermission('gallery'), uploadSingleMedia, updateFolder);
router.patch('/folders/:id/publish', protect, requireAdminOrPermission('gallery'), toggleFolderStatus);
router.delete('/folders/:id', protect, requireAdminOrPermission('gallery'), deleteFolder);

router.get('/folders/:folderId/media', protect, requireAdminOrPermission('gallery'), getAdminFolderMedia);
router.post('/folders/:folderId/media', protect, requireAdminOrPermission('gallery'), uploadMultipleMedia, uploadFolderMedia);
router.put('/folders/:folderId/reorder', protect, requireAdminOrPermission('gallery'), reorderFolderMedia);
router.put('/media/:id', protect, requireAdminOrPermission('gallery'), updateMediaItem);
router.delete('/media/:id', protect, requireAdminOrPermission('gallery'), deleteMediaItem);

export default router;
