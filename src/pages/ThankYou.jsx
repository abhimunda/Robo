import { Link } from 'react-router-dom';

export default function ThankYou() {
  return (
    <div className="page thank-you-page">
      <div className="card thank-you-card">
        <h2>Thank You for Registering</h2>
        <p className="thank-you-message">
          Your payment is under verification. Once verified by the admin, you will receive your unique token ID on your registered email.
        </p>
        <Link to="/dashboard" className="btn btn-primary">Back to Dashboard</Link>
      </div>
    </div>
  );
}
