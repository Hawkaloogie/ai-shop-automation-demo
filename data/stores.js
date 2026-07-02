// Mock grocery store + pricing data used in place of a live store-locator /
// pricing API. Store positions are generated around whatever coordinates the
// browser (or a manual fallback) supplies, so the demo works anywhere
// without a real Places/pricing API key.

const STORE_CHAINS = [
  { name: 'Green Basket Market', tier: 1.0 },
  { name: 'FreshMart', tier: 0.92 },
  { name: 'ValueGrocer', tier: 0.8 },
  { name: 'Corner Pantry Co-op', tier: 1.05 },
  { name: 'SaveWay Foods', tier: 0.85 },
  { name: 'Uptown Grocers', tier: 1.15 },
  { name: 'Neighborhood Foods', tier: 0.95 },
  { name: 'BudgetBasket', tier: 0.75 },
  { name: 'Harvest & Home', tier: 1.1 },
  { name: 'QuickStop Grocery', tier: 0.9 },
];

const MILES_PER_DEGREE_LAT = 69.0;

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

// Great-circle distance in miles.
function haversineMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Small deterministic hash -> [0,1), so the same (seed) always produces the
// same "random" store placement / price instead of jittering on every call.
function seededRandom(seed) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  }
  h = Math.imul(h ^ (h >>> 15), 1 | h);
  h ^= h + Math.imul(h ^ (h >>> 7), 61 | h);
  return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
}

// Places each store chain at a pseudo-random point within radiusMiles of
// (lat, lng), then returns those within the requested radius (capped at 10),
// sorted nearest-first.
function getNearbyStores(lat, lng, radiusMiles) {
  const radius = Math.max(0.5, Math.min(10, Number(radiusMiles) || 5));
  const locSeed = `${lat.toFixed(3)},${lng.toFixed(3)}`;

  const stores = STORE_CHAINS.map((chain, i) => {
    const seed = `${locSeed}:${chain.name}`;
    const distanceMiles = 0.3 + seededRandom(seed + ':d') * 9.7;
    const bearing = seededRandom(seed + ':b') * 2 * Math.PI;
    const dLat = (distanceMiles / MILES_PER_DEGREE_LAT) * Math.cos(bearing);
    const milesPerDegreeLng = MILES_PER_DEGREE_LAT * Math.cos(toRad(lat));
    const dLng = (distanceMiles / (milesPerDegreeLng || 1)) * Math.sin(bearing);
    const storeLat = lat + dLat;
    const storeLng = lng + dLng;
    return {
      id: `s${i + 1}`,
      name: chain.name,
      tier: chain.tier,
      lat: storeLat,
      lng: storeLng,
      distanceMiles: Math.round(haversineMiles(lat, lng, storeLat, storeLng) * 10) / 10,
    };
  });

  return stores
    .filter((s) => s.distanceMiles <= radius)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}

const BASE_ITEM_PRICE = {
  default: 2.5,
};

// Deterministic-but-varied price for a given item at a given store, scaled
// by that store's pricing tier so "who has the cheapest X" is meaningful.
function priceForItem(itemName, store) {
  const seed = `${itemName.toLowerCase()}:${store.name}`;
  const base = 1.5 + seededRandom(seed) * 6.5; // $1.50 - $8.00 base range
  const price = base * store.tier;
  return Math.round(price * 100) / 100;
}

module.exports = { STORE_CHAINS, getNearbyStores, haversineMiles, priceForItem, BASE_ITEM_PRICE };
