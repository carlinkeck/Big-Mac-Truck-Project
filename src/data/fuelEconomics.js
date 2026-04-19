// ─────────────────────────────────────────────────────────────────────────────
// Fuel economics dataset
//
// All values are realistic for a Class 8 over-the-road fleet as of April 2026.
// OEM specs (MPG / tank capacity) are based on published fleet averages; retail
// diesel prices use EIA regional patterns; fuel-partner discounts reflect
// typical fleet card programs (Pilot FJ RBA, Love's MyLoveRewards, TA Ultra One).
//
// Rule: all trucks of the same make+model share identical MPG, tank capacity,
// and fuel type. This overrides any per-truck MPG in trucks.json.
// ─────────────────────────────────────────────────────────────────────────────

// ── Truck specs, keyed by `${make}|${model}` (case-insensitive match in lookup)
// Notes on fuel type: real Class 8 OTR sleepers are overwhelmingly diesel.
// Cummins ISX12N (natural gas) variants exist for regional hauls but are rare in
// long-haul OTR, so all models below are diesel.
export const TRUCK_SPECS = {
  "KENWORTH|T680":        { fuel_type: "diesel", mpg: 7.0, tank_gal: 240, engine: "Paccar MX-13"   },
  "KENWORTH|W900":        { fuel_type: "diesel", mpg: 6.3, tank_gal: 300, engine: "Cummins X15"    },
  "KENWORTH|T800":        { fuel_type: "diesel", mpg: 6.5, tank_gal: 280, engine: "Paccar MX-13"   },
  "PETERBILT|579":        { fuel_type: "diesel", mpg: 7.1, tank_gal: 280, engine: "Paccar MX-13"   },
  "PETERBILT|389":        { fuel_type: "diesel", mpg: 6.4, tank_gal: 300, engine: "Cummins X15"    },
  "FREIGHTLINER|CASCADIA":{ fuel_type: "diesel", mpg: 7.8, tank_gal: 240, engine: "Detroit DD15"   },
  "VOLVO|VNL":            { fuel_type: "diesel", mpg: 7.5, tank_gal: 300, engine: "Volvo D13TC"    },
  "INTERNATIONAL|LT":     { fuel_type: "diesel", mpg: 7.2, tank_gal: 260, engine: "Int'l A26"      },
  "MACK|ANTHEM":          { fuel_type: "diesel", mpg: 7.0, tank_gal: 240, engine: "Mack MP8"       },
};

// Fallback spec if make/model not in table
const DEFAULT_SPEC = { fuel_type: "diesel", mpg: 6.8, tank_gal: 250, engine: "Unknown" };

// ── Regional retail diesel prices ($/gal), April 2026
// Source pattern: EIA weekly retail diesel (On-Highway) averages by PADD + state mix
// These are "rack" or "cash" prices before any fleet partner discount.
export const DIESEL_PRICES = {
  "South (GA/FL/SC)":      3.95,
  "Midwest (IL/IN/OH)":    4.05,
  "West (CA/NV/AZ/NM)":    4.65,  // CA weighting pulls this up
  "Northeast (NY/PA/MA)":  4.25,
  "Southwest (TX/OK)":     3.85,
};
export const DIESEL_DEFAULT = 4.10;  // national avg fallback

// ── Fuel partner network (real US trucking fuel card programs)
// discount_per_gal is typical per-gallon rebate for a mid-size fleet
// coverage_corridors lists corridors where the partner has strong presence
export const FUEL_PARTNERS = [
  {
    id: "pilot_fj",
    name: "Pilot Flying J",
    program: "RBA (Rebate Agreement)",
    discount_per_gal: 0.18,
    coverage_corridors: [
      "South (GA/FL/SC)", "Midwest (IL/IN/OH)", "West (CA/NV/AZ/NM)",
      "Northeast (NY/PA/MA)", "Southwest (TX/OK)",
    ],
    locations_us: 750,
  },
  {
    id: "loves",
    name: "Love's Travel Stops",
    program: "MyLoveRewards Fleet",
    discount_per_gal: 0.15,
    coverage_corridors: [
      "South (GA/FL/SC)", "Midwest (IL/IN/OH)", "West (CA/NV/AZ/NM)",
      "Northeast (NY/PA/MA)", "Southwest (TX/OK)",
    ],
    locations_us: 620,
  },
  {
    id: "ta_petro",
    name: "TA / Petro",
    program: "Ultra One Fleet",
    discount_per_gal: 0.16,
    coverage_corridors: [
      "South (GA/FL/SC)", "Midwest (IL/IN/OH)",
      "Northeast (NY/PA/MA)", "Southwest (TX/OK)",
    ],
    locations_us: 280,
  },
  {
    id: "speedway",
    name: "Speedway",
    program: "Speedy Fleet",
    discount_per_gal: 0.09,
    coverage_corridors: ["Midwest (IL/IN/OH)", "Northeast (NY/PA/MA)"],
    locations_us: 3900,
  },
  {
    id: "maverik",
    name: "Maverik",
    program: "Fleet Nitro",
    discount_per_gal: 0.12,
    coverage_corridors: ["West (CA/NV/AZ/NM)"],
    locations_us: 420,
  },
  {
    id: "caseys",
    name: "Casey's",
    program: "Business Fleet",
    discount_per_gal: 0.08,
    coverage_corridors: ["Midwest (IL/IN/OH)"],
    locations_us: 2600,
  },
];

// ── Lookup helpers ────────────────────────────────────────────────────────────

/** Return truck spec for a given make+model (case-insensitive). */
export function getTruckSpec(make, model) {
  if (!make || !model) return DEFAULT_SPEC;
  const key = `${String(make).toUpperCase()}|${String(model).toUpperCase()}`;
  return TRUCK_SPECS[key] || DEFAULT_SPEC;
}

/** Return rack diesel price ($/gal) for a corridor. */
export function getRackDieselPrice(corridor) {
  return DIESEL_PRICES[corridor] ?? DIESEL_DEFAULT;
}

/** Return the best fuel partner (highest discount) that serves a corridor. */
export function getBestPartner(corridor) {
  const partners = FUEL_PARTNERS
    .filter(p => p.coverage_corridors.includes(corridor))
    .sort((a, b) => b.discount_per_gal - a.discount_per_gal);
  return partners[0] || null;
}

/** Effective $/gal after applying the best available fuel-partner discount. */
export function getEffectiveDieselPrice(corridor) {
  const rack = getRackDieselPrice(corridor);
  const partner = getBestPartner(corridor);
  const discount = partner ? partner.discount_per_gal : 0;
  return {
    rack,
    discount,
    effective: +(rack - discount).toFixed(3),
    partner: partner ? partner.name : "No partner",
    partner_id: partner ? partner.id : null,
  };
}

/**
 * Compute fuel cost for a trip using the tank-fill formulation:
 *
 *   tank_fill_cost = tank_gal * effective_price_per_gal
 *   one_tank_range = tank_gal * mpg_effective
 *   fuel_cost      = tank_fill_cost * (total_miles / one_tank_range)
 *
 * Mathematically this equals  effective_price * (miles / mpg)  =  price × gallons,
 * so it is the standard gallons-burned formula written in tank units.
 *
 * @param {string} make    e.g. "KENWORTH"
 * @param {string} model   e.g. "T680"
 * @param {string} corridor region string matching DIESEL_PRICES / FUEL_PARTNERS
 * @param {number} miles   total driving distance for the trip
 */
export function computeFuelCost(make, model, corridor, miles) {
  const spec = getTruckSpec(make, model);
  const price = getEffectiveDieselPrice(corridor);

  const tankFillCost  = spec.tank_gal * price.effective;
  const oneTankRange  = spec.tank_gal * spec.mpg;          // miles per full tank
  const fuelCost      = oneTankRange > 0
    ? tankFillCost * (miles / oneTankRange)
    : 0;
  const gallons       = spec.mpg > 0 ? miles / spec.mpg : 0;

  // Cost we would have paid at rack (no partner discount) — for savings callout
  const rackFuelCost  = gallons * price.rack;
  const savings       = rackFuelCost - fuelCost;

  return {
    make,
    model,
    fuel_type:       spec.fuel_type,
    mpg:             spec.mpg,
    tank_gal:        spec.tank_gal,
    one_tank_range:  +oneTankRange.toFixed(0),
    tank_fill_cost:  +tankFillCost.toFixed(2),
    rack_price:      price.rack,
    effective_price: price.effective,
    partner:         price.partner,
    partner_id:      price.partner_id,
    discount_per_gal:price.discount,
    gallons:         +gallons.toFixed(1),
    rack_fuel_cost:  +rackFuelCost.toFixed(2),
    fuel_cost:       +fuelCost.toFixed(2),
    savings_vs_rack: +savings.toFixed(2),
  };
}
