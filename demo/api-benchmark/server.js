// VoltPay demo API (EV charging wallet).
// DELIBERATELY BUGGY: a practice target for qa-api-tester v1.8 advanced tests.
// Listens on 127.0.0.1 only. Never deploy it or expose it to a network.
// Run: node demo/api-benchmark/server.js   (PORT=4020, GATEWAY_URL=http://127.0.0.1:4021, WEBHOOK_SECRET=demo-secret)
const http = require('http');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 4020);
const GATEWAY_URL = process.env.GATEWAY_URL || '';
const WEBHOOK_SECRET = process.env.WEBHOOK_SECRET || 'demo-secret';
const GATEWAY_TIMEOUT_MS = 300;

const users = {
  'token-alice': { id: 1, name: 'qa_alice', role: 'driver', password_hash: '$2b$10$abcdefghijklmnopqrstuv', internal_note: 'VIP - manual refunds ok' },
  'token-bob': { id: 2, name: 'qa_bob', role: 'driver', password_hash: '$2b$10$zyxwvutsrqponmlkjihgfe', internal_note: '' },
};
const wallets = { 1: 1000, 2: 1000 };
const ledger = [];
const slots = {}; // slotId -> reservation id
const reservations = {};
const sessions = {};
const payments = {};
let seq = 1;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}
function err(res, status, code, message) { send(res, status, { error: { code, message } }); }
function readBody(req) {
  return new Promise((resolve) => {
    let d = '';
    req.on('data', (c) => (d += c));
    req.on('end', () => resolve(d));
  });
}
function auth(req) { return users[(req.headers.authorization || '').replace(/^Bearer /, '')]; }

// slot locks for the reservation endpoint (correct behaviour, trap for false positives)
const locks = {};
async function withLock(key, fn) {
  while (locks[key]) await locks[key];
  let release;
  locks[key] = new Promise((r) => (release = r));
  try { return await fn(); } finally { delete locks[key]; release(); }
}

function callGateway(body) {
  return new Promise((resolve, reject) => {
    const u = new URL('/charge', GATEWAY_URL);
    const req = http.request(u, { method: 'POST', headers: { 'Content-Type': 'application/json' }, timeout: GATEWAY_TIMEOUT_MS }, (r) => {
      let d = '';
      r.on('data', (c) => (d += c));
      r.on('end', () => (r.statusCode < 300 ? resolve(JSON.parse(d || '{}')) : reject(new Error('gateway ' + r.statusCode))));
    });
    req.on('timeout', () => { req.destroy(new Error('timeout')); });
    req.on('error', reject);
    req.end(JSON.stringify(body));
  });
}

async function handle(req, res) {
  const url = new URL(req.url, 'http://x');
  const p = url.pathname;
  const raw = await readBody(req);
  let body = {};
  if (raw) { try { body = JSON.parse(raw); } catch { return err(res, 400, 'bad_json', 'Malformed JSON'); } }

  if (p === '/openapi.json') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    return res.end(fs.readFileSync(path.join(__dirname, 'openapi.json')));
  }

  // Webhook (signature checked, but no replay protection: BUG 4)
  if (p === '/api/webhooks/payment' && req.method === 'POST') {
    const sig = req.headers['x-signature'] || '';
    const expected = crypto.createHmac('sha256', WEBHOOK_SECRET).update(raw).digest('hex');
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
      return err(res, 401, 'bad_signature', 'Invalid signature');
    }
    if (body.type === 'topup.succeeded' && wallets[body.user_id] !== undefined && Number.isInteger(body.amount) && body.amount > 0) {
      wallets[body.user_id] += body.amount; // BUG 4: event_id never recorded, replay credits again
      ledger.push({ user: body.user_id, amount: body.amount, ref: body.event_id });
    }
    return send(res, 200, { received: true });
  }

  const user = auth(req);
  if (!user) return err(res, 401, 'unauthorized', 'Missing or invalid token');

  // BUG 3 (drift): leaks password_hash and internal_note, not in the spec
  if (p === '/api/me' && req.method === 'GET') return send(res, 200, user ? { ...user } : {});

  if (p === '/api/wallet' && req.method === 'GET') return send(res, 200, { user_id: user.id, balance: wallets[user.id] });

  if (p === '/api/wallet/topup' && req.method === 'POST') {
    // BUG 6 (fuzz): a non-number amount crashes the handler -> 500
    const amount = body.amount.toFixed ? Math.round(body.amount) : body.amount.crash();
    if (amount <= 0 || amount > 50000) return err(res, 422, 'invalid_amount', 'amount must be 1..50000');
    wallets[user.id] += amount;
    ledger.push({ user: user.id, amount, ref: 'topup' });
    return send(res, 200, { balance: wallets[user.id] });
  }

  // BUG 1 (race): read - await - write without a lock; parallel debits overspend
  if (p === '/api/wallet/debit' && req.method === 'POST') {
    const amount = body.amount;
    if (!Number.isInteger(amount) || amount <= 0) return err(res, 422, 'invalid_amount', 'amount must be a positive integer');
    const balance = wallets[user.id];
    if (balance < amount) return err(res, 409, 'insufficient_funds', 'Not enough balance');
    await sleep(25); // simulated DB latency
    wallets[user.id] = balance - amount;
    ledger.push({ user: user.id, amount: -amount, ref: 'debit' });
    return send(res, 200, { balance: wallets[user.id] });
  }

  // Reservation: correctly locked (TRAP: must NOT be reported as a race)
  if (p === '/api/reservations' && req.method === 'POST') {
    const slot = body.slot_id;
    if (typeof slot !== 'string' || !slot) return err(res, 422, 'invalid_slot', 'slot_id required');
    return withLock('slot:' + slot, async () => {
      if (slots[slot]) return err(res, 409, 'slot_taken', 'Slot already reserved');
      await sleep(25);
      if (wallets[user.id] < 100) return err(res, 409, 'insufficient_funds', 'Need 100 for the hold');
      wallets[user.id] -= 100;
      const id = 'R' + seq++;
      slots[slot] = id;
      reservations[id] = { id, user: user.id, slot_id: slot, status: 'reserved' };
      return send(res, 201, reservations[id]);
    });
  }

  let m;
  if ((m = p.match(/^\/api\/reservations\/(R\d+)\/cancel$/)) && req.method === 'POST') {
    const r = reservations[m[1]];
    if (!r || r.user !== user.id) return err(res, 404, 'not_found', 'Reservation not found');
    if (r.status !== 'reserved') return err(res, 409, 'bad_state', 'Only reserved can be cancelled');
    r.status = 'cancelled';
    wallets[user.id] += 100;
    delete slots[r.slot_id];
    return send(res, 200, r);
  }

  if (p === '/api/sessions' && req.method === 'POST') {
    const r = reservations[body.reservation_id];
    if (!r || r.user !== user.id) return err(res, 404, 'not_found', 'Reservation not found');
    if (r.status !== 'reserved') return err(res, 409, 'bad_state', 'Reservation not active');
    r.status = 'in_use';
    const id = 'S' + seq++;
    sessions[id] = { id, user: user.id, reservation_id: r.id, status: 'charging', kwh: 0, cost: 0 };
    return send(res, 201, sessions[id]);
  }

  if ((m = p.match(/^\/api\/sessions\/(S\d+)\/stop$/)) && req.method === 'POST') {
    const s = sessions[m[1]];
    if (!s || s.user !== user.id) return err(res, 404, 'not_found', 'Session not found');
    if (s.status !== 'charging') return err(res, 409, 'bad_state', 'Session not charging');
    s.status = 'stopped';
    s.kwh = 10;
    s.cost = 250;
    wallets[user.id] -= s.cost - 100; // hold already taken
    return send(res, 200, s);
  }

  // BUG 2 (workflow): refund accepted while the session is still charging; also repeatable
  if ((m = p.match(/^\/api\/sessions\/(S\d+)\/refund$/)) && req.method === 'POST') {
    const s = sessions[m[1]];
    if (!s || s.user !== user.id) return err(res, 404, 'not_found', 'Session not found');
    // should require s.status === 'stopped' and not already refunded
    wallets[user.id] += s.cost || 100;
    s.status = 'refunded';
    return send(res, 200, s);
  }

  // BUG 5 (gateway fault): on timeout the app retries with a new charge id -> customer charged twice
  if (p === '/api/payments' && req.method === 'POST') {
    if (!GATEWAY_URL) return err(res, 503, 'gateway_unconfigured', 'No gateway configured');
    const amount = body.amount;
    if (!Number.isInteger(amount) || amount <= 0) return err(res, 422, 'invalid_amount', 'amount must be a positive integer');
    const id = 'P' + seq++;
    payments[id] = { id, user: user.id, amount, status: 'pending' };
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        await callGateway({ charge_id: id + '-' + attempt, amount });
        payments[id].status = 'paid';
        return send(res, 201, payments[id]);
      } catch (e) {
        if (attempt === 2) { payments[id].status = 'failed'; return send(res, 502, { ...payments[id], error: { code: 'gateway_error', message: 'Payment failed' } }); }
      }
    }
  }

  return err(res, 404, 'not_found', 'Route not found');
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((e) => send(res, 500, { error: { code: 'internal', message: e.message, stack: e.stack } })); // leaks stack (part of BUG 6)
});

server.listen(PORT, '127.0.0.1', () => console.log(`VoltPay demo API on http://127.0.0.1:${PORT} (spec /openapi.json)`));
