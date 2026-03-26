import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';

import AdminDashboard from './pages/admin/AdminDashboard';
import RoomsPage from './pages/admin/RoomsPage';
import AdminGuests from './pages/admin/AdminGuests';
import AdminReservations from './pages/admin/AdminReservations';
import AdminPayments from './pages/admin/AdminPayments';

import ManagerDashboard from './pages/manager/ManagerDashboard';
import ManagerReservations from './pages/manager/ManagerReservations';

import ReceptionistDashboard from './pages/receptionist/ReceptionistDashboard';
import GuestsPage from './pages/receptionist/GuestsPage';
import ReservationsPage from './pages/receptionist/ReservationsPage';
import PaymentsPage from './pages/receptionist/PaymentsPage';

import InventoryPage from './pages/shared/InventoryPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Admin Routes */}
          <Route path="/admin/dashboard"    element={<ProtectedRoute roles={['ADMIN']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/rooms"        element={<ProtectedRoute roles={['ADMIN']}><RoomsPage /></ProtectedRoute>} />
          <Route path="/admin/guests"       element={<ProtectedRoute roles={['ADMIN']}><AdminGuests /></ProtectedRoute>} />
          <Route path="/admin/reservations" element={<ProtectedRoute roles={['ADMIN']}><AdminReservations /></ProtectedRoute>} />
          <Route path="/admin/payments"     element={<ProtectedRoute roles={['ADMIN']}><AdminPayments /></ProtectedRoute>} />
          <Route path="/admin/inventory"    element={<ProtectedRoute roles={['ADMIN']}><InventoryPage /></ProtectedRoute>} />

          {/* Manager Routes */}
          <Route path="/manager/dashboard"    element={<ProtectedRoute roles={['MANAGER']}><ManagerDashboard /></ProtectedRoute>} />
          <Route path="/manager/rooms"        element={<ProtectedRoute roles={['MANAGER']}><RoomsPage /></ProtectedRoute>} />
          <Route path="/manager/reservations" element={<ProtectedRoute roles={['MANAGER']}><ManagerReservations /></ProtectedRoute>} />
          <Route path="/manager/inventory"    element={<ProtectedRoute roles={['MANAGER']}><InventoryPage /></ProtectedRoute>} />

          {/* Receptionist Routes */}
          <Route path="/receptionist/dashboard"    element={<ProtectedRoute roles={['RECEPTIONIST']}><ReceptionistDashboard /></ProtectedRoute>} />
          <Route path="/receptionist/guests"       element={<ProtectedRoute roles={['RECEPTIONIST']}><GuestsPage /></ProtectedRoute>} />
          <Route path="/receptionist/reservations" element={<ProtectedRoute roles={['RECEPTIONIST']}><ReservationsPage /></ProtectedRoute>} />
          <Route path="/receptionist/payments"     element={<ProtectedRoute roles={['RECEPTIONIST']}><PaymentsPage /></ProtectedRoute>} />

          <Route path="*" element={<Navigate to="/login" />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
