import React, { createContext, useContext, useState, useCallback } from 'react';
import {
  Appointment, Doctor, Medicine, PrescriptionRequest,
  appointments as initialAppointments,
  doctors as initialDoctors,
  medicines as initialMedicines,
  prescriptionRequests as initialPrescriptionRequests,
} from '@/data/mockData';

interface HospitalContextType {
  appointments: Appointment[];
  doctors: Doctor[];
  medicines: Medicine[];
  prescriptionRequests: PrescriptionRequest[];
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
  addAppointment: (apt: Appointment) => void;
  updateDoctor: (id: string, updates: Partial<Doctor>) => void;
  addDoctor: (doc: Doctor) => void;
  removeDoctor: (id: string) => void;
  updateMedicine: (id: string, updates: Partial<Medicine>) => void;
  addMedicine: (med: Medicine) => void;
  removeMedicine: (id: string) => void;
  addPrescriptionRequest: (request: PrescriptionRequest) => void;
  updatePrescriptionRequest: (id: string, updates: Partial<PrescriptionRequest>) => void;
}

const HospitalContext = createContext<HospitalContextType | null>(null);

export const HospitalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appointments, setAppointments] = useState<Appointment[]>(initialAppointments);
  const [doctors, setDoctors] = useState<Doctor[]>(initialDoctors);
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines);
  const [prescriptionRequests, setPrescriptionRequests] = useState<PrescriptionRequest[]>(initialPrescriptionRequests);

  const updateAppointment = useCallback((id: string, updates: Partial<Appointment>) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
  }, []);

  const addAppointment = useCallback((apt: Appointment) => {
    setAppointments(prev => [...prev, apt]);
  }, []);

  const updateDoctor = useCallback((id: string, updates: Partial<Doctor>) => {
    setDoctors(prev => prev.map(d => d.id === id ? { ...d, ...updates } : d));
  }, []);

  const addDoctor = useCallback((doc: Doctor) => {
    setDoctors(prev => [...prev, doc]);
  }, []);

  const removeDoctor = useCallback((id: string) => {
    setDoctors(prev => prev.filter(d => d.id !== id));
  }, []);

  const updateMedicine = useCallback((id: string, updates: Partial<Medicine>) => {
    setMedicines(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
  }, []);

  const addMedicine = useCallback((med: Medicine) => {
    setMedicines(prev => [...prev, med]);
  }, []);

  const removeMedicine = useCallback((id: string) => {
    setMedicines(prev => prev.filter(m => m.id !== id));
  }, []);

  const addPrescriptionRequest = useCallback((request: PrescriptionRequest) => {
    setPrescriptionRequests(prev => [...prev, request]);
  }, []);

  const updatePrescriptionRequest = useCallback((id: string, updates: Partial<PrescriptionRequest>) => {
    setPrescriptionRequests(prev => prev.map(request => request.id === id ? { ...request, ...updates } : request));
  }, []);

  return (
    <HospitalContext.Provider value={{
      appointments, doctors, medicines, prescriptionRequests,
      updateAppointment, addAppointment,
      updateDoctor, addDoctor, removeDoctor,
      updateMedicine, addMedicine, removeMedicine,
      addPrescriptionRequest, updatePrescriptionRequest,
    }}>
      {children}
    </HospitalContext.Provider>
  );
};

export const useHospital = () => {
  const ctx = useContext(HospitalContext);
  if (!ctx) throw new Error('useHospital must be used within HospitalProvider');
  return ctx;
};
