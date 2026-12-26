import { NavLink } from "react-router-dom";
import { useUI } from "../context/UIContext";
import "./Sidebar.css";

const links = [
  { to: "/", label: "Home", icon: "🏠", end: true },
  { to: "/search", label: "Search", icon: "🔍" },
  { to: "/library", label: "Library", icon: "📚" },
];

export default function Sidebar() {
  const { openCreatePlaylist } = useUI();
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark" aria-hidden="true">🎮</div>
        <div>
          <p className="brand-title pixel-font">Arcade Audio</p>
          <p className="brand-sub">Voxel Player</p>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Main">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
          >
            <span className="sidebar-icon" aria-hidden="true">{l.icon}</span>
            {l.label}
          </NavLink>
        ))}
      </nav>

      <button type="button" className="pixel-btn sidebar-new" onClick={() => openCreatePlaylist()}>+ New Playlist</button>
    </aside>
  );
}
