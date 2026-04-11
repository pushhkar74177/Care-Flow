import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { appointmentAPI, doctorAPI, medicineAPI, prescriptionAPI } from "@/lib/api";
import {
  mapAppointment,
  mapDoctor,
  mapMedicine,
  mapPrescriptionRequest,
  toBackendAppointmentStatus,
  toBackendDoctorStatus,
  toBackendMedicineStatus,
} from "@/lib/mappers";
import { useAuth } from "@/contexts/AuthContext";
import type { Appointment, Doctor, Medicine, PrescriptionRequest } from "@/data/mockData";

interface DoctorCreationPayload {
  name: string;
  email: string;
  password: string;
  specialty: string;
  experience: number;
  bio?: string;
  avatar?: string;
}

interface HospitalContextType {
  appointments: Appointment[];
  doctors: Doctor[];
  medicines: Medicine[];
  prescriptionRequests: PrescriptionRequest[];
  loading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  addAppointment: (apt: Appointment) => Promise<void>;
  updateDoctor: (id: string, updates: Partial<Doctor>) => Promise<void>;
  addDoctor: (doc: DoctorCreationPayload) => Promise<void>;
  removeDoctor: (id: string) => Promise<void>;
  updateMedicine: (id: string, updates: Partial<Medicine>) => Promise<void>;
  addMedicine: (med: Partial<Medicine>) => Promise<void>;
  removeMedicine: (id: string) => Promise<void>;
  addPrescriptionRequest: (request: PrescriptionRequest) => Promise<void>;
  updatePrescriptionRequest: (id: string, updates: Partial<PrescriptionRequest>) => Promise<void>;
}

const HospitalContext = createContext<HospitalContextType | null>(null);

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [prescriptionRequests, setPrescriptionRequests] = useState<PrescriptionRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadDoctors = useCallback(async () => {
    const response = await doctorAPI.getAllDoctors();
    setDoctors(response.data.map(mapDoctor));
  }, []);

  const loadMedicines = useCallback(async () => {
    const response = await medicineAPI.getAllMedicines();
    setMedicines(response.data.map(mapMedicine));
  }, []);

  const loadAppointments = useCallback(async () => {
    if (!user) {
      setAppointments([]);
      return;
    }

    const response =
      user.role === "admin" ? await appointmentAPI.getAllAppointments() : await appointmentAPI.getMyAppointments();

    setAppointments(response.data.map(mapAppointment));
  }, [user]);

  const loadPrescriptionRequests = useCallback(async () => {
    if (!user) {
      setPrescriptionRequests([]);
      return;
    }

    if (user.role === "admin" || user.role === "pharmacist") {
      const response = await prescriptionAPI.getAllPrescriptionRequests();
      setPrescriptionRequests(response.data.map(mapPrescriptionRequest));
      return;
    }

    if (user.role === "patient") {
      const response = await prescriptionAPI.getPatientPrescriptionRequests();
      setPrescriptionRequests(response.data.map(mapPrescriptionRequest));
      return;
    }

    if (user.role === "doctor") {
      const response = await prescriptionAPI.getAllPrescriptionRequests();
      setPrescriptionRequests(response.data.map(mapPrescriptionRequest));
      return;
    }

    setPrescriptionRequests([]);
  }, [user]);

  const refreshData = useCallback(async () => {
    if (!user) {
      setAppointments([]);
      setDoctors([]);
      setMedicines([]);
      setPrescriptionRequests([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await Promise.all([loadDoctors(), loadMedicines(), loadAppointments(), loadPrescriptionRequests()]);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to load hospital data");
    } finally {
      setLoading(false);
    }
  }, [loadAppointments, loadDoctors, loadMedicines, loadPrescriptionRequests, user]);

  useEffect(() => {
    void refreshData();
  }, [refreshData]);

  const addAppointment = useCallback(
    async (appointment: Appointment) => {
      try {
        setLoading(true);
        setError(null);
        await appointmentAPI.bookAppointment(
          appointment.doctorId,
          new Date(`${appointment.date}T${appointment.time || "09:00"}:00`).toISOString(),
        );
        await loadAppointments();
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to book appointment");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadAppointments],
  );

  const updateAppointment = useCallback(
    async (id: string, updates: Partial<Appointment>) => {
      try {
        setLoading(true);
        setError(null);
        const payload: Record<string, unknown> = {
          ...updates,
        };

        if (updates.status) {
          payload.status = toBackendAppointmentStatus(updates.status);
        }

        await appointmentAPI.updateAppointment(id, payload);
        await loadAppointments();
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to update appointment");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadAppointments],
  );

  const updateDoctor = useCallback(
    async (id: string, updates: Partial<Doctor>) => {
      try {
        setLoading(true);
        setError(null);
        const payload: Record<string, unknown> = {
          ...updates,
        };

        if (updates.status) {
          payload.status = toBackendDoctorStatus(updates.status);
        }

        await doctorAPI.updateDoctor(id, payload);
        await loadDoctors();
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to update doctor");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadDoctors],
  );

  const addDoctor = useCallback(async (doctor: DoctorCreationPayload) => {
    try {
      setLoading(true);
      setError(null);
      await doctorAPI.addDoctor(doctor);
      await loadDoctors();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to add doctor");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadDoctors]);

  const removeDoctor = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await doctorAPI.deleteDoctor(id);
      await loadDoctors();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to remove doctor");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadDoctors]);

  const updateMedicine = useCallback(
    async (id: string, updates: Partial<Medicine>) => {
      try {
        setLoading(true);
        setError(null);
        const payload: Record<string, unknown> = {
          ...updates,
        };

        if (updates.status) {
          payload.status = toBackendMedicineStatus(updates.status);
        }

        await medicineAPI.updateMedicine(id, payload);
        await loadMedicines();
      } catch (err: any) {
        setError(err.response?.data?.error || "Failed to update medicine");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [loadMedicines],
  );

  const addMedicine = useCallback(async (medicine: Partial<Medicine>) => {
    try {
      setLoading(true);
      setError(null);
      await medicineAPI.createMedicine(medicine);
      await loadMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to add medicine");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadMedicines]);

  const removeMedicine = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await medicineAPI.deleteMedicine(id);
      await loadMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to remove medicine");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadMedicines]);

  const addPrescriptionRequest = useCallback(async (request: PrescriptionRequest) => {
    try {
      setLoading(true);
      setError(null);
      await prescriptionAPI.createPrescriptionRequest({
        doctorId: request.doctorId,
        items: request.items,
        fulfillmentType: request.fulfillmentType,
        deliveryDetails: request.deliveryDetails,
        subTotal: request.subTotal,
        cgst: request.cgst,
        sgst: request.sgst,
        total: request.total,
      });
      await loadPrescriptionRequests();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to create prescription request");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadPrescriptionRequests]);

  const updatePrescriptionRequest = useCallback(async (id: string, updates: Partial<PrescriptionRequest>) => {
    try {
      setLoading(true);
      setError(null);
      await prescriptionAPI.updatePrescriptionRequest(id, updates);
      await loadPrescriptionRequests();
      await loadMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to update prescription request");
      throw err;
    } finally {
      setLoading(false);
    }
  }, [loadMedicines, loadPrescriptionRequests]);

  const value = useMemo(
    () => ({
      appointments,
      doctors,
      medicines,
      prescriptionRequests,
      loading,
      error,
      refreshData,
      updateAppointment,
      addAppointment,
      updateDoctor,
      addDoctor,
      removeDoctor,
      updateMedicine,
      addMedicine,
      removeMedicine,
      addPrescriptionRequest,
      updatePrescriptionRequest,
    }),
    [
      appointments,
      doctors,
      medicines,
      prescriptionRequests,
      loading,
      error,
      refreshData,
      updateAppointment,
      addAppointment,
      updateDoctor,
      addDoctor,
      removeDoctor,
      updateMedicine,
      addMedicine,
      removeMedicine,
      addPrescriptionRequest,
      updatePrescriptionRequest,
    ],
  );

  return <HospitalContext.Provider value={value}>{children}</HospitalContext.Provider>;
};

export const useHospital = () => {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error("useHospital must be used within HospitalProvider");
  return ctx;
};
