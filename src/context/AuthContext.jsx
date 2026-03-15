import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

const STUDENT_TOKEN = 'event_student_token';
const ADMIN_TOKEN = 'event_admin_token';

export function AuthProvider({ children }) {
  const [student, setStudent] = useState(null);
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  const studentToken = localStorage.getItem(STUDENT_TOKEN);
  const adminToken = localStorage.getItem(ADMIN_TOKEN);

  useEffect(() => {
    if (studentToken) {
      fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${studentToken}` },
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then((data) => setStudent(data.user))
        .catch(() => localStorage.removeItem(STUDENT_TOKEN))
        .finally(() => setLoading(false));
    } else if (adminToken) {
      setAdmin({ token: adminToken });
      setLoading(false);
    } else {
      setLoading(false);
    }
  }, [studentToken, adminToken]);

  const loginStudent = (token, user) => {
    localStorage.setItem(STUDENT_TOKEN, token);
    setStudent(user);
    setAdmin(null);
  };

  const loginAdmin = (token) => {
    localStorage.setItem(ADMIN_TOKEN, token);
    setAdmin({ token });
    setStudent(null);
  };

  const logout = () => {
    localStorage.removeItem(STUDENT_TOKEN);
    localStorage.removeItem(ADMIN_TOKEN);
    setStudent(null);
    setAdmin(null);
  };

  const updateStudent = (user) => setStudent(user);

  const value = {
    student,
    admin,
    loading,
    loginStudent,
    loginAdmin,
    logout,
    updateStudent,
    isStudent: !!student,
    isAdmin: !!admin,
    studentToken: studentToken || null,
    adminToken: adminToken || null,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
