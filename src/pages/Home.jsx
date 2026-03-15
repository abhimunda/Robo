import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="page home-page">
      <div className="hero">
        <h1>Student Event Registration</h1>
        <p className="subtitle">Register for the event with your college details and complete payment to receive your unique token.</p>
        <div className="cta">
          <Link to="/register" className="btn btn-primary">Register Now</Link>
          <Link to="/login" className="btn btn-outline">Login</Link>
        </div>
      </div>
    </div>
  );
}
