import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getMyAppointments,
  getAllAppointments,
  bookAppointment,
  updateAppointment,
  cancelAppointment,
  getAppointmentStats,
} from '../controllers/appointmentController.js';

const router = Router();

// Protected routes
router.get('/my', authMiddleware, getMyAppointments);
router.post('/book', authMiddleware, roleMiddleware(['PATIENT']), bookAppointment);
router.put('/:id', authMiddleware, updateAppointment);
router.delete('/:id', authMiddleware, cancelAppointment);

// Admin only routes
router.get('/', authMiddleware, roleMiddleware(['ADMIN']), getAllAppointments);
router.get('/stats', authMiddleware, roleMiddleware(['ADMIN']), getAppointmentStats);

export default router;
