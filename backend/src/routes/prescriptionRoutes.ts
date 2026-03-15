import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getPatientPrescriptions,
  getAllPrescriptions,
  createPrescription,
  getPrescriptionById,
} from '../controllers/prescriptionController.js';

const router = Router();

// Patient routes
router.get('/patient', authMiddleware, roleMiddleware(['PATIENT']), getPatientPrescriptions);

// Doctor routes
router.post('/', authMiddleware, roleMiddleware(['DOCTOR']), createPrescription);

// Admin/Pharmacist routes
router.get('/', authMiddleware, roleMiddleware(['ADMIN', 'PHARMACIST']), getAllPrescriptions);

// Protected route
router.get('/:id', authMiddleware, getPrescriptionById);

export default router;
