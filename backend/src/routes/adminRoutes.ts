import { Router } from 'express';
import { authMiddleware, roleMiddleware } from '../middleware/auth.js';
import {
  getDashboardStats,
  getDoctorPerformance,
  getAppointmentAnalytics,
  getRecentActivity,
  getSystemOverview,
} from '../controllers/adminController.js';

const router = Router();

// All routes require admin role
router.get('/stats', authMiddleware, roleMiddleware(['ADMIN']), getDashboardStats);
router.get('/doctors/performance', authMiddleware, roleMiddleware(['ADMIN']), getDoctorPerformance);
router.get('/appointments/analytics', authMiddleware, roleMiddleware(['ADMIN']), getAppointmentAnalytics);
router.get('/activity', authMiddleware, roleMiddleware(['ADMIN']), getRecentActivity);
router.get('/overview', authMiddleware, roleMiddleware(['ADMIN']), getSystemOverview);

export default router;
