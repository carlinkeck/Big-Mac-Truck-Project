import { useState, useMemo, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  LineChart, Line, CartesianGrid, Legend, PieChart, Pie,
} from "recharts";
import {
  Truck, MapPin, Clock, TrendingUp, AlertTriangle, CheckCircle,
  Navigation, DollarSign, Activity, Zap, ChevronRight, X, RotateCcw,
  Fuel, Gauge,
} from "lucide-react";
import {
  MOCK_DRIVERS, MOCK_VEHICLES, MOCK_PERFORMANCE, MOCK_TRACKING,
  ROUTING_PROFILES, scoreDriversForLoad, haversine,
  getCostByDriver, getCostByRoute, getCostByLoad,
  getFleetFuelSummary,
} from "./mockData";
import DispatchMap from "./DispatchMap";
import DispatchOptimizer from "./DispatchOptimizer";

// ── Preset loads dispatcher can select ────────────────────────────────────────
const PRESET_LOADS = [
  { id: "L-001", origin: "Miami, FL", originLat: 25.7617, originLng: -80.1918, destination: "Chicago, IL", destLat: 41.8781, destLng: -87.6298, miles: 1357, rate: 4150, commodity: "Electronics", equipment: "Dry Van", pickupDate: new Date(2026, 3, 19, 8, 0).getTime(), deliveryDate: new Date(2026, 3, 21, 16, 0).getTime() },
  { id: "L-002", origin: "Houston, TX", originLat: 29.7604, originLng: -95.3698, destination: "Boston, MA", destLat: 42.3601, destLng: -71.0589, miles: 1627, rate: 4950, commodity: "Machinery", equipment: "Flatbed", pickupDate: new Date(2026, 3, 19, 10, 0).getTime(), deliveryDate: new Date(2026, 3, 22, 14, 0).getTime() },
  { id: "L-003", origin: "San Diego, CA", originLat: 32.7157, originLng: -117.1611, destination: "Denver, CO", destLat: 39.7392, destLng: -104.9903, miles: 1057, rate: 3200, commodity: "Frozen Food", equipment: "Reefer", pickupDate: new Date(2026, 3, 20, 7, 0).getTime(), deliveryDate: new Date(2026, 3, 22, 9, 0).getTime() },
  { id: "L-004", origin: "Nashville, TN", originLat: 36.1627, originLng: -86.7816, destination: "New York, NY", destLat: 40.7128, destLng: -74.0060, miles: 765, rate: 2350, commodity: "Textiles", equipment: "Dry Van", pickupDate: new Date(2026, 3, 18, 14, 0).getTime(), deliveryDate: new Date(2026, 3, 19, 20, 0).getTime() },
  { id: "L-005", origin: "Phoenix, AZ", originLat: 33.4484, originLng: -112.0740, destination: "Minneapolis, MN", destLat: 44.9778, destLng: -93.2650, miles: 1803, rate: 5500, commodity: "Auto Parts", equipment: "Dry Van", pickupDate: new Date(2026, 3, 20, 6, 0).getTime(), deliveryDate: new Date(2026, 3, 23, 12, 0).getTime() },
  { id: "L-006", origin: "Tampa, FL", originLat: 27.9506, originLng: -82.4572, destination: "Washington, DC", destLat: 38.9072, destLng: -77.0369, miles: 833, rate: 2550, commodity: "Beverages", equipment: "Refrigerated", pickupDate: new Date(2026, 3, 19, 12, 0).getTime(), deliveryDate: new Date(2026, 3, 20, 10, 0).getTime() },
  { id: "L-007", origin: "Austin, TX", originLat: 30.2672, originLng: -97.7431, destination: "Seattle, WA", destLat: 47.6062, destLng: -122.3321, miles: 2330, rate: 7100, commodity: "Tech Equipment", equipment: "Dry Van", pickupDate: new Date(2026, 3, 21, 9, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 18, 0).getTime() },
  { id: "L-008", origin: "San Antonio, TX", originLat: 29.4241, originLng: -98.4936, destination: "Baltimore, MD", destLat: 39.2904, destLng: -76.6122, miles: 1359, rate: 4150, commodity: "Chemicals", equipment: "Tanker", pickupDate: new Date(2026, 3, 19, 6, 0).getTime(), deliveryDate: new Date(2026, 3, 21, 14, 0).getTime() },
  { id: "L-009", origin: "Raleigh, NC", originLat: 35.7796, originLng: -78.6382, destination: "Los Angeles, CA", destLat: 34.0522, destLng: -118.2437, miles: 2349, rate: 7150, commodity: "Household Goods", equipment: "Dry Van", pickupDate: new Date(2026, 3, 20, 8, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 16, 0).getTime() },
  { id: "L-010", origin: "Albuquerque, NM", originLat: 35.0844, originLng: -106.6504, destination: "Portland, OR", destLat: 45.5152, destLng: -122.6784, miles: 1650, rate: 5000, commodity: "Produce", equipment: "Reefer", pickupDate: new Date(2026, 3, 19, 14, 0).getTime(), deliveryDate: new Date(2026, 3, 22, 10, 0).getTime() },
  { id: "L-011", origin: "Arlington, TX", originLat: 32.7355, originLng: -96.9753, destination: "Boston, MA", destLat: 42.3601, destLng: -71.0589, miles: 1658, rate: 5050, commodity: "Furniture", equipment: "Flatbed", pickupDate: new Date(2026, 3, 18, 16, 0).getTime(), deliveryDate: new Date(2026, 3, 21, 12, 0).getTime() },
  { id: "L-012", origin: "Fort Worth, TX", originLat: 32.7555, originLng: -97.3308, destination: "Salt Lake City, UT", destLat: 40.7608, destLng: -111.8910, miles: 1417, rate: 4300, commodity: "Raw Materials", equipment: "Dry Van", pickupDate: new Date(2026, 3, 20, 10, 0).getTime(), deliveryDate: new Date(2026, 3, 22, 18, 0).getTime() },
  { id: "L-013", origin: "Columbus, OH", originLat: 39.9612, originLng: -82.9988, destination: "Las Vegas, NV", destLat: 36.1699, destLng: -115.1398, miles: 2100, rate: 6400, commodity: "Gaming Equipment", equipment: "Flatbed", pickupDate: new Date(2026, 3, 21, 7, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 14, 0).getTime() },
  { id: "L-014", origin: "Milwaukee, WI", originLat: 43.0389, originLng: -87.9065, destination: "Miami, FL", destLat: 25.7617, destLng: -80.1918, miles: 1370, rate: 4200, commodity: "Perishables", equipment: "Refrigerated", pickupDate: new Date(2026, 3, 19, 11, 0).getTime(), deliveryDate: new Date(2026, 3, 21, 18, 0).getTime() },
  { id: "L-015", origin: "Portland, ME", originLat: 43.6629, originLng: -70.2553, destination: "Houston, TX", destLat: 29.7604, destLng: -95.3698, miles: 1986, rate: 6050, commodity: "Construction Materials", equipment: "Flatbed", pickupDate: new Date(2026, 3, 20, 9, 0).getTime(), deliveryDate: new Date(2026, 3, 23, 16, 0).getTime() },
  { id: "L-016", origin: "Tucson, AZ", originLat: 32.2226, originLng: -110.9747, destination: "Chicago, IL", destLat: 41.8781, destLng: -87.6298, miles: 1705, rate: 5200, commodity: "Agricultural Products", equipment: "Dry Van", pickupDate: new Date(2026, 3, 21, 8, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 12, 0).getTime() },
  { id: "L-017", origin: "Long Beach, CA", originLat: 33.7701, originLng: -118.1937, destination: "Philadelphia, PA", destLat: 39.9526, destLng: -75.1652, miles: 2790, rate: 8500, commodity: "Port Equipment", equipment: "Flatbed", pickupDate: new Date(2026, 3, 19, 7, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 20, 0).getTime() },
  { id: "L-018", origin: "El Paso, TX", originLat: 31.7619, originLng: -106.4850, destination: "New York, NY", destLat: 40.7128, destLng: -74.0060, miles: 2062, rate: 6300, commodity: "Electronics", equipment: "Dry Van", pickupDate: new Date(2026, 3, 20, 12, 0).getTime(), deliveryDate: new Date(2026, 3, 24, 10, 0).getTime() },
  { id: "L-019", origin: "Sacramento, CA", originLat: 38.5816, originLng: -121.4944, destination: "Atlanta, GA", destLat: 33.7490, destLng: -84.3880, miles: 2370, rate: 7200, commodity: "Fresh Produce", equipment: "Reefer", pickupDate: new Date(2026, 3, 21, 10, 0).getTime(), deliveryDate: new Date(2026, 3, 25, 14, 0).getTime() },
  { id: "L-020", origin: "Memphis, TN", originLat: 35.1495, originLng: -90.0490, destination: "San Francisco, CA", destLat: 37.7749, destLng: -122.4194, miles: 2109, rate: 6450, commodity: "Seafood", equipment: "Reefer", pickupDate: new Date(2026, 3, 18, 10, 0).getTime(), deliveryDate: new Date(2026, 3, 21, 20, 0).getTime() },
];

const formatDateISO = (ts) => new Date(ts).toISOString().slice(0, 10);
const optimizerPriority = (load) => {
  const level = getUrgencyLevel(load.pickupDate).level;
  return level === "CRITICAL" ? "High" : level === "URGENT" ? "Medium" : "Low";
};

// ── Helpers ───────────────────────────────────────────────────────────────────
const statusColor = (s) => ({ AVAILABLE: "#22c55e", IN_TRANSIT: "#f59e0b", INACTIVE: "#6b7280" }[s] || "#6b7280");
const statusLabel = (s) => ({ AVAILABLE: "Available", IN_TRANSIT: "In Transit", INACTIVE: "Inactive" }[s] || s);
const fmtMiles = (n) => `${n.toLocaleString()} mi`;
const fmtHours = (h) => `${h}h HOS`;
const initials = (d) => `${d.basic_info.driver_first_name[0]}${d.basic_info.driver_last_name[0]}`;
const fullName = (d) => `${d.basic_info.driver_first_name} ${d.basic_info.driver_last_name}`;
const vehicleFor = (driverId) => MOCK_VEHICLES.find(v => v.assignments_drivers?.driver_ids?.includes(driverId));
const profileFor = (profileId) => ROUTING_PROFILES.find(r => r.id === profileId);

// ── AI Rank Badge ─────────────────────────────────────────────────────────────
const RankBadge = ({ rank }) => {
  const colors = ["#f59e0b", "#94a3b8", "#cd7c3c"];
  const labels = ["BEST FIT", "2ND", "3RD"];
  if (rank > 3) return null;
  return (
    <span style={{ background: colors[rank-1], color: rank === 1 ? "#000" : "#fff", fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, letterSpacing: ".05em" }}>
      {labels[rank-1]}
    </span>
  );
};

// ── Driver Avatar ─────────────────────────────────────────────────────────────
const Avatar = ({ driver, size = 40 }) => (
  <div style={{ width: size, height: size, borderRadius: "50%", background: "#1e40af", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.35, flexShrink: 0 }}>
    {initials(driver)}
  </div>
);

// ── Score Bar ─────────────────────────────────────────────────────────────────
const ScoreBar = ({ label, value, max, color = "#3b82f6", suffix = "" }) => (
  <div style={{ marginBottom: 8 }}>
    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 3, color: "#94a3b8" }}>
      <span>{label}</span><span style={{ color: "#e2e8f0" }}>{value}{suffix}</span>
    </div>
    <div style={{ background: "#1e293b", borderRadius: 4, height: 6 }}>
      <div style={{ background: color, borderRadius: 4, height: 6, width: `${Math.min(100, (value/max)*100)}%`, transition: "width .4s ease" }} />
    </div>
  </div>
);

// ── Deadline Helpers ──────────────────────────────────────────────────────────
const getUrgencyLevel = (pickupTime) => {
  const now = new Date(2026, 3, 18, 14, 0).getTime(); // April 18, 2026 2:00 PM
  const hoursUntilPickup = (pickupTime - now) / (1000 * 60 * 60);
  if (hoursUntilPickup < 12) return { level: "CRITICAL", color: "#ef4444", label: "� Hot Load" };
  if (hoursUntilPickup < 24) return { level: "URGENT", color: "#f97316", label: "📍 ASAP" };
  if (hoursUntilPickup < 48) return { level: "HIGH", color: "#eab308", label: "⏰ Soon" };
  return { level: "NORMAL", color: "#22c55e", label: "📅 Standard" };
};

const fmtDeadline = (ts) => new Date(ts).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("dispatch");
  const [selectedLoad, setSelectedLoad] = useState(PRESET_LOADS[0]);
  const [assignedLoads, setAssignedLoads] = useState({});   // driverId → [loadId]
  const [assignConfirm, setAssignConfirm] = useState(null); // { driver, load }
  const [justAssigned, setJustAssigned] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState("");
  const [osrmLoadMiles, setOsrmLoadMiles] = useState(null); // OSRM distance for load
  const [costAnalysisView, setCostAnalysisView] = useState("driver"); // "driver" | "route" | "load"

  const optimizerDrivers = useMemo(() => MOCK_DRIVERS.map((driver) => ({
    id: `D${driver.driver_id}`,
    name: `${driver.basic_info.driver_first_name} ${driver.basic_info.driver_last_name}`,
    truckNo: vehicleFor(driver.driver_id)?.vehicle_no || `TRK-${driver.driver_id}`,
    city: driver.driver_location.last_known_location,
    lat: driver.driver_location.latitude,
    lon: driver.driver_location.longitude,
    startDate: "2026-04-18",
    endDate: "2026-04-23",
    status: (assignedLoads[driver.driver_id]?.length || 0) > 0 ? "unavailable" : (driver.basic_info.work_status === "AVAILABLE" ? "available" : "unavailable"),
    equipmentType: "semi_truck_trailer",
  })), [assignedLoads]);

  const optimizerOrders = useMemo(() => {
    const assignedOrderIds = Object.values(assignedLoads).flat();
    return PRESET_LOADS.map((load) => ({
      id: load.id,
      pickupCity: load.origin,
      pickupLat: load.originLat,
      pickupLon: load.originLng,
      dropoffCity: load.destination,
      dropoffLat: load.destLat,
      dropoffLon: load.destLng,
      revenue: load.rate,
      pickupDate: formatDateISO(load.pickupDate),
      dropoffDate: formatDateISO(load.deliveryDate),
      priority: optimizerPriority(load),
      status: assignedOrderIds.includes(load.id) ? "Assigned" : "Open",
    }));
  }, [assignedLoads]);

  // Score drivers for selected load
  const ranked = useMemo(
    () => scoreDriversForLoad(selectedLoad.originLat, selectedLoad.originLng, 4, osrmLoadMiles),
    [selectedLoad, osrmLoadMiles]
  );

  // Cost intelligence data
  const costData = MOCK_PERFORMANCE.map(p => {
    const driver = MOCK_DRIVERS.find(d => d.driver_id === p.driver_id);
    const deviation = p.actual_miles > 0 ? ((p.oor_miles / p.actual_miles) * 100) : 0;
    const excessMiles = p.actual_miles - p.schedule_miles;
    const costPerMile = (p.actual_miles > 0 ? (2.8 + (p.oor_miles * 0.05)).toFixed(2) : 0);
    return {
      name: driver ? `${driver.basic_info.driver_first_name[0]}. ${driver.basic_info.driver_last_name}` : `#${p.driver_id}`,
      driver_id: p.driver_id,
      deviation: parseFloat(deviation.toFixed(1)),
      excessMiles,
      costPerMile: parseFloat(costPerMile),
      schedMiles: p.schedule_miles,
      actualMiles: p.actual_miles,
      oorMiles: p.oor_miles,
      schedTime: p.schedule_time,
      actualTime: p.actual_time,
    };
  });

  const fleetAvgDeviation = (costData.reduce((s, d) => s + d.deviation, 0) / costData.length).toFixed(1);
  const fleetAvgCPM = (costData.reduce((s, d) => s + d.costPerMile, 0) / costData.length).toFixed(2);
  const totalExcessMiles = costData.reduce((s, d) => s + Math.max(0, d.excessMiles), 0).toLocaleString();
  const worstDriver = [...costData].sort((a, b) => b.deviation - a.deviation)[0];

  // Cost analysis by dimension
  const costByDriver = useMemo(() => getCostByDriver(MOCK_DRIVERS), []);
  const costByRoute = useMemo(() => getCostByRoute(MOCK_DRIVERS), []);
  const costByLoad = useMemo(() => getCostByLoad(PRESET_LOADS, MOCK_DRIVERS), []);

  // ── Fleet fuel economics (per-driver, per-model, per-corridor) ─────────────
  const fuelSummary = useMemo(() => getFleetFuelSummary(), []);

  // ── Fleet-level cost driver attribution (% of total cost by factor) ──
  const fleetCostAttribution = useMemo(() => {
    let base = 0, fuel = 0, deadhead = 0, rest = 0, route = 0;
    for (const d of costByDriver) {
      base     += parseFloat(d.baseCost);
      fuel     += parseFloat(d.fuelCost || 0);
      deadhead += parseFloat(d.deadheadCost);
      rest     += parseFloat(d.restCost);
      route    += parseFloat(d.routeCost);
    }
    const total = base + fuel + deadhead + rest + route;
    return [
      { name: "Base (pay + maint + ins)", value: base,     color: "#22c55e", key: "base" },
      { name: "Fuel",                     value: fuel,     color: "#fb923c", key: "fuel" },
      { name: "Deadhead",                 value: deadhead, color: "#f59e0b", key: "deadhead" },
      { name: "Rest stops",               value: rest,     color: "#ef4444", key: "rest" },
      { name: "Route deviation",          value: route,    color: "#a78bfa", key: "route" },
    ].map(x => ({ ...x, pct: total > 0 ? +(x.value/total*100).toFixed(1) : 0 }));
  }, [costByDriver]);

  // ── Per-row dominant *excess* cost driver (ignores base; flags the biggest penalty) ──
  const dominantExcess = (row) => {
    const parts = [
      { key: "deadhead", label: "Deadhead",   value: parseFloat(row.deadheadCost || 0), color: "#f59e0b" },
      { key: "rest",     label: "Rest stops", value: parseFloat(row.restCost     || 0), color: "#ef4444" },
      { key: "route",    label: "Routing",    value: parseFloat(row.routeCost    || 0), color: "#a78bfa" },
    ];
    return parts.sort((a, b) => b.value - a.value)[0];
  };

  // ── Top cost driver per dimension (largest excess penalty across the set) ──
  const topDriverByDim = useMemo(() => {
    const worst = (arr, label) => {
      let best = null;
      for (const r of arr) {
        const d = dominantExcess(r);
        if (!best || d.value > best.value) best = { ...d, rowLabel: label(r) };
      }
      return best;
    };
    return {
      driver: worst(costByDriver, r => r.name),
      route:  worst(costByRoute,  r => r.corridor),
      load:   worst(costByLoad,   r => `${r.loadId} (${r.bestDriver})`),
    };
  }, [costByDriver, costByRoute, costByLoad]);

  const handleAssign = (driver) => setAssignConfirm({ driver, load: selectedLoad });

  const confirmAssign = () => {
    if (!assignConfirm) return;
    setAssignedLoads(prev => ({
      ...prev,
      [assignConfirm.driver.driver_id]: [
        ...(prev[assignConfirm.driver.driver_id] || []),
        assignConfirm.load.id,
      ],
    }));
    setJustAssigned(assignConfirm);
    setAssignConfirm(null);
    setTimeout(() => setJustAssigned(null), 4000);
  };

  const handlePlanGenerated = (assignments) => {
    const newAssignedLoads = {};
    assignments.forEach(assignment => {
      // Extract numeric driver ID from "D1001" format
      const driverId = parseInt(assignment.driverId.substring(1));
      newAssignedLoads[driverId] = [
        ...(newAssignedLoads[driverId] || []),
        assignment.orderId,
      ];
    });
    setAssignedLoads(newAssignedLoads);
  };

  // Simulated AI insight generator
  const generateAIInsight = () => {
    setAiLoading(true);
    setAiInsight("");
    setTimeout(() => {
      const top = ranked[0];
      const second = ranked[1];
      setAiInsight(
        `Recommended: ${fullName(top)} — ${fmtMiles(top.deadhead)} deadhead from ${top.driver_location.last_known_location}, ` +
        `${top.hos_remaining_hours}h HOS remaining, route deviation rate ${top.deviation}%. ` +
        `${fullName(second)} is ${fmtMiles(second.deadhead - top.deadhead)} further away but has more HOS (${second.hos_remaining_hours}h). ` +
        `Assigning to ${fullName(top)} minimizes deadhead cost by ~$${Math.round((second.deadhead - top.deadhead) * 0.18 * top.perf?.actual_miles / (top.perf?.actual_miles || 1) * 10)} on this lane.`
      );
      setAiLoading(false);
    }, 1400);
  };

  const S = styles;

  return (
    <div style={S.root}>
      {/* ── Header ── */}
      <header style={S.header}>
        <div style={S.headerInner}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={S.logo}><Truck size={20} color="#fff" /></div>
            <div>
              <div style={S.logoTitle}>FleetOS</div>
              <div style={S.logoSub}>Titan Logistics · 20 drivers</div>
            </div>
          </div>
          <div style={S.tabs}>
            {[["dispatch", "Smart Dispatch"], ["cost", "Cost Intelligence"], ["optimizer", "Dispatch Optimizer"]].map(([key, label]) => (
              <button key={key} onClick={() => setTab(key)} style={{ ...S.tabBtn, ...(tab === key ? S.tabBtnActive : {}) }}>
                {label}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 12, color: "#64748b", textAlign: "right" }}>
            <div style={{ color: "#22c55e", fontWeight: 600 }}>● Mock Mode</div>
            <div>Swap for real JWT token</div>
          </div>
        </div>
      </header>

      <main style={S.main}>
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* DISPATCH TAB                                                        */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {tab === "dispatch" && (
          <div>
            {/* Map section */}
            <div style={{ marginBottom: 16 }}>
              <DispatchMap drivers={MOCK_DRIVERS} selectedLoad={selectedLoad} rankedDrivers={ranked} onTripInfoUpdate={(miles) => setOsrmLoadMiles(miles)} />
            </div>

            {/* Load selector and driver rankings */}
            <div style={S.grid2col}>
            {/* Left — load selector + AI */}
            <div>
              <div style={S.card}>
                <div style={S.cardTitle}><Zap size={15} style={{ marginRight: 6, color: "#f59e0b" }} />Incoming Load</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                  {PRESET_LOADS.map(load => {
                    const urgency = getUrgencyLevel(load.pickupDate);
                    const isActive = selectedLoad.id === load.id;
                    return (
                    <button
                      key={load.id}
                      onClick={() => { setSelectedLoad(load); setAiInsight(""); }}
                      style={{ 
                        ...S.loadCard, 
                        ...(isActive ? S.loadCardActive : {}), 
                        ...(isActive ? {} : { borderLeft: `3px solid ${urgency.color}` })
                      }}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <span style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 14 }}>{load.id} · {urgency.label}</span>
                        <span style={S.badge}>{load.equipment}</span>
                      </div>
                      <div style={{ display: "flex", gap: 6, alignItems: "center", fontSize: 12, color: "#94a3b8", marginTop: 4 }}>
                        <MapPin size={11} />{load.origin}
                        <ChevronRight size={11} />
                        {load.destination}
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginTop: 4, color: "#64748b" }}>
                        <span>Pick: {fmtDeadline(load.pickupDate)} → Del: {fmtDeadline(load.deliveryDate)}</span>
                      </div>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginTop: 4 }}>
                        <span style={{ color: "#64748b" }}>{fmtMiles(load.miles)} · {load.commodity}</span>
                        <span style={{ color: "#22c55e", fontWeight: 600 }}>{"$"}{load.rate.toLocaleString()}</span>
                      </div>
                    </button>
                  );
                  })}
                </div>
              </div>

              {/* AI insight box */}
              <div style={{ ...S.card, marginTop: 16 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={S.cardTitle}><Activity size={15} style={{ marginRight: 6, color: "#a78bfa" }} />AI Dispatch Insight</div>
                  <button onClick={generateAIInsight} style={S.btnSm} disabled={aiLoading}>
                    {aiLoading ? "Analyzing…" : "Analyze ↗"}
                  </button>
                </div>
                {aiInsight
                  ? <p style={{ fontSize: 13, color: "#cbd5e1", lineHeight: 1.6, margin: 0 }}>{aiInsight}</p>
                  : <p style={{ fontSize: 12, color: "#475569", margin: 0 }}>Click Analyze to get AI recommendation for the selected load.</p>
                }
              </div>
            </div>

            {/* Right — ranked driver list */}
            <div>
              <div style={S.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                  <div style={S.cardTitle}><Navigation size={15} style={{ marginRight: 6, color: "#38bdf8" }} />Driver Rankings · {selectedLoad.origin}</div>
                  <span style={{ fontSize: 12, color: "#475569" }}>{ranked.length} available</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {ranked.map((driver, i) => {
                    const vehicle = vehicleFor(driver.driver_id);
                    const isAssigned = (assignedLoads[driver.driver_id]?.length || 0) > 0;
                    const urgency = getUrgencyLevel(selectedLoad.pickupDate);
                    
                    // Use OSRM load miles if available
                    const loadMiles = osrmLoadMiles || selectedLoad.miles;
                    const totalMiles = driver.deadhead + loadMiles;
                    const drivingTimeNeeded = totalMiles / 50; // hours at 50 mph avg
                    const availableHOS = driver.hos_remaining_hours;
                    
                    let totalTimeHours = drivingTimeNeeded;
                    let restTimeHours = 0;
                    let restReason = "";
                    
                    if (availableHOS < drivingTimeNeeded) {
                      restTimeHours = 10; // Federal mandatory rest
                      const drivingBeforeRest = availableHOS;
                      const remainingMiles = totalMiles - (drivingBeforeRest * 50);
                      const remainingDrivingTime = remainingMiles / 50;
                      totalTimeHours = drivingBeforeRest + restTimeHours + remainingDrivingTime;
                      restReason = `runs out after ${drivingBeforeRest.toFixed(1)}h`;
                    }
                    
                    const hasEnoughHOS = availableHOS >= drivingTimeNeeded;
                    const deadlineFeasible = hasEnoughHOS ? "✓ Can make deadline" : "⚠ Requires rest stop";
                    
                    return (
                      <div key={driver.driver_id} style={{ ...S.driverRow, ...(i === 0 ? S.driverRowTop : {}), borderLeft: `2px solid ${urgency.color}` }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                            <Avatar driver={driver} />
                            <div>
                              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                                <span style={{ fontWeight: 600, color: "#e2e8f0", fontSize: 14 }}>{fullName(driver)}</span>
                                <RankBadge rank={i + 1} />
                              </div>
                              <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>
                                {vehicle?.vehicle_no} · {vehicle?.vehicle_make} {vehicle?.vehicle_model}
                              </div>
                            </div>
                          </div>
                          <div style={{ textAlign: "right" }}>
                            <div style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "flex-end" }}>
                              <div style={{ width: 7, height: 7, borderRadius: "50%", background: statusColor(driver.basic_info.work_status) }} />
                              <span style={{ fontSize: 12, color: "#94a3b8" }}>{statusLabel(driver.basic_info.work_status)}</span>
                            </div>
                            <div style={{ fontSize: 12, color: "#475569", marginTop: 2 }}>{driver.driver_location.last_known_location}</div>
                          </div>
                        </div>

                        <ScoreBar label="Deadhead distance" value={driver.deadhead} max={1500} color={driver.deadhead < 300 ? "#22c55e" : driver.deadhead < 700 ? "#f59e0b" : "#ef4444"} suffix=" mi" />
                        <ScoreBar label="HOS remaining" value={driver.hos_remaining_hours} max={11} color={hasEnoughHOS ? "#38bdf8" : "#fbbf24"} suffix="h" />
                        <ScoreBar label="Route deviation rate" value={parseFloat(driver.deviation)} max={5} color={parseFloat(driver.deviation) < 1 ? "#22c55e" : parseFloat(driver.deviation) < 3 ? "#f59e0b" : "#ef4444"} suffix="%" />

                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
                          <div style={{ fontSize: 12, color: "#64748b" }}>
                            <div>
                              Score: <span style={{ color: i === 0 ? "#f59e0b" : "#94a3b8", fontWeight: 600 }}>{driver.score}</span> · 
                              <span style={{ color: hasEnoughHOS ? "#22c55e" : "#fbbf24", marginLeft: 6 }}>{deadlineFeasible}</span>
                              {restTimeHours > 0 && <span style={{ color: "#f97316", marginLeft: 6 }}>+ {restTimeHours}h rest ({restReason})</span>}
                            </div>
                            <span>Trip: {drivingTimeNeeded.toFixed(1)}h drive {restTimeHours > 0 ? `+ ${restTimeHours}h rest` : ""} = {totalTimeHours.toFixed(1)}h total · ~${Math.round(driver.deadhead * 0.18)}/deadhead</span>
                          </div>
                          {isAssigned
                            ? <span style={{ fontSize: 12, color: "#22c55e", fontWeight: 600 }}>✓ Assigned {isAssigned}</span>
                            : <button onClick={() => handleAssign(driver)} style={i === 0 ? S.btnPrimary : S.btnSm}>
                                Assign Load
                              </button>
                          }
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* COST INTELLIGENCE TAB                                               */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {tab === "cost" && (
          <div>
            {/* KPI row */}
            <div style={S.kpiRow}>
              {[
                { icon: <TrendingUp size={18} color="#f59e0b" />, label: "Fleet avg deviation", value: `${fleetAvgDeviation}%`, sub: "out-of-route rate" },
                { icon: <DollarSign size={18} color="#22c55e" />, label: "Avg cost per mile", value: `$${fleetAvgCPM}`, sub: "fleet average" },
                { icon: <AlertTriangle size={18} color="#ef4444" />, label: "Excess miles (30d)", value: totalExcessMiles, sub: "above schedule" },
                { icon: <Activity size={18} color="#38bdf8" />, label: "Highest deviation", value: `${worstDriver.name}`, sub: `${worstDriver.deviation}% oor rate` },
              ].map((k, i) => (
                <div key={i} style={S.kpiCard}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    {k.icon}
                    <span style={{ fontSize: 12, color: "#64748b" }}>{k.label}</span>
                  </div>
                  <div style={{ fontSize: 22, fontWeight: 700, color: "#e2e8f0" }}>{k.value}</div>
                  <div style={{ fontSize: 11, color: "#475569", marginTop: 2 }}>{k.sub}</div>
                </div>
              ))}
            </div>

            {/* ── Fleet-level Cost Driver Attribution ── */}
            <div style={{ ...S.card, marginBottom: 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={S.cardTitle}>
                  <AlertTriangle size={14} style={{ marginRight: 6, color: "#f59e0b" }} />
                  Cost Driver Attribution · Where is spend going?
                </div>
                <span style={{ fontSize: 11, color: "#64748b" }}>fleet-wide · last 30d</span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "320px 1fr", gap: 24, alignItems: "center" }}>
                {/* Pie chart */}
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={fleetCostAttribution} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={2}>
                      {fleetCostAttribution.map((e, i) => <Cell key={i} fill={e.color} />)}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }}
                      formatter={(v, n, p) => [`$${Number(v).toLocaleString()} · ${p.payload.pct}%`, p.payload.name]}
                    />
                  </PieChart>
                </ResponsiveContainer>

                {/* Attribution callouts */}
                <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10 }}>
                  {fleetCostAttribution.map(a => (
                    <div key={a.key} style={{
                      background: "#0f172a",
                      border: `1px solid ${a.color}40`,
                      borderLeft: `3px solid ${a.color}`,
                      borderRadius: 8,
                      padding: 12,
                    }}>
                      <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>{a.name}</div>
                      <div style={{ fontSize: 20, fontWeight: 700, color: a.color }}>{a.pct}%</div>
                      <div style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>${Math.round(a.value).toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top cost drivers per dimension */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginTop: 16 }}>
                {[
                  { label: "Worst Driver",  data: topDriverByDim.driver },
                  { label: "Worst Corridor", data: topDriverByDim.route  },
                  { label: "Worst Load",    data: topDriverByDim.load   },
                ].map((x, i) => x.data && (
                  <div key={i} style={{
                    background: "#0f172a",
                    border: "1px solid #1e293b",
                    borderRadius: 8,
                    padding: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                  }}>
                    <div style={{ width: 6, height: 40, borderRadius: 3, background: x.data.color, flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 10, color: "#64748b", textTransform: "uppercase", letterSpacing: ".05em" }}>{x.label}</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{x.data.rowLabel}</div>
                      <div style={{ fontSize: 11, color: x.data.color, marginTop: 2 }}>
                        {x.data.label} · ${Math.round(x.data.value).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── FUEL ECONOMICS PANEL ───────────────────────────────────── */}
            <div style={{ ...S.card, gridColumn: "1 / -1", marginBottom: 20, borderLeft: "3px solid #fb923c" }}>
              <div style={{ ...S.cardTitle, fontSize: 14 }}>
                <Fuel size={16} style={{ marginRight: 8, color: "#fb923c" }} />
                Fuel Economics — 30 Day Rollup
              </div>

              {/* Fleet-wide fuel KPIs */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 16 }}>
                {[
                  { label: "Total gallons", value: fuelSummary.fleet.total_gallons.toLocaleString(), sub: `${fuelSummary.fleet.total_miles.toLocaleString()} mi`, color: "#fb923c" },
                  { label: "Fleet avg MPG", value: fuelSummary.fleet.avg_mpg, sub: "weighted by miles", color: "#22c55e" },
                  { label: "Fuel $/mi", value: `$${fuelSummary.fleet.avg_fuel_cost_per_mile}`, sub: "effective price", color: "#38bdf8" },
                  { label: "Fuel spend", value: `$${fuelSummary.fleet.total_spend.toLocaleString()}`, sub: "after partner discount", color: "#a78bfa" },
                  { label: "Saved vs rack", value: `$${fuelSummary.fleet.total_savings.toLocaleString()}`, sub: "via fuel partners", color: "#22c55e" },
                ].map((k, i) => (
                  <div key={i} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 10 }}>
                    <div style={{ fontSize: 10, color: "#64748b", letterSpacing: ".05em", textTransform: "uppercase", marginBottom: 4 }}>{k.label}</div>
                    <div style={{ fontSize: 18, fontWeight: 700, color: k.color }}>{k.value}</div>
                    <div style={{ fontSize: 10, color: "#64748b" }}>{k.sub}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 16 }}>
                {/* Fuel cost by driver bar chart */}
                <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 8 }}>
                    <Gauge size={12} style={{ marginRight: 4, verticalAlign: -2, color: "#fb923c" }} />
                    Fuel Cost by Driver ($, 30d)
                  </div>
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart
                      data={fuelSummary.byDriver.map(r => ({
                        name: r.name.split(" ").map(w => w[0]).join(""),
                        fullName: r.name,
                        truck: r.truck,
                        fuel_cost: Math.round(r.fuel_cost),
                      }))}
                      margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 10 }} interval={0} />
                      <YAxis tick={{ fill: "#64748b", fontSize: 10 }} tickFormatter={(v) => `$${v}`} />
                      <Tooltip
                        contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0", fontSize: 12 }}
                        formatter={(v) => [`$${v}`, "Fuel"]}
                        labelFormatter={(_, p) => p[0] ? `${p[0].payload.fullName} — ${p[0].payload.truck}` : ""}
                      />
                      <Bar dataKey="fuel_cost" fill="#fb923c" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Per-corridor diesel price + partner */}
                <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 8 }}>
                    <DollarSign size={12} style={{ marginRight: 4, verticalAlign: -2, color: "#38bdf8" }} />
                    Diesel Price by Corridor (Rack vs Partner Effective)
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ ...S.table, fontSize: 11 }}>
                      <thead>
                        <tr>{["Corridor", "Rack $/gal", "Partner", "Effective $/gal", "Saved"].map(h => (
                          <th key={h} style={{ ...S.th, fontSize: 10 }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {fuelSummary.byCorridor.map((c, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                            <td style={{ ...S.td, fontWeight: 600 }}>{c.corridor}</td>
                            <td style={{ ...S.td, color: "#94a3b8" }}>${c.rack_price.toFixed(2)}</td>
                            <td style={{ ...S.td, color: "#38bdf8", fontSize: 10 }}>{c.partner}</td>
                            <td style={{ ...S.td, color: "#fb923c", fontWeight: 600 }}>${c.effective_price.toFixed(2)}</td>
                            <td style={{ ...S.td, color: "#22c55e", fontWeight: 600 }}>${c.savings.toLocaleString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Per-model efficiency + partner network list */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: 16, marginTop: 12 }}>
                <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 8 }}>
                    <Truck size={12} style={{ marginRight: 4, verticalAlign: -2, color: "#22c55e" }} />
                    Efficiency by Truck Model (same MPG & tank per model)
                  </div>
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ ...S.table, fontSize: 11 }}>
                      <thead>
                        <tr>{["Model", "Fuel", "MPG", "Tank (gal)", "Range/tank", "Units", "Miles 30d", "Fuel $", "Fuel $/mi"].map(h => (
                          <th key={h} style={{ ...S.th, fontSize: 10 }}>{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {fuelSummary.byModel.map((m, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                            <td style={{ ...S.td, fontWeight: 600 }}>{m.truck}</td>
                            <td style={{ ...S.td, color: "#94a3b8", textTransform: "capitalize" }}>{m.fuel_type}</td>
                            <td style={{ ...S.td, color: "#22c55e", fontWeight: 600 }}>{m.mpg.toFixed(1)}</td>
                            <td style={S.td}>{m.tank_gal}</td>
                            <td style={{ ...S.td, color: "#38bdf8" }}>{m.one_tank_range.toLocaleString()} mi</td>
                            <td style={S.td}>{m.unit_count}</td>
                            <td style={S.td}>{m.total_miles.toLocaleString()}</td>
                            <td style={{ ...S.td, color: "#fb923c", fontWeight: 600 }}>${m.total_fuel_cost.toLocaleString()}</td>
                            <td style={{ ...S.td, color: "#fb923c" }}>${m.cost_per_mile.toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 6, padding: 12 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 8 }}>
                    <CheckCircle size={12} style={{ marginRight: 4, verticalAlign: -2, color: "#22c55e" }} />
                    Fuel Partner Network (Active Discounts)
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                    {fuelSummary.partners.map(p => (
                      <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 8px", background: "#0b1220", borderRadius: 4, border: "1px solid #1e293b" }}>
                        <div>
                          <div style={{ fontSize: 12, fontWeight: 600, color: "#e2e8f0" }}>{p.name}</div>
                          <div style={{ fontSize: 10, color: "#64748b" }}>{p.program} · {p.locations_us.toLocaleString()} US locations</div>
                        </div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: "#22c55e" }}>
                          −${p.discount_per_gal.toFixed(2)}/gal
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Cost Analysis View Selector */}
            <div style={{ display: "flex", gap: 12, marginBottom: 20 }}>
              {[
                { id: "driver", label: "💰 Cost by Driver" },
                { id: "route", label: "🛣️ Cost by Route" },
                { id: "load", label: "📦 Cost Attribution by Load" },
              ].map(v => (
                <button
                  key={v.id}
                  onClick={() => setCostAnalysisView(v.id)}
                  style={{
                    padding: "10px 16px",
                    background: costAnalysisView === v.id ? "#3b82f6" : "#1e293b",
                    color: costAnalysisView === v.id ? "white" : "#94a3b8",
                    border: costAnalysisView === v.id ? "1px solid #3b82f6" : "1px solid #334155",
                    borderRadius: 6,
                    fontSize: 13,
                    fontWeight: 500,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  {v.label}
                </button>
              ))}
            </div>

            <div style={S.grid2col}>
              {/* COST BY DRIVER VIEW */}
              {costAnalysisView === "driver" && (
                <>
                  {/* Cost Breakdown by Driver */}
                  <div style={S.card}>
                    <div style={S.cardTitle}><DollarSign size={14} style={{ marginRight: 6, color: "#22c55e" }} />Cost Component Breakdown by Driver</div>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={costByDriver.map(d => ({ name: d.name.split(' ')[0], base: parseFloat(d.baseCost), deadhead: parseFloat(d.deadheadCost), rest: parseFloat(d.restCost), route: parseFloat(d.routeCost) }))} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
                        <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
                        <Bar dataKey="base" stackId="cost" fill="#22c55e" name="Base (fuel,pay,maint)" />
                        <Bar dataKey="deadhead" stackId="cost" fill="#f59e0b" name="Deadhead penalty" />
                        <Bar dataKey="rest" stackId="cost" fill="#ef4444" name="Rest stops" />
                        <Bar dataKey="route" stackId="cost" fill="#a78bfa" name="Route deviation" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Cost Per Mile by Driver */}
                  <div style={S.card}>
                    <div style={S.cardTitle}><DollarSign size={14} style={{ marginRight: 6, color: "#38bdf8" }} />True Cost Per Mile by Driver</div>
                    <ResponsiveContainer width="100%" height={320}>
                      <BarChart data={costByDriver} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} angle={-45} textAnchor="end" height={80} />
                        <YAxis domain={[(dataMin) => Math.max(0, Math.floor((dataMin - 0.1) * 10) / 10), (dataMax) => Math.ceil((dataMax + 0.1) * 10) / 10]} tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(2)}`} label={{ value: "$/mile", angle: -90, position: "insideLeft", fill: "#64748b", fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} formatter={(v) => `$${v}`} />
                        <Bar dataKey="costPerMile" name="Cost/mi" fill="#3b82f6" radius={[4,4,0,0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Driver Cost Detail Table */}
                  <div style={{ ...S.card, gridColumn: "1 / -1" }}>
                    <div style={S.cardTitle}><CheckCircle size={14} style={{ marginRight: 6, color: "#38bdf8" }} />Driver Cost Attribution Detail</div>
                    <div style={{ overflowX: "auto", fontSize: 12 }}>
                      <table style={S.table}>
                        <thead>
                          <tr>{["Driver", "Truck", "Miles", "MPG", "Base $", "Fuel $", "Deadhead $", "Rest $", "Route $", "Total $", "Cost/mi", "Top Driver"].map(h => (
                            <th key={h} style={{ ...S.th, fontSize: 11 }}>{h}</th>
                          ))}</tr>
                        </thead>
                        <tbody>
                          {costByDriver.map((d, i) => {
                            const top = dominantExcess(d);
                            const hl = (key, baseColor) => ({
                              ...S.td,
                              color: baseColor,
                              background: top.key === key ? `${top.color}18` : "transparent",
                              fontWeight: top.key === key ? 700 : 400,
                            });
                            return (
                              <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                                <td style={{ ...S.td, fontWeight: 600 }}>{d.name}</td>
                                <td style={{ ...S.td, color: "#94a3b8", fontSize: 11 }}>{d.truckMake} {d.truckModel}</td>
                                <td style={S.td}>{d.actualMiles.toLocaleString()}</td>
                                <td style={{ ...S.td, color: "#22c55e" }}>{d.mpg?.toFixed?.(1)}</td>
                                <td style={{ ...S.td, color: "#22c55e" }}>{"$"}{d.baseCost}</td>
                                <td style={{ ...S.td, color: "#fb923c", fontWeight: 600 }}>{"$"}{d.fuelCost}</td>
                                <td style={hl("deadhead", "#f59e0b")}>{"$"}{d.deadheadCost}</td>
                                <td style={hl("rest",     "#ef4444")}>{"$"}{d.restCost}</td>
                                <td style={hl("route",    "#a78bfa")}>{"$"}{d.routeCost}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: "#e2e8f0" }}>{"$"}{d.totalCost}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: "#38bdf8" }}>{"$"}{d.costPerMile}</td>
                                <td style={S.td}>
                                  <span style={{ background: `${top.color}25`, color: top.color, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, letterSpacing: ".03em", whiteSpace: "nowrap" }}>
                                    {top.label}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* COST BY ROUTE VIEW */}
              {costAnalysisView === "route" && (
                <>
                  {/* Cost by Corridor */}
                  <div style={{ ...S.card, gridColumn: "1 / -1" }}>
                    <div style={S.cardTitle}><Navigation size={14} style={{ marginRight: 6, color: "#3b82f6" }} />Cost Analysis by Corridor (Region)</div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={costByRoute} margin={{ top: 10, right: 10, left: 50, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="corridor" tick={{ fill: "#64748b", fontSize: 11 }} angle={-15} textAnchor="end" height={80} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
                        <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
                        <Bar dataKey="baseCost" stackId="cost" fill="#22c55e" name="Base" />
                        <Bar dataKey="fuelCost" stackId="cost" fill="#fb923c" name="Fuel" />
                        <Bar dataKey="deadheadCost" stackId="cost" fill="#f59e0b" name="Deadhead" />
                        <Bar dataKey="restCost" stackId="cost" fill="#ef4444" name="Rest" />
                        <Bar dataKey="routeCost" stackId="cost" fill="#a78bfa" name="Route deviation" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Route Cost Detail Table */}
                  <div style={{ ...S.card, gridColumn: "1 / -1" }}>
                    <div style={S.cardTitle}><CheckCircle size={14} style={{ marginRight: 6, color: "#38bdf8" }} />Corridor Cost Breakdown</div>
                    <div style={{ overflowX: "auto", fontSize: 12 }}>
                      <table style={S.table}>
                        <thead>
                          <tr>{["Corridor", "Drivers", "Total Miles", "Fuel Partner", "$/gal", "Base $", "Fuel $", "Deadhead $", "Rest $", "Route $", "Total $", "Cost/mi", "Top Driver"].map(h => (
                            <th key={h} style={{ ...S.th, fontSize: 11 }}>{h}</th>
                          ))}</tr>
                        </thead>
                        <tbody>
                          {costByRoute.map((r, i) => {
                            const top = dominantExcess(r);
                            const hl = (key, baseColor) => ({
                              ...S.td,
                              color: baseColor,
                              background: top.key === key ? `${top.color}18` : "transparent",
                              fontWeight: top.key === key ? 700 : 400,
                            });
                            return (
                              <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                                <td style={{ ...S.td, fontWeight: 600 }}>{r.corridor}</td>
                                <td style={S.td}>{r.drivers}</td>
                                <td style={S.td}>{r.totalMiles.toLocaleString()}</td>
                                <td style={{ ...S.td, color: "#38bdf8", fontSize: 11 }}>{r.fuelPartner}</td>
                                <td style={{ ...S.td, color: "#fb923c" }}>${r.effectivePrice?.toFixed?.(2)}</td>
                                <td style={{ ...S.td, color: "#22c55e" }}>{"$"}{r.baseCost}</td>
                                <td style={{ ...S.td, color: "#fb923c", fontWeight: 600 }}>{"$"}{r.fuelCost}</td>
                                <td style={hl("deadhead", "#f59e0b")}>{"$"}{r.deadheadCost}</td>
                                <td style={hl("rest",     "#ef4444")}>{"$"}{r.restCost}</td>
                                <td style={hl("route",    "#a78bfa")}>{"$"}{r.routeCost}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: "#e2e8f0" }}>{"$"}{r.totalCost}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: "#38bdf8" }}>{"$"}{r.costPerMile}</td>
                                <td style={S.td}>
                                  <span style={{ background: `${top.color}25`, color: top.color, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, letterSpacing: ".03em", whiteSpace: "nowrap" }}>
                                    {top.label}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}

              {/* COST BY LOAD VIEW */}
              {costAnalysisView === "load" && (
                <>
                  {/* Load Profitability Waterfall */}
                  <div style={{ ...S.card, gridColumn: "1 / -1" }}>
                    <div style={S.cardTitle}><TrendingUp size={14} style={{ marginRight: 6, color: "#22c55e" }} />Load Profitability (Cost Attribution)</div>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={costByLoad.map(l => ({ loadId: l.loadId.substring(2), revenue: parseFloat(l.revenuePerMile), cost: parseFloat(l.costPerMile), margin: parseFloat(l.margin) }))} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="loadId" tick={{ fill: "#64748b", fontSize: 11 }} />
                        <YAxis tick={{ fill: "#64748b", fontSize: 11 }} label={{ value: "&#36;/mi le", angle: -90, position: "insideLeft" }} />
                        <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} formatter={(v) => `$${v}`} />
                        <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
                        <Bar dataKey="revenue" fill="#22c55e" name="Rate/mi" />
                        <Bar dataKey="cost" fill="#ef4444" name="True cost/mi" />
                        <Bar dataKey="margin" fill="#3b82f6" name="Margin/mi" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Load Cost Detail Table */}
                  <div style={{ ...S.card, gridColumn: "1 / -1" }}>
                    <div style={S.cardTitle}><CheckCircle size={14} style={{ marginRight: 6, color: "#38bdf8" }} />Load-by-Load Cost Attribution</div>
                    <div style={{ overflowX: "auto", fontSize: 12 }}>
                      <table style={S.table}>
                        <thead>
                          <tr>{["Load", "Best Driver", "Truck", "Deadhead", "Miles", "Fuel $", "Rate", "Total Cost", "Revenue", "Margin", "Profit", "Top Driver"].map(h => (
                            <th key={h} style={{ ...S.th, fontSize: 11 }}>{h}</th>
                          ))}</tr>
                        </thead>
                        <tbody>
                          {costByLoad.map((l, i) => {
                            const top = dominantExcess(l);
                            const deadheadHl = top.key === "deadhead"
                              ? { background: `${top.color}18`, fontWeight: 700 }
                              : {};
                            return (
                              <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                                <td style={{ ...S.td, fontWeight: 600 }}>{l.loadId}</td>
                                <td style={S.td}>{l.bestDriver}</td>
                                <td style={{ ...S.td, color: "#94a3b8", fontSize: 11 }}>{l.truckModel}</td>
                                <td style={{ ...S.td, ...deadheadHl, color: top.key === "deadhead" ? "#f59e0b" : undefined }}>{l.deadhead} mi</td>
                                <td style={S.td}>{l.loadMiles} mi</td>
                                <td style={{ ...S.td, color: "#fb923c", fontWeight: 600 }}>{"$"}{l.fuelCost}</td>
                                <td style={{ ...S.td, color: "#22c55e" }}>{"$"}{l.revenuePerMile}/mi</td>
                                <td style={{ ...S.td, color: "#ef4444" }}>{"$"}{l.totalCost}</td>
                                <td style={{ ...S.td, color: "#22c55e" }}>{"$"}{(l.revenuePerMile * l.loadMiles).toFixed(0)}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: parseFloat(l.margin) > 0.5 ? "#22c55e" : parseFloat(l.margin) > 0 ? "#f59e0b" : "#ef4444" }}>{"$"}{l.margin}</td>
                                <td style={{ ...S.td, fontWeight: 600, color: l.profitability === "Strong" ? "#22c55e" : l.profitability === "Adequate" ? "#f59e0b" : "#ef4444" }}>{l.profitability}</td>
                                <td style={S.td}>
                                  <span style={{ background: `${top.color}25`, color: top.color, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 4, letterSpacing: ".03em", whiteSpace: "nowrap" }}>
                                    {top.label}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
              <div style={S.card}>
                <div style={S.cardTitle}><AlertTriangle size={14} style={{ marginRight: 6, color: "#f59e0b" }} />Out-of-Route Miles by Driver</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={costData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
                    <Bar dataKey="oorMiles" name="OOR Miles" radius={[4,4,0,0]}>
                      {costData.map((d, i) => (
                        <Cell key={i} fill={d.deviation > 3 ? "#ef4444" : d.deviation > 1.5 ? "#f59e0b" : "#22c55e"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Cost per mile by driver */}
              <div style={S.card}>
                <div style={S.cardTitle}><DollarSign size={14} style={{ marginRight: 6, color: "#22c55e" }} />Cost Per Mile by Driver</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={costData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <YAxis domain={[(dataMin) => Math.max(0, Math.floor((dataMin - 0.1) * 10) / 10), (dataMax) => Math.ceil((dataMax + 0.1) * 10) / 10]} tick={{ fill: "#64748b", fontSize: 11 }} tickFormatter={(v) => `$${v.toFixed(2)}`} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} formatter={(v) => [`$${v}`, "Cost/mi"]} />
                    <Bar dataKey="costPerMile" name={"$/mi"} radius={[4,4,0,0]} fill="#38bdf8" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Schedule vs actual */}
              <div style={S.card}>
                <div style={S.cardTitle}><Clock size={14} style={{ marginRight: 6, color: "#a78bfa" }} />Scheduled vs Actual Miles (30d)</div>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={costData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" tick={{ fill: "#64748b", fontSize: 11 }} />
                    <YAxis tick={{ fill: "#64748b", fontSize: 11 }} />
                    <Tooltip contentStyle={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, color: "#e2e8f0" }} />
                    <Legend wrapperStyle={{ fontSize: 12, color: "#64748b" }} />
                    <Bar dataKey="schedMiles" name="Scheduled" fill="#334155" radius={[4,4,0,0]} />
                    <Bar dataKey="actualMiles" name="Actual" fill="#6366f1" radius={[4,4,0,0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Driver detail table */}
              <div style={S.card}>
                <div style={S.cardTitle}><CheckCircle size={14} style={{ marginRight: 6, color: "#38bdf8" }} />Driver Performance Detail</div>
                <div style={{ overflowX: "auto" }}>
                  <table style={S.table}>
                    <thead>
                      <tr>{["Driver","Sched mi","Actual mi","OOR mi","Deviation","Time var","CPM"].map(h => (
                        <th key={h} style={S.th}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {costData.map((d, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #0f172a" }}>
                          <td style={S.td}>{d.name}</td>
                          <td style={S.td}>{d.schedMiles.toLocaleString()}</td>
                          <td style={S.td}>{d.actualMiles.toLocaleString()}</td>
                          <td style={{ ...S.td, color: d.oorMiles > 20 ? "#ef4444" : d.oorMiles > 10 ? "#f59e0b" : "#22c55e" }}>{d.oorMiles}</td>
                          <td style={{ ...S.td, color: d.deviation > 3 ? "#ef4444" : d.deviation > 1.5 ? "#f59e0b" : "#22c55e" }}>{d.deviation}%</td>
                          <td style={{ ...S.td, color: d.actualTime > d.schedTime ? "#f59e0b" : "#22c55e" }}>
                            {d.actualTime > d.schedTime ? "+" : ""}{d.actualTime - d.schedTime} min
                          </td>
                          <td style={{ ...S.td, fontWeight: 600, color: "#e2e8f0" }}>{"$"}{d.costPerMile}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
          </div>
        )}
      </main>

        {/* ═══════════════════════════════════════════════════════════════════ */}
        {/* DISPATCH OPTIMIZER TAB                                              */}
        {/* ═══════════════════════════════════════════════════════════════════ */}
        {tab === "optimizer" && <DispatchOptimizer drivers={optimizerDrivers} orders={optimizerOrders} onPlanGenerated={handlePlanGenerated} />}

      {/* ── Assign confirmation modal ── */}
      {assignConfirm && (
        <div style={S.overlay}>
          <div style={S.modal}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <span style={{ fontWeight: 700, fontSize: 16, color: "#e2e8f0" }}>Confirm Assignment</span>
              <button onClick={() => setAssignConfirm(null)} style={S.closeBtn}><X size={16} /></button>
            </div>
            <div style={{ background: "#0f172a", borderRadius: 8, padding: 14, marginBottom: 16 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Load</div>
              <div style={{ fontWeight: 600, color: "#e2e8f0" }}>{assignConfirm.load.id} — {assignConfirm.load.origin} → {assignConfirm.load.destination}</div>
              <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 4 }}>{fmtMiles(assignConfirm.load.miles)} · {"$"}{assignConfirm.load.rate.toLocaleString()} · {assignConfirm.load.commodity}</div>
            </div>
            <div style={{ background: "#0f172a", borderRadius: 8, padding: 14, marginBottom: 20 }}>
              <div style={{ fontSize: 12, color: "#64748b", marginBottom: 4 }}>Driver</div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                <Avatar driver={assignConfirm.driver} size={36} />
                <div>
                  <div style={{ fontWeight: 600, color: "#e2e8f0" }}>{fullName(assignConfirm.driver)}</div>
                  <div style={{ fontSize: 12, color: "#94a3b8" }}>{assignConfirm.driver.driver_location.last_known_location} · {fmtMiles(assignConfirm.driver.deadhead)} deadhead</div>
                </div>
              </div>
            </div>
            <div style={{ fontSize: 12, color: "#64748b", marginBottom: 16 }}>
              This will call <code style={{ background: "#1e293b", padding: "1px 5px", borderRadius: 4, color: "#38bdf8" }}>POST /api/trip/create</code> with driver_id <strong style={{ color: "#e2e8f0" }}>{assignConfirm.driver.driver_id}</strong> and routing_profile_id <strong style={{ color: "#e2e8f0" }}>{assignConfirm.driver.routing_profile_id}</strong>.
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button onClick={confirmAssign} style={S.btnPrimary}>Confirm & Assign</button>
              <button onClick={() => setAssignConfirm(null)} style={S.btnSm}>Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Success toast ── */}
      {justAssigned && (
        <div style={S.toast}>
          <CheckCircle size={16} color="#22c55e" />
          <span>Load <strong>{justAssigned.load.id}</strong> assigned to <strong>{fullName(justAssigned.driver)}</strong></span>
        </div>
      )}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const styles = {
  root: { minHeight: "100vh", background: "#020617", fontFamily: "'IBM Plex Sans', 'DM Sans', sans-serif", color: "#e2e8f0" },
  header: { background: "#0a0f1e", borderBottom: "1px solid #1e293b", position: "sticky", top: 0, zIndex: 10 },
  headerInner: { maxWidth: 1280, margin: "0 auto", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" },
  logo: { width: 36, height: 36, background: "linear-gradient(135deg,#1d4ed8,#4f46e5)", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" },
  logoTitle: { fontWeight: 700, fontSize: 16, color: "#e2e8f0", letterSpacing: "-.02em" },
  logoSub: { fontSize: 11, color: "#475569" },
  tabs: { display: "flex", gap: 4, background: "#0f172a", borderRadius: 8, padding: 4 },
  tabBtn: { padding: "6px 16px", borderRadius: 6, border: "none", background: "none", color: "#64748b", fontSize: 13, fontWeight: 500, cursor: "pointer" },
  tabBtnActive: { background: "#1e293b", color: "#e2e8f0" },
  main: { maxWidth: 1280, margin: "0 auto", padding: "24px" },
  grid2col: { display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 20 },
  card: { background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 12, padding: 20 },
  cardTitle: { display: "flex", alignItems: "center", fontSize: 13, fontWeight: 600, color: "#94a3b8", marginBottom: 14, textTransform: "uppercase", letterSpacing: ".05em" },
  loadCard: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 8, padding: "10px 14px", cursor: "pointer", textAlign: "left", width: "100%" },
  loadCardActive: { border: "1px solid #3b82f6", background: "#0f1f40" },
  badge: { fontSize: 10, background: "#1e293b", color: "#94a3b8", padding: "2px 8px", borderRadius: 4, fontWeight: 600 },
  driverRow: { background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: 14 },
  driverRowTop: { borderColor: "#f59e0b", boxShadow: "0 0 0 1px #f59e0b20" },
  kpiRow: { display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 20 },
  kpiCard: { background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 20px" },
  table: { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  th: { textAlign: "left", padding: "8px 10px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #1e293b", whiteSpace: "nowrap" },
  td: { padding: "8px 10px", color: "#94a3b8", whiteSpace: "nowrap" },
  btnPrimary: { background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer" },
  btnSm: { background: "#1e293b", color: "#94a3b8", border: "1px solid #334155", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 500, cursor: "pointer" },
  overlay: { position: "fixed", inset: 0, background: "rgba(0,0,0,.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 },
  modal: { background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 16, padding: 24, width: 480, maxWidth: "90vw" },
  closeBtn: { background: "none", border: "none", color: "#64748b", cursor: "pointer", padding: 4 },
  toast: { position: "fixed", bottom: 24, right: 24, background: "#0f172a", border: "1px solid #22c55e", borderRadius: 10, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#e2e8f0", zIndex: 200 },
};

// ── Fleet-level cost driver attribution ──
function getFleetCostDriverAttribution(costByDriver) {
  let base = 0, deadhead = 0, rest = 0, route = 0;
  for (const d of costByDriver) {
    base += parseFloat(d.baseCost);
    deadhead += parseFloat(d.deadheadCost);
    rest += parseFloat(d.restCost);
    route += parseFloat(d.routeCost);
  }
  const total = base + deadhead + rest + route;
  return [
    { name: "Base (fuel, pay, maint)", value: base, color: "#22c55e" },
    { name: "Deadhead", value: deadhead, color: "#f59e0b" },
    { name: "Rest Stops", value: rest, color: "#ef4444" },
    { name: "Route Deviation", value: route, color: "#a78bfa" },
  ].map(x => ({ ...x, percent: ((x.value/total)*100).toFixed(1) }));
}

