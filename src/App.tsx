import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { HospitalProvider } from "@/contexts/HospitalContext";
import Home from "./pages/Home";
import Login from "./pages/Login";
import RegisterPatient from "./pages/RegisterPatient";
import NotFound from "./pages/NotFound";
import DashboardLayout from "./components/DashboardLayout";
import PatientDashboard, { PatientDoctors, PatientAppointments, PatientPharmacy } from "./pages/patient/PatientDashboard";
import DoctorDashboard, { DoctorSchedule, DoctorAppointments, DoctorPrescriptions } from "./pages/doctor/DoctorDashboard";
import { DoctorProfilePage, PatientProfilePage } from "./pages/profile/ProfilePages";
import AdminDashboard, { AdminDoctors, AdminAppointments, AdminPharmacy, AdminAnalytics } from "./pages/admin/AdminDashboard";
import PharmacyDashboard, { PharmacyInventory, PharmacyPrescriptions } from "./pages/pharmacy/PharmacyDashboard";

const queryClient = new QueryClient();

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <>{children}</>;
};

const DashboardRouter: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="min-h-screen bg-background" />;
  if (!user) return <Navigate to="/login" replace />;

  const roleRoutes: Record<string, React.ReactNode> = {
    patient: (
      <Routes>
        <Route index element={<PatientDashboard />} />
        <Route path="doctors" element={<PatientDoctors />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="pharmacy" element={<PatientPharmacy />} />
        <Route path="profile" element={<PatientProfilePage />} />
      </Routes>
    ),
    doctor: (
      <Routes>
        <Route index element={<DoctorDashboard />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="schedule" element={<DoctorSchedule />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="profile" element={<DoctorProfilePage />} />
      </Routes>
    ),
    admin: (
      <Routes>
        <Route index element={<AdminDashboard />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="appointments" element={<AdminAppointments />} />
        <Route path="pharmacy" element={<AdminPharmacy />} />
        <Route path="analytics" element={<AdminAnalytics />} />
      </Routes>
    ),
    pharmacist: (
      <Routes>
        <Route index element={<PharmacyDashboard />} />
        <Route path="inventory" element={<PharmacyInventory />} />
        <Route path="prescriptions" element={<PharmacyPrescriptions />} />
      </Routes>
    ),
  };

  return (
    <DashboardLayout>
      {roleRoutes[user.role] || <Navigate to="/login" replace />}
    </DashboardLayout>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <HospitalProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<RegisterPatient />} />
              <Route
                path="/dashboard/*"
                element={
                  <ProtectedRoute>
                    <DashboardRouter />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </HospitalProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
