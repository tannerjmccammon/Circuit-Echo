import 'dotenv/config';
import express from 'express';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from './src/db.js';
import { draftReply } from './src/draft.js';

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(express.json({ limit: '200kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Lets the Chrome extension (step 2) call this server.
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Reply-Token');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// Every /api route needs your secret token.
function requireToken(req, res, next) {
  const given = Buffer.from(req.get('X-Reply-Token') || '');
  const expected = Buffer.from(process.env.REPLY_TOKEN || '');
  if (!expected.length || given.length !== expected.length || !crypto.timingSafeEqual(given, expected)) {
    return res.status(401).json({ error: 'Bad token' });
  }
  next();
}
app.use('/api', requireToken);

const CHANNELS = ['text', 'email', 'etsy'];

// ---- Drafting ----
app.post('/api/draft', async (req, res) => {
  try {
    const { channel = 'text', thread, gist, person } = req.body || {};
    const drafts = await draftReply({ channel, thread, gist, person });
    res.json({ drafts });
  } catch (err) {
    console.error('draft error:', err);
    res.status(500).json({ error: err.message });
  }
});

// Save what you actually sent, so it keeps learning your voice.
app.post('/api/learn', async (req, res) => {
  const { channel, their_message, my_reply } = req.body || {};
  if (!CHANNELS.includes(channel) || !my_reply?.trim()) return res.status(400).json({ error: 'Need channel and my_reply' });
  await pool.query(
    `INSERT INTO voice_samples (channel, their_message, my_reply, source) VALUES ($1, $2, $3, 'learned')`,
    [channel, their_message?.trim() || null, my_reply.trim()]
  );
  res.json({ ok: true });
});

// ---- Voice samples ----
app.get('/api/samples', async (req, res) => {
  const { rows } = await pool.query(`SELECT * FROM voice_samples ORDER BY created_at DESC`);
  res.json(rows);
});
app.post('/api/samples', async (req, res) => {
  const { channel, their_message, my_reply } = req.body || {};
  if (!CHANNELS.includes(channel) || !my_reply?.trim()) return res.status(400).json({ error: 'Need channel and my_reply' });
  const { rows } = await pool.query(
    `INSERT INTO voice_samples (channel, their_message, my_reply) VALUES ($1, $2, $3) RETURNING *`,
    [channel, their_message?.trim() || null, my_reply.trim()]
  );
  res.json(rows[0]);
});
app.delete('/api/samples/:id', async (req, res) => {
  await pool.query(`DELETE FROM voice_samples WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
});

// ---- Facts ----
app.get('/api/facts', async (req, res) => {
  const { rows } = await pool.query(`SELECT * FROM facts ORDER BY channel, title`);
  res.json(rows);
});
app.post('/api/facts', async (req, res) => {
  const { channel = 'all', title, body } = req.body || {};
  if (!['all', ...CHANNELS].includes(channel) || !title?.trim() || !body?.trim()) return res.status(400).json({ error: 'Need title and body' });
  const { rows } = await pool.query(
    `INSERT INTO facts (channel, title, body) VALUES ($1, $2, $3) RETURNING *`,
    [channel, title.trim(), body.trim()]
  );
  res.json(rows[0]);
});
app.delete('/api/facts/:id', async (req, res) => {
  await pool.query(`DELETE FROM facts WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
});

// ---- People ----
app.get('/api/people', async (req, res) => {
  const { rows } = await pool.query(`SELECT * FROM people ORDER BY name`);
  res.json(rows);
});
app.post('/api/people', async (req, res) => {
  const { name, notes } = req.body || {};
  if (!name?.trim() || !notes?.trim()) return res.status(400).json({ error: 'Need name and notes' });
  const { rows } = await pool.query(
    `INSERT INTO people (name, notes) VALUES ($1, $2)
     ON CONFLICT (name) DO UPDATE SET notes = EXCLUDED.notes RETURNING *`,
    [name.trim(), notes.trim()]
  );
  res.json(rows[0]);
});
app.delete('/api/people/:id', async (req, res) => {
  await pool.query(`DELETE FROM people WHERE id = $1`, [req.params.id]);
  res.json({ ok: true });
});

app.get('/health', (req, res) => res.json({ ok: true }));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Circuit Echo running on ${port}`));
