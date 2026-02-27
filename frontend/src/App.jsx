import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import ProtectedRoute from './components/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Colours from './pages/Colours';
import Inventory from './pages/Inventory';
import Orders from './pages/Orders';
import Customers from './pages/Customers';

function AppContent() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <p>Butterfly Trends Initializing...</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />

        {/* Protected routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="products" element={
            <ProtectedRoute adminOnly>
              <Products />
            </ProtectedRoute>
          } />
          <Route
            path="colours"
            element={
              <ProtectedRoute adminOnly>
                <Colours />
              </ProtectedRoute>
            }
          />
          <Route path="customers" element={
            <ProtectedRoute adminOnly>
              <Customers />
            </ProtectedRoute>
          } />
          <Route path="inventory" element={<Inventory />} />
          <Route path="orders" element={
            <ProtectedRoute adminOnly>
              <Orders />
            </ProtectedRoute>
          } />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AuthProvider>
  );
}
