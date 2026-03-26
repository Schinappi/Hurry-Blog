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

  CREATE TABLE IF NOT EXISTS rss_sources (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    category TEXT DEFAULT 'General',
    enabled INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS rss_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    link TEXT NOT NULL,
    description TEXT,
    pub_date TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (source_id) REFERENCES rss_sources(id),
    UNIQUE(source_id, link)
  );
`);

// Insert default RSS sources if table is empty
const rssCount = db.prepare('SELECT COUNT(*) as count FROM rss_sources').get();
if (rssCount.count === 0) {
  const insertRssSource = db.prepare(`
    INSERT INTO rss_sources (name, url, category) VALUES (?, ?, ?)
  `);
  insertRssSource.run('Hacker News', 'https://news.ycombinator.com/rss', '科技');
  insertRssSource.run('TechCrunch', 'https://techcrunch.com/feed/', '科技');
  insertRssSource.run('The Verge', 'https://www.theverge.com/rss/index.xml', '科技');
  insertRssSource.run('36kr', 'https://36kr.com/feed', '创业');
  insertRssSource.run('RSSHub', 'https://rsshub.rssforever.com/radar', '工具');
}

// Insert default source if not exists
const insertSource = db.prepare(`
  INSERT OR IGNORE INTO sources (id, name, description, icon)
  VALUES (?, ?, ?, ?)
`);
insertSource.run('trendshift', 'Trendshift', '每日 GitHub 热门 Repo 排行榜', '📊');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

// ─── Sources ───────────────────────────────────────────────
app.get('/api/sources', (req, res) => {
  const sources = db.prepare('SELECT * FROM sources ORDER BY name').all();
  res.json(sources);
});

// ─── Reports ──────────────────────────────────────────────
app.get('/api/reports', (req, res) => {
  const { source_id, limit = 100 } = req.query;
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

// ─── RSS Sources ────────────────────────────────────────────
app.get('/api/rss/sources', (req, res) => {
  const sources = db.prepare('SELECT * FROM rss_sources ORDER BY name').all();
  res.json(sources);
});

app.post('/api/rss/sources', (req, res) => {
  console.log('POST /api/rss/sources');
  console.log('  headers:', JSON.stringify(req.headers));
  console.log('  body:', req.body);
  console.log('  rawBody:', req.rawBody);
  const { name, url, category } = req.body || {};
  if (!name || !url) {
    return res.status(400).json({ error: 'name and url are required' });
  }
  try {
    const result = db.prepare(`
      INSERT INTO rss_sources (name, url, category) VALUES (?, ?, ?)
    `).run(name, url, category || 'General');
    res.json({ id: result.lastInsertRowid, name, url, category: category || 'General' });
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'URL already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/rss/sources/:id', (req, res) => {
  const { name, url, category, enabled } = req.body;
  const { id } = req.params;
  try {
    db.prepare(`
      UPDATE rss_sources SET name = ?, url = ?, category = ?, enabled = ? WHERE id = ?
    `).run(name, url, category, enabled !== undefined ? (enabled ? 1 : 0) : 1, id);
    res.json({ id, name, url, category, enabled });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST handler for RSS sources with method override (to bypass Astro's DELETE block)
app.post('/api/rss/sources/:id', (req, res) => {
  const { id } = req.params;
  console.log('POST /api/rss/sources/:id', id, 'body:', req.body, 'content-type:', req.get('content-type'));
  // Handle method override for DELETE
  if (req.body && req.body._method === 'delete') {
    db.prepare('DELETE FROM rss_articles WHERE source_id = ?').run(id);
    const result = db.prepare('DELETE FROM rss_sources WHERE id = ?').run(id);
    return res.json({ deleted: result.changes });
  }
  // Otherwise treat as regular POST - just return ok for now
  res.json({ success: true, body_received: req.body });
});

app.delete('/api/rss/sources/:id', (req, res) => {
  const { id } = req.params;
  // Delete articles first
  db.prepare('DELETE FROM rss_articles WHERE source_id = ?').run(id);
  const result = db.prepare('DELETE FROM rss_sources WHERE id = ?').run(id);
  res.json({ deleted: result.changes });
});

// ─── RSS Articles ──────────────────────────────────────────
app.get('/api/rss/articles', (req, res) => {
  const { source_id, limit = 100, today } = req.query;
  let query = `
    SELECT a.*, s.name as source_name, s.category as source_category
    FROM rss_articles a
    JOIN rss_sources s ON a.source_id = s.id
    WHERE s.enabled = 1
  `;
  const params = [];
  if (source_id) {
    query += ' AND a.source_id = ?';
    params.push(source_id);
  }
  if (today === 'true') {
    query += " AND date(a.pub_date) = date('now')";
  }
  query += ' ORDER BY a.pub_date DESC';
  // limit=0 means no limit (fetch all)
  if (limit !== '0') {
    query += ' LIMIT ?';
    params.push(parseInt(limit));
  }
  const articles = db.prepare(query).all(...params);
  res.json(articles);
});

// ─── RSS Test ────────────────────────────────────────────
app.get('/api/rss/test/:id', (req, res) => {
  const sourceId = parseInt(req.params.id);
  const source = db.prepare('SELECT * FROM rss_sources WHERE id = ?').get(sourceId);

  if (!source) {
    return res.status(404).json({ success: false, error: '订阅源不存在' });
  }

  console.log(`Testing RSS source: ${source.name} (${source.url})`);

  const python = spawn('python3', [
    '-c',
    `
import urllib.request
import xml.etree.ElementTree as ET

HEADERS = {'User-Agent': 'Mozilla/5.0 (compatible; DataHub RSS Tracker/1.0)'}
URL = '${source.url}'

try:
    req = urllib.request.Request(URL, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=10) as response:
        content = response.read().decode('utf-8', errors='replace')
    root = ET.fromstring(content)
    items = root.findall('.//item') + root.findall('.//entry')
    print(f'OK:{len(items)}')
except Exception as e:
    print(f'ERROR:{str(e)}')
`
  ]);

  let output = '';
  python.stdout.on('data', (data) => { output += data.toString(); });
  python.stderr.on('data', (data) => { console.error(data.toString()); });
  python.on('close', (code) => {
    const line = output.trim().split('\n').pop();
    if (line.startsWith('OK:')) {
      const count = parseInt(line.split(':')[1]);
      res.json({ success: true, articleCount: count });
    } else {
      const error = line.split('ERROR:')[1] || '无法连接';
      res.json({ success: false, error: error });
    }
  });
});

// ─── RSS Fetch ────────────────────────────────────────────
const { spawn } = require('child_process');

app.post('/api/rss/fetch/:id', (req, res) => {
  const sourceId = parseInt(req.params.id);
  const source = db.prepare('SELECT * FROM rss_sources WHERE id = ?').get(sourceId);

  if (!source) {
    return res.status(404).json({ error: 'Source not found' });
  }

  console.log(`Fetching RSS for source: ${source.name} (${source.url})`);

  const python = spawn('python3', [
    '-c',
    `
import sqlite3
import urllib.request
import ssl
import xml.etree.ElementTree as ET
from datetime import datetime

DB_PATH = '/root/.openclaw/workspace/personal-dashboard/backend/data/dashboard.db'
SOURCE_ID = ${sourceId}
SOURCE_URL = '${source.url}'
HEADERS = {'User-Agent': 'Mozilla/5.0 (compatible; DataHub RSS Tracker/1.0)'}

def fetch_rss(url):
    # Try with SSL verification first, then fall back to unverified
    for verify in [True, False]:
        for scheme in [url, url.replace('https://', 'http://'), url.replace('http://', 'https://')]:
            if not scheme.startswith('http'):
                continue
            ctx = ssl.create_default_context()
            if not verify:
                ctx.check_hostname = False
                ctx.verify_mode = ssl.CERT_NONE
            req = urllib.request.Request(scheme, headers=HEADERS)
            try:
                with urllib.request.urlopen(req, timeout=15, context=ctx) as response:
                    content = response.read().decode('utf-8', errors='replace')
                root = ET.fromstring(content)
                items = []
                for item in root.findall('.//item') + root.findall('.//entry'):
                    title = item.findtext('title', '') or item.findtext('name', '')
                    link = item.findtext('link', '') or item.findtext('url', '')
                    if isinstance(link, list):
                        link = link[0].get('href', '') if link else ''
                    desc = item.findtext('description', '') or item.findtext('summary', '') or item.findtext('content', '')
                    pub = item.findtext('pubDate', '') or item.findtext('published', '') or item.findtext('updated', '')
                    if title and link:
                        items.append({'title': title.strip()[:500], 'link': link.strip()[:2000], 'desc': desc.strip()[:500] if desc else '', 'pub': pub})
                return items, scheme
            except Exception as e:
                last_err = str(e)
                continue
    return [], last_err

def parse_date(s):
    if not s: return None
    for fmt in ['%a, %d %b %Y %H:%M:%S %z', '%Y-%m-%dT%H:%M:%SZ', '%Y-%m-%dT%H:%M:%S', '%Y-%m-%d %H:%M:%S', '%Y-%m-%d']:
        try:
            return datetime.strptime(s.strip()[:25], fmt)
        except: pass
    return None

conn = sqlite3.connect(DB_PATH)
cur = conn.cursor()
try:
    items, final_url = fetch_rss(SOURCE_URL)
    if not items:
        print(f'No articles found (error: {final_url})')
    else:
        saved = 0
        for item in items:
            pd = parse_date(item['pub'])
            pds = pd.strftime('%Y-%m-%d %H:%M:%S') if pd else None
            cur.execute('INSERT OR IGNORE INTO rss_articles (source_id, title, link, description, pub_date) VALUES (?, ?, ?, ?, ?)',
                (SOURCE_ID, item['title'], item['link'], item['desc'], pds))
            if cur.rowcount > 0: saved += 1
        conn.commit()
        print(f'OK:{saved}:{len(items)}:{final_url}')
except Exception as e:
    print(f'Error: {e}')
conn.close()
`
  ]);

  let output = '';
  python.stdout.on('data', (data) => { output += data.toString(); });
  python.stderr.on('data', (data) => { console.error(data.toString()); });
  python.on('close', (code) => {
    console.log(`Fetch complete for source ${sourceId}: ${output}`);
    res.json({ success: true, message: output });
  });
});

// ─── RSS Stats ────────────────────────────────────────────
app.get('/api/rss/stats', (req, res) => {
  const sources = db.prepare('SELECT COUNT(*) as count FROM rss_sources WHERE enabled = 1').get();
  const articles = db.prepare('SELECT COUNT(*) as count FROM rss_articles').get();
  const today = db.prepare(`
    SELECT COUNT(*) as count FROM rss_articles
    WHERE date(created_at) = date('now')
  `).get();
  res.json({
    sourceCount: sources.count,
    articleCount: articles.count,
    todayCount: today.count
  });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`[Dashboard API] Running on http://0.0.0.0:${PORT}`);
});
