import axios from 'axios';

type ApiPayload = Record<string, unknown>;

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;

// Auth API
export const authAPI = {
  login: (email: string, password: string) =>
    apiClient.post('/auth/login', { email, password }),
  register: (data: ApiPayload) =>
    apiClient.post('/auth/register', data),
  getCurrentUser: () => apiClient.get('/auth/me'),
};

export const profileAPI = {
  getMyProfile: () => apiClient.get('/profile'),
  updateMyProfile: (data: ApiPayload) => apiClient.put('/profile', data),
};

// Doctor API
export const doctorAPI = {
  getAllDoctors: (specialty?: string) =>
    apiClient.get('/doctors', { params: { specialty } }),
  getDoctorById: (id: string) => apiClient.get(`/doctors/id/${id}`),
  getDoctorByUserId: (userId: string) => apiClient.get(`/doctors/user/${userId}`),
  updateDoctor: (id: string, data: ApiPayload) => apiClient.put(`/doctors/${id}`, data),
  addDoctor: (data: ApiPayload) => apiClient.post('/doctors', data),
  deleteDoctor: (id: string) => apiClient.delete(`/doctors/${id}`),
  getSpecialties: () => apiClient.get('/doctors/specialties'),
};

// Appointment API
export const appointmentAPI = {
  getMyAppointments: () => apiClient.get('/appointments/my'),
  getAllAppointments: () => apiClient.get('/appointments'),
  bookAppointment: (doctorId: string, date: string) =>
    apiClient.post('/appointments/book', { doctorId, date }),
  updateAppointment: (id: string, data: ApiPayload) =>
    apiClient.put(`/appointments/${id}`, data),
  cancelAppointment: (id: string) => apiClient.delete(`/appointments/${id}`),
  getStats: () => apiClient.get('/appointments/stats'),
};

// Medicine API
export const medicineAPI = {
  getAllMedicines: (category?: string, status?: string) =>
    apiClient.get('/medicines', { params: { category, status } }),
  getMedicineById: (id: string) => apiClient.get(`/medicines/id/${id}`),
  createMedicine: (data: ApiPayload) => apiClient.post('/medicines', data),
  updateMedicine: (id: string, data: ApiPayload) =>
    apiClient.put(`/medicines/${id}`, data),
  deleteMedicine: (id: string) => apiClient.delete(`/medicines/${id}`),
  getCategories: () => apiClient.get('/medicines/categories'),
  getStats: () => apiClient.get('/medicines/stats'),
};

// Admin API
export const adminAPI = {
  getDashboardStats: () => apiClient.get('/admin/stats'),
  getDoctorPerformance: () => apiClient.get('/admin/doctors/performance'),
  getAppointmentAnalytics: (startDate?: string, endDate?: string) =>
    apiClient.get('/admin/appointments/analytics', { params: { startDate, endDate } }),
  getRecentActivity: () => apiClient.get('/admin/activity'),
  getSystemOverview: () => apiClient.get('/admin/overview'),
};

// Prescription API
export const prescriptionAPI = {
  getPatientPrescriptions: () =>
    apiClient.get('/prescriptions/patient'),
  getAllPrescriptions: () => apiClient.get('/prescriptions'),
  createPrescription: (data: ApiPayload) => apiClient.post('/prescriptions', data),
  getPrescriptionById: (id: string) => apiClient.get(`/prescriptions/${id}`),
  getPatientPrescriptionRequests: () => apiClient.get('/prescriptions/requests/patient'),
  getAllPrescriptionRequests: () => apiClient.get('/prescriptions/requests'),
  createPrescriptionRequest: (data: ApiPayload) => apiClient.post('/prescriptions/requests', data),
  updatePrescriptionRequest: (id: string, data: ApiPayload) => apiClient.patch(`/prescriptions/requests/${id}`, data),
};
