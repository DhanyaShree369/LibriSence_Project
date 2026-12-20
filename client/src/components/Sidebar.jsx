import { LibraryBig } from "lucide-react";

// Left navigation. The glowing indicator slides to the active item using the --i CSS variable.
export default function Sidebar({ nav, tab, setTab, badges, online }) {
  const activeIndex = Math.max(0, nav.findIndex(([name]) => name === tab));
  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-icon"><LibraryBig size={22} /></span>
        <span className="brand-name">Libri<em>Sense</em><small>Smart library</small></span>
      </div>
      <nav style={{ "--i": activeIndex }}>
        <i className="nav-indicator" />
        {nav.map(([name, Icon]) => (
          <button key={name} className={`nav-item ${tab === name ? "active" : ""}`} onClick={() => setTab(name)}>
            <Icon size={19} />
            <span>{name}</span>
            {badges[name] > 0 && <b className="nav-badge">{badges[name]}</b>}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <span className={`status-dot ${online ? "on" : "off"}`} />
        <div>
          <strong>{online ? "Server online" : "Server unreachable"}</strong>
          <small>MongoDB library data</small>
        </div>
      </div>
    </aside>
  );
}
