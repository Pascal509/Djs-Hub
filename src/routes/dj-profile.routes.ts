import { Router } from 'express';
import {
  getAllDjProfiles,
  getDjProfile,
  createDjProfile,
  updateDjProfile
} from '../controllers/dj-profile.controller';
import { protect, restrictTo } from '../middlewares/auth.middleware';
import { validateDjProfileData } from '../middlewares/validation.middleware';

const router = Router();

// Public routes - Get all DJ profiles and get a single DJ profile
router.get('/', getAllDjProfiles);
router.get('/:id', getDjProfile);

// Protected routes - Create and update DJ profile
router.post('/', protect, restrictTo('DJ'), validateDjProfileData, createDjProfile);
router.put('/:id', protect, validateDjProfileData, updateDjProfile);

export default router;