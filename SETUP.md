# Circuit Echo: Server Setup

## 1. Upload to GitHub

New repo called `circuit-echo`. Upload these files exactly where shown:

| File | Location in repo |
|---|---|
| `package.json` | root |
| `server.js` | root |
| `.env.example` | root |
| `SETUP.md` | root |
| `db.js` | `src/` |
| `draft.js` | `src/` |
| `rules.js` | `src/` |
| `schema.sql` | `db/` |
| `index.html` | `public/` |

## 2. Neon

1. Create a new Neon project (free tier is fine) called `circuit-echo`.
2. Open the SQL Editor, paste all of `db/schema.sql`, and run it.
3. Copy the connection string.

## 3. Anthropic API key

1. Go to console.anthropic.com, add a small amount of credit, and create an API key.
2. Set a monthly spend limit in the console so it can never surprise you.

## 4. Render

New Web Service from the `circuit-echo` repo.
- Build command: `npm install`
- Start command: `npm start`
- Instance: Starter ($7/mo) is recommended. The free tier sleeps, so the first draft after a quiet stretch takes 30+ seconds.

Environment variables. In Render's Environment tab (no quotes):

```
DATABASE_URL       = your Neon connection string
ANTHROPIC_API_KEY  = sk-ant-...
ANTHROPIC_MODEL    = claude-sonnet-5-5
REPLY_TOKEN        = a long random string you make up (30+ characters)
```

In a local `.env` file at the repo root (with quotes), same four values:

```
DATABASE_URL="..."
ANTHROPIC_API_KEY="..."
ANTHROPIC_MODEL="claude-sonnet-5-5"
REPLY_TOKEN="..."
```

## 5. Teach it your voice

1. Open `https://YOUR-APP.onrender.com` and paste your REPLY_TOKEN.
2. **Voice samples tab:** add 15 to 30 real texts you've sent, picked to show range (quick replies, longer ones, to family, to teammates). Put what they said in "Their message" when you can.
3. **People tab (optional):** add people you text a lot, e.g. name `mom`, notes `my mom, keep it sweet and short`.
4. **Try it tab:** paste a text, hit Draft, and see if it sounds like you. If not, add more samples. That fixes it faster than anything else.

## 6. Set up the Mac app

Follow **MAC-SETUP.md**. That's the Control + Option + R panel that reads your Messages and drafts replies.

## Coming next

- Gmail through the same hotkey on your Mac, no Chrome extension needed.
- Saving what you actually sent so it keeps learning (the `/api/learn` route is already built).
