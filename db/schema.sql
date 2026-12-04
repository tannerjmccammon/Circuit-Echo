-- Run this once in the Neon SQL Editor.

CREATE TABLE IF NOT EXISTS voice_samples (
  id          SERIAL PRIMARY KEY,
  channel     TEXT NOT NULL CHECK (channel IN ('text', 'email', 'etsy')),
  their_message TEXT,              -- optional: what they said
  my_reply    TEXT NOT NULL,       -- what you actually sent
  source      TEXT NOT NULL DEFAULT 'manual',  -- 'manual' or 'learned'
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS facts (
  id          SERIAL PRIMARY KEY,
  channel     TEXT NOT NULL DEFAULT 'all' CHECK (channel IN ('all', 'text', 'email', 'etsy')),
  title       TEXT NOT NULL,
  body        TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS people (
  id          SERIAL PRIMARY KEY,
  name        TEXT NOT NULL UNIQUE,  -- how you'd type it in the shortcut, e.g. "mom", "coach"
  notes       TEXT NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS voice_samples_channel_idx ON voice_samples (channel, created_at DESC);
