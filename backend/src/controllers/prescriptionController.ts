import type { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

interface PrescriptionMedicineInput {
  medicineId: string;
  quantity: number;
  instructions?: string;
}

// Get prescriptions for patient
export const getPatientPrescriptions = async (req: AuthRequest, res: Response) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { userId: req.user!.id },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const prescriptions = await prisma.prescription.findMany({
      where: { patientId: patient.id },
      include: {
        appointment: {
          include: {
            doctor: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        },
        medicines: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(prescriptions);
  } catch (error) {
    console.error('Get prescriptions error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get all prescriptions (admin/pharmacist)
export const getAllPrescriptions = async (req: AuthRequest, res: Response) => {
  try {
    if (!['ADMIN', 'PHARMACIST'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const prescriptions = await prisma.prescription.findMany({
      include: {
        appointment: {
          include: {
            doctor: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        },
        patient: {
          include: {
            user: { select: { name: true } },
          },
        },
        medicines: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(prescriptions);
  } catch (error) {
    console.error('Get prescriptions error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Create prescription (doctor only)
export const createPrescription = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'DOCTOR') {
      return res.status(403).json({ error: 'Only doctors can create prescriptions' });
    }

    const {
      appointmentId,
      medicines,
      notes,
    }: { appointmentId?: string; medicines?: PrescriptionMedicineInput[]; notes?: string } = req.body;

    if (!appointmentId || !medicines || medicines.length === 0) {
      return res.status(400).json({ error: 'Invalid prescription data' });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: { doctor: true },
    });

    if (!appointment) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Verify doctor owns this appointment
    if (appointment.doctor.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const prescription = await prisma.prescription.create({
      data: {
        appointmentId,
        patientId: appointment.patientId,
        notes: notes || '',
        medicines: {
          create: medicines.map((med) => ({
            medicineId: med.medicineId,
            quantity: med.quantity,
            instructions: med.instructions,
          })),
        },
      },
      include: {
        medicines: {
          include: {
            medicine: true,
          },
        },
      },
    });

    // Update medicine demand
    for (const med of medicines) {
      const medicine = await prisma.medicine.findUnique({
        where: { id: med.medicineId },
      });
      if (medicine) {
        await prisma.medicine.update({
          where: { id: med.medicineId },
          data: {
            demand: medicine.demand + med.quantity,
          },
        });
      }
    }

    return res.status(201).json(prescription);
  } catch (error) {
    console.error('Create prescription error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get prescription by ID
export const getPrescriptionById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const prescription = await prisma.prescription.findUnique({
      where: { id },
      include: {
        appointment: {
          include: {
            doctor: {
              include: {
                user: { select: { name: true } },
              },
            },
          },
        },
        patient: {
          include: {
            user: { select: { name: true } },
          },
        },
        medicines: {
          include: {
            medicine: true,
          },
        },
      },
    });

    if (!prescription) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    // Patient can only view their own, doctor can view their prescriptions, others need admin
    const isOwner =
      req.user?.role === 'PATIENT' &&
      prescription.patient.userId === req.user.id;
    const isDoctor =
      req.user?.role === 'DOCTOR' &&
      prescription.appointment.doctor.userId === req.user.id;
    const isAdmin = req.user?.role === 'ADMIN';

    if (!isOwner && !isDoctor && !isAdmin) {
      return res.status(403).json({ error: 'Access denied' });
    }

    return res.json(prescription);
  } catch (error) {
    console.error('Get prescription error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
