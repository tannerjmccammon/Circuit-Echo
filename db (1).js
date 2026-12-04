import pg from 'pg';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
  max: 5,
});

export async function getSamples(channel, limit = 25) {
  const { rows } = await pool.query(
    `SELECT their_message, my_reply FROM voice_samples
     WHERE channel = $1 ORDER BY created_at DESC LIMIT $2`,
    [channel, limit]
  );
  return rows;
}

export async function getFacts(channel) {
  const { rows } = await pool.query(
    `SELECT title, body FROM facts
     WHERE channel = 'all' OR channel = $1 ORDER BY title`,
    [channel]
  );
  return rows;
}

export async function getPerson(name) {
  if (!name) return null;
  const { rows } = await pool.query(
    `SELECT name, notes FROM people WHERE lower(name) = lower($1)`,
    [name.trim()]
  );
  return rows[0] || null;
}
