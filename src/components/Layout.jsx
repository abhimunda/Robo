import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { student, admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <Link to="/" className="logo">Event Registration</Link>
        <nav>
          {student && (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <button type="button" className="btn-link" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          {admin && (
            <>
              <Link to="/admin">Admin</Link>
              <button type="button" className="btn-link" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
          {!student && !admin && (
            <>
              <Link to="/login" className="btn btn-primary btn-sm">
                Login
              </Link>
              <Link to="/admin/login" className="btn btn-primary btn-sm">
                Admin
              </Link>
            </>
          )}
        </nav>
      </header>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
