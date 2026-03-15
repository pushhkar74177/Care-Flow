import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { doctorAPI, appointmentAPI, medicineAPI } from '@/lib/api';

export interface Doctor {
  id: string;
  userId: string;
  name: string;
  specialty: string;
  experience: number;
  rating: number;
  totalRatings: number;
  status: 'AVAILABLE' | 'BUSY' | 'ON_LEAVE';
  avatar: string;
  bio: string;
  isActive: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  specialty: string;
  date: string;
  status: 'PENDING' | 'CONFIRMED' | 'COMPLETED' | 'CANCELLED' | 'NO_SHOW';
  followUpRequired?: boolean;
  notes?: string;
}

export interface Medicine {
  id: string;
  name: string;
  category: string;
  stock: number;
  status: 'IN_STOCK' | 'OUT_OF_STOCK' | 'RESTOCKING';
  price: number;
  prescriptionRequired: boolean;
  demand: number;
}

interface HospitalContextType {
  appointments: Appointment[];
  doctors: Doctor[];
  medicines: Medicine[];
  specialties: string[];
  loading: boolean;
  error: string | null;
  
  // Appointments
  getAppointments: () => Promise<void>;
  bookAppointment: (doctorId: string, date: string) => Promise<void>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => Promise<void>;
  cancelAppointment: (id: string) => Promise<void>;
  
  // Doctors
  getDoctors: (specialty?: string) => Promise<void>;
  searchDoctors: (specialty?: string) => Promise<void>;
  
  // Medicines
  getMedicines: () => Promise<void>;
  
  // Admin
  addDoctor: (doc: any) => Promise<void>;
  updateDoctor: (id: string, updates: Partial<Doctor>) => Promise<void>;
  removeDoctor: (id: string) => Promise<void>;
  addMedicine: (med: any) => Promise<void>;
  updateMedicine: (id: string, updates: Partial<Medicine>) => Promise<void>;
  removeMedicine: (id: string) => Promise<void>;
}

const HospitalContext = createContext<HospitalContextType | null>(null);

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [specialties, setSpecialties] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch doctors
  const getDoctors = useCallback(async (specialty?: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await doctorAPI.getAllDoctors(specialty);
      const doctorData = response.data.map((doc: any) => ({
        ...doc,
        name: doc.user?.name || doc.name,
        patientName: undefined,
        doctorName: undefined,
      }));
      setDoctors(doctorData);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch doctors');
    } finally {
      setLoading(false);
    }
  }, []);

  // Search doctors by specialty
  const searchDoctors = useCallback(async (specialty?: string) => {
    await getDoctors(specialty);
  }, [getDoctors]);

  // Fetch appointments
  const getAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await appointmentAPI.getMyAppointments();
      setAppointments(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch appointments');
    } finally {
      setLoading(false);
    }
  }, []);

  // Book appointment
  const bookAppointment = useCallback(async (doctorId: string, date: string) => {
    try {
      setLoading(true);
      setError(null);
      await appointmentAPI.bookAppointment(doctorId, date);
      await getAppointments();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to book appointment');
    } finally {
      setLoading(false);
    }
  }, [getAppointments]);

  // Update appointment
  const updateAppointment = useCallback(async (id: string, updates: Partial<Appointment>) => {
    try {
      setLoading(true);
      setError(null);
      await appointmentAPI.updateAppointment(id, updates);
      await getAppointments();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update appointment');
    } finally {
      setLoading(false);
    }
  }, [getAppointments]);

  // Cancel appointment
  const cancelAppointment = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await appointmentAPI.cancelAppointment(id);
      await getAppointments();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to cancel appointment');
    } finally {
      setLoading(false);
    }
  }, [getAppointments]);

  // Fetch medicines
  const getMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await medicineAPI.getAllMedicines();
      setMedicines(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch medicines');
    } finally {
      setLoading(false);
    }
  }, []);

  // Add doctor (admin)
  const addDoctor = useCallback(async (doc: any) => {
    try {
      setLoading(true);
      setError(null);
      await doctorAPI.addDoctor(doc);
      await getDoctors();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add doctor');
    } finally {
      setLoading(false);
    }
  }, [getDoctors]);

  // Update doctor
  const updateDoctor = useCallback(async (id: string, updates: Partial<Doctor>) => {
    try {
      setLoading(true);
      setError(null);
      await doctorAPI.updateDoctor(id, updates);
      await getDoctors();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update doctor');
    } finally {
      setLoading(false);
    }
  }, [getDoctors]);

  // Remove doctor
  const removeDoctor = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await doctorAPI.deleteDoctor(id);
      await getDoctors();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to remove doctor');
    } finally {
      setLoading(false);
    }
  }, [getDoctors]);

  // Add medicine
  const addMedicine = useCallback(async (med: any) => {
    try {
      setLoading(true);
      setError(null);
      await medicineAPI.createMedicine(med);
      await getMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to add medicine');
    } finally {
      setLoading(false);
    }
  }, [getMedicines]);

  // Update medicine
  const updateMedicine = useCallback(async (id: string, updates: Partial<Medicine>) => {
    try {
      setLoading(true);
      setError(null);
      await medicineAPI.updateMedicine(id, updates);
      await getMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to update medicine');
    } finally {
      setLoading(false);
    }
  }, [getMedicines]);

  // Remove medicine
  const removeMedicine = useCallback(async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await medicineAPI.deleteMedicine(id);
      await getMedicines();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to remove medicine');
    } finally {
      setLoading(false);
    }
  }, [getMedicines]);

  // Fetch specialties on mount
  useEffect(() => {
    const loadSpecialties = async () => {
      try {
        const response = await doctorAPI.getSpecialties();
        setSpecialties(response.data.map((s: any) => s.name));
      } catch (err) {
        console.error('Failed to load specialties');
      }
    };
    loadSpecialties();
  }, []);

  return (
    <HospitalContext.Provider
      value={{
        appointments,
        doctors,
        medicines,
        specialties,
        loading,
        error,
        getAppointments,
        bookAppointment,
        updateAppointment,
        cancelAppointment,
        getDoctors,
        searchDoctors,
        getMedicines,
        addDoctor,
        updateDoctor,
        removeDoctor,
        addMedicine,
        updateMedicine,
        removeMedicine,
      }}
    >
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used within HospitalProvider');
  return ctx;
};
