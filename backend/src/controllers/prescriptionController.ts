import type { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();
const prismaDb = prisma as any;

interface PrescriptionMedicineInput {
  medicineId: string;
  quantity: number;
  instructions?: string;
}

interface PrescriptionRequestItemInput {
  medicineId: string;
  qty: number;
  price: number;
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

// Get prescription requests for current patient
export const getPatientPrescriptionRequests = async (req: AuthRequest, res: Response) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { userId: req.user!.id },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const requests = await prismaDb.prescriptionRequest.findMany({
      where: { patientId: patient.id },
      include: {
        patient: {
          include: {
            user: { select: { name: true } },
          },
        },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        items: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(requests);
  } catch (error) {
    console.error('Get patient prescription requests error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get all prescription requests for review
export const getAllPrescriptionRequests = async (req: AuthRequest, res: Response) => {
  try {
    if (!['ADMIN', 'PHARMACIST', 'DOCTOR'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const where =
      req.user?.role === 'DOCTOR'
        ? {
            doctor: {
              userId: req.user.id,
            },
          }
        : {};

    const requests = await prismaDb.prescriptionRequest.findMany({
      where,
      include: {
        patient: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        items: {
          include: {
            medicine: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return res.json(requests);
  } catch (error) {
    console.error('Get prescription requests error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Create prescription request
export const createPrescriptionRequest = async (req: AuthRequest, res: Response) => {
  try {
    if (req.user?.role !== 'PATIENT') {
      return res.status(403).json({ error: 'Only patients can create prescription requests' });
    }

    const {
      doctorId,
      items,
      fulfillmentType,
      deliveryDetails,
      subTotal,
      cgst,
      sgst,
      total,
    }: {
      doctorId?: string;
      items?: PrescriptionRequestItemInput[];
      fulfillmentType?: 'takeaway' | 'delivery';
      deliveryDetails?: {
        fullName?: string;
        phone?: string;
        addressLine1?: string;
        addressLine2?: string;
        city?: string;
        state?: string;
        pincode?: string;
      };
      subTotal?: number;
      cgst?: number;
      sgst?: number;
      total?: number;
    } = req.body;

    if (!doctorId || !items || items.length === 0 || !fulfillmentType) {
      return res.status(400).json({ error: 'Missing required request fields' });
    }

    const doctor = await prisma.doctor.findUnique({
      where: { id: doctorId },
    });

    if (!doctor) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    const patient = await prisma.patient.findUnique({
      where: { userId: req.user.id },
    });

    if (!patient) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const medicineIds = items.map((item) => item.medicineId);
    const medicines = await prisma.medicine.findMany({
      where: { id: { in: medicineIds } },
    });

    if (medicines.length !== medicineIds.length) {
      return res.status(400).json({ error: 'One or more medicines were not found' });
    }

    const request = await prismaDb.prescriptionRequest.create({
      data: {
        patientId: patient.id,
        doctorId,
        fulfillmentType: fulfillmentType.toUpperCase() as 'TAKEAWAY' | 'DELIVERY',
        fullName: deliveryDetails?.fullName,
        phone: deliveryDetails?.phone,
        addressLine1: deliveryDetails?.addressLine1,
        addressLine2: deliveryDetails?.addressLine2,
        city: deliveryDetails?.city,
        state: deliveryDetails?.state,
        pincode: deliveryDetails?.pincode,
        subTotal: subTotal ?? 0,
        cgst: cgst ?? 0,
        sgst: sgst ?? 0,
        total: total ?? 0,
        items: {
          create: items.map((item) => ({
            medicineId: item.medicineId,
            quantity: item.qty,
            price: item.price,
          })),
        },
      },
      include: {
        patient: {
          include: {
            user: { select: { name: true } },
          },
        },
        doctor: {
          include: {
            user: { select: { name: true, email: true } },
          },
        },
        items: {
          include: {
            medicine: true,
          },
        },
      },
    });

    return res.status(201).json(request);
  } catch (error) {
    console.error('Create prescription request error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update prescription request status
export const updatePrescriptionRequest = async (req: AuthRequest, res: Response) => {
  try {
    if (!['ADMIN', 'PHARMACIST', 'DOCTOR'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    const { status } = req.body as { status?: 'pending' | 'approved' | 'rejected' };

    if (!status) {
      return res.status(400).json({ error: 'Status is required' });
    }

    const existing = await prismaDb.prescriptionRequest.findUnique({
      where: { id },
      include: {
        items: true,
      },
    });

    if (!existing) {
      return res.status(404).json({ error: 'Prescription request not found' });
    }

    const nextStatus = status.toUpperCase() as 'PENDING' | 'APPROVED' | 'REJECTED';

    const updated = await prisma.$transaction(async (tx) => {
      const txDb = tx as any;
      const request = await txDb.prescriptionRequest.update({
        where: { id },
        data: {
          status: nextStatus,
        },
        include: {
          patient: {
            include: {
              user: { select: { name: true } },
            },
          },
          doctor: {
            include: {
              user: { select: { name: true, email: true } },
            },
          },
          items: {
            include: {
              medicine: true,
            },
          },
        },
      });

      if (existing.status === 'PENDING' && nextStatus === 'APPROVED') {
        for (const item of existing.items) {
          const medicine = await tx.medicine.findUnique({
            where: { id: item.medicineId },
          });

          if (!medicine) {
            throw new Error('Medicine not found while approving request');
          }

          const nextStock = Math.max(medicine.stock - item.quantity, 0);
          await tx.medicine.update({
            where: { id: item.medicineId },
            data: {
              stock: nextStock,
              status: nextStock === 0 ? 'OUT_OF_STOCK' : nextStock < 50 ? 'RESTOCKING' : 'IN_STOCK',
            },
          });
        }
      }

      return request;
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update prescription request error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
