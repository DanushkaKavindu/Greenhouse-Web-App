import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import Dashboard from "./pages/Dashboard";
import Controls from "./pages/Controls";
import Reports from "./pages/Reports";
import About from "./pages/About";
import Sidebar from "./components/Sidebar";
import "./index.css";

export default function App() {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [page, setPage] = useState("dashboard");
  const [authPage, setAuthPage] = useState("login");

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  if (authLoading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">🌿</div>
        <div className="loading-text">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return authPage === "login" ? (
      <LoginPage onSwitch={() => setAuthPage("register")} />
    ) : (
      <RegisterPage onSwitch={() => setAuthPage("login")} />
    );
  }

  return (
    <div className="app">
      <Sidebar activePage={page} setPage={setPage} user={user} />
      <main className="main">
        {page === "dashboard" && <Dashboard />}
        {page === "controls" && <Controls />}
        {page === "reports" && <Reports />}
        {page === "about" && <About />}
      </main>
    </div>
  );
}
