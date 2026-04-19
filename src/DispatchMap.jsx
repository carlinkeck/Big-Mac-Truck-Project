import { useState, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline } from "react-leaflet";
import L from "leaflet";
import { Clock, Navigation, MapPin } from "lucide-react";

// Fix marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

// Custom icons
const createIcon = (color, initials) => L.divIcon({
  html: `<div style="background: ${color}; border-radius: 50%; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 12px; border: 3px solid white; box-shadow: 0 2px 8px rgba(0,0,0,0.3);">${initials}</div>`,
  iconSize: [40, 40],
  popupAnchor: [0, -20],
});

const pickupIcon = L.icon({
  iconUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjEyIiByPSI4IiBmaWxsPSIjMjJjNTVlIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTYgMjBWMzBNMTAgMjRIMjIiIHN0cm9rZT0iIzIyYzU1ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48L3N2Zz4=",
  iconSize: [32, 32],
  popupAnchor: [0, -16],
});

const dropoffIcon = L.icon({
  iconUrl: "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgZmlsbD0ibm9uZSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxNiIgY3k9IjEyIiByPSI4IiBmaWxsPSIjZWY0NDQ0IiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiLz48cGF0aCBkPSJNMTAgOEwyMiAyME0yMiA4TDEwIDIwIiBzdHJva2U9IiNlZjQ0NDQiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PHBhdGggZD0iTTE2IDI1VjMwIiBzdHJva2U9IiNlZjQ0NDQiIHN0cm9rZS13aWR0aD0iMiIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIi8+PC9zdmc+",
  iconSize: [32, 32],
  popupAnchor: [0, -16],
});

// Calculate trip time using OSRM (Open Source Routing Machine)
const calculateTripTime = async (startLat, startLng, endLat, endLng) => {
  try {
    const response = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`
    );
    const data = await response.json();
    if (data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      return {
        distance: (route.distance / 1609.34).toFixed(1), // Convert meters to miles
        duration: Math.ceil(route.duration / 60), // Convert seconds to minutes
        geometry: route.geometry.coordinates,
      };
    }
  } catch (error) {
    console.warn("Could not fetch routing data:", error);
  }
  return null;
};

export default function DispatchMap({ drivers, selectedLoad, rankedDrivers, onTripInfoUpdate }) {
  const [routeData, setRouteData] = useState(null);
  const [tripInfo, setTripInfo] = useState({});
  const [loading, setLoading] = useState(false);

  // Calculate route when load or top driver changes
  useEffect(() => {
    if (!selectedLoad || !rankedDrivers.length) return;

    const topDriver = rankedDrivers[0];
    setLoading(true);

    (async () => {
      // Get route from top driver to pickup to dropoff
      const deadheadRoute = await calculateTripTime(
        topDriver.driver_location.latitude,
        topDriver.driver_location.longitude,
        selectedLoad.originLat,
        selectedLoad.originLng
      );

      const mainRoute = await calculateTripTime(
        selectedLoad.originLat,
        selectedLoad.originLng,
        selectedLoad.destLat,
        selectedLoad.destLng
      );

      if (deadheadRoute && mainRoute) {
        setRouteData({
          deadhead: deadheadRoute,
          main: mainRoute,
        });

        const totalMiles = parseFloat(deadheadRoute.distance) + parseFloat(mainRoute.distance);
          const actualMinutes = deadheadRoute.duration + mainRoute.duration;
          const drivingHours = actualMinutes / 60;

          const availableHOS = topDriver.hos_remaining_hours ?? 11;
          let restMinutes = 0;
          let remainingDriving = drivingHours;

          if (availableHOS < drivingHours) {
            restMinutes = 10 * 60;
            remainingDriving = Math.max(0, drivingHours - availableHOS);
          }

          const additionalSleeps = Math.floor(Math.max(0, remainingDriving - 11) / 11);
          if (additionalSleeps > 0) {
            restMinutes += additionalSleeps * 10 * 60;
          }

          setTripInfo({
            deadheadMiles: parseFloat(deadheadRoute.distance),
            deadheadMinutes: deadheadRoute.duration,
            loadMiles: parseFloat(mainRoute.distance),
            loadMinutes: mainRoute.duration,
            totalMiles,
            totalMinutes: actualMinutes,
            restMinutes,
            totalWithRest: actualMinutes + restMinutes,
          });
        }

        setLoading(false);
      })();
  }, [selectedLoad, rankedDrivers]);

  if (!selectedLoad || !rankedDrivers.length) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: 400, color: "#64748b" }}>
        Select a load to view map
      </div>
    );
  }

  const topDriver = rankedDrivers[0];

  // Center map on pickup location
  const center = [selectedLoad.originLat, selectedLoad.originLng];

  // Prepare route coordinates for polyline
  const deadheadCoords = routeData?.deadhead?.geometry?.map(coord => [coord[1], coord[0]]) || [];
  const mainCoords = routeData?.main?.geometry?.map(coord => [coord[1], coord[0]]) || [];

  return (
    <div style={{ display: "flex", flexDirection: "column", height: 600, background: "#1e293b", borderRadius: 8 }}>
      {/* Map */}
      <div style={{ flex: 1, borderRadius: "8px 8px 0 0", overflow: "hidden" }}>
        <MapContainer
          center={center}
          zoom={6}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap"
          />

          {/* Deadhead route polyline */}
          {deadheadCoords.length > 0 && (
            <Polyline positions={deadheadCoords} color="#f59e0b" weight={3} dashArray="5,5" opacity={0.8} />
          )}

          {/* Main load route polyline */}
          {mainCoords.length > 0 && (
            <Polyline positions={mainCoords} color="#22c55e" weight={4} opacity={0.8} />
          )}

          {/* Driver markers */}
          {rankedDrivers.slice(0, 3).map((driver, i) => (
            <Marker
              key={driver.driver_id}
              position={[driver.driver_location.latitude, driver.driver_location.longitude]}
              icon={createIcon(i === 0 ? "#3b82f6" : i === 1 ? "#8b5cf6" : "#6b7280", `${driver.basic_info.driver_first_name[0]}${driver.basic_info.driver_last_name[0]}`)}
            >
              <Popup>
                <div style={{ fontSize: 12 }}>
                  <strong>{driver.basic_info.driver_first_name} {driver.basic_info.driver_last_name}</strong>
                  <div style={{ color: "#666", marginTop: 4 }}>
                    {i === 0 && "🏆 Top choice"}
                    {i === 1 && "2nd choice"}
                    {i === 2 && "3rd choice"}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}

          {/* Pickup marker */}
          <Marker position={[selectedLoad.originLat, selectedLoad.originLng]} icon={pickupIcon}>
            <Popup>
              <strong>{selectedLoad.origin}</strong>
              <div style={{ fontSize: 12, color: "#22c55e", marginTop: 4 }}>Pickup</div>
            </Popup>
          </Marker>

          {/* Dropoff marker */}
          <Marker position={[selectedLoad.destLat, selectedLoad.destLng]} icon={dropoffIcon}>
            <Popup>
              <strong>{selectedLoad.destination}</strong>
              <div style={{ fontSize: 12, color: "#ef4444", marginTop: 4 }}>Dropoff</div>
            </Popup>
          </Marker>
        </MapContainer>
      </div>

      {/* Trip Info Panel */}
      <div style={{ padding: 16, background: "#0f172a", borderRadius: "0 0 8px 8px", borderTop: "1px solid #334155" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Navigation size={16} color="#3b82f6" />
            <span style={{ fontSize: 13, color: "#94a3b8", fontWeight: 600 }}>Trip Summary · {topDriver.basic_info.driver_first_name} {topDriver.basic_info.driver_last_name}</span>
          </div>
          {loading && <span style={{ fontSize: 12, color: "#64748b" }}>Calculating routes...</span>}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 12 }}>
          {/* Deadhead */}
          <div style={{ background: "#1e293b", padding: 12, borderRadius: 6, borderLeft: "3px solid #f59e0b" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>Deadhead (to pickup)</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#fbbf24", marginBottom: 2 }}>
              {tripInfo.deadheadMiles?.toFixed(1) || "—"} mi
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              <Clock size={12} style={{ display: "inline", marginRight: 4 }} />
              {tripInfo.deadheadMinutes ? `${Math.floor(tripInfo.deadheadMinutes / 60)}h ${tripInfo.deadheadMinutes % 60}m` : "—"}
            </div>
          </div>

          {/* Loaded miles */}
          <div style={{ background: "#1e293b", padding: 12, borderRadius: 6, borderLeft: "3px solid #22c55e" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>Loaded miles</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#22c55e", marginBottom: 2 }}>
              {tripInfo.loadMiles?.toFixed(1) || "—"} mi
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              <Clock size={12} style={{ display: "inline", marginRight: 4 }} />
              {tripInfo.loadMinutes ? `${Math.floor(tripInfo.loadMinutes / 60)}h ${tripInfo.loadMinutes % 60}m` : "—"}
            </div>
          </div>

          {/* Total trip */}
          <div style={{ background: "#1e293b", padding: 12, borderRadius: 6, borderLeft: "3px solid #3b82f6" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>Total trip distance</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#3b82f6", marginBottom: 2 }}>
              {tripInfo.totalMiles?.toFixed(1) || "—"} mi
            </div>
            <div style={{ fontSize: 12, color: "#64748b" }}>
              <MapPin size={12} style={{ display: "inline", marginRight: 4 }} />
              Driver → Pickup → Dropoff
            </div>
          </div>

          {/* Estimated delivery */}
          <div style={{ background: "#1e293b", padding: 12, borderRadius: 6, borderLeft: "3px solid #a78bfa" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 4 }}>Est. delivery</div>
            {tripInfo.totalWithRest ? (() => {
              const now = new Date();
              const deliveryTime = new Date(now.getTime() + tripInfo.totalWithRest * 60 * 1000);
              const dateStr = deliveryTime.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              const timeStr = deliveryTime.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
              return (
                <>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#a78bfa", marginBottom: 2 }}>
                    {dateStr} @ {timeStr}
                  </div>
                  <div style={{ fontSize: 12, color: "#64748b" }}>
                    {Math.floor(tripInfo.totalWithRest / 60)}h {tripInfo.totalWithRest % 60}m total
                  </div>
                </>
              );
            })() : (
              <>
                <div style={{ fontSize: 16, fontWeight: 700, color: "#a78bfa", marginBottom: 2 }}>—</div>
                <div style={{ fontSize: 12, color: "#64748b" }}>Loading...</div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
