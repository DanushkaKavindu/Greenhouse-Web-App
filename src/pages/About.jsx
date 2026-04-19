export default function About() {
  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">About & Contact</div>
          <div className="topbar-sub">Greenhouse information and support</div>
        </div>
      </div>

      <div className="about-hero">
        <h2>🌿 GreenHouse Monitor</h2>
        <p>Automated monitoring and control system for green chilli cultivation in Sri Lanka. Real-time sensor tracking, automated climate control, and data-driven reports to maximize your yield.</p>
        <div className="stat-row">
          {[["4", "Sensors"], ["3", "Actuators"], ["24/7", "Monitoring"], ["100%", "Automated"]].map(([v, l]) => (
            <div key={l} className="stat-item">
              <div className="stat-val">{v}</div>
              <div className="stat-lbl">{l}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="section-title">Contact Us</div>
          {["Full name", "Email address"].map((f) => (
            <div key={f} style={{ marginBottom: 14 }}>
              <label className="inp-label">{f}</label>
              <input className="inp" placeholder={`Enter ${f.toLowerCase()}`} />
            </div>
          ))}
          <div style={{ marginBottom: 14 }}>
            <label className="inp-label">Message</label>
            <textarea className="inp" rows={4} placeholder="Your message..." style={{ resize: "vertical" }} />
          </div>
          <button className="btn-primary">Send Message</button>
        </div>

        <div className="card">
          <div className="section-title">System Info</div>
          {[
            ["Hardware", "ESP32 + DHT22 + LDR + Soil Sensor"],
            ["Database", "Firebase Firestore"],
            ["Authentication", "Firebase Auth"],
            ["Frontend", "React.js + Vite"],
            ["Real-time", "Firestore onSnapshot()"],
            ["Location", "Sri Lanka"],
            ["Crop", "Green Chilli (Capsicum)"],
            ["Version", "1.0.0"],
          ].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #f0f4f1", fontSize: 13 }}>
              <span style={{ color: "#5a7d6a" }}>{k}</span>
              <span style={{ fontWeight: 500, textAlign: "right", maxWidth: "60%" }}>{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
