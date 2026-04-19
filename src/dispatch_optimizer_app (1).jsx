import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Truck, Route, Settings, ClipboardList, Sparkles } from "lucide-react";

const INITIAL_SETTINGS = {
  planningHorizonDays: 3,
  maxWorkDaysPerDriver: 3,
  maxHoursPerDay: 11,
  averageSpeedMph: 50,
  laborCostPerHour: 30,
  dieselPricePerGallon: 4,
  truckMpg: 6.5,
  overheadCostPerMile: 0.45,
  deadheadPenaltyFactor: 0.25,
  minimumProfitThreshold: 0,
};

const INITIAL_DRIVERS = [
  {
    id: "D1",
    name: "Driver Phoenix",
    truckNo: "T1001",
    city: "Phoenix AZ",
    lat: 33.4484,
    lon: -112.074,
    startDate: "2026-04-20",
    endDate: "2026-04-22",
    status: "available",
    equipmentType: "semi_truck_trailer",
  },
  {
    id: "D2",
    name: "Driver Tucson",
    truckNo: "T1002",
    city: "Tucson AZ",
    lat: 32.2226,
    lon: -110.9747,
    startDate: "2026-04-20",
    endDate: "2026-04-22",
    status: "available",
    equipmentType: "semi_truck_trailer",
  },
  {
    id: "D3",
    name: "Driver Flagstaff",
    truckNo: "T1003",
    city: "Flagstaff AZ",
    lat: 35.1983,
    lon: -111.6513,
    startDate: "2026-04-21",
    endDate: "2026-04-23",
    status: "available",
    equipmentType: "semi_truck_trailer",
  },
  {
    id: "D4",
    name: "Driver Yuma",
    truckNo: "T1004",
    city: "Yuma AZ",
    lat: 32.6927,
    lon: -114.6277,
    startDate: "2026-04-21",
    endDate: "2026-04-23",
    status: "available",
    equipmentType: "semi_truck_trailer",
  },
  {
    id: "D5",
    name: "Driver Prescott",
    truckNo: "T1005",
    city: "Prescott AZ",
    lat: 34.54,
    lon: -112.4685,
    startDate: "2026-04-22",
    endDate: "2026-04-24",
    status: "available",
    equipmentType: "semi_truck_trailer",
  },
];

const INITIAL_ORDERS = [
  {
    id: "O1",
    pickupCity: "Phoenix AZ",
    pickupLat: 33.4484,
    pickupLon: -112.074,
    dropoffCity: "Los Angeles CA",
    dropoffLat: 34.0522,
    dropoffLon: -118.2437,
    revenue: 3200,
    pickupDate: "2026-04-20",
    dropoffDate: "2026-04-21",
    priority: "High",
    status: "Open",
  },
  {
    id: "O2",
    pickupCity: "Tucson AZ",
    pickupLat: 32.2226,
    pickupLon: -110.9747,
    dropoffCity: "San Diego CA",
    dropoffLat: 32.7157,
    dropoffLon: -117.1611,
    revenue: 3000,
    pickupDate: "2026-04-20",
    dropoffDate: "2026-04-21",
    priority: "Medium",
    status: "Open",
  },
  {
    id: "O3",
    pickupCity: "Phoenix AZ",
    pickupLat: 33.4484,
    pickupLon: -112.074,
    dropoffCity: "Riverside CA",
    dropoffLat: 33.9806,
    dropoffLon: -117.3755,
    revenue: 2800,
    pickupDate: "2026-04-20",
    dropoffDate: "2026-04-21",
    priority: "High",
    status: "Open",
  },
  {
    id: "O4",
    pickupCity: "Yuma AZ",
    pickupLat: 32.6927,
    pickupLon: -114.6277,
    dropoffCity: "Anaheim CA",
    dropoffLat: 33.8366,
    dropoffLon: -117.9143,
    revenue: 2400,
    pickupDate: "2026-04-20",
    dropoffDate: "2026-04-21",
    priority: "Low",
    status: "Open",
  },
  {
    id: "O5",
    pickupCity: "Flagstaff AZ",
    pickupLat: 35.1983,
    pickupLon: -111.6513,
    dropoffCity: "Fresno CA",
    dropoffLat: 36.7378,
    dropoffLon: -119.7871,
    revenue: 3100,
    pickupDate: "2026-04-21",
    dropoffDate: "2026-04-22",
    priority: "High",
    status: "Open",
  },
  {
    id: "O6",
    pickupCity: "Prescott AZ",
    pickupLat: 34.54,
    pickupLon: -112.4685,
    dropoffCity: "Bakersfield CA",
    dropoffLat: 35.3733,
    dropoffLon: -119.0187,
    revenue: 2900,
    pickupDate: "2026-04-21",
    dropoffDate: "2026-04-22",
    priority: "Medium",
    status: "Open",
  },
  {
    id: "O7",
    pickupCity: "Tucson AZ",
    pickupLat: 32.2226,
    pickupLon: -110.9747,
    dropoffCity: "Long Beach CA",
    dropoffLat: 33.7701,
    dropoffLon: -118.1937,
    revenue: 3300,
    pickupDate: "2026-04-21",
    dropoffDate: "2026-04-22",
    priority: "High",
    status: "Open",
  },
  {
    id: "O8",
    pickupCity: "Phoenix AZ",
    pickupLat: 33.4484,
    pickupLon: -112.074,
    dropoffCity: "Las Vegas NV",
    dropoffLat: 36.1699,
    dropoffLon: -115.1398,
    revenue: 2200,
    pickupDate: "2026-04-21",
    dropoffDate: "2026-04-22",
    priority: "Medium",
    status: "Open",
  },
  {
    id: "O9",
    pickupCity: "Yuma AZ",
    pickupLat: 32.6927,
    pickupLon: -114.6277,
    dropoffCity: "San Bernardino CA",
    dropoffLat: 34.1083,
    dropoffLon: -117.2898,
    revenue: 2600,
    pickupDate: "2026-04-22",
    dropoffDate: "2026-04-23",
    priority: "Medium",
    status: "Open",
  },
  {
    id: "O10",
    pickupCity: "Flagstaff AZ",
    pickupLat: 35.1983,
    pickupLon: -111.6513,
    dropoffCity: "Sacramento CA",
    dropoffLat: 38.5816,
    dropoffLon: -121.4944,
    revenue: 3600,
    pickupDate: "2026-04-22",
    dropoffDate: "2026-04-23",
    priority: "High",
    status: "Open",
  },
  {
    id: "O11",
    pickupCity: "Phoenix AZ",
    pickupLat: 33.4484,
    pickupLon: -112.074,
    dropoffCity: "San Jose CA",
    dropoffLat: 37.3382,
    dropoffLon: -121.8863,
    revenue: 3500,
    pickupDate: "2026-04-22",
    dropoffDate: "2026-04-23",
    priority: "High",
    status: "Open",
  },
  {
    id: "O12",
    pickupCity: "Tucson AZ",
    pickupLat: 32.2226,
    pickupLon: -110.9747,
    dropoffCity: "Oakland CA",
    dropoffLat: 37.8044,
    dropoffLon: -122.2711,
    revenue: 3400,
    pickupDate: "2026-04-22",
    dropoffDate: "2026-04-23",
    priority: "Medium",
    status: "Open",
  },
];

function haversineMiles(lat1, lon1, lat2, lon2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function dateDiffDays(start, end) {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24));
}

function fmtMoney(value) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(value);
}

function computeCostPerMile(settings) {
  const fuel = settings.dieselPricePerGallon / settings.truckMpg;
  const labor = settings.laborCostPerHour / settings.averageSpeedMph;
  const total = fuel + labor + settings.overheadCostPerMile;
  return { fuel, labor, total };
}

function addDriver() {
  return {
    id: `D${Math.random().toString(36).slice(2, 6)}`,
    name: "New Driver",
    truckNo: "T0000",
    city: "Phoenix AZ",
    lat: 33.4484,
    lon: -112.074,
    startDate: "2026-04-20",
    endDate: "2026-04-22",
    status: "available",
    equipmentType: "semi_truck_trailer",
  };
}

function addOrder() {
  return {
    id: `O${Math.random().toString(36).slice(2, 6)}`,
    pickupCity: "Phoenix AZ",
    pickupLat: 33.4484,
    pickupLon: -112.074,
    dropoffCity: "Los Angeles CA",
    dropoffLat: 34.0522,
    dropoffLon: -118.2437,
    revenue: 2500,
    pickupDate: "2026-04-20",
    dropoffDate: "2026-04-21",
    priority: "Medium",
    status: "Open",
  };
}

export default function DispatchOptimizerApp() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [plan, setPlan] = useState([]);

  const cpm = useMemo(() => computeCostPerMile(settings), [settings]);

  const enrichedDrivers = useMemo(() => {
    return drivers.map((driver) => {
      const availableDays = dateDiffDays(driver.startDate, driver.endDate) + 1;
      const availableHours = availableDays * settings.maxHoursPerDay;
      const availableMiles = availableHours * settings.averageSpeedMph;
      return {
        ...driver,
        availableDays,
        availableHours,
        availableMiles,
      };
    });
  }, [drivers, settings]);

  const generatePlan = () => {
    const openOrders = [...orders]
      .filter((o) => o.status === "Open")
      .sort((a, b) => new Date(a.pickupDate) - new Date(b.pickupDate));

    const driverState = enrichedDrivers.map((d) => ({
      ...d,
      remainingHours: d.availableHours,
      currentLat: d.lat,
      currentLon: d.lon,
      homeLat: d.lat,
      homeLon: d.lon,
      assignedDates: new Set(),
    }));

    const results = [];

    for (const order of openOrders) {
      const options = [];

      for (const driver of driverState) {
        const pickupDate = new Date(order.pickupDate);
        const dropoffDate = new Date(order.dropoffDate);
        const startDate = new Date(driver.startDate);
        const endDate = new Date(driver.endDate);

        const activeWindow = pickupDate >= startDate && dropoffDate <= endDate;
        const sameDayTaken = driver.assignedDates.has(order.pickupDate);
        if (!activeWindow || sameDayTaken || driver.status !== "available") continue;

        const deadheadMiles = haversineMiles(driver.currentLat, driver.currentLon, order.pickupLat, order.pickupLon);
        const loadedMiles = haversineMiles(order.pickupLat, order.pickupLon, order.dropoffLat, order.dropoffLon);
        const returnToHomeMiles = haversineMiles(order.dropoffLat, order.dropoffLon, driver.homeLat, driver.homeLon);
        const totalMiles = deadheadMiles + loadedMiles;
        const requiredHours = totalMiles / settings.averageSpeedMph;
        const returnHours = returnToHomeMiles / settings.averageSpeedMph;

        if (requiredHours + returnHours > driver.remainingHours) continue;

        const estimatedCost = totalMiles * cpm.total;
        const estimatedProfit = order.revenue - estimatedCost;
        if (estimatedProfit < settings.minimumProfitThreshold) continue;

        const priorityBonus = order.priority === "High" ? 250 : order.priority === "Medium" ? 100 : 0;
        const homeReturnPenalty = settings.deadheadPenaltyFactor * returnToHomeMiles;
        const score = estimatedProfit - settings.deadheadPenaltyFactor * deadheadMiles - homeReturnPenalty + priorityBonus;

        options.push({
          driverId: driver.id,
          orderId: order.id,
          plannedDate: order.pickupDate,
          pickupCity: order.pickupCity,
          dropoffCity: order.dropoffCity,
          deadheadMiles,
          loadedMiles,
          totalMiles,
          returnToHomeMiles,
          requiredHours,
          estimatedCost,
          revenue: order.revenue,
          estimatedProfit,
          remainingHoursAfterAssignment: driver.remainingHours - requiredHours,
          score,
          recommendationReason:
            returnToHomeMiles < 120
              ? "Profitable load with manageable return-home distance"
              : deadheadMiles < 80
                ? "Strong pickup fit with low repositioning"
                : "Best feasible option while preserving home return",
        });
      }

      if (options.length > 0) {
        options.sort((a, b) => b.score - a.score);
        const best = options[0];
        results.push(best);

        const assignedDriver = driverState.find((d) => d.id === best.driverId);
        if (assignedDriver) {
          assignedDriver.remainingHours = best.remainingHoursAfterAssignment;
          assignedDriver.currentLat = orders.find((o) => o.id === best.orderId)?.dropoffLat ?? assignedDriver.currentLat;
          assignedDriver.currentLon = orders.find((o) => o.id === best.orderId)?.dropoffLon ?? assignedDriver.currentLon;
          assignedDriver.assignedDates.add(best.plannedDate);
        }
      }
    }

    setPlan(results);
  };

  const summary = useMemo(() => {
    const totalOrders = orders.filter((o) => o.status === "Open").length;
    const assignedOrders = plan.length;
    const totalRevenue = plan.reduce((sum, p) => sum + p.revenue, 0);
    const totalCost = plan.reduce((sum, p) => sum + p.estimatedCost, 0);
    const totalProfit = plan.reduce((sum, p) => sum + p.estimatedProfit, 0);
    const totalDeadheadMiles = plan.reduce((sum, p) => sum + p.deadheadMiles, 0);
    return {
      totalOrders,
      assignedOrders,
      unassignedOrders: totalOrders - assignedOrders,
      totalRevenue,
      totalCost,
      totalProfit,
      totalDeadheadMiles,
    };
  }, [orders, plan]);

  const sortedOrders = useMemo(() => {
    return [...orders].sort((a, b) => new Date(a.pickupDate) - new Date(b.pickupDate));
  }, [orders]);

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Regional Dispatch Optimizer</h1>
            <p className="mt-1 text-sm text-slate-600">
              Dispatcher-controlled planning tool for optimizing multi-day driver assignments, profit, deadhead reduction, and return-home feasibility.
            </p>
          </div>
          <Button className="gap-2 rounded-2xl" onClick={generatePlan}>
            <Sparkles className="h-4 w-4" /> Generate Plan
          </Button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <SummaryCard title="Open Orders" value={summary.totalOrders} />
          <SummaryCard title="Assigned Orders" value={summary.assignedOrders} />
          <SummaryCard title="Revenue" value={fmtMoney(summary.totalRevenue)} />
          <SummaryCard title="Estimated Profit" value={fmtMoney(summary.totalProfit)} />
          <SummaryCard title="Deadhead Miles" value={Math.round(summary.totalDeadheadMiles).toString()} />
        </div>

        <Tabs defaultValue="drivers" className="space-y-4">
          <TabsList className="grid w-full grid-cols-5 rounded-2xl">
            <TabsTrigger value="drivers" className="gap-2"><Truck className="h-4 w-4" />Drivers</TabsTrigger>
            <TabsTrigger value="orders" className="gap-2"><ClipboardList className="h-4 w-4" />Orders</TabsTrigger>
            <TabsTrigger value="settings" className="gap-2"><Settings className="h-4 w-4" />Settings</TabsTrigger>
            <TabsTrigger value="plan" className="gap-2"><Route className="h-4 w-4" />Plan Output</TabsTrigger>
            <TabsTrigger value="routes" className="gap-2"><Route className="h-4 w-4" />Driver Routes</TabsTrigger>
          </TabsList>

          <TabsContent value="drivers">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Drivers</CardTitle>
                <Button variant="outline" onClick={() => setDrivers((prev) => [...prev, addDriver()])}>Add Driver</Button>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead>
                      <TableHead>Name</TableHead>
                      <TableHead>Truck</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Start</TableHead>
                      <TableHead>End</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Avail Days</TableHead>
                      <TableHead>Avail Hours</TableHead>
                      <TableHead>Avail Miles</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {enrichedDrivers.map((driver, idx) => (
                      <TableRow key={driver.id}>
                        <TableCell><Input value={driver.id} onChange={(e) => updateDriver(setDrivers, idx, "id", e.target.value)} /></TableCell>
                        <TableCell><Input value={driver.name} onChange={(e) => updateDriver(setDrivers, idx, "name", e.target.value)} /></TableCell>
                        <TableCell><Input value={driver.truckNo} onChange={(e) => updateDriver(setDrivers, idx, "truckNo", e.target.value)} /></TableCell>
                        <TableCell><Input value={driver.city} onChange={(e) => updateDriver(setDrivers, idx, "city", e.target.value)} /></TableCell>
                        <TableCell><Input type="date" value={driver.startDate} onChange={(e) => updateDriver(setDrivers, idx, "startDate", e.target.value)} /></TableCell>
                        <TableCell><Input type="date" value={driver.endDate} onChange={(e) => updateDriver(setDrivers, idx, "endDate", e.target.value)} /></TableCell>
                        <TableCell>
                          <Select value={driver.status} onValueChange={(value) => updateDriver(setDrivers, idx, "status", value)}>
                            <SelectTrigger><SelectValue /></SelectTrigger>
                            <SelectContent>
                              <SelectItem value="available">available</SelectItem>
                              <SelectItem value="unavailable">unavailable</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{driver.availableDays}</TableCell>
                        <TableCell>{driver.availableHours}</TableCell>
                        <TableCell>{Math.round(driver.availableMiles)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Orders</CardTitle>
                <Button variant="outline" onClick={() => setOrders((prev) => [...prev, addOrder()])}>Add Order</Button>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Order</TableHead>
                      <TableHead>Pickup</TableHead>
                      <TableHead>Dropoff</TableHead>
                      <TableHead>Revenue</TableHead>
                      <TableHead>Pickup Date</TableHead>
                      <TableHead>Dropoff Date</TableHead>
                      <TableHead>Priority</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {sortedOrders.map((order) => {
                      const idx = orders.findIndex((o) => o.id === order.id);
                      return (
                        <TableRow key={order.id}>
                          <TableCell><Input value={order.id} onChange={(e) => updateOrder(setOrders, idx, "id", e.target.value)} /></TableCell>
                          <TableCell><Input value={order.pickupCity} onChange={(e) => updateOrder(setOrders, idx, "pickupCity", e.target.value)} /></TableCell>
                          <TableCell><Input value={order.dropoffCity} onChange={(e) => updateOrder(setOrders, idx, "dropoffCity", e.target.value)} /></TableCell>
                          <TableCell><Input type="number" value={order.revenue} onChange={(e) => updateOrder(setOrders, idx, "revenue", Number(e.target.value))} /></TableCell>
                          <TableCell><Input type="date" value={order.pickupDate} onChange={(e) => updateOrder(setOrders, idx, "pickupDate", e.target.value)} /></TableCell>
                          <TableCell><Input type="date" value={order.dropoffDate} onChange={(e) => updateOrder(setOrders, idx, "dropoffDate", e.target.value)} /></TableCell>
                          <TableCell>
                            <Select value={order.priority} onValueChange={(value) => updateOrder(setOrders, idx, "priority", value)}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="High">High</SelectItem>
                                <SelectItem value="Medium">Medium</SelectItem>
                                <SelectItem value="Low">Low</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Select value={order.status} onValueChange={(value) => updateOrder(setOrders, idx, "status", value)}>
                              <SelectTrigger><SelectValue /></SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Open">Open</SelectItem>
                                <SelectItem value="Assigned">Assigned</SelectItem>
                                <SelectItem value="Completed">Completed</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="settings">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Settings</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                <SettingField label="Planning Horizon Days" value={settings.planningHorizonDays} onChange={(v) => setSettings((s) => ({ ...s, planningHorizonDays: Number(v) }))} />
                <SettingField label="Max Work Days / Driver" value={settings.maxWorkDaysPerDriver} onChange={(v) => setSettings((s) => ({ ...s, maxWorkDaysPerDriver: Number(v) }))} />
                <SettingField label="Max Hours / Day" value={settings.maxHoursPerDay} onChange={(v) => setSettings((s) => ({ ...s, maxHoursPerDay: Number(v) }))} />
                <SettingField label="Average Speed MPH" value={settings.averageSpeedMph} onChange={(v) => setSettings((s) => ({ ...s, averageSpeedMph: Number(v) }))} />
                <SettingField label="Labor Cost / Hour" value={settings.laborCostPerHour} onChange={(v) => setSettings((s) => ({ ...s, laborCostPerHour: Number(v) }))} />
                <SettingField label="Diesel Price / Gallon" value={settings.dieselPricePerGallon} onChange={(v) => setSettings((s) => ({ ...s, dieselPricePerGallon: Number(v) }))} />
                <SettingField label="Truck MPG" value={settings.truckMpg} onChange={(v) => setSettings((s) => ({ ...s, truckMpg: Number(v) }))} />
                <SettingField label="Overhead Cost / Mile" value={settings.overheadCostPerMile} onChange={(v) => setSettings((s) => ({ ...s, overheadCostPerMile: Number(v) }))} />
                <SettingField label="Deadhead Penalty" value={settings.deadheadPenaltyFactor} onChange={(v) => setSettings((s) => ({ ...s, deadheadPenaltyFactor: Number(v) }))} />
                <SettingField label="Minimum Profit Threshold" value={settings.minimumProfitThreshold} onChange={(v) => setSettings((s) => ({ ...s, minimumProfitThreshold: Number(v) }))} />

                <Card className="rounded-2xl md:col-span-2 xl:col-span-3">
                  <CardContent className="grid gap-3 p-4 md:grid-cols-3">
                    <Metric label="Fuel Cost / Mile" value={fmtMoney(cpm.fuel)} />
                    <Metric label="Labor Cost / Mile" value={fmtMoney(cpm.labor)} />
                    <Metric label="Total Cost / Mile" value={fmtMoney(cpm.total)} />
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="plan">
            <div className="space-y-4">
              <Card className="rounded-2xl shadow-sm">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Recommended Plan</CardTitle>
                  <Badge variant="secondary" className="rounded-xl">{plan.length} assignments</Badge>
                </CardHeader>
                <CardContent className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Driver</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Order</TableHead>
                        <TableHead>Route</TableHead>
                        <TableHead>Deadhead</TableHead>
                        <TableHead>Cost</TableHead>
                        <TableHead>Revenue</TableHead>
                        <TableHead>Profit</TableHead>
                        <TableHead>Remaining Hours</TableHead>
                        <TableHead>Return Home Miles</TableHead>
                        <TableHead>Reason</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {plan.map((row) => (
                        <TableRow key={`${row.driverId}-${row.orderId}`}>
                          <TableCell>{row.driverId}</TableCell>
                          <TableCell>{row.plannedDate}</TableCell>
                          <TableCell>{row.orderId}</TableCell>
                          <TableCell>{row.pickupCity} → {row.dropoffCity}</TableCell>
                          <TableCell>{Math.round(row.deadheadMiles)} mi</TableCell>
                          <TableCell>{fmtMoney(row.estimatedCost)}</TableCell>
                          <TableCell>{fmtMoney(row.revenue)}</TableCell>
                          <TableCell className="font-medium">{fmtMoney(row.estimatedProfit)}</TableCell>
                          <TableCell>{row.remainingHoursAfterAssignment.toFixed(1)}</TableCell>
                          <TableCell>{Math.round(row.returnToHomeMiles)} mi</TableCell>
                          <TableCell className="max-w-64 text-sm text-slate-600">{row.recommendationReason}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  {plan.length === 0 && (
                    <div className="py-10 text-center text-sm text-slate-500">
                      No plan generated yet. Click <span className="font-medium">Generate Plan</span> to build dispatch recommendations.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="rounded-2xl shadow-sm">
                <CardHeader>
                  <CardTitle>How the optimizer works</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm text-slate-600">
                  <p>1. Filters drivers by active date range, status, and one-order-per-day rule.</p>
                  <p>2. Calculates deadhead miles from current driver location to pickup.</p>
                  <p>3. Estimates total miles, required hours, cost, and profit.</p>
                  <p>4. Scores feasible assignments based on profit, deadhead penalty, and priority bonus.</p>
                  <p>5. Chooses the best available option while penalizing routes that leave the driver too far from their home starting location.</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="routes">
            <Card className="rounded-2xl shadow-sm">
              <CardHeader>
                <CardTitle>Driver Route View</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {enrichedDrivers.map((driver) => {
                  const driverPlan = plan.filter((p) => p.driverId === driver.id).sort((a, b) => new Date(a.plannedDate) - new Date(b.plannedDate));
                  return (
                    <Card key={driver.id} className="rounded-2xl border">
                      <CardContent className="p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="text-lg font-semibold">{driver.name} ({driver.id})</div>
                            <div className="text-sm text-slate-500">Home Base: {driver.city}</div>
                          </div>
                          <Badge variant="secondary" className="rounded-xl">
                            {driverPlan.length} assigned loads
                          </Badge>
                        </div>
                        <Separator />
                        {driverPlan.length === 0 ? (
                          <div className="text-sm text-slate-500">No route assigned yet for this driver.</div>
                        ) : (
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Order</TableHead>
                                <TableHead>Pickup</TableHead>
                                <TableHead>Dropoff</TableHead>
                                <TableHead>Deadhead Miles</TableHead>
                                <TableHead>Loaded Miles</TableHead>
                                <TableHead>Return Home Miles</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {driverPlan.map((row) => (
                                <TableRow key={`${row.driverId}-${row.orderId}-route`}>
                                  <TableCell>{row.plannedDate}</TableCell>
                                  <TableCell>{row.orderId}</TableCell>
                                  <TableCell>{row.pickupCity}</TableCell>
                                  <TableCell>{row.dropoffCity}</TableCell>
                                  <TableCell>{Math.round(row.deadheadMiles)} mi</TableCell>
                                  <TableCell>{Math.round(row.loadedMiles)} mi</TableCell>
                                  <TableCell>{Math.round(row.returnToHomeMiles)} mi</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

function SummaryCard({ title, value }) {
  return (
    <Card className="rounded-2xl shadow-sm">
      <CardContent className="p-5">
        <div className="text-sm text-slate-500">{title}</div>
        <div className="mt-2 text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }) {
  return (
    <div className="rounded-2xl border bg-white p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="mt-2 text-xl font-semibold">{value}</div>
    </div>
  );
}

function SettingField({ label, value, onChange }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input type="number" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function updateDriver(setDrivers, index, key, value) {
  setDrivers((prev) => prev.map((d, i) => (i === index ? { ...d, [key]: value } : d)));
}

function updateOrder(setOrders, index, key, value) {
  setOrders((prev) => prev.map((o, i) => (i === index ? { ...o, [key]: value } : o)));
}
