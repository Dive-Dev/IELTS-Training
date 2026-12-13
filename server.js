const express = require('express');
const compression = require('compression');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

const { BAND_PROFILES, getBandPages, getPage } = require('./data/curriculum');
const { GRAMMAR_GUIDES } = require('./data/grammar');
const { MOCK_TESTS } = require('./data/mockTests');
const { CHEATSHEET } = require('./data/cheatsheet');
const { LISTENING_PRACTICE, READING_PRACTICE, WRITING_PRACTICE } = require('./data/skillsPractice');
const {
  streamBandPdf,
  streamCheatsheetPdf,
  streamGrammarPdf,
  streamAllMaterialsPdf
} = require('./services/pdfGenerator');

const PORT = process.env.PORT || 3000;
const AUTH_SECRET = process.env.AUTH_SECRET || 'ielts-training-dev-secret-change-in-prod';
const DATA_DIR = path.join(__dirname, 'storage');
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Initialize SQLite with WAL mode & indexes for 10,000+ user concurrency
const db = new DatabaseSync(path.join(DATA_DIR, 'ielts.db'));
db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA synchronous = NORMAL;
  PRAGMA busy_timeout = 5000;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    track TEXT NOT NULL DEFAULT 'Academic',
    target_band INTEGER NOT NULL DEFAULT 7,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS page_progress (
    user_id INTEGER NOT NULL,
    band INTEGER NOT NULL,
    page_number INTEGER NOT NULL,
    completed_at TEXT NOT NULL DEFAULT (datetime('now')),
    PRIMARY KEY (user_id, band, page_number),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS mock_attempts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    mock_id TEXT NOT NULL,
    track TEXT NOT NULL,
    score INTEGER NOT NULL,
    total INTEGER NOT NULL,
    estimated_band REAL NOT NULL,
    writing_response TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_page_progress_user_band ON page_progress(user_id, band);
  CREATE INDEX IF NOT EXISTS idx_mock_attempts_user ON mock_attempts(user_id, created_at DESC);
`);

// Password hashing & stateless HMAC token helpers
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, originalHash] = stored.split(':');
  if (!salt || !originalHash) return false;
  const hash = crypto.scryptSync(password, salt, 64);
  const origBuf = Buffer.from(originalHash, 'hex');
  return hash.length === origBuf.length && crypto.timingSafeEqual(hash, origBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify({ ...payload, exp: Date.now() + 7 * 86400 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expected = crypto.createHmac('sha256', AUTH_SECRET).update(data).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (parsed.exp && parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

const app = express();
app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '1h' }));

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Authentication required. Please log in.' });
  }
  const user = db.prepare('SELECT id, name, email, track, target_band, created_at FROM users WHERE id = ?').get(payload.uid);
  if (!user) return res.status(401).json({ error: 'User not found' });
  req.user = user;
  next();
}

// Health check (for load balancers / 10k-user scaling)
app.get('/api/health', (_req, res) => {
  const stats = db.prepare('SELECT COUNT(*) as totalUsers FROM users').get();
  res.json({ status: 'ok', users: stats.totalUsers, bands: [6, 7, 8, 9], pagesPerBand: 100 });
});

// Auth routes
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, track = 'Academic', targetBand = 7 } = req.body || {};
  if (!name || !email || !password || password.length < 4) {
    return res.status(400).json({ error: 'Name, valid email, and password (4+ chars) are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const validTrack = track === 'Professional' ? 'Professional' : 'Academic';
  const validBand = [6, 7, 8, 9].includes(Number(targetBand)) ? Number(targetBand) : 7;

  try {
    const result = db.prepare(
      'INSERT INTO users (name, email, password_hash, track, target_band) VALUES (?, ?, ?, ?, ?)'
    ).run(String(name).trim(), normalizedEmail, hashPassword(password), validTrack, validBand);

    const user = {
      id: result.lastInsertRowid,
      name: String(name).trim(),
      email: normalizedEmail,
      track: validTrack,
      target_band: validBand
    };
    const token = signToken({ uid: user.id });
    res.status(201).json({ token, user });
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }
    res.status(500).json({ error: 'Registration failed.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }
  const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(String(email).trim().toLowerCase());
  if (!userRow || !verifyPassword(password, userRow.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }
  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    track: userRow.track,
    target_band: userRow.target_band
  };
  const token = signToken({ uid: user.id });
  res.json({ token, user });
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email, newPassword } = req.body || {};
  if (!email || !newPassword || String(newPassword).length < 4) {
    return res.status(400).json({ error: 'Valid email and new password (4+ chars) are required.' });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  const userRow = db.prepare('SELECT id FROM users WHERE email = ?').get(normalizedEmail);
  if (!userRow) {
    return res.status(404).json({ error: 'No account found with that email.' });
  }
  db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hashPassword(String(newPassword)), userRow.id);
  res.json({ message: 'Password updated! You can now log in with your new password.' });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  const { track, targetBand } = req.body || {};
  const nextTrack = track === 'Professional' ? 'Professional' : track === 'Academic' ? 'Academic' : req.user.track;
  const nextBand = [6, 7, 8, 9].includes(Number(targetBand)) ? Number(targetBand) : req.user.target_band;

  db.prepare('UPDATE users SET track = ?, target_band = ? WHERE id = ?').run(nextTrack, nextBand, req.user.id);
  res.json({ user: { ...req.user, track: nextTrack, target_band: nextBand } });
});

// Curriculum routes (100 pages per band)
app.get('/api/curriculum/:band', (req, res) => {
  const band = Number(req.params.band);
  const pages = getBandPages(band);
  if (!pages.length) return res.status(404).json({ error: 'Band not found. Choose 6, 7, 8, or 9.' });

  const moduleFilter = req.query.module;
  const trackFilter = req.query.track;
  const search = (req.query.search || '').toLowerCase().trim();

  let filtered = pages;
  if (moduleFilter && moduleFilter !== 'All') {
    filtered = filtered.filter((p) => p.module === moduleFilter);
  }
  if (trackFilter && trackFilter !== 'All') {
    filtered = filtered.filter((p) => p.trackFocus === 'Both' || p.trackFocus.toLowerCase() === trackFilter.toLowerCase());
  }
  if (search) {
    filtered = filtered.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.explanation.toLowerCase().includes(search) ||
        p.module.toLowerCase().includes(search)
    );
  }

  res.json({
    band,
    profile: BAND_PROFILES[band],
    totalPagesInBand: pages.length,
    matchedCount: filtered.length,
    pages: filtered
  });
});

app.get('/api/curriculum/:band/page/:pageNumber', (req, res) => {
  const page = getPage(req.params.band, req.params.pageNumber);
  if (!page) return res.status(404).json({ error: 'Page not found (1-100).' });
  res.json(page);
});

// Progress Tracking routes
app.get('/api/progress/summary', requireAuth, (req, res) => {
  const bandCounts = db.prepare(
    'SELECT band, COUNT(*) as completed FROM page_progress WHERE user_id = ? GROUP BY band'
  ).all(req.user.id);

  const completedByBand = { 6: 0, 7: 0, 8: 0, 9: 0 };
  bandCounts.forEach((r) => {
    completedByBand[r.band] = r.completed;
  });

  const completedPagesRows = db.prepare(
    'SELECT band, page_number FROM page_progress WHERE user_id = ?'
  ).all(req.user.id);

  const completedPages = { 6: [], 7: [], 8: [], 9: [] };
  completedPagesRows.forEach((r) => {
    if (completedPages[r.band]) completedPages[r.band].push(r.page_number);
  });

  const mockHistory = db.prepare(
    'SELECT id, mock_id, track, score, total, estimated_band, created_at FROM mock_attempts WHERE user_id = ? ORDER BY id DESC LIMIT 20'
  ).all(req.user.id);

  const avgBand = mockHistory.length
    ? Number((mockHistory.reduce((acc, m) => acc + m.estimated_band, 0) / mockHistory.length).toFixed(1))
    : null;

  res.json({
    completedByBand,
    completedPages,
    totalPagesCompleted: Object.values(completedByBand).reduce((a, b) => a + b, 0),
    totalAvailablePages: 400,
    mockHistory,
    averageMockBand: avgBand
  });
});

app.post('/api/progress/page', requireAuth, (req, res) => {
  const band = Number(req.body?.band);
  const pageNumber = Number(req.body?.pageNumber);
  const completed = Boolean(req.body?.completed ?? true);

  if (![6, 7, 8, 9].includes(band) || pageNumber < 1 || pageNumber > 100) {
    return res.status(400).json({ error: 'Invalid band (6-9) or pageNumber (1-100).' });
  }

  if (completed) {
    db.prepare(
      'INSERT OR IGNORE INTO page_progress (user_id, band, page_number) VALUES (?, ?, ?)'
    ).run(req.user.id, band, pageNumber);
  } else {
    db.prepare(
      'DELETE FROM page_progress WHERE user_id = ? AND band = ? AND page_number = ?'
    ).run(req.user.id, band, pageNumber);
  }

  const row = db.prepare(
    'SELECT COUNT(*) as count FROM page_progress WHERE user_id = ? AND band = ?'
  ).get(req.user.id, band);

  res.json({ band, pageNumber, completed, bandCompletedCount: row.count });
});

// Grammar, Cheatsheet & Skills Practice routes
app.get('/api/grammar', (_req, res) => res.json({ guides: GRAMMAR_GUIDES }));
app.get('/api/cheatsheet', (_req, res) => res.json(CHEATSHEET));
app.get('/api/skills', (_req, res) =>
  res.json({
    listening: LISTENING_PRACTICE,
    reading: READING_PRACTICE,
    writing: WRITING_PRACTICE
  })
);

// Mock Tests routes
app.get('/api/mocks', (_req, res) => {
  // Send mocks without exposing answerIndex until submission? Or include explanations for client review after submit.
  const safeMocks = MOCK_TESTS.map((m) => ({
    ...m,
    questions: m.questions.map(({ answerIndex, explanation, ...q }) => q)
  }));
  res.json({ mocks: safeMocks });
});

app.post('/api/mocks/:id/submit', requireAuth, (req, res) => {
  const mock = MOCK_TESTS.find((m) => m.id === req.params.id);
  if (!mock) return res.status(404).json({ error: 'Mock test not found' });

  const answers = req.body?.answers || {};
  const writingResponse = String(req.body?.writingResponse || '').trim();

  let score = 0;
  const review = mock.questions.map((q) => {
    const selected = answers[q.id];
    const isCorrect = Number(selected) === q.answerIndex;
    if (isCorrect) score++;
    return {
      id: q.id,
      prompt: q.prompt,
      selectedIndex: selected !== undefined ? Number(selected) : null,
      correctIndex: q.answerIndex,
      isCorrect,
      explanation: q.explanation
    };
  });

  const total = mock.questions.length;
  const ratio = score / total;
  const baseBand = mock.targetBand.includes('8.0') ? 6.0 : 5.0;
  const estimatedBand = Number((Math.min(9.0, baseBand + ratio * 3.0)).toFixed(1));

  db.prepare(
    'INSERT INTO mock_attempts (user_id, mock_id, track, score, total, estimated_band, writing_response) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(req.user.id, mock.id, mock.track, score, total, estimatedBand, writingResponse);

  res.json({
    mockId: mock.id,
    title: mock.title,
    score,
    total,
    estimatedBand,
    review
  });
});

// PDF Download routes
app.get('/api/pdf/band/:band', (req, res) => {
  const track = req.query.track || 'all';
  streamBandPdf(res, req.params.band, track);
});

app.get('/api/pdf/cheatsheet', (_req, res) => {
  streamCheatsheetPdf(res);
});

app.get('/api/pdf/grammar', (_req, res) => {
  streamGrammarPdf(res);
});

app.get('/api/pdf/all', (req, res) => {
  const track = req.query.track || 'all';
  streamAllMaterialsPdf(res, track);
});

app.listen(PORT, () => {
  console.log(`IELTS Training server running at http://localhost:${PORT}`);
});
