# Auto Shop AI Suite — Demo

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Hawkaloogie/ai-shop-automation-demo)

A self-contained demo of AI-driven automation workflows, built as sales/
portfolio demos. It ships two independent apps sharing one Express server:

- **Auto Shop AI Suite** (`/index.html`) — three customer-touchpoint demos
  for a small auto repair shop.
- **PantryChef AI** (`/pantry.html`) — a photo-based pantry inventory,
  recipe, and grocery shopping assistant. See [below](#pantrychef-ai-demo).

## Auto Shop AI Suite

1. **Automated review requests** — sends a personalized SMS asking a
   customer for a Google review right after service.
2. **Appointment reminders** — sends a day-before SMS reminder with
   confirm/cancel reply handling.
3. **After-hours lead capture** — a simple chat-based intake bot that
   collects a customer's name, phone, vehicle, and issue when the shop is
   closed, so no lead falls through the cracks overnight.

The point of the demo is the **workflow** — what gets triggered, when, and
what it says — not the SMS carrier itself. Twilio is used as the delivery
channel when real credentials are supplied, but it's entirely optional.

## Runs standalone — zero external accounts required

By default, with no `.env` file and no Twilio account, the app runs in
**simulated SMS mode**: composed messages are logged to the server console
and returned to the UI exactly as a real send would be, just tagged
`simulated: true`. The frontend shows a **"Simulated — no real SMS sent"**
badge so it's honest about what's actually happening — nothing here silently
pretends to send a real text.

```bash
npm install
npm start
```

Then open `http://localhost:3000`. All three tabs work immediately, no
signup, no API keys.

## Switching on real Twilio (optional)

If you want the demo to send actual SMS:

1. Copy `.env.example` to `.env`.
2. Fill in `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and
   `TWILIO_PHONE_NUMBER` from your Twilio console.
3. Restart the server. It auto-detects the credentials and switches to live
   sends — no code changes needed.

You can also force one mode explicitly with `SIMULATE_SMS=true` or
`SIMULATE_SMS=false` in `.env` (useful for testing the live path with real
creds present, or for forcing simulation even if creds happen to be set).

## Configuration

All shop identity is driven by environment variables (see `.env.example`):

| Variable | Purpose | Default |
|---|---|---|
| `SHOP_NAME` | Name used in every outgoing message | `Quick Fix Auto Shop` |
| `SHOP_GOOGLE_REVIEW_LINK` | Link sent in review requests | placeholder |
| `SHOP_PHONE` | Phone number referenced in reminder texts | `(555) 000-0000` |
| `PORT` | Server port | `3000` |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | Real Twilio creds (optional) | unset |
| `SIMULATE_SMS` | Force `true`/`false`; auto-detected if unset | auto |

## API endpoints — Auto Shop AI Suite

- `POST /api/send-review` — `{ customerName, phone }` → `{ success, sid, preview, simulated }`
- `POST /api/send-reminder` — `{ customerName, phone, date, time, service }` → `{ success, sid, preview, simulated }`
- `POST /api/lead` — `{ name, phone, carMake, issue, timestamp }` → logs an after-hours lead
- `GET /api/leads` — returns all captured leads (in-memory, resets on restart)
- `GET /api/config` — `{ shopName, simulateSms, pantryVisionSimulated }`, used by the frontend to label the UI correctly

## Notes

- Leads and pantry items are stored in-memory only — restarting the server
  clears them. Fine for a demo; swap in a real datastore for production use.
- This is a sales/portfolio demo, not a production integration. Shop name
  and phone number default to generic placeholders — replace via `.env` for
  a specific client pitch.

---

## PantryChef AI demo

Open `http://localhost:3000/pantry.html`. A five-step workflow:

1. **Scan Pantry** — take a photo or pick one from your gallery. On mobile
   (tested target: Android Chrome) "Take Photo" opens the camera directly
   and "Choose from Gallery / Files" opens photo storage; the browser asks
   for camera/storage permission the first time, no native app needed. The
   server runs three independent "vision passes" over the photo and only
   keeps an item once at least 2 of 3 passes agree it's present (the
   triple-verification step). Items that only 1 pass detected are shown
   separately for manual "Add Anyway" confirmation. Items can also be added
   by hand.
2. **My Pantry** — the running inventory, removable per item and tagged with
   its source (photo scan + confidence, or manual). Adding the same item
   again (by another scan or manually) merges into the existing entry
   instead of creating a duplicate.
3. **Find Recipes** — searches a recipe set filtered by the hard-coded
   dietary preference selected at the top of the page (vegetarian, vegan,
   gluten-free, dairy-free, keto, low-carb, paleo, or none), sorted by
   rating (highest first). Each card shows how many of its ingredients are
   already in your pantry.
4. **Shopping List** — selecting a recipe diffs its ingredients against the
   pantry. Each line is labeled "already have" or "missing," with a plain-
   English note explaining the difference (e.g. *"You have 2 eggs, recipe
   needs 3 — add 1 more"*). Missing items can be deselected, and custom
   items can be added.
5. **Nearby Stores & Prices** — set a search radius (max 10 miles) and share
   your location (or enter coordinates manually), then find nearby stores.
   Note: browser geolocation requires HTTPS (or `localhost`) — deploys like
   Render serve HTTPS automatically, so this works on your phone there.
   An optional "Compare Prices" button prices every missing item at every
   selected store, totals the full list per store, and recommends the
   cheapest overall option — plus which store has the single cheapest price
   per item — while leaving the final choice to you.

### Install on your phone (Android)

PantryChef ships a web app manifest, so from Android Chrome you can use
**⋮ → Add to Home screen** to install it like an app (own icon, fullscreen,
no browser chrome). Camera and photo access work through the standard
Android permission prompts — no Play Store build required. (iOS Safari
supports the same via Share → Add to Home Screen, but Android is the
primary target here.)

### Simulated vs. live vision

Like the SMS demo above, PantryChef AI runs fully simulated by default — the
three "vision passes" sample from a pool of common pantry items instead of
calling a real model, so the whole workflow works standalone. Set
`OPENAI_API_KEY` in `.env` to switch the photo scanner to real triple-pass
calls against OpenAI's vision model (`gpt-4o-mini`); if a live call fails,
that pass silently falls back to simulation so the demo never breaks.
Recipes, store locations, and prices are always generated from an offline
mock dataset (no recipe/places/pricing API keys required).

## API endpoints — PantryChef AI

- `GET /api/pantry/diets` — the hard-coded dietary preference options
- `GET /api/pantry/items` / `POST /api/pantry/items` / `PUT /api/pantry/items/:id` / `DELETE /api/pantry/items/:id` — pantry CRUD
- `POST /api/pantry/scan` — `{ imageBase64 }` → `{ added, needsReview, simulated }`
- `POST /api/pantry/recipes/search` — `{ diet }` → recipes sorted by rating
- `POST /api/pantry/shopping-list` — `{ recipeId }` → `{ haveItems, missingItems }` with AI diff notes
- `POST /api/pantry/stores/nearby` — `{ lat, lng, radiusMiles }` (radius capped at 10) → nearby mock stores
- `POST /api/pantry/stores/price-compare` — `{ items, stores }` → per-store totals, per-item cheapest store, and a cheapest-overall recommendation
