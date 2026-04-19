import { signOut } from "firebase/auth";
import { auth } from "../firebase";

const navItems = [
  { key: "dashboard", icon: "📊", label: "Dashboard" },
  { key: "controls", icon: "🎛️", label: "Controls" },
  { key: "reports", icon: "📋", label: "Reports" },
  { key: "about", icon: "ℹ️", label: "About" },
];

export default function Sidebar({ activePage, setPage, user }) {
  const handleLogout = async () => {
    await signOut(auth);
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo" title="GreenHouse Monitor">🌿</div>
      {navItems.map((n) => (
        <button
          key={n.key}
          className={`nav-btn ${activePage === n.key ? "active" : ""}`}
          onClick={() => setPage(n.key)}
          title={n.label}
        >
          {n.icon}
        </button>
      ))}
      <div style={{ flex: 1 }} />
      <div
        title={user?.email}
        style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "#2d6a4f", color: "white",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 14, fontWeight: 600, marginBottom: 8, cursor: "default"
        }}
      >
        {user?.email?.[0]?.toUpperCase() ?? "U"}
      </div>
      <button className="nav-btn" onClick={handleLogout} title="Logout">🚪</button>
    </aside>
  );
}
