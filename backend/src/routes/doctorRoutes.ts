import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getAllDoctors,
  getDoctorById,
  getDoctorByUserId,
  updateDoctor,
  addDoctor,
  deleteDoctor,
  getSpecialties,
} from '../controllers/doctorController.js';

const router = Router();

// Public routes
router.get('/', getAllDoctors);
router.get('/specialties', getSpecialties);
router.get('/id/:id', getDoctorById);

// Protected routes
router.get('/user/:userId', authMiddleware, getDoctorByUserId);
router.put('/:id', authMiddleware, updateDoctor);

// Admin only routes
router.post('/', authMiddleware, roleMiddleware(['ADMIN']), addDoctor);
router.delete('/:id', authMiddleware, roleMiddleware(['ADMIN']), deleteDoctor);

export default router;
