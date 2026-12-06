import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppLayout from './components/layout/AppLayout';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import AdminSignup from './pages/auth/AdminSignup';
import Home from './pages/customer/Home';
import BookService from './pages/customer/BookService';
import MyBookings from './pages/customer/MyBookings';
import Wallet from './pages/customer/Wallet';
import Receipt from './pages/customer/Receipt';
import ProviderDashboard from './pages/provider/Dashboard';
import JobAlerts from './pages/provider/JobAlerts';
import ActiveJobs from './pages/provider/ActiveJobs';
import Profile from './pages/provider/Profile';
import AdminDashboard from './pages/admin/AdminDashboard';
import VerifyProviders from './pages/admin/VerifyProviders';
import Reports from './pages/admin/Reports';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin-signup" element={<AdminSignup />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            <Route path="/receipt/:id" element={<Receipt />} />
            <Route element={<ProtectedRoute roles={['customer']} />}>
              <Route path="/" element={<Home />} />
              <Route path="/book" element={<BookService />} />
              <Route path="/bookings" element={<MyBookings />} />
              <Route path="/wallet" element={<Wallet />} />
            </Route>
            <Route element={<ProtectedRoute roles={['provider']} />}>
              <Route path="/provider" element={<ProviderDashboard />} />
              <Route path="/provider/alerts" element={<JobAlerts />} />
              <Route path="/provider/jobs" element={<ActiveJobs />} />
              <Route path="/provider/profile" element={<Profile />} />
            </Route>
            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/providers" element={<VerifyProviders />} />
              <Route path="/admin/reports" element={<Reports />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
