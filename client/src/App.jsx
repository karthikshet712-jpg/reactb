import { BrowserRouter, Route, Routes } from 'react-router-dom';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import ToastContainer from './components/ToastContainer';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import AdminDashboard from './pages/AdminDashboard';
import ComplaintDetails from './pages/ComplaintDetails';
import Landing from './pages/Landing';
import Login from './pages/Login';
import ManageComplaints from './pages/ManageComplaints';
import ManageStaff from './pages/ManageStaff';
import MyComplaints from './pages/MyComplaints';
import NewComplaint from './pages/NewComplaint';
import NotFound from './pages/NotFound';
import Register from './pages/Register';
import StudentDashboard from './pages/StudentDashboard';

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Student routes */}
            <Route element={<ProtectedRoute allowedRoles={['student']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/new-complaint" element={<NewComplaint />} />
                <Route path="/student/complaints" element={<MyComplaints />} />
              </Route>
            </Route>

            {/* Admin / Warden routes */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/complaints" element={<ManageComplaints />} />
                <Route path="/admin/staff" element={<ManageStaff />} />
              </Route>
            </Route>

            {/* Shared authenticated route */}
            <Route element={<ProtectedRoute allowedRoles={['student', 'admin']} />}>
              <Route element={<DashboardLayout />}>
                <Route path="/complaints/:id" element={<ComplaintDetails />} />
              </Route>
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
          <ToastContainer />
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
