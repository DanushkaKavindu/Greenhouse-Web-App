import { useState, useEffect } from "react";
import { collection, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../firebase";

export default function Reports() {
  const [period, setPeriod] = useState("daily");
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const now = new Date();
      let from = new Date();
      if (period === "daily") from.setDate(now.getDate() - 1);
      else if (period === "weekly") from.setDate(now.getDate() - 7);
      else from.setDate(now.getDate() - 30);

      try {
        const q = query(
          collection(db, "sensors", "history", "readings"),
          where("timestamp", ">=", Timestamp.fromDate(from)),
          orderBy("timestamp", "asc")
        );
        const snap = await getDocs(q);
        const data = snap.docs.map((d) => {
          const r = d.data();
          const ts = r.timestamp?.toDate();
          return {
            time: ts ? ts.toLocaleString() : "—",
            temp: r.temperature ?? "—",
            humidity: r.humidity ?? "—",
            light: r.light ?? "—",
            soil: r.soilMoisture ?? "—",
          };
        });
        setRows(data);
      } catch (e) {
        setRows([]);
      }
      setLoading(false);
    };
    fetchData();
  }, [period]);

  const avg = (key) => {
    const nums = rows.filter((r) => typeof r[key] === "number").map((r) => r[key]);
    if (nums.length === 0) return "—";
    return (nums.reduce((a, b) => a + b, 0) / nums.length).toFixed(1);
  };

  const exportCSV = () => {
    if (rows.length === 0) return alert("No data available to export.");
    const header = "Time,Temperature(°C),Humidity(%),Light(lux),Soil Moisture(%)";
    const body = rows.map((r) => `${r.time},${r.temp},${r.humidity},${r.light},${r.soil}`).join("\n");
    const blob = new Blob([header + "\n" + body], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `greenhouse_${period}_report.csv`;
    a.click();
  };

  const exportPDF = () => {
    if (rows.length === 0) return alert("No data available to export.");
    const w = window.open("", "_blank");
    w.document.write(`<html><head><title>Greenhouse ${period} Report</title>
    <style>
      body{font-family:sans-serif;padding:32px;color:#1a2e1f}
      h1{color:#2d6a4f;font-size:22px}
      table{width:100%;border-collapse:collapse;margin-top:20px;font-size:13px}
      th{background:#2d6a4f;color:white;padding:10px 14px;text-align:left}
      td{padding:9px 14px;border-bottom:1px solid #e0ebe4}
      tr:nth-child(even) td{background:#f5faf6}
      .summary{display:flex;gap:20px;margin:20px 0;flex-wrap:wrap}
      .s-card{background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:14px 20px}
      .s-val{font-size:22px;font-weight:700;color:#2d6a4f}
      .s-lbl{font-size:12px;color:#5a7d6a}
    </style></head><body>
    <h1>🌿 Greenhouse ${period.charAt(0).toUpperCase() + period.slice(1)} Report</h1>
    <p style="color:#5a7d6a;font-size:13px">Generated: ${new Date().toLocaleString()}</p>
    <div class="summary">
      <div class="s-card"><div class="s-val">${avg("temp")}°C</div><div class="s-lbl">Avg Temperature</div></div>
      <div class="s-card"><div class="s-val">${avg("humidity")}%</div><div class="s-lbl">Avg Humidity</div></div>
      <div class="s-card"><div class="s-val">${avg("light")} lux</div><div class="s-lbl">Avg Light</div></div>
      <div class="s-card"><div class="s-val">${avg("soil")}%</div><div class="s-lbl">Avg Soil Moisture</div></div>
    </div>
    <table><thead><tr>
      <th>Time</th><th>Temp (°C)</th><th>Humidity (%)</th><th>Light (lux)</th><th>Soil (%)</th>
    </tr></thead><tbody>
    ${rows.map((r) => `<tr><td>${r.time}</td><td>${r.temp}</td><td>${r.humidity}</td><td>${r.light}</td><td>${r.soil}</td></tr>`).join("")}
    </tbody></table></body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  const summaryCards = [
    { label: "Avg Temperature", val: `${avg("temp")}°C`, icon: "🌡️", bg: "#fff0ec" },
    { label: "Avg Humidity", val: `${avg("humidity")}%`, icon: "💧", bg: "#eaf4fc" },
    { label: "Avg Light", val: `${avg("light")} lux`, icon: "☀️", bg: "#fffbeb" },
    { label: "Avg Soil Moisture", val: `${avg("soil")}%`, icon: "🪴", bg: "#f0fdf4" },
  ];

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Reports & Export</div>
          <div className="topbar-sub">View averages and download your data</div>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="export-btn" onClick={exportCSV}>📥 Export CSV</button>
          <button className="export-btn pdf" onClick={exportPDF}>🖨️ Export PDF</button>
        </div>
      </div>

      <div className="grid-4" style={{ marginBottom: 20 }}>
        {summaryCards.map((s) => (
          <div key={s.label} className="card card-sm" style={{ background: s.bg }}>
            <div style={{ fontSize: 20, marginBottom: 6 }}>{s.icon}</div>
            <div style={{ fontSize: 22, fontWeight: 600, fontFamily: "monospace" }}>{s.val}</div>
            <div style={{ fontSize: 12, color: "#5a7d6a", marginTop: 2 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div className="section-title" style={{ margin: 0 }}>
            Data Table {rows.length > 0 && <span style={{ fontSize: 12, color: "#5a7d6a", fontWeight: 400 }}>({rows.length} records)</span>}
          </div>
          <div className="tab-row" style={{ margin: 0 }}>
            {["daily", "weekly", "monthly"].map((p) => (
              <button key={p} className={`tab-btn ${period === p ? "active" : ""}`} onClick={() => setPeriod(p)}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#5a7d6a" }}>Loading...</div>
        ) : rows.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#5a7d6a", fontSize: 14 }}>
            No data available. Data will appear once the ESP32 is connected.
          </div>
        ) : (
          <div style={{ overflowX: "auto", maxHeight: 360, overflowY: "auto" }}>
            <table className="report-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Temp (°C)</th>
                  <th>Humidity (%)</th>
                  <th>Light (lux)</th>
                  <th>Soil (%)</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    <td style={{ fontSize: 12 }}>{r.time}</td>
                    <td style={{ color: "#e76f51", fontWeight: 500 }}>{r.temp}</td>
                    <td style={{ color: "#457b9d", fontWeight: 500 }}>{r.humidity}</td>
                    <td>{r.light}</td>
                    <td style={{ color: "#2d6a4f", fontWeight: 500 }}>{r.soil}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
