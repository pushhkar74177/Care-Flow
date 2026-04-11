import { PrismaClient, MedicineStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const specialties = [
  'Cardiology',
  'Dermatology',
  'Endocrinology',
  'Gastroenterology',
  'Neurology',
  'Oncology',
  'Ophthalmology',
  'Orthopedics',
  'Pediatrics',
  'Psychiatry',
];

const doctorProfiles = [
  { name: 'Dr. John Martinez', email: 'john.martinez@hospital.com', specialty: 'Endocrinology', status: 'AVAILABLE', experience: 24, rating: 4.9, totalRatings: 38 },
  { name: 'Dr. Emma Roberts', email: 'emma.roberts@hospital.com', specialty: 'Orthopedics', status: 'AVAILABLE', experience: 11, rating: 4.9, totalRatings: 163 },
  { name: 'Dr. Andrew Wilson', email: 'andrew.wilson@hospital.com', specialty: 'Oncology', status: 'AVAILABLE', experience: 21, rating: 4.9, totalRatings: 33 },
  { name: 'Dr. Thomas Brown', email: 'thomas.brown@hospital.com', specialty: 'Neurology', status: 'AVAILABLE', experience: 23, rating: 4.9, totalRatings: 69 },
  { name: 'Dr. Michael Carter', email: 'michael.carter@hospital.com', specialty: 'Cardiology', status: 'AVAILABLE', experience: 23, rating: 4.8, totalRatings: 71 },
  { name: 'Dr. Maria Garcia', email: 'maria.garcia@hospital.com', specialty: 'Oncology', status: 'AVAILABLE', experience: 20, rating: 4.8, totalRatings: 147 },
  { name: 'Dr. Sarah Ahmed', email: 'sarah.ahmed@hospital.com', specialty: 'Ophthalmology', status: 'AVAILABLE', experience: 12, rating: 4.8, totalRatings: 165 },
  { name: 'Dr. Matthew Taylor', email: 'matthew.taylor@hospital.com', specialty: 'Pediatrics', status: 'AVAILABLE', experience: 5, rating: 4.7, totalRatings: 123 },
  { name: 'Dr. William Chen', email: 'william.chen@hospital.com', specialty: 'Gastroenterology', status: 'AVAILABLE', experience: 11, rating: 4.6, totalRatings: 147 },
  { name: 'Dr. Ryan Anderson', email: 'ryan.anderson@hospital.com', specialty: 'Psychiatry', status: 'AVAILABLE', experience: 19, rating: 4.6, totalRatings: 66 },
  { name: 'Dr. David Kim', email: 'david.kim@hospital.com', specialty: 'Dermatology', status: 'AVAILABLE', experience: 20, rating: 4.5, totalRatings: 98 },
  { name: 'Dr. Christopher Jones', email: 'christopher.jones@hospital.com', specialty: 'Ophthalmology', status: 'AVAILABLE', experience: 18, rating: 4.3, totalRatings: 79 },
  { name: 'Dr. Natalie Wright', email: 'natalie.wright@hospital.com', specialty: 'Psychiatry', status: 'AVAILABLE', experience: 22, rating: 4.2, totalRatings: 119 },
  { name: 'Dr. Jennifer Lee', email: 'jennifer.lee@hospital.com', specialty: 'Neurology', status: 'AVAILABLE', experience: 21, rating: 4.2, totalRatings: 171 },
  { name: 'Dr. Sofia Patel', email: 'sofia.patel@hospital.com', specialty: 'Gastroenterology', status: 'AVAILABLE', experience: 22, rating: 4.1, totalRatings: 92 },
  { name: 'Dr. Olivia Singh', email: 'olivia.singh@hospital.com', specialty: 'Pediatrics', status: 'AVAILABLE', experience: 10, rating: 4.1, totalRatings: 82 },
  { name: 'Dr. Daniel Park', email: 'daniel.park@hospital.com', specialty: 'Orthopedics', status: 'AVAILABLE', experience: 10, rating: 3.9, totalRatings: 72 },
  { name: 'Dr. Lisa Thompson', email: 'lisa.thompson@hospital.com', specialty: 'Cardiology', status: 'AVAILABLE', experience: 7, rating: 3.9, totalRatings: 129 },
  { name: 'Dr. Amanda Foster', email: 'amanda.foster@hospital.com', specialty: 'Endocrinology', status: 'AVAILABLE', experience: 5, rating: 3.8, totalRatings: 95 },
  { name: 'Dr. Rachel Green', email: 'rachel.green@hospital.com', specialty: 'Dermatology', status: 'AVAILABLE', experience: 16, rating: 3.8, totalRatings: 88 },
] as const;

const medicines = [
  { name: 'Amoxicillin 500mg', category: 'Antibiotics', stock: 450, price: 12.99, prescriptionRequired: true, demand: 85 },
  { name: 'Metformin 850mg', category: 'Antidiabetics', stock: 320, price: 8.5, prescriptionRequired: true, demand: 72 },
  { name: 'Lisinopril 10mg', category: 'Antihypertensives', stock: 200, price: 15, prescriptionRequired: true, demand: 65 },
  { name: 'Omeprazole 20mg', category: 'Gastrointestinal', stock: 0, price: 9.75, prescriptionRequired: true, demand: 90 },
  { name: 'Atorvastatin 20mg', category: 'Statins', stock: 180, price: 22, prescriptionRequired: true, demand: 55 },
  { name: 'Ibuprofen 400mg', category: 'Pain Relief', stock: 15, price: 6.5, prescriptionRequired: false, demand: 95 },
  { name: 'Cetirizine 10mg', category: 'Antihistamines', stock: 500, price: 5.25, prescriptionRequired: false, demand: 40 },
  { name: 'Azithromycin 250mg', category: 'Antibiotics', stock: 0, price: 18, prescriptionRequired: true, demand: 78 },
  { name: 'Salbutamol Inhaler', category: 'Respiratory', stock: 75, price: 28, prescriptionRequired: true, demand: 60 },
  { name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 800, price: 3.99, prescriptionRequired: false, demand: 98 },
  { name: 'Ciprofloxacin 500mg', category: 'Antibiotics', stock: 25, price: 14.5, prescriptionRequired: true, demand: 45 },
  { name: 'Diazepam 5mg', category: 'Sedatives', stock: 100, price: 11, prescriptionRequired: true, demand: 30 },
];

const doctorPasswordPlain = 'doctor123';

const getAvatar = (name: string) =>
  `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name || 'User')}`;

const getMedicineStatus = (stock: number) => {
  if (stock === 0) return MedicineStatus.OUT_OF_STOCK;
  if (stock < 50) return MedicineStatus.RESTOCKING;
  return MedicineStatus.IN_STOCK;
};

async function findExistingDoctorUser(index: number, name: string, email: string) {
  const genericEmail = `doctor${index + 1}@hospital.com`;

  const byEmail = await prisma.user.findUnique({ where: { email } });
  if (byEmail) return byEmail;

  const byGenericEmail = await prisma.user.findUnique({ where: { email: genericEmail } });
  if (byGenericEmail) return byGenericEmail;

  return prisma.user.findFirst({
    where: {
      role: 'DOCTOR',
      name,
    },
  });
}

async function ensureAppointmentForDoctor(params: {
  doctorId: string;
  patientId: string;
  date: Date;
  status: 'PENDING' | 'CONFIRMED';
  notes?: string;
}) {
  const { doctorId, patientId, date, status, notes } = params;

  const existing = await prisma.appointment.findFirst({
    where: {
      doctorId,
      patientId,
      status,
    },
  });

  if (existing) return existing;

  return prisma.appointment.create({
    data: {
      doctorId,
      patientId,
      date,
      status,
      notes,
    },
  });
}

async function main() {
  console.log('Starting database seed...');

  console.log('Creating specialties...');
  for (const specialty of specialties) {
    await prisma.specialty.upsert({
      where: { name: specialty },
      update: {},
      create: { name: specialty },
    });
  }

  console.log('Creating admin user...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@hospital.com' },
    update: {
      password: adminPassword,
      name: 'Sarah Mitchell',
      avatar: getAvatar('Sarah Mitchell'),
      role: 'ADMIN',
    },
    create: {
      email: 'admin@hospital.com',
      password: adminPassword,
      name: 'Sarah Mitchell',
      avatar: getAvatar('Sarah Mitchell'),
      role: 'ADMIN',
    },
  });

  console.log(`Admin ready: ${adminUser.email}`);

  console.log('Creating pharmacist user...');
  const pharmacistPassword = await bcrypt.hash('pharm123', 10);
  const pharmacistUser = await prisma.user.upsert({
    where: { email: 'pharmacy@hospital.com' },
    update: {
      password: pharmacistPassword,
      name: 'Robert Chen',
      avatar: getAvatar('Robert Chen'),
      role: 'PHARMACIST',
    },
    create: {
      email: 'pharmacy@hospital.com',
      password: pharmacistPassword,
      name: 'Robert Chen',
      avatar: getAvatar('Robert Chen'),
      role: 'PHARMACIST',
    },
  });

  await prisma.pharmacist.upsert({
    where: { userId: pharmacistUser.id },
    update: { isActive: true },
    create: { userId: pharmacistUser.id },
  });

  console.log('Creating patient users...');
  const patientPassword = await bcrypt.hash('patient123', 10);
  const patientInputs = [
    {
      email: 'patient@hospital.com',
      name: 'James Wilson',
      age: 34,
      gender: 'Male',
      phone: '555-0101',
      address: '123 Main St',
    },
    {
      email: 'emily@hospital.com',
      name: 'Emily Davis',
      age: 28,
      gender: 'Female',
      phone: '555-0102',
      address: '456 Oak Ave',
    },
  ];

  const createdPatients = [];

  for (const patientInput of patientInputs) {
    const patientUser = await prisma.user.upsert({
      where: { email: patientInput.email },
      update: {
        password: patientPassword,
        name: patientInput.name,
        avatar: getAvatar(patientInput.name),
        role: 'PATIENT',
      },
      create: {
        email: patientInput.email,
        password: patientPassword,
        name: patientInput.name,
        avatar: getAvatar(patientInput.name),
        role: 'PATIENT',
      },
    });

    const patient = await prisma.patient.upsert({
      where: { userId: patientUser.id },
      update: {
        age: patientInput.age,
        gender: patientInput.gender,
        phone: patientInput.phone,
        address: patientInput.address,
      },
      create: {
        userId: patientUser.id,
        age: patientInput.age,
        gender: patientInput.gender,
        phone: patientInput.phone,
        address: patientInput.address,
      },
    });

    createdPatients.push(patient);
  }

  console.log('Creating doctor users...');
  const doctorPassword = await bcrypt.hash(doctorPasswordPlain, 10);
  const createdDoctors = [];

  for (let index = 0; index < doctorProfiles.length; index += 1) {
    const profile = doctorProfiles[index];
    const existingUser = await findExistingDoctorUser(index, profile.name, profile.email);

    const doctorUser = existingUser
      ? await prisma.user.update({
          where: { id: existingUser.id },
          data: {
            email: profile.email,
            password: doctorPassword,
            name: profile.name,
            avatar: getAvatar(profile.name),
            role: 'DOCTOR',
          },
        })
      : await prisma.user.create({
          data: {
            email: profile.email,
            password: doctorPassword,
            name: profile.name,
            avatar: getAvatar(profile.name),
            role: 'DOCTOR',
          },
        });

    const doctor = await prisma.doctor.upsert({
      where: { userId: doctorUser.id },
      update: {
        specialty: profile.specialty,
        experience: profile.experience,
        bio: `Experienced ${profile.specialty.toLowerCase()} specialist focused on precise diagnosis, thoughtful care plans, and strong patient communication.`,
        avatar: getAvatar(profile.name),
        isActive: true,
        status: profile.status,
        rating: profile.rating,
        totalRatings: profile.totalRatings,
      },
      create: {
        userId: doctorUser.id,
        specialty: profile.specialty,
        experience: profile.experience,
        bio: `Experienced ${profile.specialty.toLowerCase()} specialist focused on precise diagnosis, thoughtful care plans, and strong patient communication.`,
        avatar: getAvatar(profile.name),
        isActive: true,
        status: profile.status,
        rating: profile.rating,
        totalRatings: profile.totalRatings,
      },
    });

    createdDoctors.push(doctor);
  }

  console.log('Creating medicines...');
  for (const medicineInput of medicines) {
    const existingMedicine = await prisma.medicine.findFirst({
      where: { name: medicineInput.name },
      select: { id: true },
    });

    const medicineData = {
      name: medicineInput.name,
      category: medicineInput.category,
      stock: medicineInput.stock,
      status: getMedicineStatus(medicineInput.stock),
      price: medicineInput.price,
      prescriptionRequired: medicineInput.prescriptionRequired,
      demand: medicineInput.demand,
    };

    if (existingMedicine) {
      await prisma.medicine.update({
        where: { id: existingMedicine.id },
        data: medicineData,
      });
    } else {
      await prisma.medicine.create({
        data: medicineData,
      });
    }
  }

  console.log('Ensuring doctor appointments...');
  const baseDate = new Date();
  baseDate.setHours(9, 0, 0, 0);

  if (createdPatients.length > 0) {
    for (let index = 0; index < createdDoctors.length; index += 1) {
      const doctor = createdDoctors[index];
      const patient = createdPatients[index % createdPatients.length];

      const pendingDate = new Date(baseDate.getTime());
      pendingDate.setDate(baseDate.getDate() + ((index % 6) + 1));
      pendingDate.setHours(9 + (index % 5), 0, 0, 0);

      const confirmedDate = new Date(baseDate.getTime());
      confirmedDate.setDate(baseDate.getDate() + ((index % 6) + 2));
      confirmedDate.setHours(11 + (index % 4), 30, 0, 0);

      await ensureAppointmentForDoctor({
        doctorId: doctor.id,
        patientId: patient.id,
        date: pendingDate,
        status: 'PENDING',
      });

      await ensureAppointmentForDoctor({
        doctorId: doctor.id,
        patientId: patient.id,
        date: confirmedDate,
        status: 'CONFIRMED',
        notes: 'Initial consultation prepared by seed data.',
      });
    }
  }

  console.log('Doctor accounts ready with password:', doctorPasswordPlain);
  for (const profile of doctorProfiles) {
    console.log(`- ${profile.name}: ${profile.email}`);
  }

  console.log('Database seed completed successfully!');
}

main()
  .catch((error) => {
    console.error('Seed error:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
