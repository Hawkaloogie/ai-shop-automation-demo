# Auto Shop AI Suite — Demo

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/Hawkaloogie/ai-shop-automation-demo)

A self-contained demo of three AI-driven customer touchpoints for a small
auto repair shop:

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

## API endpoints

- `POST /api/send-review` — `{ customerName, phone }` → `{ success, sid, preview, simulated }`
- `POST /api/send-reminder` — `{ customerName, phone, date, time, service }` → `{ success, sid, preview, simulated }`
- `POST /api/lead` — `{ name, phone, carMake, issue, timestamp }` → logs an after-hours lead
- `GET /api/leads` — returns all captured leads (in-memory, resets on restart)
- `GET /api/config` — `{ shopName, simulateSms }`, used by the frontend to label the UI correctly

## Notes

- Leads are stored in-memory only (`leads` array in `server.js`) — restarting
  the server clears them. Fine for a demo; swap in a real datastore for
  production use.
- This is a sales/portfolio demo, not a production integration. Shop name
  and phone number default to generic placeholders — replace via `.env` for
  a specific client pitch.
