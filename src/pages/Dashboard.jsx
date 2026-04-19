import { useState, useEffect } from "react";
import { doc, onSnapshot, collection, query, where, orderBy, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../firebase";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const COLORS = {
  temperature: "#e76f51",
  humidity: "#457b9d",
  light: "#e9c46a",
  soilMoisture: "#2d6a4f",
};

function SensorCard({ icon, label, value, unit, color, percent }) {
  return (
    <div className="card card-sm">
      <div className="sensor-icon">{icon}</div>
      <div className="sensor-val">
        {value ?? "--"}
        <span className="sensor-unit"> {unit}</span>
      </div>
      <div className="sensor-label">{label}</div>
      <div className="sensor-bar">
        <div className="sensor-fill" style={{ width: `${Math.min(percent ?? 0, 100)}%`, background: color }} />
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [sensors, setSensors] = useState(null);
  const [online, setOnline] = useState(false);
  const [tab, setTab] = useState("temperature");
  const [period, setPeriod] = useState("daily");
  const [chartData, setChartData] = useState([]);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "sensors", "current"), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setSensors(data);
        const ts = data.timestamp?.toDate();
        setOnline(ts && Date.now() - ts.getTime() < 30000);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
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
        const rows = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.timestamp?.toDate();
          return {
            time: ts
              ? period === "daily"
                ? ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
                : ts.toLocaleDateString([], { month: "short", day: "numeric" })
              : "",
            val: data[tab] ?? 0,
          };
        });
        setChartData(rows);
      } catch (e) {
        setChartData([]);
      }
    };
    fetchHistory();
  }, [tab, period]);

  const color = COLORS[tab];

  return (
    <div>
      <div className="topbar">
        <div>
          <div className="topbar-title">Live Dashboard</div>
          <div className="topbar-sub">Green Chilli Greenhouse — Real-time monitoring</div>
        </div>
        <span className={`badge ${online ? "ok" : "warn"}`}>
          {online ? "● System Online" : "● Offline"}
        </span>
      </div>

      <div className="grid-4">
        <SensorCard icon="🌡️" label="Temperature" unit="°C"
          value={sensors?.temperature} color={COLORS.temperature}
          percent={sensors ? (sensors.temperature / 50) * 100 : 0} />
        <SensorCard icon="💧" label="Humidity" unit="%"
          value={sensors?.humidity} color={COLORS.humidity}
          percent={sensors?.humidity} />
        <SensorCard icon="☀️" label="Light Intensity" unit="lux"
          value={sensors?.light} color={COLORS.light}
          percent={sensors ? (sensors.light / 1000) * 100 : 0} />
        <SensorCard icon="🪴" label="Soil Moisture" unit="%"
          value={sensors?.soilMoisture} color={COLORS.soilMoisture}
          percent={sensors?.soilMoisture} />
      </div>

      <div className="card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <div className="section-title" style={{ margin: 0 }}>Sensor History</div>
          <div className="tab-row" style={{ margin: 0 }}>
            {["daily", "weekly", "monthly"].map((p) => (
              <button key={p} className={`tab-btn ${period === p ? "active" : ""}`} onClick={() => setPeriod(p)}>
                {p.charAt(0).toUpperCase() + p.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="tab-row">
          {[
            { k: "temperature", label: "Temperature" },
            { k: "humidity", label: "Humidity" },
            { k: "light", label: "Light" },
            { k: "soilMoisture", label: "Soil" },
          ].map((s) => (
            <button key={s.k}
              className={`tab-btn ${tab === s.k ? "active" : ""}`}
              style={tab === s.k ? { background: COLORS[s.k], borderColor: COLORS[s.k] } : {}}
              onClick={() => setTab(s.k)}>
              {s.label}
            </button>
          ))}
        </div>

        {chartData.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0", color: "#5a7d6a", fontSize: 14 }}>
            No history data yet. Data will appear once the ESP32 is connected.
          </div>
        ) : (
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 4, right: 4, left: -24, bottom: 0 }}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={color} stopOpacity={0.18} />
                    <stop offset="95%" stopColor={color} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e8f0ea" />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: "#5a7d6a" }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
                <YAxis tick={{ fontSize: 11, fill: "#5a7d6a" }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e0ebe4", fontSize: 13 }} />
                <Area type="monotone" dataKey="val" stroke={color} strokeWidth={2} fill="url(#cg)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
}
