import { BarChart3, Bell, MessageCircle, UserRound } from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

function Sidebar() {
  const { user } = useAuth();
  const baseLinks = [
    { to: "/chat", label: "Chats", icon: MessageCircle },
    { to: `/profile/${user?._id ?? ""}`, label: "Contacts", icon: UserRound },
    { to: "/notifications", label: "Alerts", icon: Bell }
  ];

  const adminLink =
    user?.role === "admin"
      ? [{ to: "/admin", label: "Security console", icon: BarChart3 }]
      : [];

  const links = [...baseLinks, ...adminLink];

  return (
    <aside className="side-nav">
      <div className="side-nav-intro">
        <strong>
          <MessageCircle size={16} />
          Messenger
        </strong>
        <p>Private chats with automatic link and file checks.</p>
      </div>
      <nav className="grid gap-1">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={({ isActive }) => `side-link ${isActive ? "side-link-active" : ""}`}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

export default Sidebar;
