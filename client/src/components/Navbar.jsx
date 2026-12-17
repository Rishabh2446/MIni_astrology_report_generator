import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <span className="brand-mark">✦</span>
        AstroMini
      </Link>
      <nav className="nav-links">
        {isAuthenticated ? (
          <>
            <NavLink to="/birth-details">Birth Details</NavLink>
            <NavLink to="/report">Report</NavLink>
            <span className="nav-user">Hi, {user?.name}</span>
            <button type="button" className="button button-ghost" onClick={handleLogout}>
              Log out
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <NavLink to="/register" className="button button-small">
              Get started
            </NavLink>
          </>
        )}
      </nav>
    </header>
  );
}
