import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Common pages
import Home from './modules/common/Home';
import Login from './modules/common/Login';
import Register from './modules/common/Register';
import ForgotPassword from './modules/common/ForgotPassword';

import Navbar from './components/Navbar';
import { ToastProvider } from './modules/common/Toast';

// Role-based Dashboards
import AdminHome from './modules/admin/AdminHome';
import OwnerHome from './modules/user/owner/OwnerHome';
import RenterHome from './modules/user/renter/RenterHome';

// Route guards
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, token } = useAuth();
  
  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles && !allowedRoles.includes(user.UserType)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

const DashboardRouter = () => {
  const { user } = useAuth();
  
  if (!user) return <Navigate to="/login" replace />;
  
  switch (user.UserType) {
    case 'Admin':
      return <AdminHome />;
    case 'Landlord':
    case 'Agent':
      return <OwnerHome />;
    case 'Tenant':
      return <RenterHome />;
    default:
      return <Navigate to="/" replace />;
  }
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <div className="app-container" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            <Navbar />
            <main style={{ flex: 1 }}>
              <Routes>
                {/* Public pages */}
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />

                
                {/* Unified Role Dashboard */}
                <Route 
                  path="/dashboard/*" 
                  element={
                    <ProtectedRoute allowedRoles={['Admin', 'Landlord', 'Agent', 'Tenant']}>
                      <DashboardRouter />
                    </ProtectedRoute>
                  } 
                />
                
                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
