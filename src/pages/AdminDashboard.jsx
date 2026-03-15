import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useAuth } from '../context/AuthContext';
import { adminAPI } from '../api';

const API_BASE = import.meta.env.VITE_API_URL || '';

export default function AdminDashboard() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actioning, setActioning] = useState(null);
  const [scanTokenValue, setScanTokenValue] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [scanBusy, setScanBusy] = useState(false);
  const [cameraEnabled, setCameraEnabled] = useState(false);

  const fetchStudents = async () => {
    try {
      const res = await adminAPI.getStudents();
      if (res.students) setStudents(res.students);
      else toast.error(res.message || 'Failed to load');
    } catch {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleVerify = async (id) => {
    setActioning(id);
    try {
      const res = await adminAPI.verify(id);
      if (res.student) {
        setStudents((prev) => prev.map((s) => (s._id === id ? res.student : s)));
        toast.success('Payment verified. Email sent.');
      } else toast.error(res.message || 'Verification failed');
    } catch {
      toast.error('Verification failed');
    } finally {
      setActioning(null);
    }
  };

  const handleReject = async (id) => {
    setActioning(id);
    try {
      const res = await adminAPI.reject(id);
      if (res.student) {
        setStudents((prev) => prev.map((s) => (s._id === id ? res.student : s)));
        toast.success('Payment rejected');
      } else toast.error(res.message || 'Rejection failed');
    } catch {
      toast.error('Rejection failed');
    } finally {
      setActioning(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const handleScanToken = async (incomingToken) => {
    const tokenText = (incomingToken ?? scanTokenValue).trim();
    if (!tokenText || scanBusy) return;
    setScanBusy(true);
    try {
      const res = await adminAPI.scanToken(tokenText);
      if (res.student) {
        setStudents((prev) => prev.map((s) => (s._id === res.student._id ? res.student : s)));
      }
      setScanResult({
        message: res.message || 'Scan processed.',
        alreadyUsed: !!res.alreadyUsed,
        success: !res.alreadyUsed && !!res.student,
      });
      if (!res.student && res.message) {
        toast.error(res.message);
      } else if (res.alreadyUsed) {
        toast(res.message || 'Token already used.', { icon: '⚠️' });
      } else if (res.student) {
        toast.success('Check-in successful');
      }
    } catch (err) {
      toast.error('Token scan failed');
    } finally {
      setScanBusy(false);
    }
  };

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <h1>Admin Dashboard</h1>
        <div>
          <Link to="/" className="btn btn-outline btn-sm">Home</Link>
          <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </header>
      <main className="admin-main">
        <div className="admin-top-row">
          <div>
            <h2>Registered Students</h2>
            <p className="muted small">Verify payments and manage entry tokens.</p>
          </div>
          <div className="scanner-toggle">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setCameraEnabled((v) => !v)}
            >
              {cameraEnabled ? 'Hide Camera Scanner' : 'Open Camera Scanner'}
            </button>
          </div>
        </div>

        <section className="scanner-panel">
          <h3>Token Check-in</h3>
          <p className="muted small">
            You can either scan the QR directly with the camera below, or paste / type the token ID
            manually. Once checked in, the token will be marked as used.
          </p>
          <div className="scanner-input-row">
            <input
              type="text"
              placeholder="Enter or paste token ID (e.g. EVT-XXXX...)"
              value={scanTokenValue}
              onChange={(e) => setScanTokenValue(e.target.value)}
            />
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => handleScanToken()}
              disabled={scanBusy || !scanTokenValue.trim()}
            >
              {scanBusy ? 'Checking...' : 'Check-in'}
            </button>
          </div>
          {cameraEnabled && (
            <div className="scanner-view">
              <Scanner
                constraints={{ facingMode: 'environment' }}
                onResult={(text) => {
                  if (text) {
                    const tokenText = String(text).trim();
                    setScanTokenValue(tokenText);
                    handleScanToken(tokenText);
                  }
                }}
              />
            </div>
          )}
          {scanResult && (
            <div
              className={`scan-result ${scanResult.alreadyUsed ? 'scan-result-warning' : scanResult.success ? 'scan-result-success' : 'scan-result-error'}`}
            >
              {scanResult.message}
            </div>
          )}
        </section>

        {loading ? (
          <p className="loading-msg">Loading...</p>
        ) : (
          <div className="table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>College</th>
                  <th>Phone</th>
                  <th>UTR ID</th>
                  <th>Screenshot</th>
                  <th>Status</th>
                  <th>QR Used?</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={8}>No students registered yet.</td>
                  </tr>
                ) : (
                  students.map((s) => (
                    <tr key={s._id}>
                      <td>{s.name}</td>
                      <td>{s.email}</td>
                      <td>{s.college}</td>
                      <td>{s.phone}</td>
                      <td>{s.utrId || '–'}</td>
                      <td>
                        {s.paymentScreenshot ? (
                          <a href={s.paymentScreenshot.startsWith('http') ? s.paymentScreenshot : `${API_BASE}${s.paymentScreenshot}`} target="_blank" rel="noreferrer">
                            View screenshot
                          </a>
                        ) : (
                          '–'
                        )}
                      </td>
                      <td>
                        <span className={`status-badge status-${s.status?.replace(/\s/g, '-').toLowerCase()}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>
                        <span className={`status-badge qr-${s.tokenUsed ? 'used' : 'unused'}`}>
                          {s.tokenUsed ? 'Used' : 'Not used'}
                        </span>
                      </td>
                      <td>
                        {s.status === 'Pending Verification' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-success btn-sm"
                              onClick={() => handleVerify(s._id)}
                              disabled={actioning === s._id}
                            >
                              {actioning === s._id ? '...' : 'Verify'}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleReject(s._id)}
                              disabled={actioning === s._id}
                            >
                              Reject
                            </button>
                          </>
                        )}
                        {s.status === 'Verified' && s.tokenId && (
                          <span className="token-display">Token: {s.tokenId}</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
