/**
 * Neon Runner Server v1
 * Ranking global + base para salas 1v1
 * Roda no Termux (Android) 24h
 */
const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const BOARD_FILE = path.join(DATA_DIR, 'ranking.json');
const MAX_BOARD = 100;
const MAX_PER_PLAYER = 5;

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

function loadBoard() {
  try {
    if (fs.existsSync(BOARD_FILE)) {
      const j = JSON.parse(fs.readFileSync(BOARD_FILE, 'utf8'));
      return Array.isArray(j) ? j : [];
    }
  } catch (e) {
    console.error('loadBoard', e.message);
  }
  return [];
}

function saveBoard(board) {
  fs.writeFileSync(BOARD_FILE, JSON.stringify(board, null, 2));
}

let board = loadBoard();

const hits = new Map();
function rateLimit(ip, max = 30, windowMs = 60000) {
  const now = Date.now();
  let arr = hits.get(ip) || [];
  arr = arr.filter((t) => now - t < windowMs);
  if (arr.length >= max) return false;
  arr.push(now);
  hits.set(ip, arr);
  return true;
}

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '64kb' }));
app.use((req, _res, next) => {
  req.cookies = Object.fromEntries(String(req.headers.cookie || '').split(';').map(part => part.trim()).filter(Boolean).map(part => { const i = part.indexOf('='); return i < 0 ? [part, ''] : [part.slice(0, i), decodeURIComponent(part.slice(i + 1))]; }));
  next();
});

/* ZIM ADMIN — autenticação e operações administrativas protegidas. */
const crypto = require('crypto');
const ADMIN_SESSION_MS = 8 * 60 * 60 * 1000;
const adminSessions = new Map();
const adminLoginAttempts = new Map();

function adminConfigReady() {
  return typeof process.env.ADMIN_PASSWORD === 'string' &&
    process.env.ADMIN_PASSWORD.length >= 16 &&
    typeof process.env.SESSION_SECRET === 'string' &&
    process.env.SESSION_SECRET.length >= 32;
}
function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && crypto.timingSafeEqual(left, right);
}
function adminCookieOptions() {
  return { httpOnly: true, secure: true, sameSite: 'none', path: '/admin', maxAge: ADMIN_SESSION_MS };
}
function createAdminSession() {
  const id = crypto.randomBytes(32).toString('hex');
  const expires = Date.now() + ADMIN_SESSION_MS;
  const signature = crypto.createHmac('sha256', process.env.SESSION_SECRET).update(id).digest('hex');
  adminSessions.set(id, expires);
  return id + '.' + signature;
}
function requireAdmin(req, res, next) {
  if (!adminConfigReady()) return res.status(503).json({ ok: false, error: 'Admin não configurado no servidor.' });
  const auth = String(req.headers.authorization || '');
  const raw = auth.startsWith('Bearer ') ? auth.slice(7) : (req.cookies?.zim_admin || '');
  const split = raw.split('.');
  if (split.length !== 2) return res.status(401).json({ ok: false, error: 'Faça login como administrador.' });
  const [id, signature] = split;
  const expected = crypto.createHmac('sha256', process.env.SESSION_SECRET).update(id).digest('hex');
  const expires = adminSessions.get(id);
  if (!safeEqual(signature, expected) || !expires || expires < Date.now()) {
    adminSessions.delete(id);
    return res.status(401).json({ ok: false, error: 'Sessão administrativa expirada.' });
  }
  req.adminSessionId = id;
  next();
}
function adminRateLimit(ip) {
  const now = Date.now();
  const recent = (adminLoginAttempts.get(ip) || []).filter(t => now - t < 15 * 60 * 1000);
  if (recent.length >= 8) return false;
  recent.push(now);
  adminLoginAttempts.set(ip, recent);
  return true;
}

app.post('/admin/login', (req, res) => {
  if (!adminConfigReady()) return res.status(503).json({ ok: false, error: 'Configure ADMIN_PASSWORD (mínimo 16 caracteres) e SESSION_SECRET (mínimo 32) no servidor.' });
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || '?';
  if (!adminRateLimit(ip)) return res.status(429).json({ ok: false, error: 'Muitas tentativas. Aguarde 15 minutos.' });
  if (!safeEqual(req.body?.password || '', process.env.ADMIN_PASSWORD)) {
    console.warn('[admin] tentativa de login recusada:', ip);
    return res.status(401).json({ ok: false, error: 'Senha incorreta.' });
  }
  const token = createAdminSession();
  res.cookie('zim_admin', token, adminCookieOptions());
  console.log('[admin] login autorizado:', ip);
  res.json({ ok: true, token, expiresIn: ADMIN_SESSION_MS });
});
app.get('/admin/session', requireAdmin, (_req, res) => res.json({ ok: true, authenticated: true }));
app.post('/admin/logout', (req, res) => {
  const auth = String(req.headers.authorization || '');
  const raw = auth.startsWith('Bearer ') ? auth.slice(7) : (req.cookies?.zim_admin || '');
  const id = raw.split('.')[0];
  if (id) adminSessions.delete(id);
  res.clearCookie('zim_admin', { httpOnly: true, secure: true, sameSite: 'none', path: '/admin' });
  res.json({ ok: true });
});
app.get('/admin/overview', requireAdmin, (_req, res) => {
  const players = [];
  for (const [code, room] of rooms) {
    for (const player of room.players.values()) players.push({ room: code, name: player.name, ready: !!player.ready });
  }
  res.json({
    ok: true,
    uptime: Math.floor(process.uptime()),
    rankingEntries: board.length,
    rooms: rooms.size,
    players,
    serverTime: new Date().toISOString()
  });
});
app.get('/admin/ranking', requireAdmin, (_req, res) => {
  res.json({ ok: true, ranking: board.slice().sort((a, b) => b.s - a.s).slice(0, 100) });
});
app.delete('/admin/ranking', requireAdmin, (_req, res) => {
  board = [];
  saveBoard(board);
  console.log('[admin] ranking limpo');
  res.json({ ok: true, rankingEntries: 0 });
});


app.get('/', (_req, res) => {
  res.json({
    ok: true,
    name: 'Neon Runner Server',
    version: '1.0.0',
    endpoints: ['GET /health', 'GET /ranking', 'POST /score', 'WS /ws'],
  });
});

app.get('/health', (_req, res) => {
  res.json({ ok: true, scores: board.length, uptime: process.uptime() });
});

app.get('/ranking', (req, res) => {
  const limit = Math.min(50, Math.max(1, parseInt(req.query.limit || '20', 10)));
  const mode = (req.query.mode || '').toString();
  let list = board.slice();
  if (mode) list = list.filter((x) => x.mode === mode);
  list.sort((a, b) => b.s - a.s);
  res.json({ ok: true, ranking: list.slice(0, limit) });
});

app.post('/score', (req, res) => {
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0]?.trim() || req.socket.remoteAddress || '?';
  if (!rateLimit(ip, 20, 60000)) {
    return res.status(429).json({ ok: false, error: 'Muitas tentativas. Espere um pouco.' });
  }

  const body = req.body || {};
  let name = String(body.name || 'Runner').trim().slice(0, 16) || 'Runner';
  name = name.replace(/[<>]/g, '');
  const s = Math.floor(Number(body.s) || 0);
  const d = Math.floor(Number(body.d) || 0);
  const mode = String(body.mode || 'endless').slice(0, 24);
  const hero = String(body.hero || '').slice(0, 16);

  if (s < 0 || s > 50_000_000 || d < 0 || d > 5_000_000) {
    return res.status(400).json({ ok: false, error: 'Pontuação inválida' });
  }
  if (s > d * 80 + 50000) {
    return res.status(400).json({ ok: false, error: 'Pontuação suspeita' });
  }

  const entry = {
    n: name,
    s,
    d,
    mode,
    hero,
    dt: new Date().toISOString().slice(0, 10),
    t: Date.now(),
  };

  board.push(entry);
  const byKey = new Map();
  for (const e of board) {
    const key = (e.n + '|' + e.mode).toLowerCase();
    const arr = byKey.get(key) || [];
    arr.push(e);
    byKey.set(key, arr);
  }
  let next = [];
  for (const arr of byKey.values()) {
    arr.sort((a, b) => b.s - a.s);
    next.push(...arr.slice(0, MAX_PER_PLAYER));
  }
  next.sort((a, b) => b.s - a.s);
  board = next.slice(0, MAX_BOARD);
  saveBoard(board);

  const rank = board.findIndex((x) => x.t === entry.t && x.n === entry.n && x.s === entry.s) + 1;
  console.log(`[score] #${rank || '?'} ${name} ${s} (${mode}) from ${ip}`);
  res.json({ ok: true, rank: rank || null, entry, total: board.length });
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const rooms = new Map();

function randCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

wss.on('connection', (ws) => {
  ws.meta = { room: null, name: 'Runner' };

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(String(raw));
    } catch {
      return;
    }
    const type = msg.type;

    if (type === 'ping') {
      ws.send(JSON.stringify({ type: 'pong', t: Date.now() }));
      return;
    }

    if (type === 'create') {
      let code = randCode();
      while (rooms.has(code)) code = randCode();
      const seed = msg.seed || Math.floor(Math.random() * 1e9);
      rooms.set(code, {
        players: new Map([[ws, { name: String(msg.name || 'Runner').slice(0, 16), ready: false }]]),
        seed,
        created: Date.now(),
      });
      ws.meta.room = code;
      ws.meta.name = String(msg.name || 'Runner').slice(0, 16);
      ws.send(JSON.stringify({ type: 'created', code, seed }));
      return;
    }

    if (type === 'join') {
      const code = String(msg.code || '');
      const room = rooms.get(code);
      if (!room) {
        ws.send(JSON.stringify({ type: 'error', error: 'Sala não encontrada' }));
        return;
      }
      if (room.players.size >= 2) {
        ws.send(JSON.stringify({ type: 'error', error: 'Sala cheia' }));
        return;
      }
      const name = String(msg.name || 'Runner').slice(0, 16);
      room.players.set(ws, { name, ready: false });
      ws.meta.room = code;
      ws.meta.name = name;
      const names = [...room.players.values()].map((p) => p.name);
      for (const [client] of room.players) {
        client.send(JSON.stringify({ type: 'joined', code, seed: room.seed, players: names }));
      }
      return;
    }

    if (type === 'progress' && ws.meta.room) {
      const room = rooms.get(ws.meta.room);
      if (!room) return;
      for (const [client] of room.players) {
        if (client !== ws && client.readyState === 1) {
          client.send(
            JSON.stringify({
              type: 'rival',
              name: ws.meta.name,
              d: msg.d || 0,
              lane: msg.lane || 0,
              y: msg.y || 0,
              dead: !!msg.dead,
            })
          );
        }
      }
    }
  });

  ws.on('close', () => {
    const code = ws.meta.room;
    if (!code) return;
    const room = rooms.get(code);
    if (!room) return;
    room.players.delete(ws);
    if (room.players.size === 0) rooms.delete(code);
    else {
      for (const [client] of room.players) {
        client.send(JSON.stringify({ type: 'left', name: ws.meta.name }));
      }
    }
  });
});

setInterval(() => {
  const now = Date.now();
  for (const [code, room] of rooms) {
    if (now - room.created > 3600000) rooms.delete(code);
  }
}, 60000);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Neon Runner Server em http://0.0.0.0:${PORT}`);
  console.log(`Ranking: ${board.length} entradas`);
});
