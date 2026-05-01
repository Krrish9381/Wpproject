require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const morgan  = require('morgan');
const path    = require('path');
const session = require('express-session');
const db      = require('./db');

const app = express();

// ── Middleware ──
app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'lnmiit_secret',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false }
}));

console.log('✅ NeDB ready — data stored in /data folder (no MongoDB needed)');

// ── Routes ──
app.use('/api/candidates', require('./routes/candidates'));
app.use('/api/results',    require('./routes/results'));
app.use('/api/selection',  require('./routes/selection'));

// ── Export ALL data as JSON ──
app.get('/api/export', async (req, res) => {
  try {
    const [candidates, results, selections] = await Promise.all([
      db.candidates.findAsync({}).sort({ appliedDate: -1 }),
      db.results.findAsync({}).sort({ uploadedAt: -1 }),
      db.selections.findAsync({}).sort({ rank: 1 }),
    ]);
    res.setHeader('Content-Type', 'application/json');
    res.send(JSON.stringify({ candidates, results, selections }, null, 2));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Dashboard Stats ──
app.get('/api/stats', async (req, res) => {
  try {
    const [totalCandidates, shortlisted, resultsUploaded, selected, offerSent] = await Promise.all([
      db.candidates.countAsync({}),
      db.candidates.countAsync({ status: 'Shortlisted' }),
      db.results.countAsync({}),
      db.selections.countAsync({ finalStatus: 'Selected' }),
      db.selections.countAsync({ offerStatus: 'Offer Sent' }),
    ]);
    res.json({ totalCandidates, shortlisted, resultsUploaded, selected, offerSent });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── Serve Pages ──
app.get('/',          (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/candidates',(req, res) => res.sendFile(path.join(__dirname, 'public', 'candidates.html')));
app.get('/results',   (req, res) => res.sendFile(path.join(__dirname, 'public', 'results.html')));
app.get('/selection', (req, res) => res.sendFile(path.join(__dirname, 'public', 'selection.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 LNMIIT Selection Module running at http://localhost:${PORT}`);
});
