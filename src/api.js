const API = '/api';

function getStudentHeaders() {
  const token = localStorage.getItem('event_student_token');
  return { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) };
}

function getAdminHeaders() {
  const token = localStorage.getItem('event_admin_token');
  return { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) };
}

export const authAPI = {
  register: (data) =>
    fetch(`${API}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  login: (data) =>
    fetch(`${API}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  adminLogin: (data) =>
    fetch(`${API}/auth/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  me: () =>
    fetch(`${API}/auth/me`, { headers: getStudentHeaders() }).then((r) => r.json()),
};

export const studentAPI = {
  submitPaymentProof: (data) =>
    fetch(`${API}/student/payment-proof`, {
      method: 'POST',
      headers: getStudentHeaders(),
      body: JSON.stringify(data),
    }).then((r) => r.json()),

  getMe: () =>
    fetch(`${API}/student/me`, { headers: getStudentHeaders() }).then((r) => r.json()),
};

export const uploadAPI = {
  paymentScreenshot: (file) => {
    const form = new FormData();
    form.append('screenshot', file);
    const token = localStorage.getItem('event_student_token');
    return fetch(`${API}/payment-screenshot`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    }).then((r) => r.json());
  },
};

export const adminAPI = {
  getStudents: () =>
    fetch(`${API}/admin/students`, { headers: getAdminHeaders() }).then((r) => r.json()),

  verify: (id) =>
    fetch(`${API}/admin/students/${id}/verify`, {
      method: 'PATCH',
      headers: getAdminHeaders(),
    }).then((r) => r.json()),

  reject: (id) =>
    fetch(`${API}/admin/students/${id}/reject`, {
      method: 'PATCH',
      headers: getAdminHeaders(),
    }).then((r) => r.json()),

  scanToken: (token) =>
    fetch(`${API}/admin/scan-token`, {
      method: 'POST',
      headers: getAdminHeaders(),
      body: JSON.stringify({ token }),
    }).then((r) => r.json()),
};
