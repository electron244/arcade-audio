import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const links = [
  { to: "/", label: "Home", icon: "🏠", end: true },
  { to: "/search", label: "Search", icon: "🔍" },
  { to: "/library", label: "Library", icon: "📚" },
];

export default function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">🎮</div>
        <div>
          <h1 className="brand-title">Arcade Audio</h1>
          <p className="brand-sub">Voxel Player</p>
        </div>
      </div>

      <nav className="sidebar-nav">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <span className="sidebar-icon">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <button className="pixel-btn sidebar-new">+ New Playlist</button>
    </aside>
  );
}
