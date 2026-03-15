import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ThankYou from './pages/ThankYou';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import Home from './pages/Home';

function ProtectedStudent({ children }) {
  const { isStudent, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!isStudent) return <Navigate to="/login" replace />;
  return children;
}

function ProtectedAdmin({ children }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!isAdmin) return <Navigate to="/admin/login" replace />;
  return children;
}

function PublicStudentRedirect({ children }) {
  const { isStudent, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (isStudent) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="register" element={<PublicStudentRedirect><Register /></PublicStudentRedirect>} />
        <Route path="login" element={<PublicStudentRedirect><Login /></PublicStudentRedirect>} />
        <Route
          path="dashboard"
          element={
            <ProtectedStudent>
              <Dashboard />
            </ProtectedStudent>
          }
        />
        <Route path="thank-you" element={<ThankYou />} />
      </Route>
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <ProtectedAdmin>
            <AdminDashboard />
          </ProtectedAdmin>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
