const express = require('express');
const Database = require('better-sqlite3');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3001;
const DB_PATH = path.join(__dirname, 'data', 'dashboard.db');

// Ensure data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Init database
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS sources (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_id TEXT NOT NULL,
    date TEXT NOT NULL,
    report_md TEXT,
    repos_json TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (source_id) REFERENCES sources(id),
    UNIQUE(source_id, date)
  );

  CREATE TABLE IF NOT EXISTS bookmarks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER NOT NULL,
    repo_name TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (report_id) REFERENCES reports(id),
    UNIQUE(report_id, repo_name)
  );

  CREATE TABLE IF NOT EXISTS annotations (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    report_id INTEGER,
    repo_name TEXT,
    content TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (report_id) REFERENCES reports(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Insert default source if not exists
const insertSource = db.prepare(`
  INSERT OR IGNORE INTO sources (id, name, description, icon)
  VALUES (?, ?, ?, ?)
`);
insertSource.run('trendshift', 'Trendshift', '每日 GitHub 热门 Repo 排行榜', '📊');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// ─── Sources ───────────────────────────────────────────────
app.get('/api/sources', (req, res) => {
  const sources = db.prepare('SELECT * FROM sources ORDER BY name').all();
  res.json(sources);
});

// ─── Reports ──────────────────────────────────────────────
app.get('/api/reports', (req, res) => {
  const { source_id, limit = 30 } = req.query;
  let query = 'SELECT * FROM reports';
  const params = [];
  if (source_id) {
    query += ' WHERE source_id = ?';
    params.push(source_id);
  }
  query += ' ORDER BY date DESC LIMIT ?';
  params.push(parseInt(limit));
  const reports = db.prepare(query).all(...params);
  res.json(reports.map(r => {
    const { repos_json, ...rest } = r;
    let repos = [];
    if (repos_json) {
      try { repos = JSON.parse(repos_json); } catch {}
      if (!Array.isArray(repos)) {
        try { repos = JSON.parse(repos); } catch { repos = []; }
      }
    }
    return { ...rest, repos };
  }));
});

app.get('/api/reports/:id', (req, res) => {
  const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });
  const { repos_json, ...rest } = report;
  let repos = [];
  if (repos_json) {
    try { repos = JSON.parse(repos_json); } catch {}
    if (!Array.isArray(repos)) {
      try { repos = JSON.parse(repos); } catch { repos = []; }
    }
  }
  res.json({ ...rest, repos });
});

app.get('/api/repos', (req, res) => {
  // 获取所有已存在的 repo 名称（用于去重）
  const reports = db.prepare('SELECT repos_json FROM reports').all();
  const repoNames = new Set();
  for (const r of reports) {
    if (r.repos_json) {
      try {
        const repos = JSON.parse(r.repos_json);
        if (Array.isArray(repos)) {
          for (const repo of repos) {
            if (repo.name) repoNames.add(repo.name);
          }
        }
      } catch {}
    }
  }
  res.json({ repos: Array.from(repoNames) });
});

app.post('/api/reports', (req, res) => {
  const { source_id, date, report_md, repos_json } = req.body;
  if (!source_id || !date) {
    return res.status(400).json({ error: 'source_id and date are required' });
  }

  const insert = db.prepare(`
    INSERT INTO reports (source_id, date, report_md, repos_json)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(source_id, date) DO UPDATE SET
      report_md = excluded.report_md,
      repos_json = excluded.repos_json
  `);

  try {
    const result = insert.run(source_id, date, report_md || '', repos_json || null);
    res.json({ id: result.lastInsertRowid, source_id, date });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Bookmarks ─────────────────────────────────────────────
app.get('/api/bookmarks', (req, res) => {
  const { source_id } = req.query;
  let query = `
    SELECT b.*, r.date, r.source_id, s.name as source_name
    FROM bookmarks b
    JOIN reports r ON b.report_id = r.id
    JOIN sources s ON r.source_id = s.id
  `;
  const params = [];
  if (source_id) {
    query += ' WHERE r.source_id = ?';
    params.push(source_id);
  }
  query += ' ORDER BY b.created_at DESC';
  const bookmarks = db.prepare(query).all(...params);
  res.json(bookmarks);
});

app.post('/api/bookmarks', (req, res) => {
  const { report_id, repo_name } = req.body;
  if (!report_id || !repo_name) {
    return res.status(400).json({ error: 'report_id and repo_name are required' });
  }
  try {
    const result = db.prepare('INSERT INTO bookmarks (report_id, repo_name) VALUES (?, ?)').run(report_id, repo_name);
    res.json({ id: result.lastInsertRowid, report_id, repo_name });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'Already bookmarked' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/bookmarks', (req, res) => {
  const { report_id, repo_name } = req.body;
  if (!report_id || !repo_name) {
    return res.status(400).json({ error: 'report_id and repo_name are required' });
  }
  const result = db.prepare('DELETE FROM bookmarks WHERE report_id = ? AND repo_name = ?').run(report_id, repo_name);
  res.json({ deleted: result.changes });
});

app.get('/api/bookmarks/check', (req, res) => {
  const { report_id, repo_name } = req.query;
  const row = db.prepare('SELECT id FROM bookmarks WHERE report_id = ? AND repo_name = ?').get(report_id, repo_name);
  res.json({ bookmarked: !!row });
});

// ─── Annotations ───────────────────────────────────────────
app.get('/api/annotations', (req, res) => {
  const { report_id, repo_name } = req.query;
  let query = 'SELECT * FROM annotations WHERE 1=1';
  const params = [];
  if (report_id) {
    query += ' AND report_id = ?';
    params.push(report_id);
  }
  if (repo_name) {
    query += ' AND repo_name = ?';
    params.push(repo_name);
  }
  query += ' ORDER BY created_at DESC';
  const annotations = db.prepare(query).all(...params);
  res.json(annotations);
});

app.post('/api/annotations', (req, res) => {
  const { report_id, repo_name, content } = req.body;
  if (!content) return res.status(400).json({ error: 'content is required' });
  const result = db.prepare('INSERT INTO annotations (report_id, repo_name, content) VALUES (?, ?, ?)').run(report_id || null, repo_name || null, content);
  res.json({ id: result.lastInsertRowid, report_id, repo_name, content });
});

app.delete('/api/annotations/:id', (req, res) => {
  const result = db.prepare('DELETE FROM annotations WHERE id = ?').run(req.params.id);
  res.json({ deleted: result.changes });
});

// ─── Settings ─────────────────────────────────────────────
app.get('/api/settings/:key', (req, res) => {
  const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(req.params.key);
  res.json({ value: row ? row.value : null });
});

app.post('/api/settings', (req, res) => {
  const { key, value } = req.body;
  db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run(key, value);
  res.json({ key, value });
});

// ─── Stats ────────────────────────────────────────────────
app.get('/api/stats', (req, res) => {
  const sources = db.prepare('SELECT COUNT(*) as count FROM sources').get();
  const reports = db.prepare('SELECT COUNT(*) as count FROM reports').get();
  const bookmarks = db.prepare('SELECT COUNT(*) as count FROM bookmarks').get();
  const annotations = db.prepare('SELECT COUNT(*) as count FROM annotations').get();
  const latestReport = db.prepare('SELECT date, source_id FROM reports ORDER BY date DESC LIMIT 1').get();
  res.json({ sources: sources.count, reports: reports.count, bookmarks: bookmarks.count, annotations: annotations.count, latestReport });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Dashboard API] Running on http://0.0.0.0:${PORT}`);
});
