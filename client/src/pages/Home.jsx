import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="hero">
      <div className="hero-copy">
        <p className="eyebrow">Mini Astrology Report Generator</p>
        <h1>Prepare personal astrology reports with a clean, secure flow.</h1>
        <p className="hero-text">
          Create an account, enter birth details, and generate a structured personalized astrology report.
        </p>
        <div className="hero-actions">
          {isAuthenticated ? (
            <Link className="button" to="/birth-details">
              Enter birth details
            </Link>
          ) : (
            <>
              <Link className="button" to="/register">
                Create account
              </Link>
              <Link className="button button-secondary" to="/login">
                Sign in
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="hero-card">
        <span className="planet">☾</span>
        <h2>What you can do</h2>
        <ul>
          <li>Secure registration and login</li>
          <li>Protected birth-details entry</li>
          <li>Structured Vedic astrology report</li>
          <li>Clean logout flow</li>
        </ul>
      </div>
    </section>
  );
}
