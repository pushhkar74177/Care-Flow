import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

// Get all doctors with optional specialty filter
export const getAllDoctors = async (req: AuthRequest, res: Response) => {
  try {
    const { specialty } = req.query;

    const where = specialty ? { specialty: specialty as string } : {};

    const doctors = await prisma.doctor.findMany({
      where,
      include: {
        user: {
          select: { name: true, email: true, avatar: true },
        },
      },
      orderBy: { rating: 'desc' },
    });

    return res.json(doctors);
  } catch (error) {
    console.error('Get doctors error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get doctor by ID
export const getDoctorById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: {
        user: {
          select: { name: true, email: true, avatar: true },
        },
        reviews: {
          include: {
            patient: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    return res.json(doctor);
  } catch (error) {
    console.error('Get doctor error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get doctor by user ID
export const getDoctorByUserId = async (req: AuthRequest, res: Response) => {
  try {
    const { userId } = req.params;

    const doctor = await prisma.doctor.findUnique({
      where: { userId },
      include: {
        user: {
          select: { name: true, email: true, avatar: true },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    return res.json(doctor);
  } catch (error) {
    console.error('Get doctor error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update doctor profile
export const updateDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { specialty, experience, bio, status, isActive } = req.body;

    // Verify authorization
    const doctor = await prisma.doctor.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Only allow doctor to update own profile, or admin to update any
    if (req.user?.role !== 'ADMIN' && req.user?.id !== doctor.userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const updatedDoctor = await prisma.doctor.update({
      where: { id },
      data: {
        ...(specialty && { specialty }),
        ...(experience !== undefined && { experience }),
        ...(bio && { bio }),
        ...(status && { status }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return res.json(updatedDoctor);
  } catch (error) {
    console.error('Update doctor error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Add new doctor (admin only)
export const addDoctor = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can add doctors' });
    }

    const { name, email, password, specialty, experience, bio, avatar } = req.body;

    if (!name || !email || !password || !specialty || experience === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: 'A user with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name,
          email,
          password: hashedPassword,
          avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
          role: 'DOCTOR',
        },
      });

      return tx.doctor.create({
        data: {
          userId: user.id,
          specialty,
          experience: Number(experience),
          bio: bio || '',
          avatar: avatar || '',
        },
        include: {
          user: {
            select: { name: true, email: true, avatar: true },
          },
        },
      });
    });

    return res.status(201).json(doctor);
  } catch (error) {
    console.error('Add doctor error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Delete doctor (admin only)
export const deleteDoctor = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only admins can delete doctors' });
    }

    const { id } = req.params;

    await prisma.doctor.delete({
      where: { id },
    });

    return res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get all specialties
export const getSpecialties = async (_req: AuthRequest, res: Response) => {
  try {
    const specialties = await prisma.specialty.findMany();
    return res.json(specialties);
  } catch (error) {
    console.error('Get specialties error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
