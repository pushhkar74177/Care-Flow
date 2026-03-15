import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getAllMedicines,
  getMedicineById,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getMedicineCategories,
  getMedicineStats,
} from '../controllers/medicineController.js';

const router = Router();

// Public routes
router.get('/', getAllMedicines);
router.get('/id/:id', getMedicineById);
router.get('/categories', getMedicineCategories);

// Protected routes
router.post(
  '/',
  authMiddleware,
  roleMiddleware(['PHARMACIST', 'ADMIN']),
  createMedicine
);
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware(['PHARMACIST', 'ADMIN']),
  updateMedicine
);
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['PHARMACIST', 'ADMIN']),
  deleteMedicine
);
router.get(
  '/stats',
  authMiddleware,
  roleMiddleware(['PHARMACIST', 'ADMIN']),
  getMedicineStats
);

export default router;
