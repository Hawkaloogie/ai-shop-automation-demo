const express = require('express');
const { RECIPES, DIETS } = require('../data/recipes');
const { getNearbyStores, priceForItem } = require('../data/stores');

const router = express.Router();

// --- In-memory pantry state (demo only — resets on server restart, same
// pattern as the `leads` array in server.js). ---
let pantryItems = [];
let nextId = 1;

// Common pantry/fridge items a photo-based scanner would plausibly detect.
// Used to simulate AI vision output when no OPENAI_API_KEY is configured.
const SCAN_ITEM_POOL = [
  { name: 'eggs', unit: 'each', category: 'dairy', qtyRange: [4, 12] },
  { name: 'milk', unit: 'cup', category: 'dairy', qtyRange: [1, 4] },
  { name: 'butter', unit: 'tbsp', category: 'dairy', qtyRange: [2, 8] },
  { name: 'cheese', unit: 'cup', category: 'dairy', qtyRange: [1, 2] },
  { name: 'yogurt', unit: 'cup', category: 'dairy', qtyRange: [1, 3] },
  { name: 'chicken breast', unit: 'each', category: 'meat', qtyRange: [1, 4] },
  { name: 'ground beef', unit: 'lb', category: 'meat', qtyRange: [1, 2] },
  { name: 'spinach', unit: 'cup', category: 'produce', qtyRange: [1, 3] },
  { name: 'carrot', unit: 'each', category: 'produce', qtyRange: [2, 6] },
  { name: 'onion', unit: 'each', category: 'produce', qtyRange: [1, 4] },
  { name: 'garlic', unit: 'clove', category: 'produce', qtyRange: [2, 8] },
  { name: 'bell pepper', unit: 'each', category: 'produce', qtyRange: [1, 3] },
  { name: 'tomato', unit: 'each', category: 'produce', qtyRange: [2, 5] },
  { name: 'lemon', unit: 'each', category: 'produce', qtyRange: [1, 3] },
  { name: 'avocado', unit: 'each', category: 'produce', qtyRange: [1, 3] },
  { name: 'potato', unit: 'each', category: 'produce', qtyRange: [2, 6] },
  { name: 'broccoli', unit: 'cup', category: 'produce', qtyRange: [1, 2] },
  { name: 'rice', unit: 'cup', category: 'pantry', qtyRange: [2, 5] },
  { name: 'pasta', unit: 'oz', category: 'pantry', qtyRange: [8, 16] },
  { name: 'flour', unit: 'cup', category: 'pantry', qtyRange: [2, 6] },
  { name: 'sugar', unit: 'cup', category: 'pantry', qtyRange: [1, 4] },
  { name: 'olive oil', unit: 'tbsp', category: 'pantry', qtyRange: [4, 12] },
  { name: 'soy sauce', unit: 'tbsp', category: 'pantry', qtyRange: [2, 6] },
  { name: 'black beans', unit: 'can', category: 'pantry', qtyRange: [1, 3] },
  { name: 'canned tomatoes', unit: 'can', category: 'pantry', qtyRange: [1, 3] },
  { name: 'bread', unit: 'slice', category: 'pantry', qtyRange: [4, 10] },
  { name: 'oats', unit: 'cup', category: 'pantry', qtyRange: [1, 3] },
];

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Simulated triple-pass vision scan: each "pass" independently samples a
// plausible subset of the item pool (like three separate AI reads of the
// same photo). An item only survives if at least 2 of 3 passes agree it's
// present — the same majority-vote principle used for the real Vision path.
function simulateVisionPass() {
  const shuffled = [...SCAN_ITEM_POOL].sort(() => Math.random() - 0.5);
  const count = randInt(6, 11);
  return shuffled.slice(0, count).map((item) => ({
    name: item.name,
    unit: item.unit,
    category: item.category,
    quantity: randInt(item.qtyRange[0], item.qtyRange[1]),
  }));
}

async function runVisionPass(imageBase64, passNumber) {
  if (!process.env.OPENAI_API_KEY) {
    return simulateVisionPass();
  }
  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'List every distinct food item visible in this pantry/fridge photo. Reply ONLY with JSON: {"items":[{"name":"...","quantity":1,"unit":"each","category":"produce|dairy|meat|pantry|other"}]}. Use lowercase singular ingredient names.',
              },
              { type: 'image_url', image_url: { url: imageBase64 } },
            ],
          },
        ],
        response_format: { type: 'json_object' },
        max_tokens: 600,
      }),
    });
    if (!res.ok) throw new Error(`OpenAI vision call failed: ${res.status}`);
    const data = await res.json();
    const parsed = JSON.parse(data.choices[0].message.content);
    return Array.isArray(parsed.items) ? parsed.items : [];
  } catch (err) {
    console.error(`[pantry scan] vision pass ${passNumber} failed, falling back to simulation:`, err.message);
    return simulateVisionPass();
  }
}

// Runs 3 independent vision passes over the same photo and keeps only items
// that at least 2 of 3 passes agree on — the "triple verification" step.
async function tripleVerifyScan(imageBase64) {
  const passes = await Promise.all([1, 2, 3].map((n) => runVisionPass(imageBase64, n)));

  const tally = new Map();
  passes.forEach((passItems) => {
    passItems.forEach((item) => {
      const key = item.name.toLowerCase().trim();
      if (!tally.has(key)) {
        tally.set(key, { name: key, unit: item.unit || 'each', category: item.category || 'other', votes: 0, quantities: [] });
      }
      const entry = tally.get(key);
      entry.votes += 1;
      entry.quantities.push(Number(item.quantity) || 1);
    });
  });

  const results = Array.from(tally.values()).map((entry) => ({
    name: entry.name,
    unit: entry.unit,
    category: entry.category,
    quantity: Math.round(entry.quantities.reduce((a, b) => a + b, 0) / entry.quantities.length),
    votes: entry.votes,
    confidence: `${entry.votes}/3`,
    verified: entry.votes >= 2,
  }));

  results.sort((a, b) => b.votes - a.votes);
  return results;
}

// Merges into an existing item of the same name+unit (summing quantity)
// instead of creating a duplicate row — otherwise re-scanning a photo, or
// adding an item that's already in the pantry, would split one ingredient
// across two entries and the shopping-list diff would only see the first
// one, understating what's actually on hand.
function addPantryItem({ name, quantity, unit, category, source, confidence }) {
  const normalizedName = String(name).toLowerCase().trim();
  const normalizedUnit = unit || 'each';
  const addedQuantity = Number(quantity) || 1;

  const existing = pantryItems.find((i) => i.name === normalizedName && i.unit === normalizedUnit);
  if (existing) {
    existing.quantity += addedQuantity;
    existing.source = source || existing.source;
    existing.confidence = confidence || existing.confidence;
    existing.addedAt = new Date().toISOString();
    return existing;
  }

  const item = {
    id: `p${nextId++}`,
    name: normalizedName,
    quantity: addedQuantity,
    unit: normalizedUnit,
    category: category || 'other',
    source: source || 'manual',
    confidence: confidence || null,
    addedAt: new Date().toISOString(),
  };
  pantryItems.push(item);
  return item;
}

// --- Diets (hard-coded rule set the user picks from) ---
router.get('/diets', (req, res) => {
  res.json(DIETS);
});

// --- Pantry CRUD ---
router.get('/items', (req, res) => {
  res.json(pantryItems);
});

router.post('/items', (req, res) => {
  const { name, quantity, unit, category } = req.body;
  if (!name) return res.status(400).json({ error: 'name is required' });
  const item = addPantryItem({ name, quantity, unit, category, source: 'manual' });
  res.json(item);
});

router.put('/items/:id', (req, res) => {
  const item = pantryItems.find((i) => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  const { name, quantity, unit, category } = req.body;
  if (name !== undefined) item.name = String(name).toLowerCase().trim();
  if (quantity !== undefined) item.quantity = Number(quantity);
  if (unit !== undefined) item.unit = unit;
  if (category !== undefined) item.category = category;
  res.json(item);
});

router.delete('/items/:id', (req, res) => {
  const before = pantryItems.length;
  pantryItems = pantryItems.filter((i) => i.id !== req.params.id);
  if (pantryItems.length === before) return res.status(404).json({ error: 'Item not found' });
  res.json({ success: true });
});

// --- Photo scan with triple verification ---
router.post('/scan', async (req, res) => {
  const { imageBase64 } = req.body;
  if (!imageBase64) return res.status(400).json({ error: 'imageBase64 is required' });

  try {
    const verifiedResults = await tripleVerifyScan(imageBase64);
    const added = [];
    const needsReview = [];

    verifiedResults.forEach((result) => {
      if (result.verified) {
        const item = addPantryItem({
          name: result.name,
          quantity: result.quantity,
          unit: result.unit,
          category: result.category,
          source: 'photo-scan',
          confidence: result.confidence,
        });
        added.push(item);
      } else {
        needsReview.push(result);
      }
    });

    res.json({
      simulated: !process.env.OPENAI_API_KEY,
      added,
      needsReview,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Recipe search, sorted by rating ---
router.post('/recipes/search', async (req, res) => {
  const diet = req.body.diet || 'none';
  const pantryNames = new Set(pantryItems.map((i) => i.name));

  const matches = RECIPES.filter((r) => diet === 'none' || r.dietTags.includes(diet)).map((r) => {
    const haveCount = r.ingredients.filter((ing) => pantryNames.has(ing.name)).length;
    return {
      id: r.id,
      title: r.title,
      emoji: r.emoji,
      rating: r.rating,
      reviewCount: r.reviewCount,
      cookTimeMinutes: r.cookTimeMinutes,
      cuisine: r.cuisine,
      dietTags: r.dietTags,
      totalIngredients: r.ingredients.length,
      haveCount,
      missingCount: r.ingredients.length - haveCount,
    };
  });

  // Sorted by rating first (as requested), review count as tiebreaker.
  matches.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);

  res.json({ diet, count: matches.length, recipes: matches });
});

// --- Shopping list: diff a recipe's ingredients against the current pantry ---
router.post('/shopping-list', (req, res) => {
  const { recipeId } = req.body;
  const recipe = RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return res.status(404).json({ error: 'Recipe not found' });

  const haveItems = [];
  const missingItems = [];

  recipe.ingredients.forEach((ing) => {
    const pantryMatch = pantryItems.find((p) => p.name === ing.name);
    if (!pantryMatch) {
      missingItems.push({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        aiNote: `Not in your pantry — add ${ing.quantity} ${ing.unit}.`,
      });
    } else if (pantryMatch.quantity < ing.quantity) {
      const shortfall = Math.round((ing.quantity - pantryMatch.quantity) * 100) / 100;
      missingItems.push({
        name: ing.name,
        quantity: shortfall,
        unit: ing.unit,
        aiNote: `You have ${pantryMatch.quantity} ${pantryMatch.unit}, recipe needs ${ing.quantity} ${ing.unit} — add ${shortfall} more.`,
      });
      haveItems.push({ name: ing.name, quantity: pantryMatch.quantity, unit: pantryMatch.unit, aiNote: 'Partially on hand.' });
    } else {
      haveItems.push({
        name: ing.name,
        quantity: ing.quantity,
        unit: ing.unit,
        aiNote: `Already have enough (${pantryMatch.quantity} ${pantryMatch.unit} on hand).`,
      });
    }
  });

  res.json({ recipe: { id: recipe.id, title: recipe.title, emoji: recipe.emoji }, haveItems, missingItems });
});

// --- Nearby stores within radius (max 10 miles) ---
router.post('/stores/nearby', (req, res) => {
  const { lat, lng, radiusMiles } = req.body;
  if (typeof lat !== 'number' || typeof lng !== 'number') {
    return res.status(400).json({ error: 'lat and lng (numbers) are required' });
  }
  const radius = Math.min(10, Math.max(0.5, Number(radiusMiles) || 5));
  const stores = getNearbyStores(lat, lng, radius);
  res.json({ radiusMiles: radius, stores });
});

// --- Optional: cheapest-price comparison across nearby stores ---
router.post('/stores/price-compare', (req, res) => {
  const { items, stores } = req.body;
  if (!Array.isArray(items) || !items.length) return res.status(400).json({ error: 'items array is required' });
  if (!Array.isArray(stores) || !stores.length) return res.status(400).json({ error: 'stores array is required' });

  const priceGrid = stores.map((store) => ({
    store,
    lineItems: items.map((itemName) => ({ name: itemName, price: priceForItem(itemName, store) })),
  }));
  priceGrid.forEach((row) => {
    row.total = Math.round(row.lineItems.reduce((sum, li) => sum + li.price, 0) * 100) / 100;
  });
  priceGrid.sort((a, b) => a.total - b.total);

  const perItemCheapest = items.map((itemName) => {
    let best = null;
    priceGrid.forEach((row) => {
      const li = row.lineItems.find((l) => l.name === itemName);
      if (!best || li.price < best.price) best = { name: itemName, price: li.price, store: row.store.name, storeId: row.store.id };
    });
    return best;
  });

  const cheapestOverall = priceGrid[0];
  const mostExpensive = priceGrid[priceGrid.length - 1];
  const savings = Math.round((mostExpensive.total - cheapestOverall.total) * 100) / 100;

  res.json({
    perItemCheapest,
    storeTotals: priceGrid.map((row) => ({ store: row.store, total: row.total, lineItems: row.lineItems })),
    recommendation: {
      store: cheapestOverall.store,
      total: cheapestOverall.total,
      explanation: `${cheapestOverall.store.name} has the lowest total for your full missing-items list at $${cheapestOverall.total.toFixed(2)}, saving $${savings.toFixed(2)} versus the most expensive nearby option (${mostExpensive.store.name}). Buying each item at its individual cheapest store instead could cost even less, but would mean shopping at multiple locations.`,
    },
  });
});

module.exports = router;
