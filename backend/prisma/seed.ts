import { PrismaClient, MedicineStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const specialties = [
  'Cardiology', 'Dermatology', 'Endocrinology', 'Gastroenterology',
  'Neurology', 'Oncology', 'Ophthalmology', 'Orthopedics',
  'Pediatrics', 'Psychiatry'
];

const doctorNames = [
  'Dr. Michael Carter', 'Dr. Lisa Thompson', 'Dr. David Kim', 'Dr. Rachel Green',
  'Dr. John Martinez', 'Dr. Amanda Foster', 'Dr. William Chen', 'Dr. Sofia Patel',
  'Dr. Thomas Brown', 'Dr. Jennifer Lee', 'Dr. Andrew Wilson', 'Dr. Maria Garcia',
  'Dr. Christopher Jones', 'Dr. Sarah Ahmed', 'Dr. Daniel Park', 'Dr. Emma Roberts',
  'Dr. Matthew Taylor', 'Dr. Olivia Singh', 'Dr. Ryan Anderson', 'Dr. Natalie Wright'
];

async function main() {
  console.log('🌱 Starting database seed...');

  // Create specialties
  console.log('📚 Creating specialties...');
  for (const specialty of specialties) {
    await prisma.specialty.upsert({
      where: { name: specialty },
      update: {},
      create: { name: specialty },
    });
  }

  // Create admin user
  console.log('👨‍💼 Creating admin user...');
  const adminPassword = await bcrypt.hash('admin123', 10);
  let adminUser = await prisma.user.findUnique({
    where: { email: 'admin@hospital.com' },
  });
  if (!adminUser) {
    adminUser = await prisma.user.create({
      data: {
        email: 'admin@hospital.com',
        password: adminPassword,
        name: 'Sarah Mitchell',
        role: 'ADMIN',
      },
    });
  }

  // Create pharmacist user
  console.log('💊 Creating pharmacist user...');
  const pharmacistPassword = await bcrypt.hash('pharm123', 10);
  let pharmacistUser = await prisma.user.findUnique({
    where: { email: 'pharmacy@hospital.com' },
  });
  if (!pharmacistUser) {
    pharmacistUser = await prisma.user.create({
      data: {
        email: 'pharmacy@hospital.com',
        password: pharmacistPassword,
        name: 'Robert Chen',
        role: 'PHARMACIST',
      },
    });
    await prisma.pharmacist.create({
      data: { userId: pharmacistUser.id },
    });
  }

  // Create patient users
  console.log('🏥 Creating patient users...');
  const patientPassword = await bcrypt.hash('patient123', 10);
  const patientEmails = ['patient@hospital.com', 'emily@hospital.com'];
  const patientNames = ['James Wilson', 'Emily Davis'];

  for (let i = 0; i < patientEmails.length; i++) {
    let patientUser = await prisma.user.findUnique({
      where: { email: patientEmails[i] },
    });
    if (!patientUser) {
      patientUser = await prisma.user.create({
        data: {
          email: patientEmails[i],
          password: patientPassword,
          name: patientNames[i],
          role: 'PATIENT',
        },
      });
      await prisma.patient.create({
        data: {
          userId: patientUser.id,
          age: i === 0 ? 34 : 28,
          gender: i === 0 ? 'Male' : 'Female',
          phone: `555-010${i + 1}`,
          address: i === 0 ? '123 Main St' : '456 Oak Ave',
        },
      });
    }
  }

  // Create doctor users
  console.log('👨‍⚕️ Creating doctor users...');
  const doctorPassword = await bcrypt.hash('doctor123', 10);
  const createdDoctors = [];

  for (let i = 0; i < doctorNames.length; i++) {
    const email = `doctor${i + 1}@hospital.com`;
    let doctorUser = await prisma.user.findUnique({
      where: { email },
    });
    if (!doctorUser) {
      doctorUser = await prisma.user.create({
        data: {
          email,
          password: doctorPassword,
          name: doctorNames[i],
          role: 'DOCTOR',
        },
      });
    }

    let doctor = await prisma.doctor.findUnique({
      where: { userId: doctorUser.id },
    });
    if (!doctor) {
      doctor = await prisma.doctor.create({
        data: {
          userId: doctorUser.id,
          specialty: specialties[Math.floor(i / 2)],
          experience: 5 + Math.floor(Math.random() * 20),
          bio: `Experienced ${specialties[Math.floor(i / 2)].toLowerCase()} specialist with deep expertise in patient care.`,
          avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(doctorNames[i])}`,
          rating: +(3.5 + Math.random() * 1.5).toFixed(1),
          totalRatings: 20 + Math.floor(Math.random() * 180),
        },
      });
    }
    createdDoctors.push(doctor);
  }

  // Create medicines
  console.log('💉 Creating medicines...');
  const medicines = [
    { name: 'Amoxicillin 500mg', category: 'Antibiotics', stock: 450, price: 12.99, prescriptionRequired: true, demand: 85 },
    { name: 'Metformin 850mg', category: 'Antidiabetics', stock: 320, price: 8.50, prescriptionRequired: true, demand: 72 },
    { name: 'Lisinopril 10mg', category: 'Antihypertensives', stock: 200, price: 15.00, prescriptionRequired: true, demand: 65 },
    { name: 'Omeprazole 20mg', category: 'Gastrointestinal', stock: 0, price: 9.75, prescriptionRequired: true, demand: 90 },
    { name: 'Atorvastatin 20mg', category: 'Statins', stock: 180, price: 22.00, prescriptionRequired: true, demand: 55 },
    { name: 'Ibuprofen 400mg', category: 'Pain Relief', stock: 15, price: 6.50, prescriptionRequired: false, demand: 95 },
    { name: 'Cetirizine 10mg', category: 'Antihistamines', stock: 500, price: 5.25, prescriptionRequired: false, demand: 40 },
    { name: 'Azithromycin 250mg', category: 'Antibiotics', stock: 0, price: 18.00, prescriptionRequired: true, demand: 78 },
    { name: 'Salbutamol Inhaler', category: 'Respiratory', stock: 75, price: 28.00, prescriptionRequired: true, demand: 60 },
    { name: 'Paracetamol 500mg', category: 'Pain Relief', stock: 800, price: 3.99, prescriptionRequired: false, demand: 98 },
    { name: 'Ciprofloxacin 500mg', category: 'Antibiotics', stock: 25, price: 14.50, prescriptionRequired: true, demand: 45 },
    { name: 'Diazepam 5mg', category: 'Sedatives', stock: 100, price: 11.00, prescriptionRequired: true, demand: 30 },
  ];

  for (const med of medicines) {
    const existingMedicine = await prisma.medicine.findFirst({
      where: { name: med.name },
      select: { id: true },
    });

    const medicineData = {
      name: med.name,
      category: med.category,
      stock: med.stock,
      status:
        med.stock === 0
          ? MedicineStatus.OUT_OF_STOCK
          : med.stock < 50
            ? MedicineStatus.RESTOCKING
            : MedicineStatus.IN_STOCK,
      price: med.price,
      prescriptionRequired: med.prescriptionRequired,
      demand: med.demand,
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

  // Create sample appointments
  console.log('📅 Creating sample appointments...');
  const patients = await prisma.patient.findMany();
  const now = new Date();

  if (patients.length > 0 && createdDoctors.length > 0) {
    const appointmentDates = [
      new Date(now.getTime() + 1 * 24 * 60 * 60 * 1000), // tomorrow
      new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000), // day after
      new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000), // yesterday (completed)
    ];

    for (let i = 0; i < appointmentDates.length && i < 3; i++) {
      await prisma.appointment.create({
        data: {
          patientId: patients[i % patients.length].id,
          doctorId: createdDoctors[i].id,
          date: appointmentDates[i],
          status: i === 2 ? 'COMPLETED' : i === 0 ? 'CONFIRMED' : 'PENDING',
          notes: i === 2 ? 'Follow-up required' : undefined,
          followUpRequired: i === 2,
        },
      });
    }
  }

  console.log('✅ Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
