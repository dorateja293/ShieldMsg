import { LogOut, MessageCircle, UserRound } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <Link to="/chat" className="app-brand">
        <span className="brand-icon">
          <MessageCircle size={20} />
        </span>
        SentinelChat
      </Link>
      <nav className="flex items-center gap-1">
        <NavLink className="nav-link" to={`/profile/${user?._id}`}>
          <UserRound size={18} />
          <span className="hidden sm:inline">Contacts</span>
        </NavLink>
        <button className="nav-link" onClick={logout} type="button">
          <LogOut size={18} />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </nav>
    </header>
  );
}

export default Navbar;
