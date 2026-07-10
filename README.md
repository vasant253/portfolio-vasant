# Vasant Gawade — Portfolio (Next.js + Admin Panel)

Your portfolio, rebuilt in **Next.js (React)** with a password-protected admin
panel where you can add, edit, reorder and delete project cards — change the
title, description, tag, result line, thumbnail color and the **video link** —
and have it go live instantly.

- **Public site:** `/`
- **Login:** `/login`
- **Admin panel:** `/admin` (protected)

Videos are **YouTube / Vimeo links**, not uploads. You paste a link in the admin
panel and the site plays it in a pop-up player. This keeps the site fast and
lets YouTube/Vimeo handle the heavy streaming.

---

## What you need (all free tiers)

1. Your existing **Vercel** account + the **Git repository** you already made.
2. An **Upstash Redis** database — added in one click from the Vercel dashboard.

---

## Step 1 — Put this code in your repo

Replace your old `index.html` with these files. From this folder:

```bash
git init                 # skip if the repo is already initialized
git add .
git commit -m "Move portfolio to Next.js with admin panel"
git branch -M main
git remote add origin <YOUR_REPO_URL>   # skip if the remote already exists
git push -u origin main
```

> Delete the old `index.html` and `vercel.json` from the repo — this is a full
> Next.js app now and Vercel detects it automatically.

---

## Step 2 — Add the database (Upstash Redis)

1. Open your project on **vercel.com** → **Storage** tab → **Create Database**.
2. Choose **Upstash → Redis** (Marketplace). Pick the free plan, region close
   to you, and connect it to this project.
3. Vercel automatically adds the connection environment variables for you
   (`UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`). You don't copy
   anything by hand.

Until this is connected, the site still shows your default projects — you just
can't save edits yet.

---

## Step 3 — Set your admin password

In your Vercel project → **Settings → Environment Variables**, add two:

| Name             | Value                                              |
| ---------------- | -------------------------------------------------- |
| `ADMIN_PASSWORD` | the password you'll type to open `/admin`          |
| `AUTH_SECRET`    | a long random string (see below)                   |

Generate a good `AUTH_SECRET` by running this in a terminal:

```bash
openssl rand -base64 32
```

Add both to **Production** (and Preview/Development if you want). Then
**redeploy** so the variables take effect (Deployments → ⋯ → Redeploy).

---

## Step 4 — Use it

1. Go to `https://your-site.vercel.app/login`
2. Enter your `ADMIN_PASSWORD`.
3. On `/admin`: edit any card, paste a **YouTube/Vimeo link** into *Video URL*,
   reorder with ↑/↓, add or delete cards, then click **Save changes**.
4. Refresh your public site — the changes are live.

---

## Run it locally (optional)

```bash
npm install
cp .env.example .env.local     # then fill in the values
npm run dev                    # http://localhost:3000
```

For local login, set `ADMIN_PASSWORD` and `AUTH_SECRET` in `.env.local`.
To test saving locally, also add the two Upstash values from the Upstash
console (or run `vercel env pull .env.local` if you use the Vercel CLI).

---

## Where to change things by hand

- **Your bio, hero text, process, toolkit, hire section, footer, social links:**
  `app/Portfolio.js`
- **Default projects** (shown before any admin edits): `lib/data.js`, the
  `DEFAULT_CARDS` array.
- **Filter categories / thumbnail gradients:** `lib/constants.js`
- **Colors, fonts, all styling:** `app/globals.css` (the `:root` block at top)
- **Social links** (Instagram / YouTube / LinkedIn) are still `#` placeholders
  in `app/Portfolio.js` — swap them for your real URLs.

---

## How the pieces fit

```
app/
  page.js         → public site (reads projects from storage)
  Portfolio.js    → the whole visible portfolio (React)
  login/page.js   → password form
  admin/page.js   → the editor
  api/
    login/        → checks password, sets a session cookie
    logout/       → clears the cookie
    cards/        → GET (public) + PUT (saves, admin only)
  globals.css     → all styles
lib/
  auth.js         → signs/verifies the login session
  data.js         → reads/writes projects in Upstash Redis
  constants.js    → categories + thumbnail options
middleware.js     → blocks /admin unless you're logged in
```

## Security notes

- The admin session is a signed, http-only cookie valid for 7 days.
- `/admin` is guarded by middleware; the save API re-checks on the server, so
  nobody can save without logging in.
- Never commit `.env.local`. It's already in `.gitignore`.
