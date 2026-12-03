require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const db = require('./config/db');
const publicRoutes = require('./routes/public');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const studentRoutes = require('./routes/student');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '1mb' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30 }), authRoutes);
app.use('/api/public', rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 }), publicRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.get('/api/health', async (_req, res) => {
  try { await db.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }); }
  catch { res.status(503).json({ status: 'error', database: 'unavailable' }); }
});
app.use((req, res) => res.status(404).json({ message: 'API endpoint not found.' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Each uploaded document must be 10 MB or smaller.' });
  if (err.code === 'LIMIT_FILE_COUNT') return res.status(400).json({ message: 'You can upload no more than five documents.' });
  if (err.message && (err.message.startsWith('Only ') || err.message.startsWith('Email is not configured'))) return res.status(400).json({ message: err.message });
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Voice for Her Education API running at http://localhost:${port}`));
