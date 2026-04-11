export type UserRole = 'admin' | 'doctor' | 'patient' | 'pharmacist';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  password: string;
  role: UserRole;
}

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  experience: number;
  rating: number;
  totalRatings: number;
  status: 'available' | 'busy' | 'on-leave';
  avatar: string;
  bio: string;
  isActive: boolean;
}

export interface Patient {
  id: string;
  userId: string;
  name: string;
  age: number;
  gender: string;
  phone: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show';
  followUpRequired?: boolean;
  notes?: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  stock: number;
  status: 'in-stock' | 'out-of-stock' | 'restocking';
  price: number;
  prescriptionRequired: boolean;
  demand: number;
}

export interface PrescriptionRequestItem {
  medicineId: string;
  name: string;
  price: number;
  qty: number;
}

export interface PrescriptionRequest {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  items: PrescriptionRequestItem[];
  fulfillmentType: 'takeaway' | 'delivery';
  deliveryDetails?: {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
  };
  subTotal: number;
  cgst: number;
  sgst: number;
  total: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export const specialties = [
  'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology',
  'Neurology', 'Oncology', 'Ophthalmology', 'Orthopedics',
  'Pediatrics', 'Psychiatry'
];

export const users: User[] = [
  { id: 'admin-1', name: 'Sarah Mitchell', email: 'admin@hospital.com', password: 'admin123', role: 'admin' },
  { id: 'pharm-1', name: 'Robert Chen', email: 'pharmacy@hospital.com', password: 'pharm123', role: 'pharmacist' },
  { id: 'pat-1', name: 'James Wilson', email: 'patient@hospital.com', password: 'patient123', role: 'patient' },
  { id: 'pat-2', name: 'Emily Davis', email: 'emily@hospital.com', password: 'patient123', role: 'patient' },
  ...Array.from({ length: 20 }, (_, i) => ({
    id: `doc-${i + 1}`,
    name: '',
    email: `doctor${i + 1}@hospital.com`,
    password: 'doctor123',
    role: 'doctor' as UserRole,
  })),
];

const doctorNames = [
  'Dr. Michael Carter', 'Dr. Lisa Thompson', 'Dr. David Kim', 'Dr. Rachel Green',
  'Dr. John Martinez', 'Dr. Amanda Foster', 'Dr. William Chen', 'Dr. Sofia Patel',
  'Dr. Thomas Brown', 'Dr. Jennifer Lee', 'Dr. Andrew Wilson', 'Dr. Maria Garcia',
  'Dr. Christopher Jones', 'Dr. Sarah Ahmed', 'Dr. Daniel Park', 'Dr. Emma Roberts',
  'Dr. Matthew Taylor', 'Dr. Olivia Singh', 'Dr. Ryan Anderson', 'Dr. Natalie Wright'
];

// Fix user names for doctors
users.forEach((u, i) => {
  if (u.role === 'doctor' && i >= 4) {
    u.name = doctorNames[i - 4] || `Doctor ${i - 3}`;
  }
});

export const doctors: Doctor[] = doctorNames.map((name, i) => ({
  id: `doc-${i + 1}`,
  userId: `doc-${i + 1}`,
  name,
  specialty: specialties[Math.floor(i / 2)],
  experience: 5 + Math.floor(Math.random() * 20),
  rating: +(3.5 + Math.random() * 1.5).toFixed(1),
  totalRatings: 20 + Math.floor(Math.random() * 180),
  status: i % 7 === 0 ? 'on-leave' : i % 4 === 0 ? 'busy' : 'available',
  avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
  bio: `Experienced ${specialties[Math.floor(i / 2)].toLowerCase()} specialist with ${5 + Math.floor(Math.random() * 20)} years of practice.`,
  isActive: true,
}));

export const patients: Patient[] = [
  { id: 'pat-1', userId: 'pat-1', name: 'James Wilson', age: 34, gender: 'Male', phone: '555-0101' },
  { id: 'pat-2', userId: 'pat-2', name: 'Emily Davis', age: 28, gender: 'Female', phone: '555-0102' },
];

export const appointments: Appointment[] = [
  { id: 'apt-1', patientId: 'pat-1', patientName: 'James Wilson', doctorId: 'doc-1', doctorName: 'Dr. Michael Carter', specialty: 'Cardiology', date: '2026-02-25', time: '09:00', status: 'confirmed' },
  { id: 'apt-2', patientId: 'pat-1', patientName: 'James Wilson', doctorId: 'doc-3', doctorName: 'Dr. David Kim', specialty: 'Endocrinology', date: '2026-02-26', time: '10:30', status: 'pending' },
  { id: 'apt-3', patientId: 'pat-2', patientName: 'Emily Davis', doctorId: 'doc-2', doctorName: 'Dr. Lisa Thompson', specialty: 'Cardiology', date: '2026-02-25', time: '11:00', status: 'confirmed' },
  { id: 'apt-4', patientId: 'pat-1', patientName: 'James Wilson', doctorId: 'doc-5', doctorName: 'Dr. John Martinez', specialty: 'Neurology', date: '2026-02-20', time: '14:00', status: 'completed', followUpRequired: true },
  { id: 'apt-5', patientId: 'pat-2', patientName: 'Emily Davis', doctorId: 'doc-7', doctorName: 'Dr. William Chen', specialty: 'Ophthalmology', date: '2026-02-18', time: '09:30', status: 'completed' },
  { id: 'apt-6', patientId: 'pat-1', patientName: 'James Wilson', doctorId: 'doc-9', doctorName: 'Dr. Thomas Brown', specialty: 'Pediatrics', date: '2026-02-15', time: '16:00', status: 'no-show' },
  { id: 'apt-7', patientId: 'pat-2', patientName: 'Emily Davis', doctorId: 'doc-4', doctorName: 'Dr. Rachel Green', specialty: 'Dermatology', date: '2026-02-27', time: '13:00', status: 'pending' },
  { id: 'apt-8', patientId: 'pat-1', patientName: 'James Wilson', doctorId: 'doc-1', doctorName: 'Dr. Michael Carter', specialty: 'Cardiology', date: '2026-02-28', time: '10:00', status: 'pending' },
];

export const medicines: Medicine[] = [
  { id: 'med-1', name: 'Amoxicillin 500mg', category: 'Antibiotics', stock: 450, status: 'in-stock', price: 12.99, prescriptionRequired: true, demand: 85 },
  { id: 'med-2', name: 'Metformin 850mg', category: 'Antidiabetics', stock: 320, status: 'in-stock', price: 8.50, prescriptionRequired: true, demand: 72 },
  { id: 'med-3', name: 'Lisinopril 10mg', category: 'Antihypertensives', stock: 200, status: 'in-stock', price: 15.00, prescriptionRequired: true, demand: 65 },
  { id: 'med-4', name: 'Omeprazole 20mg', category: 'Gastrointestinal', stock: 0, status: 'out-of-stock', price: 9.75, prescriptionRequired: true, demand: 90 },
  { id: 'med-5', name: 'Atorvastatin 20mg', category: 'Statins', stock: 180, status: 'in-stock', price: 22.00, prescriptionRequired: true, demand: 55 },
  { id: 'med-6', name: 'Ibuprofen 400mg', category: 'Pain Relief', stock: 15, status: 'restocking', price: 6.50, prescriptionRequired: false, demand: 95 },
  { id: 'med-7', name: 'Cetirizine 10mg', category: 'Antihistamines', stock: 500, status: 'in-stock', price: 5.25, prescriptionRequired: false, demand: 40 },
  { id: 'med-8', name: 'Azithromycin 250mg', category: 'Antibiotics', stock: 0, status: 'out-of-stock', price: 18.00, prescriptionRequired: true, demand: 78 },
  { id: 'med-9', name: 'Salbutamol Inhaler', category: 'Respiratory', stock: 75, status: 'in-stock', price: 28.00, prescriptionRequired: true, demand: 60 },
  { id: 'med-10', name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 800, status: 'in-stock', price: 3.99, prescriptionRequired: false, demand: 98 },
  { id: 'med-11', name: 'Ciprofloxacin 500mg', category: 'Antibiotics', stock: 25, status: 'restocking', price: 14.50, prescriptionRequired: true, demand: 45 },
  { id: 'med-12', name: 'Diazepam 5mg', category: 'Sedatives', stock: 100, status: 'in-stock', price: 11.00, prescriptionRequired: true, demand: 30 },
];

export const prescriptionRequests: PrescriptionRequest[] = [];

export const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00'
];
