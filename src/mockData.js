// ─────────────────────────────────────────────────────────────────────────────
import {
  TRUCK_SPECS,
  FUEL_PARTNERS,
  DIESEL_PRICES,
  getTruckSpec,
  getEffectiveDieselPrice,
  computeFuelCost,
} from "./data/fuelEconomics";

export { TRUCK_SPECS, FUEL_PARTNERS, DIESEL_PRICES };
// ─────────────────────────────────────────────────────────────────────────────
export const JWT_TOKEN = "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...";
export const CLIENT_ID = "a4c7059ee8cdfe77cd43483d74adb23c";
export const BASE_URL = "https://api.truckerpath.com/navpro";
// ─────────────────────────────────────────────────────────────────────────────

export const ROUTING_PROFILES = [
  { id: 6831, name: "Standard Dry Van",   truck_ft_length: 53, truck_ft_height: 13, truck_ft_width: 8, weight_limit: 80000, axles: 5, trailers: 1 },
  { id: 6832, name: "Flatbed 48ft",        truck_ft_length: 48, truck_ft_height: 13, truck_ft_width: 8, weight_limit: 80000, axles: 5, trailers: 1 },
  { id: 6833, name: "Reefer Unit",         truck_ft_length: 53, truck_ft_height: 13, truck_ft_width: 8, weight_limit: 44000, axles: 5, trailers: 1 },
];

// GPS trails — last point is current position
const trails = {
  1001: [{ id: 1, latitude: 32.0809, longitude: -81.0912, time: "2026-04-18T08:00:00Z" }], // Savannah, GA
  1002: [{ id: 2, latitude: 41.8240, longitude: -71.4128, time: "2026-04-18T09:00:00Z" }], // Providence, RI
  1003: [{ id: 3, latitude: 37.5407, longitude: -77.4360, time: "2026-04-18T07:00:00Z" }], // Richmond, VA
  1004: [{ id: 4, latitude: 34.8526, longitude: -82.3959, time: "2026-04-18T08:30:00Z" }], // Greenville, SC
  1005: [{ id: 5, latitude: 43.6150, longitude: -116.2023, time: "2026-04-18T06:00:00Z" }], // Boise, ID
  1006: [{ id: 6, latitude: 39.5296, longitude: -119.8138, time: "2026-04-18T07:30:00Z" }], // Reno, NV
  1007: [{ id: 7, latitude: 35.0996, longitude: -106.6090, time: "2026-04-18T10:00:00Z" }], // Santa Fe, NM
  1008: [{ id: 8, latitude: 35.9606, longitude: -83.9207, time: "2026-04-18T09:30:00Z" }], // Knoxville, TN
  1009: [{ id: 9, latitude: 41.2565, longitude: -95.9345, time: "2026-04-18T12:00:00Z" }], // Omaha, NE
  1010: [{ id: 10, latitude: 39.7684, longitude: -86.1581, time: "2026-04-18T11:00:00Z" }], // Indianapolis, IN
  1011: [{ id: 11, latitude: 44.9537, longitude: -93.0900, time: "2026-04-18T14:00:00Z" }], // St. Paul, MN
  1012: [{ id: 12, latitude: 41.5868, longitude: -93.6250, time: "2026-04-18T13:00:00Z" }], // Des Moines, IA
  1013: [{ id: 13, latitude: 42.7335, longitude: -85.6585, time: "2026-04-18T12:30:00Z" }], // Grand Rapids, MI
  1014: [{ id: 14, latitude: 42.8864, longitude: -78.8784, time: "2026-04-18T14:30:00Z" }], // Buffalo, NY
  1015: [{ id: 15, latitude: 40.4406, longitude: -79.9959, time: "2026-04-18T15:00:00Z" }], // Pittsburgh, PA
  1016: [{ id: 16, latitude: 36.1627, longitude: -95.9900, time: "2026-04-18T15:30:00Z" }], // Tulsa, OK
  1017: [{ id: 17, latitude: 27.5598, longitude: -97.1559, time: "2026-04-18T14:00:00Z" }], // Corpus Christi, TX
  1018: [{ id: 18, latitude: 27.5409, longitude: -99.5070, time: "2026-04-18T13:30:00Z" }], // Laredo, TX
  1019: [{ id: 19, latitude: 42.3601, longitude: -81.2453, time: "2026-04-18T11:30:00Z" }], // London, ON region
  1020: [{ id: 20, latitude: 41.4993, longitude: -81.6944, time: "2026-04-18T12:45:00Z" }], // Cleveland, OH
};

// DriverRequestVO shape
export const MOCK_DRIVERS = [
  { driver_id: 1001, basic_info: { driver_first_name: "James", driver_last_name: "Carter", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "912-555-0181", driver_email: "jcarter@titanlgx.com", terminal: "Savannah Hub" }, driver_location: { last_known_location: "Savannah, GA", latitude: 32.0809, longitude: -81.0912, latest_update: 1713441600000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 9.5 },
  { driver_id: 1002, basic_info: { driver_first_name: "Maria", driver_last_name: "Santos", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "401-555-0144", driver_email: "msantos@titanlgx.com", terminal: "Providence Hub" }, driver_location: { last_known_location: "Providence, RI", latitude: 41.8240, longitude: -71.4128, latest_update: 1713452400000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 7.0 },
  { driver_id: 1003, basic_info: { driver_first_name: "Derek", driver_last_name: "Huang", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "804-555-0199", driver_email: "dhuang@titanlgx.com", terminal: "Richmond Hub" }, driver_location: { last_known_location: "Richmond, VA", latitude: 37.5407, longitude: -77.4360, latest_update: 1713459600000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 11.0 },
  { driver_id: 1004, basic_info: { driver_first_name: "Layla", driver_last_name: "Robinson", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "LEASE_OWNER_LO", driver_phone_number: "864-555-0167", driver_email: "lrobinson@titanlgx.com", terminal: "Greenville Hub" }, driver_location: { last_known_location: "Greenville, SC", latitude: 34.8526, longitude: -82.3959, latest_update: 1713452400000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6832, hos_remaining_hours: 4.5 },
  { driver_id: 1005, basic_info: { driver_first_name: "Connor", driver_last_name: "Walsh", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "208-555-0122", driver_email: "cwalsh@titanlgx.com", terminal: "Boise Hub" }, driver_location: { last_known_location: "Boise, ID", latitude: 43.6150, longitude: -116.2023, latest_update: 1713441600000, timezone: "MST" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 8.0 },
  { driver_id: 1006, basic_info: { driver_first_name: "Tasha", driver_last_name: "Monroe", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "775-555-0155", driver_email: "tmonroe@titanlgx.com", terminal: "Reno Hub" }, driver_location: { last_known_location: "Reno, NV", latitude: 39.5296, longitude: -119.8138, latest_update: 1713452400000, timezone: "PST" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 6.0 },
  { driver_id: 1007, basic_info: { driver_first_name: "Raj", driver_last_name: "Patel", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "505-555-0133", driver_email: "rpatel@titanlgx.com", terminal: "Santa Fe Hub" }, driver_location: { last_known_location: "Santa Fe, NM", latitude: 35.0996, longitude: -106.6090, latest_update: 1713459600000, timezone: "MST" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 10.0 },
  { driver_id: 1008, basic_info: { driver_first_name: "Elena", driver_last_name: "Brooks", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "865-555-0177", driver_email: "ebrooks@titanlgx.com", terminal: "Knoxville Hub" }, driver_location: { last_known_location: "Knoxville, TN", latitude: 35.9606, longitude: -83.9207, latest_update: 1713459600000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 5.5 },
  { driver_id: 1009, basic_info: { driver_first_name: "Michael", driver_last_name: "Torres", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "402-555-0211", driver_email: "mtorres@titanlgx.com", terminal: "Omaha Hub" }, driver_location: { last_known_location: "Omaha, NE", latitude: 41.2565, longitude: -95.9345, latest_update: 1713441600000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 8.5 },
  { driver_id: 1010, basic_info: { driver_first_name: "Patricia", driver_last_name: "Johnson", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "317-555-0234", driver_email: "pjohnson@titanlgx.com", terminal: "Indianapolis Hub" }, driver_location: { last_known_location: "Indianapolis, IN", latitude: 39.7684, longitude: -86.1581, latest_update: 1713452400000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 7.5 },
  { driver_id: 1011, basic_info: { driver_first_name: "David", driver_last_name: "Anderson", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "651-555-0267", driver_email: "danderson@titanlgx.com", terminal: "St. Paul Hub" }, driver_location: { last_known_location: "St. Paul, MN", latitude: 44.9537, longitude: -93.0900, latest_update: 1713459600000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 9.0 },
  { driver_id: 1012, basic_info: { driver_first_name: "Jennifer", driver_last_name: "White", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "515-555-0298", driver_email: "jwhite@titanlgx.com", terminal: "Des Moines Hub" }, driver_location: { last_known_location: "Des Moines, IA", latitude: 41.5868, longitude: -93.6250, latest_update: 1713441600000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 6.5 },
  { driver_id: 1013, basic_info: { driver_first_name: "Robert", driver_last_name: "Lee", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "616-555-0321", driver_email: "rlee@titanlgx.com", terminal: "Grand Rapids Hub" }, driver_location: { last_known_location: "Grand Rapids, MI", latitude: 42.7335, longitude: -85.6585, latest_update: 1713452400000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 10.5 },
  { driver_id: 1014, basic_info: { driver_first_name: "Susan", driver_last_name: "Miller", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "716-555-0354", driver_email: "smiller@titanlgx.com", terminal: "Buffalo Hub" }, driver_location: { last_known_location: "Buffalo, NY", latitude: 42.8864, longitude: -78.8784, latest_update: 1713459600000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 8.0 },
  { driver_id: 1015, basic_info: { driver_first_name: "Christopher", driver_last_name: "Davis", carrier: "Titan Logistics", work_status: "IN_TRANSIT", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "412-555-0387", driver_email: "cdavis@titanlgx.com", terminal: "Pittsburgh Hub" }, driver_location: { last_known_location: "Pittsburgh, PA", latitude: 40.4406, longitude: -79.9959, latest_update: 1713441600000, timezone: "EDT" }, loads: { driver_current_load: { load_id: 1001, load_show_id: "L-T01", origin: "Houston, TX", destination: "Boston, MA", pickup_date: 1713412800000, delivery_date: 1713476400000, pickup_timezone: "CDT", delivery_timezone: "EDT" }, driver_assign_loads: [] }, routing_profile_id: 6832, hos_remaining_hours: 5.0 },
  { driver_id: 1016, basic_info: { driver_first_name: "Amanda", driver_last_name: "Taylor", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "918-555-0410", driver_email: "ataylor@titanlgx.com", terminal: "Tulsa Hub" }, driver_location: { last_known_location: "Tulsa, OK", latitude: 36.1627, longitude: -95.9900, latest_update: 1713452400000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 7.0 },
  { driver_id: 1017, basic_info: { driver_first_name: "Kevin", driver_last_name: "Martin", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "361-555-0443", driver_email: "kmartin@titanlgx.com", terminal: "Corpus Christi Hub" }, driver_location: { last_known_location: "Corpus Christi, TX", latitude: 27.5598, longitude: -97.1559, latest_update: 1713459600000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 9.5 },
  { driver_id: 1018, basic_info: { driver_first_name: "Nicole", driver_last_name: "Garcia", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "956-555-0476", driver_email: "ngarcia@titanlgx.com", terminal: "Laredo Hub" }, driver_location: { last_known_location: "Laredo, TX", latitude: 27.5409, longitude: -99.5070, latest_update: 1713441600000, timezone: "CDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 6.5 },
  { driver_id: 1019, basic_info: { driver_first_name: "Matthew", driver_last_name: "Brown", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "OWNER_OPERATOR_OO", driver_phone_number: "416-555-0509", driver_email: "mbrown@titanlgx.com", terminal: "London Hub" }, driver_location: { last_known_location: "London, ON", latitude: 42.3601, longitude: -81.2453, latest_update: 1713452400000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6833, hos_remaining_hours: 8.5 },
  { driver_id: 1020, basic_info: { driver_first_name: "Victoria", driver_last_name: "Harris", carrier: "Titan Logistics", work_status: "AVAILABLE", driver_type: "COMPANY_DRIVER_CM", driver_phone_number: "216-555-0542", driver_email: "vharris@titanlgx.com", terminal: "Cleveland Hub" }, driver_location: { last_known_location: "Cleveland, OH", latitude: 41.4993, longitude: -81.6944, latest_update: 1713459600000, timezone: "EDT" }, loads: { driver_current_load: null, driver_assign_loads: [] }, routing_profile_id: 6831, hos_remaining_hours: 7.5 },
];

// VehicleDataVO shape
export const MOCK_VEHICLES = [
  { vehicle_id: 2001, vehicle_no: "TRK-001", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "KENWORTH", vehicle_model: "T680", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1001, owner_name: "James Carter", assignments_drivers: { driver_ids: [1001] } },
  { vehicle_id: 2002, vehicle_no: "TRK-002", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "PETERBILT", vehicle_model: "579", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1002, owner_name: "Maria Santos", assignments_drivers: { driver_ids: [1002] } },
  { vehicle_id: 2003, vehicle_no: "TRK-003", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "FREIGHTLINER", vehicle_model: "Cascadia", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1003, owner_name: "Derek Huang", assignments_drivers: { driver_ids: [1003] } },
  { vehicle_id: 2004, vehicle_no: "TRK-004", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "VOLVO", vehicle_model: "VNL", trailer_type: "FLATBED", gross_vehicle_weight: 80000, owner_id: 1004, owner_name: "Layla Robinson", assignments_drivers: { driver_ids: [1004] } },
  { vehicle_id: 2005, vehicle_no: "TRK-005", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "KENWORTH", vehicle_model: "W900", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1005, owner_name: "Connor Walsh", assignments_drivers: { driver_ids: [1005] } },
  { vehicle_id: 2006, vehicle_no: "TRK-006", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "MACK", vehicle_model: "Anthem", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1006, owner_name: "Tasha Monroe", assignments_drivers: { driver_ids: [1006] } },
  { vehicle_id: 2007, vehicle_no: "TRK-007", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "PETERBILT", vehicle_model: "389", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1007, owner_name: "Raj Patel", assignments_drivers: { driver_ids: [1007] } },
  { vehicle_id: 2008, vehicle_no: "TRK-008", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "INTERNATIONAL", vehicle_model: "LT", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1008, owner_name: "Elena Brooks", assignments_drivers: { driver_ids: [1008] } },
  { vehicle_id: 2009, vehicle_no: "TRK-009", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "KENWORTH", vehicle_model: "T800", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1009, owner_name: "Michael Torres", assignments_drivers: { driver_ids: [1009] } },
  { vehicle_id: 2010, vehicle_no: "TRK-010", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "PETERBILT", vehicle_model: "579", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1010, owner_name: "Patricia Johnson", assignments_drivers: { driver_ids: [1010] } },
  { vehicle_id: 2011, vehicle_no: "TRK-011", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "FREIGHTLINER", vehicle_model: "Cascadia", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1011, owner_name: "David Anderson", assignments_drivers: { driver_ids: [1011] } },
  { vehicle_id: 2012, vehicle_no: "TRK-012", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "VOLVO", vehicle_model: "VNL", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1012, owner_name: "Jennifer White", assignments_drivers: { driver_ids: [1012] } },
  { vehicle_id: 2013, vehicle_no: "TRK-013", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "MACK", vehicle_model: "Anthem", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1013, owner_name: "Robert Lee", assignments_drivers: { driver_ids: [1013] } },
  { vehicle_id: 2014, vehicle_no: "TRK-014", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "KENWORTH", vehicle_model: "T680", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1014, owner_name: "Susan Miller", assignments_drivers: { driver_ids: [1014] } },
  { vehicle_id: 2015, vehicle_no: "TRK-015", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "PETERBILT", vehicle_model: "579", trailer_type: "FLATBED", gross_vehicle_weight: 80000, owner_id: 1015, owner_name: "Christopher Davis", assignments_drivers: { driver_ids: [1015] } },
  { vehicle_id: 2016, vehicle_no: "TRK-016", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "FREIGHTLINER", vehicle_model: "Cascadia", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1016, owner_name: "Amanda Taylor", assignments_drivers: { driver_ids: [1016] } },
  { vehicle_id: 2017, vehicle_no: "TRK-017", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "VOLVO", vehicle_model: "VNL", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1017, owner_name: "Kevin Martin", assignments_drivers: { driver_ids: [1017] } },
  { vehicle_id: 2018, vehicle_no: "TRK-018", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "KENWORTH", vehicle_model: "T680", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1018, owner_name: "Nicole Garcia", assignments_drivers: { driver_ids: [1018] } },
  { vehicle_id: 2019, vehicle_no: "TRK-019", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "MACK", vehicle_model: "Anthem", trailer_type: "REEFER", gross_vehicle_weight: 80000, owner_id: 1019, owner_name: "Matthew Brown", assignments_drivers: { driver_ids: [1019] } },
  { vehicle_id: 2020, vehicle_no: "TRK-020", vehicle_type: "TRUCK", vehicle_status: "ACTIVE", vehicle_make: "PETERBILT", vehicle_model: "389", trailer_type: "VAN", gross_vehicle_weight: 80000, owner_id: 1020, owner_name: "Victoria Harris", assignments_drivers: { driver_ids: [1020] } },
];

// DriverPerformanceVO shape — last 30 days
export const MOCK_PERFORMANCE = [
  { driver_id: 1001, schedule_miles: 4800, actual_miles: 4923, oor_miles: 12.5, schedule_time: 4608, actual_time: 4720 },
  { driver_id: 1002, schedule_miles: 5200, actual_miles: 5280, oor_miles: 8.3, schedule_time: 4992, actual_time: 5050 },
  { driver_id: 1003, schedule_miles: 6100, actual_miles: 6089, oor_miles: 2.1, schedule_time: 5856, actual_time: 5820 },
  { driver_id: 1004, schedule_miles: 3900, actual_miles: 4120, oor_miles: 38.7, schedule_time: 3744, actual_time: 3980 },
  { driver_id: 1005, schedule_miles: 5500, actual_miles: 5562, oor_miles: 6.4, schedule_time: 5280, actual_time: 5320 },
  { driver_id: 1006, schedule_miles: 4200, actual_miles: 4350, oor_miles: 21.2, schedule_time: 4032, actual_time: 4200 },
  { driver_id: 1007, schedule_miles: 5800, actual_miles: 5831, oor_miles: 4.0, schedule_time: 5568, actual_time: 5590 },
  { driver_id: 1008, schedule_miles: 4400, actual_miles: 4438, oor_miles: 9.1, schedule_time: 4224, actual_time: 4260 },
  { driver_id: 1009, schedule_miles: 5300, actual_miles: 5415, oor_miles: 14.6, schedule_time: 5088, actual_time: 5200 },
  { driver_id: 1010, schedule_miles: 4900, actual_miles: 5050, oor_miles: 19.8, schedule_time: 4704, actual_time: 4850 },
  { driver_id: 1011, schedule_miles: 6200, actual_miles: 6211, oor_miles: 3.2, schedule_time: 5952, actual_time: 5980 },
  { driver_id: 1012, schedule_miles: 5100, actual_miles: 5189, oor_miles: 11.4, schedule_time: 4896, actual_time: 4980 },
  { driver_id: 1013, schedule_miles: 4300, actual_miles: 4456, oor_miles: 26.7, schedule_time: 4128, actual_time: 4280 },
  { driver_id: 1014, schedule_miles: 5600, actual_miles: 5678, oor_miles: 5.6, schedule_time: 5376, actual_time: 5440 },
  { driver_id: 1015, schedule_miles: 5900, actual_miles: 5934, oor_miles: 7.2, schedule_time: 5664, actual_time: 5710 },
  { driver_id: 1016, schedule_miles: 4600, actual_miles: 4752, oor_miles: 24.3, schedule_time: 4416, actual_time: 4560 },
  { driver_id: 1017, schedule_miles: 5400, actual_miles: 5438, oor_miles: 5.8, schedule_time: 5184, actual_time: 5220 },
  { driver_id: 1018, schedule_miles: 5000, actual_miles: 5123, oor_miles: 13.1, schedule_time: 4800, actual_time: 4920 },
  { driver_id: 1019, schedule_miles: 4700, actual_miles: 4891, oor_miles: 28.4, schedule_time: 4512, actual_time: 4700 },
  { driver_id: 1020, schedule_miles: 5250, actual_miles: 5312, oor_miles: 9.7, schedule_time: 5040, actual_time: 5100 },
];

// DriverDispatchData shape
export const MOCK_TRACKING = Object.fromEntries(
  Object.entries(trails).map(([id, trail]) => [
    id,
    {
      trail,
      active_trip: MOCK_DRIVERS.find(d => d.driver_id === parseInt(id))?.loads?.driver_current_load
        ? { trip_id: `20260418-${id}`, eta: "2026-04-18T20:00:00Z" }
        : null,
    },
  ])
);

// Haversine distance in miles between two lat/lng points
export function haversine(lat1, lon1, lat2, lon2) {
  const R = 3958.8;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2)**2 + Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) * Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// Score drivers for a given load origin (lat/lng)
export function scoreDriversForLoad(originLat, originLng, minHOS = 4, osrmLoadMiles = null) {
  return MOCK_DRIVERS
    .filter(d => d.basic_info.work_status === "AVAILABLE")
    .map(driver => {
      const trail = MOCK_TRACKING[driver.driver_id]?.trail || [];
      const last = trail[trail.length - 1] || { latitude: 0, longitude: 0 };
      const straightLine = haversine(last.latitude, last.longitude, originLat, originLng);
      const deadhead = straightLine * 1.07; // Apply routing factor to approximate actual road distance
      const perf = MOCK_PERFORMANCE.find(p => p.driver_id === driver.driver_id) || {};
      const deviation = perf.actual_miles > 0 ? (perf.oor_miles / perf.actual_miles) * 100 : 0;
      
      // Use OSRM load miles if available, otherwise use preset load miles
      const loadMiles = osrmLoadMiles || 1000; // Default fallback
      
      // Calculate trip time with rest periods
      const totalDrivingMiles = deadhead + loadMiles;
      const drivingHoursNeeded = totalDrivingMiles / 50;
      let restHours = 0;
      if (driver.hos_remaining_hours < drivingHoursNeeded) {
        restHours = 10; // Mandatory rest if HOS runs out
      }
      const tripHoursWithRest = drivingHoursNeeded + restHours;
      
      // Score: prefer short deadhead, low deviation, enough HOS
      const score = deadhead * 0.6 + deviation * 10 + Math.max(0, minHOS - driver.hos_remaining_hours) * 50;
      return { ...driver, deadhead: Math.round(deadhead), deviation: deviation.toFixed(1), score: Math.round(score), perf, tripHoursWithRest: Math.ceil(tripHoursWithRest) };
    })
    .sort((a, b) => a.score - b.score);
}

// ─────────────────────────────────────────────────────────────────────────────
// COST INTELLIGENCE: Component-based cost analysis
// ─────────────────────────────────────────────────────────────────────────────

const COST_COMPONENTS = {
  driverPayPerMile: 0.65,        // Driver pay ($0.65/mi)
  fuelCostPerMile: 0.18,         // Fuel cost ($0.18/mi @ $3.50/gal, 20 mpg)
  maintenancePerMile: 0.08,      // Maintenance, wear ($0.08/mi)
  insurancePerMile: 0.04,        // Insurance ($0.04/mi)
  deadheadMultiplier: 1.15,      // Deadhead cost 15% higher due to no revenue
  restStopCostPerHour: 35,       // Rest stop overhead ($35/hour)
  routeDeviationCostPerMile: 0.25, // Extra cost per OOR mile
};

export function calculateBaseCost(miles) {
  return (
    COST_COMPONENTS.driverPayPerMile +
    COST_COMPONENTS.fuelCostPerMile +
    COST_COMPONENTS.maintenancePerMile +
    COST_COMPONENTS.insurancePerMile
  ) * miles;
}

export function calculateDeadheadCost(deadheadMiles) {
  const baseCost = calculateBaseCost(deadheadMiles);
  return baseCost * COST_COMPONENTS.deadheadMultiplier;
}

export function calculateRestCost(restHours) {
  return restHours * COST_COMPONENTS.restStopCostPerHour;
}

export function calculateRouteDeviationCost(oorMiles) {
  return oorMiles * COST_COMPONENTS.routeDeviationCostPerMile;
}

export function getCostComponentBreakdown(drivers, loadData) {
  return drivers.map(driver => {
    const perf = MOCK_PERFORMANCE.find(p => p.driver_id === driver.driver_id) || {};
    const baseMiles = perf.schedule_miles || 1000;
    const deadheadEstimate = perf.schedule_miles * 0.08; // ~8% deadhead ratio
    const restHoursEstimate = 2; // Avg rest per 30-day period

    const baseCost = calculateBaseCost(baseMiles);
    const deadheadCost = calculateDeadheadCost(deadheadEstimate);
    const restCost = calculateRestCost(restHoursEstimate);
    const routeCost = calculateRouteDeviationCost(perf.oor_miles || 0);
    const totalCost = baseCost + deadheadCost + restCost + routeCost;
    const actualMiles = perf.actual_miles || baseMiles;
    const costPerMile = totalCost / actualMiles;

    return {
      name: `${driver.basic_info.driver_first_name} ${driver.basic_info.driver_last_name}`,
      driverId: driver.driver_id,
      baseCost: baseCost.toFixed(2),
      deadheadCost: deadheadCost.toFixed(2),
      restCost: restCost.toFixed(2),
      routeCost: routeCost.toFixed(2),
      totalCost: totalCost.toFixed(2),
      actualMiles,
      costPerMile: costPerMile.toFixed(2),
      oorMiles: perf.oor_miles || 0,
    };
  });
}

// ─────────────────────────────────────────────────────────────────────────────
// DRIVER → CORRIDOR mapping (same groupings used by getCostByRoute).
// Used to look up regional diesel price + best fuel partner for a driver.
// ─────────────────────────────────────────────────────────────────────────────
export const DRIVER_CORRIDORS = {
  1001: "South (GA/FL/SC)",     1002: "South (GA/FL/SC)",      1003: "South (GA/FL/SC)",
  1004: "South (GA/FL/SC)",     1008: "South (GA/FL/SC)",
  1009: "Midwest (IL/IN/OH)",   1010: "Midwest (IL/IN/OH)",    1011: "Midwest (IL/IN/OH)",
  1012: "Midwest (IL/IN/OH)",   1020: "Midwest (IL/IN/OH)",    1019: "Midwest (IL/IN/OH)",
  1005: "West (CA/NV/AZ/NM)",   1006: "West (CA/NV/AZ/NM)",    1007: "West (CA/NV/AZ/NM)",
  1013: "Northeast (NY/PA/MA)", 1014: "Northeast (NY/PA/MA)",  1015: "Northeast (NY/PA/MA)",
  1016: "Southwest (TX/OK)",    1017: "Southwest (TX/OK)",     1018: "Southwest (TX/OK)",
};

/** Look up truck spec (fuel type, MPG, tank capacity) for a given driver. */
export function getDriverTruckSpec(driverId) {
  // Map optimizer driver ids to mock driver ids
  const driverIdMap = { "D1": 1001, "D2": 1002, "D3": 1003, "D4": 1004, "D5": 1005 };
  const actualDriverId = driverIdMap[driverId] || driverId;
  const vehicle = MOCK_VEHICLES.find(v => v.assignments_drivers.driver_ids.includes(actualDriverId));
  if (!vehicle) return { make: "UNKNOWN", model: "UNKNOWN", ...getTruckSpec(null, null) };
  const spec = getTruckSpec(vehicle.vehicle_make, vehicle.vehicle_model);
  return { make: vehicle.vehicle_make, model: vehicle.vehicle_model, vehicle_no: vehicle.vehicle_no, ...spec };
}

/** Look up corridor for a driver (falls back to West). */
export function getDriverCorridor(driverId) {
  return DRIVER_CORRIDORS[driverId] || "West (CA/NV/AZ/NM)";
}

// ─────────────────────────────────────────────────────────────────────────────
// Non-fuel base cost per mile ($/mi): driver pay + maintenance + insurance.
// Fuel is now computed separately using real truck spec × regional diesel price.
// Old flat $0.95/mi bundled fuel; splitting it out makes fuel attribution honest.
// ─────────────────────────────────────────────────────────────────────────────
const NON_FUEL_BASE_PER_MILE = 0.77; // = 0.65 driver pay + 0.08 maint + 0.04 insurance

export function getCostByDriver(drivers) {
  return drivers.map(driver => {
    const perf = MOCK_PERFORMANCE.find(p => p.driver_id === driver.driver_id) || {};
    const actualMiles = perf.actual_miles || 1000;

    // Driver's truck + corridor determine fuel cost
    const truck = getDriverTruckSpec(driver.driver_id);
    const corridor = getDriverCorridor(driver.driver_id);
    const fuel = computeFuelCost(truck.make, truck.model, corridor, actualMiles);

    // Non-fuel base: driver pay + maint + insurance (fuel now separate)
    const baseCost = actualMiles * NON_FUEL_BASE_PER_MILE;

    // Deadhead premium: 15% surcharge on the non-fuel portion of empty miles
    // (deadhead fuel itself is already inside fuelCost, since actualMiles includes deadhead)
    const deadheadMiles = actualMiles * 0.08;
    const deadheadCost = deadheadMiles * NON_FUEL_BASE_PER_MILE * 0.15;

    // Route inefficiency: OOR miles cost 25¢/mi above normal
    const routeCost = (perf.oor_miles || 0) * 0.25;

    // Rest penalty: avg 2h per 30 days @ $35/h
    const restCost = 2 * 35;

    const totalCost = baseCost + fuel.fuel_cost + deadheadCost + routeCost + restCost;
    const costPerMile = (totalCost / actualMiles).toFixed(2);

    return {
      name: `${driver.basic_info.driver_first_name} ${driver.basic_info.driver_last_name}`,
      driverId: driver.driver_id,
      actualMiles,
      truckMake: truck.make,
      truckModel: truck.model,
      fuelType: truck.fuel_type,
      mpg: truck.mpg,
      tankGal: truck.tank_gal,
      oneTankRange: fuel.one_tank_range,
      corridor,
      fuelPartner: fuel.partner,
      rackPrice: fuel.rack_price,
      effectivePrice: fuel.effective_price,
      tankFillCost: fuel.tank_fill_cost,
      gallons: fuel.gallons,
      savingsVsRack: fuel.savings_vs_rack,
      baseCost: baseCost.toFixed(0),
      fuelCost: fuel.fuel_cost.toFixed(0),
      deadheadCost: deadheadCost.toFixed(0),
      routeCost: routeCost.toFixed(0),
      restCost: restCost.toFixed(0),
      totalCost: totalCost.toFixed(0),
      costPerMile,
      costPercentOfTotal: 0,
    };
  });
}

export function getCostByRoute(drivers) {
  // Corridors aligned with DRIVER_CORRIDORS
  const routes = [
    { corridor: "South (GA/FL/SC)",     drivers: [1001, 1002, 1003, 1004, 1008] },
    { corridor: "Midwest (IL/IN/OH)",   drivers: [1009, 1010, 1011, 1012, 1019, 1020] },
    { corridor: "West (CA/NV/AZ/NM)",   drivers: [1005, 1006, 1007] },
    { corridor: "Northeast (NY/PA/MA)", drivers: [1013, 1014, 1015] },
    { corridor: "Southwest (TX/OK)",    drivers: [1016, 1017, 1018] },
  ];

  return routes.map(route => {
    const routeDrivers = drivers.filter(d => route.drivers.includes(d.driver_id));
    const totalMiles = routeDrivers.reduce((sum, d) => {
      const perf = MOCK_PERFORMANCE.find(p => p.driver_id === d.driver_id) || {};
      return sum + (perf.actual_miles || 0);
    }, 0);

    // Non-fuel base cost (driver pay + maint + insurance)
    const baseCost = totalMiles * NON_FUEL_BASE_PER_MILE;

    // Fuel cost: sum each driver's actual fuel cost (real truck × regional price)
    const fuelAgg = routeDrivers.reduce((acc, d) => {
      const perf = MOCK_PERFORMANCE.find(p => p.driver_id === d.driver_id) || {};
      const miles = perf.actual_miles || 0;
      const truck = getDriverTruckSpec(d.driver_id);
      const fc = computeFuelCost(truck.make, truck.model, route.corridor, miles);
      acc.fuel_cost      += fc.fuel_cost;
      acc.gallons        += fc.gallons;
      acc.savings        += fc.savings_vs_rack;
      acc.rack_fuel_cost += fc.rack_fuel_cost;
      return acc;
    }, { fuel_cost: 0, gallons: 0, savings: 0, rack_fuel_cost: 0 });

    const deadheadCost = totalMiles * 0.08 * NON_FUEL_BASE_PER_MILE * 0.15;
    const restCost = routeDrivers.length * 70;
    const routeCost = routeDrivers.reduce((sum, d) => {
      const perf = MOCK_PERFORMANCE.find(p => p.driver_id === d.driver_id) || {};
      return sum + ((perf.oor_miles || 0) * 0.25);
    }, 0);

    const totalCost = baseCost + fuelAgg.fuel_cost + deadheadCost + restCost + routeCost;
    const costPerMile = totalMiles > 0 ? (totalCost / totalMiles).toFixed(2) : "0.00";
    const priceInfo = getEffectiveDieselPrice(route.corridor);

    return {
      corridor: route.corridor,
      drivers: routeDrivers.length,
      totalMiles,
      rackPrice: priceInfo.rack,
      effectivePrice: priceInfo.effective,
      fuelPartner: priceInfo.partner,
      gallons: Math.round(fuelAgg.gallons),
      savingsVsRack: +fuelAgg.savings.toFixed(0),
      baseCost: baseCost.toFixed(0),
      fuelCost: fuelAgg.fuel_cost.toFixed(0),
      deadheadCost: deadheadCost.toFixed(0),
      routeCost: routeCost.toFixed(0),
      restCost: restCost.toFixed(0),
      totalCost: totalCost.toFixed(0),
      costPerMile,
    };
  });
}

export function getCostByLoad(loads, drivers) {
  return loads.map(load => {
    // Find best driver (by deadhead)
    const origin = { lat: load.originLat, lng: load.originLng };
    const scored = scoreDriversForLoad(origin.lat, origin.lng, 4);
    const bestDriver = scored[0];

    if (!bestDriver) return null;

    const perf = MOCK_PERFORMANCE.find(p => p.driver_id === bestDriver.driver_id) || {};

    // Truck + corridor for actual fuel calc
    const truck = getDriverTruckSpec(bestDriver.driver_id);
    const corridor = getDriverCorridor(bestDriver.driver_id);
    const totalMiles = bestDriver.deadhead + load.miles;
    const fuel = computeFuelCost(truck.make, truck.model, corridor, totalMiles);

    const baseCost = totalMiles * NON_FUEL_BASE_PER_MILE;
    const deadheadCost = bestDriver.deadhead * NON_FUEL_BASE_PER_MILE * 0.15;

    const tripHours = totalMiles / 50;
    const restNeeded = bestDriver.hos_remaining_hours < tripHours ? 10 : 0;
    const restCost = restNeeded * 35;

    const totalCost = baseCost + fuel.fuel_cost + deadheadCost + restCost;
    const costPerMile = (totalCost / load.miles).toFixed(2);
    const revenuePerMile = (load.rate / load.miles).toFixed(2);
    const margin = (revenuePerMile - costPerMile).toFixed(2);

    return {
      loadId: load.id,
      bestDriver: `${bestDriver.basic_info.driver_first_name} ${bestDriver.basic_info.driver_last_name}`,
      truckModel: `${truck.make} ${truck.model}`,
      fuelType: truck.fuel_type,
      corridor,
      fuelPartner: fuel.partner,
      effectivePrice: fuel.effective_price,
      gallons: fuel.gallons,
      deadhead: bestDriver.deadhead,
      loadMiles: load.miles,
      rate: load.rate,
      baseCost: baseCost.toFixed(0),
      fuelCost: fuel.fuel_cost.toFixed(0),
      deadheadCost: deadheadCost.toFixed(0),
      restCost: restCost.toFixed(0),
      totalCost: totalCost.toFixed(0),
      costPerMile,
      revenuePerMile,
      margin,
      profitability: margin > 0.50 ? "Strong" : margin > 0 ? "Adequate" : "Loss",
    };
  }).filter(Boolean);
}

// ─────────────────────────────────────────────────────────────────────────────
// DISPATCH OPTIMIZER dataset — shared source of truth for DispatchOptimizer.jsx
// ─────────────────────────────────────────────────────────────────────────────

export const OPTIMIZER_SETTINGS = {
  planningHorizonDays: 0,
  averageSpeedMph: 50,
  laborCostPerHour: 34.00,
  companyOverheadPerMile: 0.45,
  hosDriveHoursPerDay: 11,
  hosOnDutyHoursPerDay: 14,
  hosMinRestHours: 10,
  hosWeeklyLimitHours: 70,
  hosCycleDays: 8,
  minimumProfitThreshold: 0,
};

export const OPTIMIZER_DRIVERS = [
  { id: "D1", name: "Driver Phoenix",   truckNo: "T1001", city: "Phoenix AZ",   lat: 33.4484, lon: -112.074,   startDate: "2026-04-20", endDate: "2026-04-22", status: "available", equipmentType: "semi_truck_trailer", availableHours: 10 },
  { id: "D2", name: "Driver Tucson",    truckNo: "T1002", city: "Tucson AZ",    lat: 32.2226, lon: -110.9747,  startDate: "2026-04-20", endDate: "2026-04-22", status: "available", equipmentType: "semi_truck_trailer", availableHours: 8 },
  { id: "D3", name: "Driver Flagstaff", truckNo: "T1003", city: "Flagstaff AZ", lat: 35.1983, lon: -111.6513,  startDate: "2026-04-21", endDate: "2026-04-23", status: "available", equipmentType: "semi_truck_trailer", availableHours: 12 },
  { id: "D4", name: "Driver Yuma",      truckNo: "T1004", city: "Yuma AZ",      lat: 32.6927, lon: -114.6277,  startDate: "2026-04-21", endDate: "2026-04-23", status: "available", equipmentType: "semi_truck_trailer", availableHours: 6 },
  { id: "D5", name: "Driver Prescott",  truckNo: "T1005", city: "Prescott AZ",  lat: 34.54,   lon: -112.4685,  startDate: "2026-04-22", endDate: "2026-04-24", status: "available", equipmentType: "semi_truck_trailer", availableHours: 9 },
];

export const OPTIMIZER_ORDERS = [
  { id: "O1",  pickupCity: "Phoenix AZ",   pickupLat: 33.4484, pickupLon: -112.074,   dropoffCity: "Los Angeles CA",    dropoffLat: 34.0522, dropoffLon: -118.2437, revenue: 3200, pickupDate: "2026-04-20", dropoffDate: "2026-04-21", priority: "High",   status: "Open" },
  { id: "O2",  pickupCity: "Tucson AZ",    pickupLat: 32.2226, pickupLon: -110.9747,  dropoffCity: "San Diego CA",      dropoffLat: 32.7157, dropoffLon: -117.1611, revenue: 3000, pickupDate: "2026-04-20", dropoffDate: "2026-04-21", priority: "Medium", status: "Open" },
  { id: "O3",  pickupCity: "Phoenix AZ",   pickupLat: 33.4484, pickupLon: -112.074,   dropoffCity: "Riverside CA",      dropoffLat: 33.9806, dropoffLon: -117.3755, revenue: 2800, pickupDate: "2026-04-20", dropoffDate: "2026-04-21", priority: "High",   status: "Open" },
  { id: "O4",  pickupCity: "Yuma AZ",      pickupLat: 32.6927, pickupLon: -114.6277,  dropoffCity: "Anaheim CA",        dropoffLat: 33.8366, dropoffLon: -117.9143, revenue: 2400, pickupDate: "2026-04-20", dropoffDate: "2026-04-21", priority: "Low",    status: "Open" },
  { id: "O5",  pickupCity: "Flagstaff AZ", pickupLat: 35.1983, pickupLon: -111.6513,  dropoffCity: "Fresno CA",         dropoffLat: 36.7378, dropoffLon: -119.7871, revenue: 3100, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "High",   status: "Open" },
  { id: "O6",  pickupCity: "Prescott AZ",  pickupLat: 34.54,   pickupLon: -112.4685,  dropoffCity: "Bakersfield CA",    dropoffLat: 35.3733, dropoffLon: -119.0187, revenue: 2900, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "Medium", status: "Open" },
  { id: "O7",  pickupCity: "Tucson AZ",    pickupLat: 32.2226, pickupLon: -110.9747,  dropoffCity: "Long Beach CA",     dropoffLat: 33.7701, dropoffLon: -118.1937, revenue: 3300, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "High",   status: "Open" },
  { id: "O8",  pickupCity: "Phoenix AZ",   pickupLat: 33.4484, pickupLon: -112.074,   dropoffCity: "Las Vegas NV",      dropoffLat: 36.1699, dropoffLon: -115.1398, revenue: 2200, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "Medium", status: "Open" },
  { id: "O9",  pickupCity: "Yuma AZ",      pickupLat: 32.6927, pickupLon: -114.6277,  dropoffCity: "San Bernardino CA", dropoffLat: 34.1083, dropoffLon: -117.2898, revenue: 2600, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "Medium", status: "Open" },
  { id: "O10", pickupCity: "Flagstaff AZ", pickupLat: 35.1983, pickupLon: -111.6513,  dropoffCity: "Sacramento CA",     dropoffLat: 38.5816, dropoffLon: -121.4944, revenue: 3600, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "High",   status: "Open" },
  { id: "O11", pickupCity: "Phoenix AZ",   pickupLat: 33.4484, pickupLon: -112.074,   dropoffCity: "San Jose CA",       dropoffLat: 37.3382, dropoffLon: -121.8863, revenue: 3500, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "High",   status: "Open" },
  { id: "O12", pickupCity: "Tucson AZ",    pickupLat: 32.2226, pickupLon: -110.9747,  dropoffCity: "Oakland CA",        dropoffLat: 37.8044, dropoffLon: -122.2711, revenue: 3400, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "Medium", status: "Open" },
  // Backhaul orders: from CA back to AZ
  { id: "O13", pickupCity: "Los Angeles CA", pickupLat: 34.0522, pickupLon: -118.2437, dropoffCity: "Phoenix AZ",   dropoffLat: 33.4484, dropoffLon: -112.074,   revenue: 3200, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "High",   status: "Open" },
  { id: "O14", pickupCity: "San Diego CA",   pickupLat: 32.7157, pickupLon: -117.1611, dropoffCity: "Tucson AZ",    dropoffLat: 32.2226, dropoffLon: -110.9747,  revenue: 3000, pickupDate: "2026-04-21", dropoffDate: "2026-04-22", priority: "Medium", status: "Open" },
  { id: "O15", pickupCity: "Fresno CA",      pickupLat: 36.7378, pickupLon: -119.7871, dropoffCity: "Flagstaff AZ", dropoffLat: 35.1983, dropoffLon: -111.6513,  revenue: 3100, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "High",   status: "Open" },
  { id: "O16", pickupCity: "Bakersfield CA", pickupLat: 35.3733, pickupLon: -119.0187, dropoffCity: "Prescott AZ",  dropoffLat: 34.54,   dropoffLon: -112.4685,  revenue: 2900, pickupDate: "2026-04-22", dropoffDate: "2026-04-23", priority: "Medium", status: "Open" },
];

// ─────────────────────────────────────────────────────────────────────────────
// Fleet-wide fuel economics summary — used by the Fuel Economics panel.
// Returns per-model efficiency, per-corridor prices, partner savings, and the
// fleet-wide totals (gallons burned, fuel spend, $ saved via partner network).
// ─────────────────────────────────────────────────────────────────────────────
export function getFleetFuelSummary() {
  const drivers = MOCK_DRIVERS;

  // Per-driver fuel lines (one row each, with truck + corridor)
  const byDriver = drivers.map(d => {
    const perf = MOCK_PERFORMANCE.find(p => p.driver_id === d.driver_id) || {};
    const miles = perf.actual_miles || 0;
    const truck = getDriverTruckSpec(d.driver_id);
    const corridor = getDriverCorridor(d.driver_id);
    const fc = computeFuelCost(truck.make, truck.model, corridor, miles);
    return {
      driverId: d.driver_id,
      name: `${d.basic_info.driver_first_name} ${d.basic_info.driver_last_name}`,
      truck: `${truck.make} ${truck.model}`,
      fuel_type: truck.fuel_type,
      mpg: truck.mpg,
      tank_gal: truck.tank_gal,
      one_tank_range: fc.one_tank_range,
      corridor,
      miles,
      gallons: fc.gallons,
      rack_price: fc.rack_price,
      effective_price: fc.effective_price,
      partner: fc.partner,
      discount_per_gal: fc.discount_per_gal,
      tank_fill_cost: fc.tank_fill_cost,
      rack_fuel_cost: fc.rack_fuel_cost,
      fuel_cost: fc.fuel_cost,
      savings_vs_rack: fc.savings_vs_rack,
    };
  });

  // Per-model efficiency rollup
  const byModelMap = new Map();
  for (const r of byDriver) {
    if (!byModelMap.has(r.truck)) {
      byModelMap.set(r.truck, {
        truck: r.truck, fuel_type: r.fuel_type, mpg: r.mpg,
        tank_gal: r.tank_gal, one_tank_range: r.one_tank_range,
        unit_count: 0, total_miles: 0, total_gallons: 0, total_fuel_cost: 0,
      });
    }
    const m = byModelMap.get(r.truck);
    m.unit_count += 1;
    m.total_miles += r.miles;
    m.total_gallons += r.gallons;
    m.total_fuel_cost += r.fuel_cost;
  }
  const byModel = Array.from(byModelMap.values())
    .map(m => ({ ...m,
      total_miles: Math.round(m.total_miles),
      total_gallons: +m.total_gallons.toFixed(0),
      total_fuel_cost: +m.total_fuel_cost.toFixed(0),
      cost_per_mile: m.total_miles > 0 ? +(m.total_fuel_cost / m.total_miles).toFixed(3) : 0,
    }))
    .sort((a, b) => b.mpg - a.mpg);

  // Per-corridor price rollup with partner used
  const byCorridor = Object.keys(DIESEL_PRICES).map(corridor => {
    const price = getEffectiveDieselPrice(corridor);
    const corridorRows = byDriver.filter(r => r.corridor === corridor);
    const gallons = corridorRows.reduce((s, r) => s + r.gallons, 0);
    const spend   = corridorRows.reduce((s, r) => s + r.fuel_cost, 0);
    const savings = corridorRows.reduce((s, r) => s + r.savings_vs_rack, 0);
    return {
      corridor,
      rack_price:      price.rack,
      effective_price: price.effective,
      partner:         price.partner,
      discount_per_gal:price.discount,
      gallons:         +gallons.toFixed(0),
      spend:           +spend.toFixed(0),
      savings:         +savings.toFixed(0),
    };
  });

  // Fleet totals
  const totalMiles   = byDriver.reduce((s, r) => s + r.miles, 0);
  const totalGallons = byDriver.reduce((s, r) => s + r.gallons, 0);
  const totalSpend   = byDriver.reduce((s, r) => s + r.fuel_cost, 0);
  const totalSavings = byDriver.reduce((s, r) => s + r.savings_vs_rack, 0);

  return {
    byDriver,
    byModel,
    byCorridor,
    partners: FUEL_PARTNERS,
    fleet: {
      total_miles:   Math.round(totalMiles),
      total_gallons: +totalGallons.toFixed(0),
      total_spend:   +totalSpend.toFixed(0),
      total_savings: +totalSavings.toFixed(0),
      avg_mpg:       totalGallons > 0 ? +(totalMiles / totalGallons).toFixed(2) : 0,
      avg_fuel_cost_per_mile: totalMiles > 0 ? +(totalSpend / totalMiles).toFixed(3) : 0,
    },
  };
}

