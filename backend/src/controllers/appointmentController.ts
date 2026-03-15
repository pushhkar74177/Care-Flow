import type { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

// Get appointments for current user
export const getMyAppointments = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    if (req.user.role === 'PATIENT') {
      const patient = await prisma.patient.findUnique({
        where: { userId: req.user.id },
      });

      if (!patient) {
        return res.status(404).json({ error: 'Patient not found' });
      }

      const appointments = await prisma.appointment.findMany({
        where: { patientId: patient.id },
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
        orderBy: { date: 'desc' },
      });
      return res.json(appointments);
    } else if (req.user.role === 'DOCTOR') {
      const doctor = await prisma.doctor.findUnique({
        where: { userId: req.user.id },
      });

      if (!doctor) {
        return res.status(404).json({ error: 'Doctor not found' });
      }

      const appointments = await prisma.appointment.findMany({
        where: { doctorId: doctor.id },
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
        orderBy: { date: 'desc' },
      });
      return res.json(appointments);
    }

    return res.json([]);
  } catch (error) {
    console.error('Get appointments error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get all appointments (admin only)
export const getAllAppointments = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can view all appointments' });
    }

    const appointments = await prisma.appointment.findMany({
      include: {
        patient: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        doctor: {
          include: {
            user: { select: { name: true } },
          },
        },
      },
      orderBy: { date: 'desc' },
    });

    return res.json(appointments);
  } catch (error) {
    console.error('Get all appointments error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Book appointment
export const bookAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { doctorId, date } = req.body;

    if (!doctorId || !date) {
      return res.status(400).json({ error: 'Doctor ID and date required' });
    }

    const patient = await prisma.patient.findUnique({
      where: { userId: req.user!.id },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const appointment = await prisma.appointment.create({
      data: {
        patientId: patient.id,
        doctorId,
        date: new Date(date),
        status: 'PENDING',
      },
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

    return res.status(201).json(appointment);
  } catch (error) {
    console.error('Book appointment error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update appointment status
export const updateAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { status, notes, followUpRequired } = req.body;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        doctor: true,
      },
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Only doctor can update own appointment, or admin
    if (req.user?.role !== 'ADMIN' && req.user?.id !== appointment.doctor.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: {
        ...(status && { status }),
        ...(notes && { notes }),
        ...(followUpRequired !== undefined && { followUpRequired }),
      },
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

    return res.json(updated);
  } catch (error) {
    console.error('Update appointment error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Cancel appointment
export const cancelAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const appointment = await prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: true,
        doctor: true,
      },
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Patient can cancel own appointments, doctor can cancel own, admin can cancel any
    if (
      req.user?.role !== 'ADMIN' &&
      req.user?.id !== appointment.patient.userId &&
      req.user?.id !== appointment.doctor.userId
    ) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updated = await prisma.appointment.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });

    return res.json(updated);
  } catch (error) {
    console.error('Cancel appointment error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get appointment statistics
export const getAppointmentStats = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can view stats' });
    }

    const total = await prisma.appointment.count();
    const completed = await prisma.appointment.count({
      where: { status: 'COMPLETED' },
    });
    const pending = await prisma.appointment.count({
      where: { status: 'PENDING' },
    });
    const cancelled = await prisma.appointment.count({
      where: { status: 'CANCELLED' },
    });

    return res.json({
      total,
      completed,
      pending,
      cancelled,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
