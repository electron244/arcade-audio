import { NavLink } from "react-router-dom";
import "./BottomNav.css";

const links = [
  { to: "/", label: "Home", icon: "🏠", end: true },
  { to: "/search", label: "Search", icon: "🔍" },
  { to: "/library", label: "Library", icon: "📚" },
];

export default function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      {links.map((l) => (
        <NavLink
          key={l.to}
          to={l.to}
          end={l.end}
          className={({ isActive }) => "bottom-nav-link" + (isActive ? " active" : "")}
        >
          <span className="bottom-nav-icon" aria-hidden="true">{l.icon}</span>
          <span>{l.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
