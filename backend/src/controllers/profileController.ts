import type { Response } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

const getDefaultAvatar = (name: string) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'User')}`;

export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        doctor: true,
        patient: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    return res.json({
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar || user.doctor?.avatar || getDefaultAvatar(user.name),
      role: user.role,
      doctor: user.doctor,
      patient: user.patient,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    const {
      name,
      email,
      password,
      avatar,
      specialty,
      experience,
      bio,
      age,
      gender,
      phone,
      address,
      medicalHistory,
    } = req.body;

    const currentUser = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        doctor: true,
        patient: true,
      },
    });

    if (!currentUser) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (email && email !== currentUser.email) {
      const existing = await prisma.user.findUnique({
        where: { email },
      });

      if (existing && existing.id !== currentUser.id) {
        return res.status(400).json({ error: 'Email is already in use' });
      }
    }

    const hashedPassword = password ? await bcrypt.hash(password, 10) : undefined;
    const normalizedAvatar = avatar?.trim() || getDefaultAvatar(name || currentUser.name);

    const updatedProfile = await prisma.$transaction(async (tx) => {
      const updatedUser = await tx.user.update({
        where: { id: currentUser.id },
        data: {
          ...(name ? { name } : {}),
          ...(email ? { email } : {}),
          ...(hashedPassword ? { password: hashedPassword } : {}),
          avatar: normalizedAvatar,
        },
      });

      let updatedDoctor = null;
      let updatedPatient = null;

      if (currentUser.role === 'DOCTOR' && currentUser.doctor) {
        updatedDoctor = await tx.doctor.update({
          where: { userId: currentUser.id },
          data: {
            ...(specialty ? { specialty } : {}),
            ...(experience !== undefined ? { experience: Number(experience) } : {}),
            ...(bio !== undefined ? { bio } : {}),
            avatar: normalizedAvatar,
          },
        });
      }

      if (currentUser.role === 'PATIENT' && currentUser.patient) {
        updatedPatient = await tx.patient.update({
          where: { userId: currentUser.id },
          data: {
            ...(age !== undefined ? { age: Number(age) } : {}),
            ...(gender !== undefined ? { gender } : {}),
            ...(phone !== undefined ? { phone } : {}),
            ...(address !== undefined ? { address } : {}),
            ...(medicalHistory !== undefined ? { medicalHistory } : {}),
          },
        });
      }

      return {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
        avatar: updatedUser.avatar || normalizedAvatar,
        role: updatedUser.role,
        doctor: updatedDoctor,
        patient: updatedPatient,
      };
    });

    return res.json(updatedProfile);
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
