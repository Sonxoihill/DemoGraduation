import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

// Tự động cuộn lên đầu trang khi thay đổi route
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);

  return null;
}

// Pages
import HomePage from './pages/patient/HomePage';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import MyAppointments from './pages/patient/MyAppointments';
import PatientProfiles from './pages/patient/PatientProfiles';
import ReceptionDashboard from './pages/reception/ReceptionDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PharmacyDashboard from './pages/pharmacy/PharmacyDashboard';
import LabDashboard from './pages/lab/LabDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import CorridorQueue from './pages/public/CorridorQueue';
import PaymentReturn from './pages/patient/PaymentReturn';

function App() {
  return (
    <AuthProvider>
      <Router>
        <ScrollToTop />
        <Routes>
          {/* Standalone Public Corridor TV Page */}
          <Route path="/corridor-queue" element={<CorridorQueue />} />

          {/* Standard Layout Pages */}
          <Route
            path="*"
            element={
              <div className="min-h-screen flex flex-col justify-between bg-slate-50 text-slate-800 font-sans">
                <Navbar />
                <main className="flex-grow">
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/payment-return" element={<PaymentReturn />} />

                    {/* Patient Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_PATIENT']} />}>
                      <Route path="/patient/appointments" element={<MyAppointments />} />
                      <Route path="/patient/profiles" element={<PatientProfiles />} />
                    </Route>

                    {/* Receptionist Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_RECEPTIONIST']} />}>
                      <Route path="/reception" element={<ReceptionDashboard />} />
                    </Route>

                    {/* Doctor Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_DOCTOR']} />}>
                      <Route path="/doctor" element={<DoctorDashboard />} />
                    </Route>

                    {/* Lab Technician Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_LAB_TECHNICIAN', 'ROLE_ADMIN']} />}>
                      <Route path="/lab" element={<LabDashboard />} />
                    </Route>

                    {/* Pharmacist Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_PHARMACIST']} />}>
                      <Route path="/pharmacy" element={<PharmacyDashboard />} />
                    </Route>

                    {/* Admin Routes */}
                    <Route element={<ProtectedRoute allowedRoles={['ROLE_ADMIN']} />}>
                      <Route path="/admin" element={<AdminDashboard />} />
                    </Route>
                  </Routes>
                </main>
                <Footer />
              </div>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
