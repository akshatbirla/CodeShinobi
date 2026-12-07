import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { createClient } from '@supabase/supabase-js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const ENV_FILE = path.join(ROOT_DIR, '.env');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const DATA_FILE = path.join(DATA_DIR, 'tracker.json');

// Load .env locally if present
if (fs.existsSync(ENV_FILE) && typeof process.loadEnvFile === 'function') {
  try {
    process.loadEnvFile(ENV_FILE);
  } catch {
    // Ignore if already loaded
  }
}

const DEFAULT_STATE = {
  completedIds: [],
  activityDates: [],
  bestStreak: 0,
  settings: {
    animationSpeed: 'normal',
    windSpeed: 'slow',
    katanaStyle: 'diagonal',
    levelUpEffect: 'full',
    reduceMotion: false,
  },
  gym: null,
  updatedAt: null,
};

function getSupabaseClient() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false },
  });
}

function normalizeStore(raw) {
  return {
    passwordHash: raw?.passwordHash ?? raw?.password_hash ?? null,
    passwordSalt: raw?.passwordSalt ?? raw?.password_salt ?? null,
    sessions: Array.isArray(raw?.sessions) ? raw.sessions : [],
    state: {
      ...DEFAULT_STATE,
      ...(raw?.state || {}),
      settings: {
        ...DEFAULT_STATE.settings,
        ...(raw?.state?.settings || {}),
      },
    },
  };
}

function ensureLocalDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(
      DATA_FILE,
      JSON.stringify(
        {
          passwordHash: null,
          passwordSalt: null,
          sessions: [],
          state: { ...DEFAULT_STATE },
        },
        null,
        2
      ),
      'utf-8'
    );
  }
}

function readLocalStore() {
  ensureLocalDataFile();
  try {
    const raw = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    return normalizeStore(raw);
  } catch {
    return normalizeStore({});
  }
}

function writeLocalStore(store) {
  ensureLocalDataFile();
  const tmpFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(store, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

async function readStore() {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { data, error } = await supabase
      .from('tracker_store')
      .select('password_hash, password_salt, sessions, state')
      .eq('id', 'akshat')
      .maybeSingle();

    if (!error) {
      return normalizeStore(data || {});
    }
    console.warn('[CodeShinobi] Supabase read error, falling back to local:', error.message);
  }
  return readLocalStore();
}

async function writeStore(store) {
  const supabase = getSupabaseClient();
  if (supabase) {
    const { error } = await supabase.from('tracker_store').upsert(
      {
        id: 'akshat',
        password_hash: store.passwordHash,
        password_salt: store.passwordSalt,
        sessions: store.sessions,
        state: store.state,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' }
    );
    if (!error) return;
    console.warn('[CodeShinobi] Supabase write error, falling back to local:', error.message);
  }
  writeLocalStore(store);
}

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password, salt, expectedHash) {
  const actual = Buffer.from(hashPassword(password, salt), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

function parseCookies(cookieHeader = '') {
  const out = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    out[key] = val;
  }
  return out;
}

function extractToken(req) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    return auth.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies.java_dsa_token || null;
}

function isAuthenticated(req, store) {
  if (!store.passwordHash) return false;
  const token = extractToken(req);
  if (!token) return false;
  const now = Date.now();
  return store.sessions.some((s) => s.token === token && s.expiresAt > now);
}

function createSession(store) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const thirtyDays = 30 * 24 * 60 * 60 * 1000;
  store.sessions = store.sessions.filter((s) => s.expiresAt > now).slice(-15);
  store.sessions.push({ token, expiresAt: now + thirtyDays });
  return token;
}

function setAuthCookie(res, token) {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  const secureFlag = isProd ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `java_dsa_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax${secureFlag}; Max-Age=${30 * 24 * 60 * 60}`
  );
}

export function getLanUrls(port) {
  if (process.env.VERCEL) return [];
  const nets = os.networkInterfaces();
  const urls = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push(`http://${net.address}:${port}`);
      }
    }
  }
  return urls;
}

export function createApiApp(port = 3050) {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/auth/status', async (req, res) => {
    const store = await readStore();
    res.json({
      hasPassword: Boolean(store.passwordHash),
      authenticated: isAuthenticated(req, store),
    });
  });

  app.post('/api/auth/setup', async (req, res) => {
    const store = await readStore();
    if (store.passwordHash) {
      return res.status(409).json({ error: 'Password is already configured.' });
    }
    const password = String(req.body?.password || '');
    if (password.length < 4) {
      return res.status(400).json({ error: 'Password must be at least 4 characters.' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    store.passwordSalt = salt;
    store.passwordHash = hashPassword(password, salt);
    const token = createSession(store);
    await writeStore(store);
    setAuthCookie(res, token);
    return res.json({ token, state: store.state, lanUrls: getLanUrls(port) });
  });

  app.post('/api/auth/login', async (req, res) => {
    const store = await readStore();
    if (!store.passwordHash || !store.passwordSalt) {
      return res.status(400).json({ error: 'No password set yet.' });
    }
    const password = String(req.body?.password || '');
    if (!verifyPassword(password, store.passwordSalt, store.passwordHash)) {
      return res.status(401).json({ error: 'Wrong password. Try again.' });
    }
    const token = createSession(store);
    await writeStore(store);
    setAuthCookie(res, token);
    return res.json({ token, state: store.state, lanUrls: getLanUrls(port) });
  });

  app.post('/api/auth/logout', async (req, res) => {
    const store = await readStore();
    const token = extractToken(req);
    if (token) {
      store.sessions = store.sessions.filter((s) => s.token !== token);
      await writeStore(store);
    }
    res.setHeader('Set-Cookie', 'java_dsa_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0');
    res.json({ ok: true });
  });

  app.post('/api/auth/change-password', async (req, res) => {
    const store = await readStore();
    if (!isAuthenticated(req, store)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const currentPassword = String(req.body?.currentPassword || '');
    const newPassword = String(req.body?.newPassword || '');
    if (!verifyPassword(currentPassword, store.passwordSalt, store.passwordHash)) {
      return res.status(401).json({ error: 'Current password is incorrect.' });
    }
    if (newPassword.length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters.' });
    }
    const salt = crypto.randomBytes(16).toString('hex');
    store.passwordSalt = salt;
    store.passwordHash = hashPassword(newPassword, salt);
    await writeStore(store);
    return res.json({ ok: true });
  });

  app.get('/api/state', async (req, res) => {
    const store = await readStore();
    if (!isAuthenticated(req, store)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    return res.json({ state: store.state, lanUrls: getLanUrls(port) });
  });

  app.put('/api/state', async (req, res) => {
    const store = await readStore();
    if (!isAuthenticated(req, store)) {
      return res.status(401).json({ error: 'Unauthorized' });
    }
    const incoming = req.body?.state;
    if (!incoming || typeof incoming !== 'object') {
      return res.status(400).json({ error: 'Invalid state payload.' });
    }
    store.state = {
      completedIds: Array.isArray(incoming.completedIds)
        ? Array.from(new Set(incoming.completedIds))
        : store.state.completedIds,
      activityDates: Array.isArray(incoming.activityDates)
        ? Array.from(new Set(incoming.activityDates)).sort()
        : store.state.activityDates,
      bestStreak:
        typeof incoming.bestStreak === 'number'
          ? Math.max(0, incoming.bestStreak)
          : store.state.bestStreak,
      settings: {
        ...DEFAULT_STATE.settings,
        ...(incoming.settings || {}),
      },
      gym: incoming.gym !== undefined ? incoming.gym : store.state.gym,
      updatedAt: new Date().toISOString(),
    };
    await writeStore(store);
    return res.json({ state: store.state });
  });

  return app;
}
