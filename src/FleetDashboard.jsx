import React from "react";
import { AlertCircle, Truck, Clock, MapPin, TrendingDown } from "lucide-react";

const statusColor = (status) => {
  if (status === "AVAILABLE") return "#22c55e";
  if (status === "ON_DUTY") return "#f59e0b";
  if (status === "OFF_DUTY") return "#ef4444";
  return "#64748b";
};

const statusLabel = (status) => {
  if (status === "AVAILABLE") return "Available";
  if (status === "ON_DUTY") return "On Duty";
  if (status === "OFF_DUTY") return "Off Duty";
  return "Unknown";
};

const hosColor = (hours) => {
  if (hours >= 8) return "#22c55e";
  if (hours >= 4) return "#f59e0b";
  return "#ef4444";
};

export default function FleetDashboard({ drivers, tracking, performance }) {
  // Sort drivers by status (available first) then by HOS
  const sortedDrivers = [...drivers]
    .sort((a, b) => {
      // Prioritize available drivers
      const aAvailable = a.basic_info.work_status === "AVAILABLE" ? 0 : 1;
      const bAvailable = b.basic_info.work_status === "AVAILABLE" ? 0 : 1;
      if (aAvailable !== bAvailable) return aAvailable - bAvailable;
      // Then sort by HOS (lowest first to highlight risk)
      return a.hos_remaining_hours - b.hos_remaining_hours;
    });

  // Calculate fleet stats
  const stats = {
    total: drivers.length,
    available: drivers.filter(d => d.basic_info.work_status === "AVAILABLE").length,
    onDuty: drivers.filter(d => d.basic_info.work_status === "ON_DUTY").length,
    offDuty: drivers.filter(d => d.basic_info.work_status === "OFF_DUTY").length,
    lowHOS: drivers.filter(d => d.hos_remaining_hours < 4).length,
    avgDeviation: (drivers.reduce((sum, d) => {
      const perf = performance.find(p => p.driver_id === d.driver_id) || {};
      return sum + (perf.actual_miles > 0 ? (perf.oor_miles / perf.actual_miles) * 100 : 0);
    }, 0) / drivers.length).toFixed(1),
  };

  return (
    <div style={{ padding: 24, background: "#0f172a", minHeight: "100vh", fontFamily: '"IBM Plex Sans", sans-serif' }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, color: "#e2e8f0", marginBottom: 8 }}>Fleet Dashboard</h1>
        <p style={{ fontSize: 14, color: "#94a3b8" }}>Real-time overview of all drivers, availability, and performance</p>
      </div>

      {/* Stats Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}>
        <div style={{ background: "#1e293b", padding: 16, borderRadius: 8, borderLeft: "4px solid #3b82f6" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Total Drivers</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#3b82f6" }}>{stats.total}</div>
        </div>
        <div style={{ background: "#1e293b", padding: 16, borderRadius: 8, borderLeft: "4px solid #22c55e" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Available Now</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#22c55e" }}>{stats.available}</div>
        </div>
        <div style={{ background: "#1e293b", padding: 16, borderRadius: 8, borderLeft: "4px solid #f59e0b" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>On Duty</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#f59e0b" }}>{stats.onDuty}</div>
        </div>
        <div style={{ background: "#1e293b", padding: 16, borderRadius: 8, borderLeft: "4px solid #ef4444" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Low HOS (&lt; 4h)</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#ef4444" }}>{stats.lowHOS}</div>
        </div>
        <div style={{ background: "#1e293b", padding: 16, borderRadius: 8, borderLeft: "4px solid #a78bfa" }}>
          <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Avg Route Deviation</div>
          <div style={{ fontSize: 28, fontWeight: 700, color: "#a78bfa" }}>{stats.avgDeviation}%</div>
        </div>
      </div>

      {/* Driver Grid */}
      <div style={{ background: "#1e293b", borderRadius: 8, overflow: "hidden" }}>
        {/* Table Header */}
        <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr", gap: 16, padding: 16, background: "#0f172a", borderBottom: "1px solid #334155", fontSize: 12, fontWeight: 600, color: "#94a3b8" }}>
          <div>Driver</div>
          <div>Location</div>
          <div>Status</div>
          <div>HOS Remaining</div>
          <div>Vehicle</div>
          <div>Route Deviation</div>
          <div>Actions</div>
        </div>

        {/* Driver Rows */}
        <div>
          {sortedDrivers.map((driver, idx) => {
            const trail = tracking[driver.driver_id]?.trail || [];
            const lastPos = trail[trail.length - 1] || {};
            const perf = performance.find(p => p.driver_id === driver.driver_id) || {};
            const deviation = perf.actual_miles > 0 ? ((perf.oor_miles / perf.actual_miles) * 100).toFixed(1) : "—";
            const isLowHOS = driver.hos_remaining_hours < 4;
            const isUnavailable = driver.basic_info.work_status !== "AVAILABLE";

            return (
              <div
                key={driver.driver_id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr 1fr",
                  gap: 16,
                  padding: 16,
                  borderBottom: "1px solid #334155",
                  alignItems: "center",
                  background: idx % 2 === 0 ? "#1e293b" : "#0f172a",
                  borderLeft: `3px solid ${statusColor(driver.basic_info.work_status)}`,
                  opacity: isUnavailable ? 0.6 : 1,
                }}
              >
                {/* Driver Name */}
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>
                    {driver.basic_info.driver_first_name} {driver.basic_info.driver_last_name}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                    ID: {driver.driver_id}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <div style={{ fontSize: 13, color: "#e2e8f0", display: "flex", gap: 4, alignItems: "center" }}>
                    <MapPin size={12} color="#64748b" />
                    {driver.driver_location.last_known_location}
                  </div>
                </div>

                {/* Status Badge */}
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: statusColor(driver.basic_info.work_status) }} />
                  <span style={{ fontSize: 13, color: statusColor(driver.basic_info.work_status), fontWeight: 500 }}>
                    {statusLabel(driver.basic_info.work_status)}
                  </span>
                </div>

                {/* HOS with warning */}
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600, color: hosColor(driver.hos_remaining_hours) }}>
                    {driver.hos_remaining_hours}h
                  </div>
                  {isLowHOS && (
                    <div style={{ fontSize: 11, color: "#ef4444", marginTop: 2, display: "flex", gap: 4, alignItems: "center" }}>
                      <AlertCircle size={10} />
                      Low hours
                    </div>
                  )}
                </div>

                {/* Vehicle */}
                <div style={{ fontSize: 13, color: "#e2e8f0", display: "flex", gap: 4, alignItems: "center" }}>
                  <Truck size={12} color="#64748b" />
                  {driver.vehicle_assigned?.vehicle_no || "—"}
                </div>

                {/* Route Deviation */}
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: "#e2e8f0" }}>
                    {deviation}%
                  </div>
                  {parseFloat(deviation) > 3 && (
                    <div style={{ fontSize: 11, color: "#f59e0b", marginTop: 2, display: "flex", gap: 4, alignItems: "center" }}>
                      <TrendingDown size={10} />
                      High deviation
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div style={{ display: "flex", gap: 8 }}>
                  {driver.basic_info.work_status === "AVAILABLE" ? (
                    <button
                      style={{
                        padding: "6px 12px",
                        background: "#3b82f6",
                        color: "white",
                        border: "none",
                        borderRadius: 4,
                        fontSize: 12,
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      Assign Load
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: "#64748b" }}>Busy</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Legend */}
      <div style={{ marginTop: 24, padding: 16, background: "#1e293b", borderRadius: 8 }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8", marginBottom: 12 }}>Legend</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, fontSize: 12 }}>
          <div>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#22c55e", marginRight: 8 }} />
              Available
            </div>
          </div>
          <div>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#f59e0b", marginRight: 8 }} />
              On Duty
            </div>
          </div>
          <div>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#ef4444", marginRight: 8 }} />
              Off Duty
            </div>
          </div>
          <div>
            <div style={{ color: "#94a3b8", marginBottom: 4 }}>
              <span style={{ display: "inline-block", width: 8, height: 8, borderRadius: "50%", background: "#ef4444", marginRight: 8 }} />
              HOS &lt; 4h = Risk
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
