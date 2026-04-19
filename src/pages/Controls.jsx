import { useState, useEffect } from "react";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { db } from "../firebase";

function Toggle({ checked, onChange }) {
  return (
    <label className="toggle">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="slider-t" />
    </label>
  );
}

export default function Controls() {
  const [controls, setControlsState] = useState({
    fanStatus: false,
    pumpStatus: false,
    lightStatus: false,
    autoMode: true,
  });
  const [sensors, setSensors] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub1 = onSnapshot(doc(db, "controls", "current"), (snap) => {
      if (snap.exists()) setControlsState(snap.data());
    });
    const unsub2 = onSnapshot(doc(db, "sensors", "current"), (snap) => {
      if (snap.exists()) setSensors(snap.data());
    });
    return () => { unsub1(); unsub2(); };
  }, []);

  const updateControl = async (field, value) => {
    setSaving(true);
    try {
      await setDoc(doc(db, "controls", "current"), { [field]: value }, { merge: true });
    } catch (e) {
      alert("Update failed. Please check your internet connection.");
    }
    setSaving(false);
  };

  const items = [
    { key: "fanStatus", icon: "🌀", label: "Cooling Fan", bg: "#e0f2fe",
      reason: sensors ? `Temperature: ${sensors.temperature}°C` : "Loading..." },
    { key: "pumpStatus", icon: "💦", label: "Water Pump", bg: "#e0f7fa",
      reason: sensors ? `Soil Moisture: ${sensors.soilMoisture}%` : "Loading..." },
    { key: "lightStatus", icon: "💡", label: "Grow Light", bg: "#fffde7",
      reason: sensors ? `Light: ${sensors.light} lux` : "Loading..." },
  ];

  const autoRules = [
    { cond: "Temperature > 32°C", action: "Fan ON", active: sensors?.temperature > 32 },
    { cond: "Temperature < 25°C", action: "Fan OFF", active: sensors?.temperature < 25 },
    { cond: "Soil moisture < 40%", action: "Pump ON", active: sensors?.soilMoisture < 40 },
    { cond: "Soil moisture > 70%", action: "Pump OFF", active: sensors?.soilMoisture > 70 },
    { cond: "Light < 200 lux", action: "Grow light ON", active: sensors?.light < 200 },
  ];

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Device Controls</div>
          <div className="topbar-sub">Manual and automatic control of actuators</div>
        </div>
        {saving && <span className="badge warn">Saving...</span>}
      </div>

      <div className="grid-2">
        <div className="card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
            <div className="section-title" style={{ margin: 0 }}>Actuator Controls</div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, color: "#5a7d6a" }}>Auto Mode</span>
              <Toggle checked={controls.autoMode} onChange={(v) => updateControl("autoMode", v)} />
            </div>
          </div>

          {controls.autoMode && (
            <div style={{ background: "#f0fdf4", borderRadius: 10, padding: "10px 14px", marginBottom: 16, fontSize: 12, color: "#15803d" }}>
              ⚡ Auto mode is active — ESP32 controls devices automatically
            </div>
          )}

          {items.map((item) => (
            <div key={item.key} className="ctrl-row">
              <div className="ctrl-info">
                <div className="ctrl-icon" style={{ background: item.bg }}>{item.icon}</div>
                <div>
                  <div className="ctrl-name">{item.label}</div>
                  <div className="ctrl-status">{item.reason}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span className={`auto-chip ${controls[item.key] ? "on" : "off"}`}>
                  <span className={`dot ${controls[item.key] ? "on" : "off"}`} />
                  {controls[item.key] ? "ON" : "OFF"}
                </span>
                <Toggle
                  checked={controls[item.key]}
                  onChange={(v) => { if (!controls.autoMode) updateControl(item.key, v); }}
                />
              </div>
            </div>
          ))}

          {controls.autoMode && (
            <div style={{ marginTop: 12, fontSize: 12, color: "#5a7d6a", textAlign: "center" }}>
              Manual toggles are disabled in auto mode
            </div>
          )}
        </div>

        <div className="card">
          <div className="section-title">Automation Rules</div>
          {autoRules.map((r, i) => (
            <div key={i} style={{
              display: "flex", alignItems: "center", justifyContent: "space-between",
              padding: "10px 0", borderBottom: i < autoRules.length - 1 ? "1px solid #f0f4f1" : "none"
            }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>If {r.cond}</div>
                <div style={{ fontSize: 12, color: "#5a7d6a" }}>→ {r.action}</div>
              </div>
              <span className={`auto-chip ${r.active ? "on" : "off"}`} style={{ fontSize: 11 }}>
                <span className={`dot ${r.active ? "on" : "off"}`} />
                {r.active ? "Active" : "Idle"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
