import { Link, useLocation } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  if (
    pathname === "/" ||
    pathname === "/dashboard" ||
    (pathname.startsWith("/incidents/") && user) ||
    (pathname.startsWith("/services/") && user)
  )
    return null;
  return (
    <nav className="site-navbar">
      <Link to="/" className="site-brand">
        <span>
          <Activity size={18} />
        </span>
        CloudPulse
      </Link>
      <div className="site-nav-links">
        <Link className="public-label" to="/">
          Public status
        </Link>
        {user ? (
          <>
            <Link to="/dashboard" className="site-dashboard-link">
              Dashboard
            </Link>
            <button onClick={logout} className="site-logout">
              Log out
            </button>
          </>
        ) : pathname === "/" ? null : (
          <Link className="site-login" to="/login">
            Log in
          </Link>
        )}
      </div>
    </nav>
  );
}
