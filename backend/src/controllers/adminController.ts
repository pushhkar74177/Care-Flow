import type { Response } from 'express';
import { PrismaClient, Prisma, AppointmentStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

// Get dashboard statistics
export const getDashboardStats = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can access stats' });
    }

    const totalPatients = await prisma.patient.count();
    const totalDoctors = await prisma.doctor.count();
    const totalAppointments = await prisma.appointment.count();
    const totalMedicines = await prisma.medicine.count();

    const appointmentStatuses = await prisma.appointment.groupBy({
      by: ['status'],
      _count: true,
    });

    const medicineStatuses = await prisma.medicine.groupBy({
      by: ['status'],
      _count: true,
    });

    return res.json({
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalMedicines,
      appointmentStatuses,
      medicineStatuses,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get doctor performance metrics
export const getDoctorPerformance = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can access this' });
    }

    const doctors = await prisma.doctor.findMany({
      select: {
        id: true,
        user: {
          select: { name: true },
        },
        specialty: true,
        rating: true,
        totalRatings: true,
        _count: {
          select: {
            appointments: true,
            reviews: true,
          },
        },
      },
    });

    const performance = doctors.map((doc) => ({
      ...doc,
      appointmentCount: doc._count.appointments,
      reviewCount: doc._count.reviews,
      _count: undefined,
    }));

    return res.json(performance);
  } catch (error) {
    console.error('Get performance error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get appointment analytics for date range
export const getAppointmentAnalytics = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can access this' });
    }

    const { startDate, endDate } = req.query;

    const where: Prisma.AppointmentWhereInput = {};
    if (startDate && endDate) {
      where.date = {
        gte: new Date(startDate as string),
        lte: new Date(endDate as string),
      };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      select: {
        date: true,
        status: true,
      },
    });

    // Group by date
    const byDate: Record<
      string,
      {
        total: number;
        completed: number;
        pending: number;
        cancelled: number;
        confirmed: number;
        noShow: number;
      }
    > = {};
    appointments.forEach((apt) => {
      const dateStr = apt.date.toISOString().split('T')[0];
      if (!byDate[dateStr]) {
        byDate[dateStr] = {
          total: 0,
          completed: 0,
          pending: 0,
          cancelled: 0,
          confirmed: 0,
          noShow: 0,
        };
      }

      byDate[dateStr].total++;
      if (apt.status === AppointmentStatus.COMPLETED) byDate[dateStr].completed++;
      if (apt.status === AppointmentStatus.PENDING) byDate[dateStr].pending++;
      if (apt.status === AppointmentStatus.CANCELLED) byDate[dateStr].cancelled++;
      if (apt.status === AppointmentStatus.CONFIRMED) byDate[dateStr].confirmed++;
      if (apt.status === AppointmentStatus.NO_SHOW) byDate[dateStr].noShow++;
    });

    return res.json(byDate);
  } catch (error) {
    console.error('Get analytics error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get recent activity
export const getRecentActivity = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can access this' });
    }

    const recentAppointments = await prisma.appointment.findMany({
      take: 10,
      orderBy: { updatedAt: 'desc' },
      include: {
        patient: {
          include: {
            user: { select: { name: true } },
          },
        },
        doctor: {
          include: {
            user: { select: { name: true } },
          },
        },
      },
    });

    return res.json(recentAppointments);
  } catch (error) {
    console.error('Get activity error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get system overview
export const getSystemOverview = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can access this' });
    }

    const totalPatients = await prisma.patient.count();
    const totalDoctors = await prisma.doctor.count();
    const totalAppointments = await prisma.appointment.count();
    const totalMedicines = await prisma.medicine.count();

    const appointmentStatuses = await prisma.appointment.groupBy({
      by: ['status'],
      _count: true,
    });

    const medicineStatuses = await prisma.medicine.groupBy({
      by: ['status'],
      _count: true,
    });

    const stats = {
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalMedicines,
      appointmentStatuses,
      medicineStatuses,
    };

    const totalUsers = await prisma.user.count();
    const activeUsers = await prisma.user.count({
      where: {
        OR: [
          { doctor: { isActive: true } },
          { patient: {} },
          { pharmacist: { isActive: true } },
        ],
      },
    });

    return res.json({
      stats,
      totalUsers,
      activeUsers,
    });
  } catch (error) {
    console.error('Get overview error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
