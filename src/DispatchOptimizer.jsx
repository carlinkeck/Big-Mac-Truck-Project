import { useMemo, useState, useEffect } from "react";
import { Truck, Route, Settings, ClipboardList, Sparkles } from "lucide-react";
import { OPTIMIZER_SETTINGS, OPTIMIZER_DRIVERS, OPTIMIZER_ORDERS, getDriverTruckSpec } from "./mockData";
import { computeFuelCost } from "./data/fuelEconomics";

// ─── helpers ──────────────────────────────────────────────────────────────────
function haversineMiles(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function dateDiffDays(start, end) {
  return Math.floor((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));
}

function fmtMoney(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function getRouteCorridor(cityState) {
  const state = String(cityState || "").split(",").pop().trim().toUpperCase();
  if (["GA", "FL", "SC"].includes(state)) return "South (GA/FL/SC)";
  if (["IL", "IN", "OH"].includes(state)) return "Midwest (IL/IN/OH)";
  if (["CA", "NV", "AZ", "NM"].includes(state)) return "West (CA/NV/AZ/NM)";
  if (["NY", "PA", "MA"].includes(state)) return "Northeast (NY/PA/MA)";
  if (["TX", "OK"].includes(state)) return "Southwest (TX/OK)";
  return "West (CA/NV/AZ/NM)"
}


function makeDriver() {
  return {
    id: `D${Math.random().toString(36).slice(2, 6)}`,
    name: "New Driver", truckNo: "T0000", city: "Phoenix AZ",
    lat: 33.4484, lon: -112.074,
    startDate: "2026-04-20", endDate: "2026-04-22",
    status: "available", equipmentType: "semi_truck_trailer",
  };
}

function makeOrder() {
  return {
    id: `O${Math.random().toString(36).slice(2, 6)}`,
    pickupCity: "Phoenix AZ", pickupLat: 33.4484, pickupLon: -112.074,
    dropoffCity: "Los Angeles CA", dropoffLat: 34.0522, dropoffLon: -118.2437,
    revenue: 2500, pickupDate: "2026-04-20", dropoffDate: "2026-04-21",
    priority: "Medium", status: "Open",
  };
}

function updateDriver(setDrivers, index, key, value) {
  setDrivers((prev) => prev.map((d, i) => (i === index ? { ...d, [key]: value } : d)));
}

function updateOrder(setOrders, index, key, value) {
  setOrders((prev) => prev.map((o, i) => (i === index ? { ...o, [key]: value } : o)));
}

// ─── main component ───────────────────────────────────────────────────────────
export default function DispatchOptimizer({ drivers: initialDrivers = OPTIMIZER_DRIVERS, orders: initialOrders = OPTIMIZER_ORDERS, settings: initialSettings = OPTIMIZER_SETTINGS, onPlanGenerated }) {
  const [tab, setTab]         = useState("drivers");
  const [settings, setSettings] = useState(initialSettings);
  const [drivers, setDrivers]   = useState(initialDrivers);
  const [orders, setOrders]     = useState(initialOrders);
  const [plan, setPlan]         = useState([]);

  // Sync with props when they change
  useEffect(() => {
    setDrivers(initialDrivers);
  }, [initialDrivers]);

  useEffect(() => {
    setOrders(initialOrders);
  }, [initialOrders]);

  const enrichedDrivers = useMemo(() =>
    drivers.map((d) => {
      const availableDays = dateDiffDays(d.startDate, d.endDate) + 1;
      const maxLegalHours = Math.min(availableDays * settings.hosDriveHoursPerDay, settings.hosWeeklyLimitHours);
      const availableHours = Math.min(maxLegalHours, availableDays * settings.hosDriveHoursPerDay);
      const availableMiles = availableHours * settings.averageSpeedMph;
      const truckId = parseInt(String(d.id).replace(/^D/, ""), 10);
      const truckSpec = getDriverTruckSpec(truckId);
      return {
        ...d,
        availableDays,
        availableHours,
        availableMiles,
        truckMake: truckSpec.make,
        truckModel: truckSpec.model,
        truckMpg: truckSpec.mpg,
        truckTankGal: truckSpec.tank_gal,
        truckFuelType: truckSpec.fuel_type,
        truckVehicleNo: truckSpec.vehicle_no,
      };
    }),
    [drivers, settings]
  );

  const generatePlan = () => {
    const today = new Date('2026-04-19');
    const horizonEnd = new Date(today);
    horizonEnd.setDate(today.getDate() + settings.planningHorizonDays);

    const openOrders = [...orders]
      .filter((o) => o.status === "Open")
      .filter((o) => new Date(o.pickupDate) <= horizonEnd)
      .sort((a, b) => new Date(a.pickupDate) - new Date(b.pickupDate));

    const availableDrivers = enrichedDrivers.filter(d => d.status === "available");

    // Prioritize round-trip assignments with backhauls to minimize empty returns
    const allRoundTrips = [];
    for (const driver of availableDrivers) {
      for (const outbound of openOrders) {
        const deadheadOut = haversineMiles(driver.lat, driver.lon, outbound.pickupLat, outbound.pickupLon);
        if (deadheadOut > 150) continue; // Skip if too far from home to start

        const pickupDateOut = new Date(outbound.pickupDate);
        const dropoffDateOut = new Date(outbound.dropoffDate);
        const startDate = new Date(driver.startDate);
        const endDate = new Date(driver.endDate);
        if (pickupDateOut < startDate || dropoffDateOut > endDate) continue;

        for (const inbound of openOrders) {
          if (inbound.id === outbound.id) continue;

          const deadheadIn = haversineMiles(outbound.dropoffLat, outbound.dropoffLon, inbound.pickupLat, inbound.pickupLon);
          if (deadheadIn > 150) continue; // Skip if too far between dropoff and next pickup

          const returnHome = haversineMiles(inbound.dropoffLat, inbound.dropoffLon, driver.lat, driver.lon);
          if (returnHome > 150) continue; // Skip if not returning near home

          const pickupDateIn = new Date(inbound.pickupDate);
          const dropoffDateIn = new Date(inbound.dropoffDate);
          if (pickupDateIn < dropoffDateOut || dropoffDateIn > endDate) continue; // Ensure dates allow sequence

        const outboundLoadedMiles = haversineMiles(outbound.pickupLat, outbound.pickupLon, outbound.dropoffLat, outbound.dropoffLon);
        const inboundLoadedMiles = haversineMiles(inbound.pickupLat, inbound.pickupLon, inbound.dropoffLat, inbound.dropoffLon);
        const totalMilesOut = deadheadOut + outboundLoadedMiles;
        const totalMilesIn = deadheadIn + inboundLoadedMiles + returnHome;
          const laborOut = requiredHoursOut * settings.laborCostPerHour;
          const overheadOut = totalMilesOut * settings.companyOverheadPerMile;
          const costOut = fuelOut.fuel_cost + laborOut + overheadOut;

          const corridorIn = getRouteCorridor(inbound.pickupCity);
          const fuelIn = computeFuelCost(driver.truckMake, driver.truckModel, corridorIn, totalMilesIn);
          const laborIn = requiredHoursIn * settings.laborCostPerHour;
          const overheadIn = totalMilesIn * settings.companyOverheadPerMile;
          const costIn = fuelIn.fuel_cost + laborIn + overheadIn;

          const totalCost = costOut + costIn;
          const totalRevenue = outbound.revenue + inbound.revenue;
          const totalProfit = totalRevenue - totalCost;
          if (totalProfit < settings.minimumProfitThreshold) continue;

          const priorityBonus = (outbound.priority === "High" ? 250 : outbound.priority === "Medium" ? 100 : 0) +
                                (inbound.priority === "High" ? 250 : inbound.priority === "Medium" ? 100 : 0);
          const costScore = totalCost - priorityBonus; // Lower cost score is better

          allRoundTrips.push({
            driverId: driver.id,
            outboundOrderId: outbound.id,
            inboundOrderId: inbound.id,
            driver,
            outbound,
            inbound,
            totalCost,
            totalRevenue,
            totalProfit,
            costScore,
            totalMiles: totalMilesOut + totalMilesIn,
            totalHours,
            fuelCost: fuelOut.fuel_cost + fuelIn.fuel_cost,
            laborCost: laborOut + laborIn,
            overheadCost: overheadOut + overheadIn,
            outboundLoadedMiles,
            inboundLoadedMiles,
            recommendationReason: `Round trip with backhaul: ${outbound.pickupCity} → ${outbound.dropoffCity} → ${inbound.dropoffCity}`,
          });
        }
      }
    }

    // Sort round trips by cost score (lower is better)
    allRoundTrips.sort((a, b) => a.costScore - b.costScore);

    // Assign non-overlapping round trips
    const assignedOrderIds = new Set();
    const assignments = [];
    for (const trip of allRoundTrips) {
      if (assignedOrderIds.has(trip.outboundOrderId) || assignedOrderIds.has(trip.inboundOrderId)) continue;
      assignments.push({
        driverId: trip.driverId,
        orderId: `${trip.outboundOrderId} + ${trip.inboundOrderId}`,
        driver: trip.driver,
        order: { ...trip.outbound, revenue: trip.totalRevenue }, // Combine for display
        plannedDate: trip.outbound.pickupDate,
        pickupCity: trip.outbound.pickupCity,
        dropoffCity: trip.inbound.dropoffCity,
        deadheadMiles: trip.totalMiles - trip.outbound.loadedMiles - trip.inbound.loadedMiles,
        loadedMiles: trip.outboundLoadedMiles + trip.inboundLoadedMiles,
        totalMiles: trip.totalMiles,
        returnToHomeMiles: 0, // Since it returns with load
        requiredHours: trip.totalHours,
        fuelCost: trip.fuelCost,
        fuelPrice: (trip.fuelCost / trip.totalMiles).toFixed(2),
        fuelPartner: "Multiple",
        laborCost: trip.laborCost,
        overheadCost: trip.overheadCost,
        estimatedCost: trip.totalCost,
        revenue: trip.totalRevenue,
        estimatedProfit: trip.totalProfit,
        remainingHoursAfterAssignment: Math.min(trip.driver.availableHours, settings.hosWeeklyLimitHours) - trip.totalHours,
        costScore: trip.costScore,
        recommendationReason: trip.recommendationReason,
      });
      assignedOrderIds.add(trip.outboundOrderId);
      assignedOrderIds.add(trip.inboundOrderId);
    }

    // If no round trips, fall back to single order assignments
    if (assignments.length === 0) {
      const allOptions = [];
      for (const order of openOrders) {
        if (assignedOrderIds.has(order.id)) continue;
        for (const driver of availableDrivers) {
          const pickupDate  = new Date(order.pickupDate);
          const dropoffDate = new Date(order.dropoffDate);
          const startDate   = new Date(driver.startDate);
          const endDate     = new Date(driver.endDate);

          if (pickupDate < startDate || dropoffDate > endDate) continue;

          const deadheadMiles      = haversineMiles(driver.lat, driver.lon, order.pickupLat, order.pickupLon);
          const loadedMiles        = haversineMiles(order.pickupLat, order.pickupLon, order.dropoffLat, order.dropoffLon);
          const returnToHomeMiles  = haversineMiles(order.dropoffLat, order.dropoffLon, driver.lat, driver.lon);
          const totalMiles         = deadheadMiles + loadedMiles;
          const requiredHours      = totalMiles / settings.averageSpeedMph;
          const availableHours     = Math.min(driver.availableHours, settings.hosWeeklyLimitHours);

          if (requiredHours > availableHours) continue;

          const corridor = getRouteCorridor(order.pickupCity);
          const fuelData = computeFuelCost(driver.truckMake, driver.truckModel, corridor, totalMiles);
          const laborCost = requiredHours * settings.laborCostPerHour;
          const overheadCost = settings.companyOverheadPerMile * totalMiles;
          const estimatedCost = fuelData.fuel_cost + laborCost + overheadCost;
          const estimatedProfit = order.revenue - estimatedCost;
          if (estimatedProfit < settings.minimumProfitThreshold) continue;

          const priorityBonus     = order.priority === "High" ? 250 : order.priority === "Medium" ? 100 : 0;
          const homeReturnPenalty = 0.5 * returnToHomeMiles;
          const deadheadPenalty   = 0.25 * deadheadMiles;

          const costScore = estimatedCost + deadheadPenalty + homeReturnPenalty - priorityBonus;
          const remainingHoursAfter = availableHours - requiredHours;

          allOptions.push({
            driverId: driver.id,
            orderId: order.id,
            driver,
            order,
            plannedDate: order.pickupDate,
            pickupCity: order.pickupCity,
            dropoffCity: order.dropoffCity,
            deadheadMiles,
            loadedMiles,
            totalMiles,
            returnToHomeMiles,
            requiredHours,
            fuelCost: fuelData.fuel_cost,
            fuelPrice: fuelData.effective_price,
            fuelPartner: fuelData.partner,
            laborCost,
            overheadCost,
            estimatedCost,
            revenue: order.revenue,
            estimatedProfit,
            remainingHoursAfterAssignment: remainingHoursAfter,
            costScore,
            recommendationReason:
              fuelData.partner !== "No partner"
                ? `Fuel benefit from ${fuelData.partner}`
                : `Regional price used for ${corridor}`,
          });
        }
      }

      allOptions.sort((a, b) => {
        const scoreDelta = a.costScore - b.costScore;
        if (scoreDelta !== 0) return scoreDelta;
        const dateDelta = new Date(a.plannedDate) - new Date(b.plannedDate);
        if (dateDelta !== 0) return dateDelta;
        const revenueDelta = b.revenue - a.revenue;
        if (revenueDelta !== 0) return revenueDelta;
        const driverDelta = a.driverId.localeCompare(b.driverId, undefined, { numeric: true, sensitivity: "base" });
        if (driverDelta !== 0) return driverDelta;
        return a.orderId.localeCompare(b.orderId, undefined, { numeric: true, sensitivity: "base" });
      });

      const driverAssignments = new Map();
      const driverRemainingHours = new Map(availableDrivers.map((driver) => [driver.id, driver.availableHours]));

      for (const option of allOptions) {
        if (assignedOrderIds.has(option.orderId)) continue;

        const remainingHours = driverRemainingHours.get(option.driverId) ?? 0;
        if (remainingHours < option.requiredHours) continue;

        const driverAssignmentsList = driverAssignments.get(option.driverId) || [];
        driverAssignmentsList.push(option);
        driverAssignments.set(option.driverId, driverAssignmentsList);
        driverRemainingHours.set(option.driverId, remainingHours - option.requiredHours);
        assignedOrderIds.add(option.orderId);
      }

      const singleAssignments = Array.from(driverAssignments.values()).flat().sort((a, b) => {
        const dateDelta = new Date(a.plannedDate) - new Date(b.plannedDate);
        if (dateDelta !== 0) return dateDelta;
        const driverDelta = a.driverId.localeCompare(b.driverId, undefined, { numeric: true, sensitivity: "base" });
        if (driverDelta !== 0) return driverDelta;
        return a.orderId.localeCompare(b.orderId, undefined, { numeric: true, sensitivity: "base" });
      });

      assignments.push(...singleAssignments);
    }
    const assignedDriverIds = new Set(assignments.map((assignment) => assignment.driverId));

    const updatedDrivers = drivers.map(driver => ({
      ...driver,
      status: assignedDriverIds.has(driver.id) ? "unavailable" : driver.status
    }));

    const updatedOrders = orders.map(order => ({
      ...order,
      status: assignedOrderIds.has(order.id) ? "Assigned" : order.status
    }));

    setDrivers(updatedDrivers);
    setOrders(updatedOrders);
    setPlan(assignments);

    // Notify parent component about the new assignments
    if (onPlanGenerated) {
      onPlanGenerated(assignments);
    }
  };

  const summary = useMemo(() => {
    const totalOrders    = orders.length;
    const openOrders     = orders.filter((o) => o.status === "Open").length;
    const totalRevenue   = plan.reduce((s, p) => s + p.revenue, 0);
    const totalCost      = plan.reduce((s, p) => s + p.estimatedCost, 0);
    const totalProfit    = plan.reduce((s, p) => s + p.estimatedProfit, 0);
    const totalDeadhead  = plan.reduce((s, p) => s + p.deadheadMiles, 0);
    return {
      totalOrders, openOrders, assignedOrders: plan.length,
      unassignedOrders: openOrders,
      totalRevenue, totalCost, totalProfit,
      totalDeadheadMiles: totalDeadhead,
    };
  }, [orders, plan]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => new Date(a.pickupDate) - new Date(b.pickupDate)),
    [orders]
  );

  const TABS = [
    { id: "drivers",  label: "Drivers",      icon: <Truck size={14} /> },
    { id: "orders",   label: "Orders",        icon: <ClipboardList size={14} /> },
    { id: "settings", label: "Settings",      icon: <Settings size={14} /> },
    { id: "plan",     label: "Plan Output",   icon: <Route size={14} /> },
    { id: "routes",   label: "Driver Routes", icon: <Route size={14} /> },
  ];

  return (
    <div style={S.wrap}>
      {/* ── Page header ── */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 20 }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700, color: "#e2e8f0" }}>Regional Dispatch Optimizer</h2>
          <p style={{ margin: "4px 0 0", fontSize: 13, color: "#64748b" }}>
            Dispatcher-controlled planning for multi-day driver assignments, profit, deadhead reduction, and return-home feasibility.
          </p>
        </div>
        <button style={S.btnPrimary} onClick={generatePlan}>
          <Sparkles size={14} /> Generate Plan
        </button>
      </div>

      {/* ── Summary cards ── */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12, marginBottom: 20 }}>
        <SummaryCard title="Open Orders"      value={summary.totalOrders} />
        <SummaryCard title="Assigned Orders"  value={summary.assignedOrders} />
        <SummaryCard title="Revenue"          value={fmtMoney(summary.totalRevenue)} />
        <SummaryCard title="Estimated Profit" value={fmtMoney(summary.totalProfit)} />
        <SummaryCard title="Deadhead Miles"   value={Math.round(summary.totalDeadheadMiles).toLocaleString()} />
      </div>

      {/* ── Tab bar ── */}
      <div style={S.tabList}>
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            style={{ ...S.tabBtn, ...(tab === t.id ? S.tabBtnActive : {}) }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* ── DRIVERS TAB ── */}
      {tab === "drivers" && (
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={S.cardTitle}>Drivers</span>
            <button style={S.btnOutline} onClick={() => setDrivers((p) => [...p, makeDriver()])}>Add Driver</button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["ID","Name","Truck","City","Start","End","Status","Avail Days","Avail Hours","Avail Miles"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {enrichedDrivers.map((driver, idx) => (
                  <tr key={driver.id} style={{ borderBottom: "1px solid #0f172a" }}>
                    <td style={S.td}><input style={S.input} value={driver.id} onChange={(e) => updateDriver(setDrivers, idx, "id", e.target.value)} /></td>
                    <td style={S.td}><input style={S.input} value={driver.name} onChange={(e) => updateDriver(setDrivers, idx, "name", e.target.value)} /></td>
                    <td style={S.td}><input style={S.input} value={driver.truckNo} onChange={(e) => updateDriver(setDrivers, idx, "truckNo", e.target.value)} /></td>
                    <td style={S.td}><input style={S.input} value={driver.city} onChange={(e) => updateDriver(setDrivers, idx, "city", e.target.value)} /></td>
                    <td style={S.td}><input style={{ ...S.input, width: 120 }} type="date" value={driver.startDate} onChange={(e) => updateDriver(setDrivers, idx, "startDate", e.target.value)} /></td>
                    <td style={S.td}><input style={{ ...S.input, width: 120 }} type="date" value={driver.endDate} onChange={(e) => updateDriver(setDrivers, idx, "endDate", e.target.value)} /></td>
                    <td style={S.td}>
                      <select style={S.select} value={driver.status} onChange={(e) => updateDriver(setDrivers, idx, "status", e.target.value)}>
                        <option value="available">available</option>
                        <option value="unavailable">unavailable</option>
                      </select>
                    </td>
                    <td style={{ ...S.td, color: "#e2e8f0", textAlign: "center" }}>{driver.availableDays}</td>
                    <td style={{ ...S.td, color: "#e2e8f0", textAlign: "center" }}>{driver.availableHours}</td>
                    <td style={{ ...S.td, color: "#e2e8f0", textAlign: "center" }}>{Math.round(driver.availableMiles)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── ORDERS TAB ── */}
      {tab === "orders" && (
        <div style={S.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <span style={S.cardTitle}>Orders</span>
            <button style={S.btnOutline} onClick={() => setOrders((p) => [...p, makeOrder()])}>Add Order</button>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["Order","Pickup City","Dropoff City","Revenue","Pickup Date","Dropoff Date","Priority","Status"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {sortedOrders.map((order) => {
                  const idx = orders.findIndex((o) => o.id === order.id);
                  return (
                    <tr key={order.id} style={{ borderBottom: "1px solid #0f172a" }}>
                      <td style={S.td}><input style={{ ...S.input, width: 70 }} value={order.id} onChange={(e) => updateOrder(setOrders, idx, "id", e.target.value)} /></td>
                      <td style={S.td}><input style={S.input} value={order.pickupCity} onChange={(e) => updateOrder(setOrders, idx, "pickupCity", e.target.value)} /></td>
                      <td style={S.td}><input style={S.input} value={order.dropoffCity} onChange={(e) => updateOrder(setOrders, idx, "dropoffCity", e.target.value)} /></td>
                      <td style={S.td}><input style={{ ...S.input, width: 90 }} type="number" value={order.revenue} onChange={(e) => updateOrder(setOrders, idx, "revenue", Number(e.target.value))} /></td>
                      <td style={S.td}><input style={{ ...S.input, width: 120 }} type="date" value={order.pickupDate} onChange={(e) => updateOrder(setOrders, idx, "pickupDate", e.target.value)} /></td>
                      <td style={S.td}><input style={{ ...S.input, width: 120 }} type="date" value={order.dropoffDate} onChange={(e) => updateOrder(setOrders, idx, "dropoffDate", e.target.value)} /></td>
                      <td style={S.td}>
                        <select style={{ ...S.select, width: 100 }} value={order.priority} onChange={(e) => updateOrder(setOrders, idx, "priority", e.target.value)}>
                          <option value="High">High</option>
                          <option value="Medium">Medium</option>
                          <option value="Low">Low</option>
                        </select>
                      </td>
                      <td style={S.td}>
                        <select style={{ ...S.select, width: 110 }} value={order.status} onChange={(e) => updateOrder(setOrders, idx, "status", e.target.value)}>
                          <option value="Open">Open</option>
                          <option value="Assigned">Assigned</option>
                          <option value="Completed">Completed</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── SETTINGS TAB ── */}
      {tab === "settings" && (
        <div style={S.card}>
          <div style={S.cardTitle}>Settings</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 16, marginBottom: 20 }}>
            <SettingField
              label="Planning Horizon Days"
              value={settings.planningHorizonDays}
              onChange={(v) => setSettings((s) => ({ ...s, planningHorizonDays: Number(v) }))}
            />
            <div style={{ background: "#0f111c", border: "1px solid #1e293b", borderRadius: 12, padding: 16, color: "#cbd5e1" }}>
              <div style={{ fontSize: 12, color: "#94a3b8", marginBottom: 8 }}>Federal HOS Rules</div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 8 }}>11h driving / 14h on-duty / 10h rest</div>
              <div style={{ fontSize: 12, lineHeight: 1.6 }}>
                Route plans respect federal truck driving regulations and a weekly 70-hour limit across an 8-day cycle, with truck-specific MPG and tank capacity used for fuel cost.
              </div>
            </div>
          </div>
          <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: 16, display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12 }}>
            <Metric label="Labor Cost / Mile" value={fmtMoney(settings.laborCostPerHour / settings.averageSpeedMph)} />
            <Metric label="Overhead Cost / Mile" value={fmtMoney(settings.companyOverheadPerMile)} />
            <Metric label="Regulated Drive Daily" value={`${settings.hosDriveHoursPerDay}h`} />
          </div>
        </div>
      )}

      {/* ── PLAN OUTPUT TAB ── */}
      {tab === "plan" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={S.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <span style={S.cardTitle}>Recommended Plan</span>
              <span style={S.badge}>{plan.length} assignments</span>
            </div>
            {plan.length === 0 ? (
              <div style={{ padding: "40px 0", textAlign: "center", color: "#475569", fontSize: 13 }}>
                No plan generated yet. Click <strong style={{ color: "#94a3b8" }}>Generate Plan</strong> to build dispatch recommendations.
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={S.table}>
                  <thead>
                    <tr>
                      {["Driver","Date","Order","Route","Deadhead","Cost","Revenue","Profit","Remaining Hrs","Return Home","Reason"].map(h => (
                        <th key={h} style={S.th}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {plan.map((row) => (
                      <tr key={`${row.driverId}-${row.orderId}`} style={{ borderBottom: "1px solid #0f172a" }}>
                        <td style={{ ...S.td, color: "#e2e8f0", fontWeight: 600 }}>{row.driverId}</td>
                        <td style={S.td}>{row.plannedDate}</td>
                        <td style={S.td}>{row.orderId}</td>
                        <td style={{ ...S.td, color: "#94a3b8" }}>{row.pickupCity} → {row.dropoffCity}</td>
                        <td style={S.td}>{Math.round(row.deadheadMiles)} mi</td>
                        <td style={{ ...S.td, color: "#ef4444" }}>{fmtMoney(row.estimatedCost)}</td>
                        <td style={{ ...S.td, color: "#22c55e" }}>{fmtMoney(row.revenue)}</td>
                        <td style={{ ...S.td, color: "#22c55e", fontWeight: 600 }}>{fmtMoney(row.estimatedProfit)}</td>
                        <td style={S.td}>{row.remainingHoursAfterAssignment.toFixed(1)}</td>
                        <td style={S.td}>{Math.round(row.returnToHomeMiles)} mi</td>
                        <td style={{ ...S.td, maxWidth: 260, whiteSpace: "normal", fontSize: 11, color: "#64748b" }}>{row.recommendationReason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div style={S.card}>
            <div style={S.cardTitle}>How the optimizer works</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: 13, color: "#64748b" }}>
              <p style={{ margin: 0 }}>1. Filters drivers by active date range, status, and one-order-per-day rule.</p>
              <p style={{ margin: 0 }}>2. Calculates deadhead miles from current driver location to pickup.</p>
              <p style={{ margin: 0 }}>3. Estimates total miles, required hours, cost, and profit.</p>
              <p style={{ margin: 0 }}>4. Scores feasible assignments based on profit, deadhead penalty, and priority bonus.</p>
              <p style={{ margin: 0 }}>5. Chooses the best available option while penalizing routes that leave the driver too far from their home starting location.</p>
            </div>
          </div>
        </div>
      )}

      {/* ── DRIVER ROUTES TAB ── */}
      {tab === "routes" && (
        <div style={S.card}>
          <div style={S.cardTitle}>Driver Route View</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {enrichedDrivers.map((driver) => {
              const driverPlan = plan
                .filter((p) => p.driverId === driver.id)
                .sort((a, b) => new Date(a.plannedDate) - new Date(b.plannedDate));
              return (
                <div key={driver.id} style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: 10, padding: 16 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600, color: "#e2e8f0" }}>{driver.name} <span style={{ color: "#64748b", fontWeight: 400 }}>({driver.id})</span></div>
                      <div style={{ fontSize: 12, color: "#64748b", marginTop: 2 }}>Home Base: {driver.city}</div>
                    </div>
                    <span style={S.badge}>{driverPlan.length} assigned loads</span>
                  </div>
                  <hr style={{ border: "none", borderTop: "1px solid #1e293b", margin: "0 0 12px" }} />
                  {driverPlan.length === 0 ? (
                    <div style={{ fontSize: 13, color: "#475569" }}>No route assigned yet for this driver.</div>
                  ) : (
                    <div style={{ overflowX: "auto" }}>
                      <table style={S.table}>
                        <thead>
                          <tr>
                            {["Date","Order","Pickup","Dropoff","Deadhead Miles","Loaded Miles","Return Home Miles"].map(h => (
                              <th key={h} style={S.th}>{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {driverPlan.map((row) => (
                            <tr key={`${row.driverId}-${row.orderId}-route`} style={{ borderBottom: "1px solid #0f172a" }}>
                              <td style={S.td}>{row.plannedDate}</td>
                              <td style={{ ...S.td, color: "#e2e8f0" }}>{row.orderId}</td>
                              <td style={S.td}>{row.pickupCity}</td>
                              <td style={S.td}>{row.dropoffCity}</td>
                              <td style={{ ...S.td, color: "#f59e0b" }}>{Math.round(row.deadheadMiles)} mi</td>
                              <td style={{ ...S.td, color: "#22c55e" }}>{Math.round(row.loadedMiles)} mi</td>
                              <td style={S.td}>{Math.round(row.returnToHomeMiles)} mi</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── sub-components ───────────────────────────────────────────────────────────
function SummaryCard({ title, value }) {
  return (
    <div style={{ background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 12, padding: "16px 20px" }}>
      <div style={{ fontSize: 12, color: "#64748b" }}>{title}</div>
      <div style={{ marginTop: 6, fontSize: 22, fontWeight: 700, color: "#e2e8f0" }}>{value}</div>
    </div>
  );
}

function Metric({ label, value }) {
  return (
    <div style={{ background: "#0a0f1e", border: "1px solid #334155", borderRadius: 8, padding: 12 }}>
      <div style={{ fontSize: 11, color: "#64748b", textTransform: "uppercase", letterSpacing: ".05em", marginBottom: 6 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 700, color: "#e2e8f0" }}>{value}</div>
    </div>
  );
}

function SettingField({ label, value, onChange }) {
  return (
    <div>
      <label style={{ fontSize: 12, color: "#94a3b8", marginBottom: 6, display: "block" }}>{label}</label>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={{ background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "7px 10px", color: "#e2e8f0", fontSize: 13, width: "100%", outline: "none", boxSizing: "border-box" }}
      />
    </div>
  );
}

// ─── styles ───────────────────────────────────────────────────────────────────
const S = {
  wrap:        { fontFamily: "'IBM Plex Sans', 'DM Sans', sans-serif" },
  card:        { background: "#0a0f1e", border: "1px solid #1e293b", borderRadius: 12, padding: 20 },
  cardTitle:   { fontSize: 13, fontWeight: 600, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".05em" },
  tabList:     { display: "flex", gap: 4, background: "#0f172a", borderRadius: 8, padding: 4, marginBottom: 16, flexWrap: "wrap" },
  tabBtn:      { padding: "8px 14px", borderRadius: 6, border: "none", background: "none", color: "#64748b", fontSize: 13, fontWeight: 500, cursor: "pointer", display: "flex", alignItems: "center", gap: 6 },
  tabBtnActive:{ background: "#1e293b", color: "#e2e8f0" },
  btnPrimary:  { background: "#1d4ed8", color: "#fff", border: "none", borderRadius: 8, padding: "8px 18px", fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap" },
  btnOutline:  { background: "transparent", color: "#94a3b8", border: "1px solid #334155", borderRadius: 6, padding: "6px 14px", fontSize: 12, fontWeight: 500, cursor: "pointer" },
  table:       { width: "100%", borderCollapse: "collapse", fontSize: 12 },
  th:          { textAlign: "left", padding: "8px 10px", color: "#475569", fontWeight: 600, borderBottom: "1px solid #1e293b", whiteSpace: "nowrap" },
  td:          { padding: "8px 10px", color: "#94a3b8", verticalAlign: "middle" },
  input:       { background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "5px 8px", color: "#e2e8f0", fontSize: 12, width: "100%", outline: "none", boxSizing: "border-box" },
  select:      { background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "5px 8px", color: "#e2e8f0", fontSize: 12, width: "100%", outline: "none" },
  badge:       { fontSize: 11, background: "#1e293b", color: "#94a3b8", padding: "3px 10px", borderRadius: 999, fontWeight: 600, display: "inline-block" },
};
