/**
 * CampusCare - AI-Powered Campus Issue Intelligence Platform
 * Main Server Entry Point
 */

require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// Resolve the project root absolutely so it works regardless of how the
// process was launched (node server.js vs node e:/CampusCare/server.js)
const PROJECT_ROOT = path.resolve(__dirname || '.');
const PUBLIC_DIR   = path.resolve(PROJECT_ROOT, 'public');
const UPLOADS_DIR  = path.resolve(PROJECT_ROOT, 'uploads');
const DATA_DIR     = path.resolve(PROJECT_ROOT, 'data');

console.log('[Init] Project root:', PROJECT_ROOT);
console.log('[Init] Public dir  :', PUBLIC_DIR);

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Serve static files from public/ and uploads/
app.use(express.static(PUBLIC_DIR));
app.use('/uploads', express.static(UPLOADS_DIR));

// ─── Ensure required directories exist ───────────────────────────────────────
[UPLOADS_DIR, DATA_DIR].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const issuesPath = path.resolve(DATA_DIR, 'issues.json');
if (!fs.existsSync(issuesPath)) {
  fs.writeFileSync(issuesPath, JSON.stringify({ issues: [] }, null, 2));
}

// ─── API Routes ──────────────────────────────────────────────────────────────
const issuesRouter  = require('./src/routes/issues');
const analyzeRouter = require('./src/routes/analyze');
const chatRouter    = require('./src/routes/chat');

app.use('/api/issues',  issuesRouter);
app.use('/api/analyze', analyzeRouter);
app.use('/api/chat',    chatRouter);

// ─── Catch-all: serve index.html for every non-API route ─────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.resolve(PUBLIC_DIR, 'index.html'));
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[Server Error]', err.stack);
  res.status(500).json({ success: false, error: 'An unexpected error occurred.' });
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('\n╔════════════════════════════════════════╗');
  console.log('║       CampusCare Server Started         ║');
  console.log('╚════════════════════════════════════════╝');
  console.log(`\n🚀  http://localhost:${PORT}`);
  console.log(`📁  Static : ${PUBLIC_DIR}`);
  console.log(`🔑  Gemini : ${process.env.GEMINI_API_KEY ? '✅ Configured' : '❌ Missing — add GEMINI_API_KEY to .env'}`);
  console.log('\nPress Ctrl+C to stop.\n');
});

module.exports = app;
