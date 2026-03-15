import type { Response } from 'express';
import { PrismaClient, Prisma, MedicineStatus } from '@prisma/client';
import { AuthRequest } from '../middleware/auth.js';

const prisma = new PrismaClient();

// Get all medicines
export const getAllMedicines = async (req: AuthRequest, res: Response) => {
  try {
    const { category, status } = req.query;

    const where: Prisma.MedicineWhereInput = {};
    if (typeof category === 'string') {
      where.category = category;
    }
    if (typeof status === 'string') {
      const parsedStatus = status.toUpperCase();
      if (parsedStatus in MedicineStatus) {
        where.status = MedicineStatus[parsedStatus as keyof typeof MedicineStatus];
      }
    }

    const medicines = await prisma.medicine.findMany({
      where,
      orderBy: { name: 'asc' },
    });

    return res.json(medicines);
  } catch (error) {
    console.error('Get medicines error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get medicine by ID
export const getMedicineById = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const medicine = await prisma.medicine.findUnique({
      where: { id },
    });

    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    return res.json(medicine);
  } catch (error) {
    console.error('Get medicine error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Create medicine (pharmacist/admin only)
export const createMedicine = async (req: AuthRequest, res: Response) => {
  try {
    if (!['PHARMACIST', 'ADMIN'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { name, category, stock, price, prescriptionRequired, demand } = req.body;

    if (!name || !category || stock === undefined || price === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const medicine = await prisma.medicine.create({
      data: {
        name,
        category,
        stock,
        price,
        prescriptionRequired: prescriptionRequired || false,
        demand: demand || 0,
        status: stock === 0 ? 'OUT_OF_STOCK' : stock < 50 ? 'RESTOCKING' : 'IN_STOCK',
      },
    });

    return res.status(201).json(medicine);
  } catch (error) {
    console.error('Create medicine error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Update medicine
export const updateMedicine = async (req: AuthRequest, res: Response) => {
  try {
    if (!['PHARMACIST', 'ADMIN'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;
    const { name, category, stock, price, prescriptionRequired, demand } = req.body;

    const medicine = await prisma.medicine.findUnique({
      where: { id },
    });

    if (!medicine) {
      return res.status(404).json({ error: 'Medicine not found' });
    }

    const updatedStock = stock !== undefined ? stock : medicine.stock;
    const newStatus =
      updatedStock === 0 ? 'OUT_OF_STOCK' : updatedStock < 50 ? 'RESTOCKING' : 'IN_STOCK';

    const updated = await prisma.medicine.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(category && { category }),
        ...(stock !== undefined && { stock: updatedStock }),
        ...(price && { price }),
        ...(prescriptionRequired !== undefined && { prescriptionRequired }),
        ...(demand !== undefined && { demand }),
        status: newStatus,
      },
    });

    return res.json(updated);
  } catch (error) {
    console.error('Update medicine error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Delete medicine
export const deleteMedicine = async (req: AuthRequest, res: Response) => {
  try {
    if (!['PHARMACIST', 'ADMIN'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { id } = req.params;

    await prisma.medicine.delete({
      where: { id },
    });

    return res.json({ message: 'Medicine deleted' });
  } catch (error) {
    console.error('Delete medicine error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get medicine categories
export const getMedicineCategories = async (_req: AuthRequest, res: Response) => {
  try {
    const medicines = await prisma.medicine.findMany({
      distinct: ['category'],
      select: { category: true },
    });

    const categories = medicines.map((m) => m.category);
    return res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};

// Get medicine inventory stats
export const getMedicineStats = async (req: AuthRequest, res: Response) => {
  try {
    if (!['PHARMACIST', 'ADMIN'].includes(req.user?.role || '')) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const total = await prisma.medicine.count();
    const inStock = await prisma.medicine.count({
      where: { status: 'IN_STOCK' },
    });
    const outOfStock = await prisma.medicine.count({
      where: { status: 'OUT_OF_STOCK' },
    });
    const restocking = await prisma.medicine.count({
      where: { status: 'RESTOCKING' },
    });

    return res.json({
      total,
      inStock,
      outOfStock,
      restocking,
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return res.status(500).json({ error: 'Server error' });
  }
};
