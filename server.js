require('dotenv').config();
const express = require('express');
const twilio = require('twilio');
const cors = require('cors');
const path = require('path');
const pantryRouter = require('./routes/pantry');

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' })); // higher limit: pantry photo scans post base64 images
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api/pantry', pantryRouter);

// Simulation is the default whenever real Twilio creds are missing, so the
// demo runs standalone with zero external accounts. Set SIMULATE_SMS=false
// (with real creds present) to force the live Twilio path.
const HAS_TWILIO_CREDS = Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER);
const SIMULATE_SMS = process.env.SIMULATE_SMS
  ? process.env.SIMULATE_SMS === 'true'
  : !HAS_TWILIO_CREDS;

let client = null;
function getTwilio() {
  if (!client) {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      throw new Error('Twilio credentials not configured. Copy .env.example to .env and fill in your credentials.');
    }
    client = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return client;
}

function randomSid() {
  return 'SIM-' + Math.random().toString(36).slice(2, 10).toUpperCase();
}

// Shared send path: simulates unless real creds are configured and simulation isn't forced on.
async function sendSms(message, to) {
  if (SIMULATE_SMS) {
    console.log('[SIMULATED SMS] to:', to, '\n', message);
    return { success: true, sid: randomSid(), preview: message, simulated: true };
  }
  const result = await getTwilio().messages.create({ body: message, from: FROM_NUMBER, to });
  return { success: true, sid: result.sid, preview: message, simulated: false };
}

const SHOP_NAME = process.env.SHOP_NAME || 'Quick Fix Auto Shop';
const REVIEW_LINK = process.env.SHOP_GOOGLE_REVIEW_LINK || 'https://g.page/r/PLACEHOLDER/review';
const SHOP_PHONE = process.env.SHOP_PHONE || '(555) 000-0000';
const FROM_NUMBER = process.env.TWILIO_PHONE_NUMBER;

// --- DEMO 1: Send review request SMS ---
app.post('/api/send-review', async (req, res) => {
  const { customerName, phone } = req.body;
  if (!customerName || !phone) {
    return res.status(400).json({ error: 'Name and phone required' });
  }

  const message = `Hi ${customerName}! Thanks for trusting ${SHOP_NAME} with your vehicle today. If we earned it, we'd love a quick review — it takes 30 seconds and means the world to our team: ${REVIEW_LINK} 🙏`;

  try {
    const result = await sendSms(message, phone);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DEMO 2: Send appointment reminder SMS ---
app.post('/api/send-reminder', async (req, res) => {
  const { customerName, phone, date, time, service } = req.body;
  if (!customerName || !phone || !date || !time) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const message = `Hi ${customerName}! Reminder from ${SHOP_NAME}: your ${service || 'appointment'} is scheduled for ${date} at ${time}. Reply CONFIRM to confirm or CANCEL to reschedule. Questions? Call us at ${SHOP_PHONE}.`;

  try {
    const result = await sendSms(message, phone);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- DEMO 3: Log after-hours lead capture ---
const leads = [];

app.post('/api/lead', (req, res) => {
  const { name, phone, carMake, issue, timestamp } = req.body;
  const lead = { name, phone, carMake, issue, timestamp: timestamp || new Date().toISOString() };
  leads.push(lead);
  console.log('[NEW LEAD]', lead);
  res.json({ success: true, message: `Got it ${name}! We'll call you when we open. — ${SHOP_NAME}` });
});

app.get('/api/leads', (req, res) => {
  res.json(leads);
});

// Lets the frontend know whether SMS sends are simulated, so it can label them honestly.
app.get('/api/config', (req, res) => {
  res.json({ shopName: SHOP_NAME, simulateSms: SIMULATE_SMS, pantryVisionSimulated: !process.env.OPENAI_API_KEY });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🔧 Auto Shop Demo running at http://localhost:${PORT}`);
  console.log(`   Shop: ${SHOP_NAME}`);
  console.log(`   Review link: ${REVIEW_LINK}`);
  console.log(`   SMS mode: ${SIMULATE_SMS ? 'SIMULATED (no real Twilio account required)' : 'LIVE (via Twilio)'}\n`);
});
