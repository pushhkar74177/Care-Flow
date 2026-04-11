import type { Appointment, Doctor, Medicine, PrescriptionRequest, User } from "@/data/mockData";
import { format } from "date-fns";

const roleMap: Record<string, User["role"]> = {
  ADMIN: "admin",
  DOCTOR: "doctor",
  PATIENT: "patient",
  PHARMACIST: "pharmacist",
};

const doctorStatusMap: Record<string, Doctor["status"]> = {
  AVAILABLE: "available",
  BUSY: "busy",
  ON_LEAVE: "on-leave",
};

const appointmentStatusMap: Record<string, Appointment["status"]> = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
  NO_SHOW: "no-show",
};

const medicineStatusMap: Record<string, Medicine["status"]> = {
  IN_STOCK: "in-stock",
  OUT_OF_STOCK: "out-of-stock",
  RESTOCKING: "restocking",
};

export const normalizeRole = (role: string): User["role"] => roleMap[role] || "patient";

export const toBackendRole = (role: User["role"]) => role.toUpperCase();

export const mapUser = (user: { id: string; name: string; email: string; role: string }) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  avatar: (user as { avatar?: string }).avatar,
  role: normalizeRole(user.role),
});

export const mapDoctor = (doctor: any): Doctor => ({
  id: doctor.id,
  userId: doctor.userId,
  name: doctor.user?.name ?? doctor.name ?? "Unknown Doctor",
  specialty: doctor.specialty,
  experience: doctor.experience ?? 0,
  rating: doctor.rating ?? 0,
  totalRatings: doctor.totalRatings ?? 0,
  status: doctorStatusMap[doctor.status] || "available",
  avatar: doctor.avatar || doctor.user?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(doctor.user?.name ?? doctor.name ?? "Doctor")}`,
  bio: doctor.bio ?? "",
  isActive: doctor.isActive ?? true,
});

export const toBackendDoctorStatus = (status: Doctor["status"]) => status.toUpperCase().replace("-", "_");

export const mapAppointment = (appointment: any): Appointment => {
  const timestamp = new Date(appointment.date);

  return {
    id: appointment.id,
    patientId: appointment.patient?.userId ?? appointment.patientId,
    patientName: appointment.patient?.user?.name ?? appointment.patientName ?? "Unknown Patient",
    doctorId: appointment.doctorId,
    doctorName: appointment.doctor?.user?.name ?? appointment.doctorName ?? "Unknown Doctor",
    specialty: appointment.doctor?.specialty ?? appointment.specialty ?? "General",
    date: format(timestamp, "yyyy-MM-dd"),
    time: format(timestamp, "HH:mm"),
    status: appointmentStatusMap[appointment.status] || "pending",
    followUpRequired: appointment.followUpRequired ?? false,
    notes: appointment.notes ?? "",
  };
};

export const toBackendAppointmentStatus = (status: Appointment["status"]) => status.toUpperCase().replace("-", "_");

export const mapMedicine = (medicine: any): Medicine => ({
  id: medicine.id,
  name: medicine.name,
  category: medicine.category,
  stock: medicine.stock ?? 0,
  status: medicineStatusMap[medicine.status] || "in-stock",
  price: medicine.price ?? 0,
  prescriptionRequired: Boolean(medicine.prescriptionRequired),
  demand: medicine.demand ?? 0,
});

export const toBackendMedicineStatus = (status: Medicine["status"]) => status.toUpperCase().replace("-", "_");

export const mapPrescriptionRequest = (prescription: any): PrescriptionRequest => ({
  id: prescription.id,
  patientId: prescription.patient?.userId ?? prescription.patientId,
  patientName: prescription.patient?.user?.name ?? "Unknown Patient",
  doctorId: prescription.doctorId ?? prescription.appointment?.doctor?.id ?? "",
  doctorName: prescription.doctor?.user?.name ?? prescription.appointment?.doctor?.user?.name ?? "Unknown Doctor",
  items: (prescription.items ?? prescription.medicines ?? []).map((entry: any) => ({
    medicineId: entry.medicineId ?? entry.medicine?.id,
    name: entry.medicine?.name ?? "Medicine",
    price: entry.price ?? entry.medicine?.price ?? 0,
    qty: entry.qty ?? entry.quantity ?? 0,
  })),
  fulfillmentType: (prescription.fulfillmentType?.toLowerCase() ?? "takeaway") as "takeaway" | "delivery",
  deliveryDetails: prescription.fullName
    ? {
        fullName: prescription.fullName,
        phone: prescription.phone ?? "",
        addressLine1: prescription.addressLine1 ?? "",
        addressLine2: prescription.addressLine2 ?? "",
        city: prescription.city ?? "",
        state: prescription.state ?? "",
        pincode: prescription.pincode ?? "",
      }
    : undefined,
  subTotal: prescription.subTotal ?? (prescription.items ?? []).reduce((sum: number, entry: any) => sum + (entry.price ?? entry.medicine?.price ?? 0) * (entry.quantity ?? entry.qty ?? 0), 0),
  cgst: prescription.cgst ?? 0,
  sgst: prescription.sgst ?? 0,
  total: prescription.total ?? (prescription.items ?? []).reduce((sum: number, entry: any) => sum + (entry.price ?? entry.medicine?.price ?? 0) * (entry.quantity ?? entry.qty ?? 0), 0),
  status: (prescription.status?.toLowerCase() ?? "approved") as "pending" | "approved" | "rejected",
  createdAt: prescription.createdAt ?? new Date().toISOString(),
});
