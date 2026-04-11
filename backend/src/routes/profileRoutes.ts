import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getMyProfile, updateMyProfile } from '../controllers/profileController.js';

const router = Router();

router.get('/', authMiddleware, getMyProfile);
router.put('/', authMiddleware, updateMyProfile);

export default router;
