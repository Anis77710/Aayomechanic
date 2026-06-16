import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import RegisterMechanic from './pages/RegisterMechanic';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';

import CustomerDashboard from './pages/CustomerDashboard';
import Vehicles from './pages/Vehicles';
import BookService from './pages/BookService';
import MyBookings from './pages/MyBookings';
import BookingDetail from './pages/BookingDetail';
import Emergency from './pages/Emergency';
import Notifications from './pages/Notifications';

import MechanicDashboard from './pages/MechanicDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminBookings from './pages/admin/AdminBookings';
import AdminMechanics from './pages/admin/AdminMechanics';
import AdminCustomers from './pages/admin/AdminCustomers';
import BlogManage from './pages/admin/BlogManage';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <Navbar />
      <main>{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right" toastOptions={{
          duration: 4000,
          style: { background: '#111', color: '#fff', border: '1px solid #222' },
        }} />
        <Routes>
          <Route path="/" element={<Layout><Home /></Layout>} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/register-mechanic" element={<RegisterMechanic />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />
          <Route path="/blog" element={<Layout><Blog /></Layout>} />
          <Route path="/blog/:id" element={<Layout><BlogPost /></Layout>} />

          <Route path="/profile" element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
          <Route path="/dashboard" element={<ProtectedRoute roles={['customer']}><Layout><CustomerDashboard /></Layout></ProtectedRoute>} />
          <Route path="/vehicles" element={<ProtectedRoute roles={['customer']}><Layout><Vehicles /></Layout></ProtectedRoute>} />
          <Route path="/book" element={<ProtectedRoute roles={['customer']}><Layout><BookService /></Layout></ProtectedRoute>} />
          <Route path="/bookings" element={<ProtectedRoute roles={['customer']}><Layout><MyBookings /></Layout></ProtectedRoute>} />
          <Route path="/bookings/:id" element={<ProtectedRoute roles={['customer']}><Layout><BookingDetail /></Layout></ProtectedRoute>} />
          <Route path="/emergency" element={<ProtectedRoute roles={['customer']}><Emergency /></ProtectedRoute>} />
          <Route path="/notifications" element={<ProtectedRoute><Layout><Notifications /></Layout></ProtectedRoute>} />

          <Route path="/mechanic/dashboard" element={<ProtectedRoute roles={['mechanic']}><Layout><MechanicDashboard /></Layout></ProtectedRoute>} />

          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><Layout><AdminDashboard /></Layout></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><Layout><AdminBookings /></Layout></ProtectedRoute>} />
          <Route path="/admin/mechanics" element={<ProtectedRoute roles={['admin']}><Layout><AdminMechanics /></Layout></ProtectedRoute>} />
          <Route path="/admin/customers" element={<ProtectedRoute roles={['admin']}><Layout><AdminCustomers /></Layout></ProtectedRoute>} />
          <Route path="/blog/manage" element={<ProtectedRoute roles={['admin']}><Layout><BlogManage /></Layout></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
