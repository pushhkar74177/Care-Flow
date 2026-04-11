import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getPatientPrescriptions,
  getAllPrescriptions,
  createPrescription,
  getPrescriptionById,
  getPatientPrescriptionRequests,
  getAllPrescriptionRequests,
  createPrescriptionRequest,
  updatePrescriptionRequest,
} from '../controllers/prescriptionController.js';

const router = Router();

// Patient routes
router.get('/patient', authMiddleware, roleMiddleware(['PATIENT']), getPatientPrescriptions);
router.get('/requests/patient', authMiddleware, roleMiddleware(['PATIENT']), getPatientPrescriptionRequests);
router.post('/requests', authMiddleware, roleMiddleware(['PATIENT']), createPrescriptionRequest);

// Doctor routes
router.post('/', authMiddleware, roleMiddleware(['DOCTOR']), createPrescription);
router.get('/requests', authMiddleware, roleMiddleware(['ADMIN', 'PHARMACIST', 'DOCTOR']), getAllPrescriptionRequests);
router.patch('/requests/:id', authMiddleware, roleMiddleware(['ADMIN', 'PHARMACIST', 'DOCTOR']), updatePrescriptionRequest);

// Admin/Pharmacist routes
router.get('/', authMiddleware, roleMiddleware(['ADMIN', 'PHARMACIST']), getAllPrescriptions);

// Protected route
router.get('/:id', authMiddleware, getPrescriptionById);

export default router;
