import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { studentAPI, uploadAPI } from '../api';
import { UPI_ID, UPI_NAME, AMOUNT } from '../config';

export default function Dashboard() {
  const { student, updateStudent } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState('instructions');
  const [loading, setLoading] = useState(false);
  const [utrId, setUtrId] = useState('');
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [uploading, setUploading] = useState(false);

  const upiString = `upi://pay?pa=${UPI_ID}&am=${AMOUNT}&pn=${encodeURIComponent(UPI_NAME)}`;

  useEffect(() => {
    if (!student) return;
    if (student.utrId) {
      setStep('submitted');
      return;
    }
    setStep('instructions');
  }, [student]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadAPI.paymentScreenshot(file);
      if (res.url) {
        setScreenshotUrl(res.url);
        toast.success('Screenshot uploaded');
      } else toast.error(res.message || 'Upload failed');
    } catch {
      toast.error('Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitProof = async (e) => {
    e.preventDefault();
    if (!utrId.trim()) {
      toast.error('Please enter UTR / Transaction ID');
      return;
    }
    setLoading(true);
    try {
      const res = await studentAPI.submitPaymentProof({
        utrId: utrId.trim(),
        paymentScreenshot: screenshotUrl || undefined,
      });
      if (res.user) {
        updateStudent(res.user);
        toast.success('Payment details submitted!');
        navigate('/thank-you');
      } else toast.error(res.message || 'Submission failed');
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (student?.status === 'Verified') {
    const token = student.tokenId || '';
    return (
      <div className="page dashboard-page">
        <div className="card">
          <h2>Registration Verified</h2>
          <p>Your token ID:</p>
          <p style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1rem' }}>{token}</p>
          {token && (
            <div style={{ marginBottom: '1rem' }}>
              <p className="muted small" style={{ marginBottom: '0.5rem' }}>
                This QR encodes your token. Please show it at check-in.
              </p>
              <div className="qr-wrap">
                <QRCodeSVG value={token} size={160} level="M" includeMargin />
              </div>
            </div>
          )}
          <p className="muted">Check your email for confirmation as well.</p>
        </div>
      </div>
    );
  }

  if (step === 'submitted' && student?.utrId) {
    return (
      <div className="page dashboard-page">
        <div className="card">
          <h2>Payment Under Verification</h2>
          <p>You have already submitted your payment details. You will receive your token on email once verified.</p>
          <button type="button" className="btn btn-outline" onClick={() => navigate('/thank-you')}>
            View Thank You Page
          </button>
        </div>
      </div>
    );
  }

  if (step === 'form') {
    return (
      <div className="page dashboard-page">
        <div className="card form-card">
          <h2>Submit Payment Proof</h2>
          <p className="form-subtitle">Enter your UTR / Transaction ID and optionally upload a screenshot</p>
          <form onSubmit={handleSubmitProof}>
            <input
              type="text"
              placeholder="UTR / Transaction ID"
              value={utrId}
              onChange={(e) => setUtrId(e.target.value)}
              required
            />
            <div className="file-upload">
              <label className="file-label">
                <span>{uploading ? 'Uploading...' : (screenshotUrl ? 'Screenshot uploaded' : 'Upload screenshot (optional)')}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  disabled={uploading}
                  className="file-input"
                />
              </label>
            </div>
            {screenshotUrl && (
              <p className="muted small">Preview: <a href={screenshotUrl} target="_blank" rel="noreferrer">View</a></p>
            )}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="page dashboard-page">
      <div className="card payment-instructions">
        <h2>Complete Your Registration</h2>
        <p className="instruction-text">
          To complete your registration, please pay <strong>₹{AMOUNT}</strong> to the provided UPI ID.
        </p>
        <div className="upi-block">
          <p className="upi-label">Pay to</p>
          <p className="upi-id">{UPI_NAME}</p>
          <p className="upi-label" style={{ marginTop: '0.5rem' }}>UPI ID</p>
          <p className="upi-id">{UPI_ID}</p>
          <div className="qr-wrap">
            <QRCodeSVG value={upiString} size={180} level="M" includeMargin />
          </div>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-block"
          onClick={() => setStep('form')}
        >
          I Have Paid
        </button>
      </div>
    </div>
  );
}
