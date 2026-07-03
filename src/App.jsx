import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { seedData } from './utils/storage';

// Pages - Auth
import Login from './pages/Login';

// Layout
import Layout from './components/Layout';

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard';
import RoomManagement from './pages/admin/RoomManagement';
import StudentManagement from './pages/admin/StudentManagement';
import FeeManagement from './pages/admin/FeeManagement';
import Reports from './pages/admin/Reports';

// Student pages
import StudentDashboard from './pages/student/StudentDashboard';
import LeaveRequest from './pages/student/LeaveRequest';
import FeePayment from './pages/student/FeePayment';
import Complaints from './pages/student/Complaints';
import StudentAttendance from './pages/student/StudentAttendance';

// Warden pages
import WardenDashboard from './pages/warden/WardenDashboard';
import AttendanceManagement from './pages/warden/AttendanceManagement';
import VisitorManagement from './pages/warden/VisitorManagement';
import LeaveApproval from './pages/warden/LeaveApproval';
import ComplaintHandling from './pages/warden/ComplaintHandling';

// Parent pages
import ParentDashboard from './pages/parent/ParentDashboard';
import ParentAttendance from './pages/parent/ParentAttendance';
import ParentFee from './pages/parent/ParentFee';
import ParentLeave from './pages/parent/ParentLeave';

const roleHome = { admin: '/admin', student: '/student', warden: '/warden', parent: '/parent' };

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) return <Navigate to={roleHome[user.role]} replace />;
  return children;
}

function RoleRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={roleHome[user.role]} replace />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<RoleRedirect />} />

      {/* Admin */}
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout /></ProtectedRoute>}>
        <Route index element={<AdminDashboard />} />
        <Route path="rooms" element={<RoomManagement />} />
        <Route path="students" element={<StudentManagement />} />
        <Route path="fees" element={<FeeManagement />} />
        <Route path="reports" element={<Reports />} />
      </Route>

      {/* Student */}
      <Route path="/student" element={<ProtectedRoute roles={['student']}><Layout /></ProtectedRoute>}>
        <Route index element={<StudentDashboard />} />
        <Route path="leave" element={<LeaveRequest />} />
        <Route path="fees" element={<FeePayment />} />
        <Route path="complaints" element={<Complaints />} />
        <Route path="attendance" element={<StudentAttendance />} />
      </Route>

      {/* Warden */}
      <Route path="/warden" element={<ProtectedRoute roles={['warden']}><Layout /></ProtectedRoute>}>
        <Route index element={<WardenDashboard />} />
        <Route path="attendance" element={<AttendanceManagement />} />
        <Route path="visitors" element={<VisitorManagement />} />
        <Route path="leave" element={<LeaveApproval />} />
        <Route path="complaints" element={<ComplaintHandling />} />
      </Route>

      {/* Parent */}
      <Route path="/parent" element={<ProtectedRoute roles={['parent']}><Layout /></ProtectedRoute>}>
        <Route index element={<ParentDashboard />} />
        <Route path="attendance" element={<ParentAttendance />} />
        <Route path="fees" element={<ParentFee />} />
        <Route path="leave" element={<ParentLeave />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  useEffect(() => { seedData(); }, []);
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <Toaster position="top-right" toastOptions={{ style: { background: '#1e2633', color: '#f0f6ff', border: '1px solid rgba(255,255,255,0.08)' } }} />
      </BrowserRouter>
    </AuthProvider>
  );
}
