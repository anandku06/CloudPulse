import { Link } from "react-router-dom";
import { Activity } from "lucide-react";
import { useAuth } from "../context/AuthContext";
export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <nav className="border-b border-slate-800 px-5 py-4 flex justify-between items-center">
      <Link to="/" className="flex gap-2 font-bold">
        <Activity className="text-emerald-400" />
        CloudPulse
      </Link>
      <div className="flex gap-4 items-center text-sm">
        <Link to="/">Public status</Link>
        {user ? (
          <>
            <Link to="/dashboard" className="text-emerald-300">
              Dashboard
            </Link>
            <span className="muted hidden sm:inline">{user.name}</span>
            <button onClick={logout} className="text-rose-300">
              Log out
            </button>
          </>
        ) : (
          <Link to="/login">Log in</Link>
        )}
      </div>
    </nav>
  );
}
