# Salade Shop 🥗

A multi-store marketplace: **one admin** creates stores, fills them with tagged
products, and anyone on the internet can browse and (once Stripe is installed)
buy. Built with Next.js + Auth0 + Supabase, deploys to Vercel.

Total setup time if you follow this top to bottom: **~45-60 minutes.**

---

## Step 0 — Things you need installed (5 min)

- **Node.js 20 or newer** → https://nodejs.org (take the LTS button)
- **Git** → https://git-scm.com
- Check both work: open a terminal and run `node -v` and `git -v`.

Then, inside this project folder:

```bash
npm install
```

Grab a coffee, it downloads the internet once.

---

## Step 1 — Create your env file (1 min)

```bash
cp .env.example .env.local
```

`.env.local` is where all your secret keys live. It is git-ignored on purpose —
**never** commit it, never screenshot it. The next two steps fill it in.

---

## Step 2 — Supabase, your database (10 min)

1. Go to https://supabase.com → sign up (free) → **New project**.
   Pick a region close to you (e.g. West EU), set a database password, wait ~2 min.
2. Left sidebar → **SQL Editor** → **New query** → paste the ENTIRE contents of
   `supabase/schema.sql` from this project → **Run**. It should say "Success".
3. Left sidebar → **Project Settings → API**:
   - Copy **Project URL** → paste into `SUPABASE_URL` in `.env.local`
   - Under "Project API keys", reveal the **service_role** key (NOT the anon one)
     → paste into `SUPABASE_SERVICE_ROLE_KEY`

> Why service_role? Because all database access in this app happens on YOUR
> server, never in the browser. The tables are locked (RLS enabled) so nobody
> can talk to your database directly.

---

## Step 3 — Auth0, your login (10 min)

1. Go to https://auth0.com → sign up (free) → create a tenant (any name, EU region).
2. Left sidebar → **Applications → Applications → Create Application**:
   - Name: `Salade Shop`
   - Type: **Regular Web Applications** → Create
3. Open the app's **Settings** tab and fill in, exactly:
   - **Allowed Callback URLs:** `http://localhost:3000/auth/callback`
   - **Allowed Logout URLs:** `http://localhost:3000`
   - Scroll down → **Save Changes**
4. From the same Settings page, copy into `.env.local`:
   - **Domain** → `AUTH0_DOMAIN` (looks like `dev-xxxx.eu.auth0.com` — no `https://`)
   - **Client ID** → `AUTH0_CLIENT_ID`
   - **Client Secret** → `AUTH0_CLIENT_SECRET`
5. Generate the cookie secret. In your terminal:
   ```bash
   openssl rand -hex 32
   ```
   (On Windows without openssl: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   Paste the output into `AUTH0_SECRET`.

---

## Step 4 — Crown the admin (30 sec)

In `.env.local`, set `ADMIN_EMAIL` to the exact email address the admin will
log in with. That's the entire admin system: log in with that email → you get
the Admin link and `/admin` access. Anyone else → politely bounced.

---

## Step 5 — Run it (1 min)

```bash
npm run dev
```

Open http://localhost:3000. You should see the homepage (empty, no stores yet).

- Click **Log in** → sign up through Auth0 **using the admin email**
- An **Admin** link appears in the header → go create a store
- Add a product with a price and a tag → visit the store's public page → the
  tag appears as a clickable filter chip. Voilà, as requested.

---

## Step 6 — Put it online with Vercel (15 min)

1. Push this project to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Salade Shop"
   ```
   Create an empty repo on https://github.com/new, then follow its
   "push an existing repository" commands.
2. Go to https://vercel.com → sign up with GitHub → **Add New → Project** →
   import your repo. **Before clicking Deploy**, open "Environment Variables"
   and add every variable from your `.env.local`, with ONE change:
   - `APP_BASE_URL` = your production URL, e.g. `https://tagmarket.vercel.app`
     (Vercel shows the assigned domain on the project page; you can deploy once
     to find out, then update the variable and redeploy.)
3. Deploy. Then go back to **Auth0 → your app → Settings** and ADD your
   production URLs (comma-separated, keep the localhost ones too):
   - Allowed Callback URLs: `http://localhost:3000/auth/callback, https://YOUR-APP.vercel.app/auth/callback`
   - Allowed Logout URLs: `http://localhost:3000, https://YOUR-APP.vercel.app`
   - Save.

Your site is now live. That was the whole "put it online" step.


---

## Upgrading + loading the demo data (5 min)

Already ran the original `schema.sql`? Two pastes in the Supabase **SQL Editor**:

1. Paste and run **`supabase/upgrade-v2.sql`**, then **`supabase/upgrade-v3.sql`** —
   these add the sale columns, the reviews table, and stock tracking. Both are
   safe to run once (v3 also gives the demo products realistic stock levels,
   so run it AFTER the seed if you want demo stock: seed first, then v3 —
   or just run v3 again after seeding, it only touches demo stores).
2. Paste and run **`supabase/seed.sql`** — fills the site with 12 demo stores,
   ~48 products, reviews on everything, and about a third of products on a
   real timed sale (1-6 days from the moment you run it). Re-running it wipes
   and recreates only the demo stores, never anything you added yourself.

To delete ALL demo data later, run:
```sql
delete from stores where id::text like 'aaaa%';
```

### About sales (read this, seriously)

Sales here are honest by design: a sale needs a **sale price AND a real end
date**, the countdown ticks to that date, and then the sale actually ends and
disappears from the site on its own. There is deliberately no "infinite
countdown" option — fake urgency and phantom discounts are illegal under EU
consumer law (and France's DGCCRF actively fines for it). Want constant sale
energy? Set a new sale each week from /admin. Takes ten seconds.

---

## Step 7 — How the site works (read while deploying)

| URL | Who | What |
|---|---|---|
| `/` | everyone | Lists all stores |
| `/store/some-slug` | everyone | One store's products, tag chips filter them |
| `/store/some-slug?tag=vinyl` | everyone | Filtered by tag |
| `/product/some-id` | everyone | Product page: photos, sale countdown, reviews |
| `/admin` | ADMIN_EMAIL only | Create stores; add, EDIT and delete products; stock; start/stop sales |
| `/auth/login`, `/auth/logout` | everyone | Handled by Auth0 automatically |

Key files if you want to poke around:
- `app/admin/AdminDashboard.js` — the admin UI
- `app/api/` — the server endpoints (all writes check `requireAdmin`)
- `lib/admin.js` — the one-admin rule
- `app/globals.css` — colors and styling (change `--accent` to rebrand in 5 seconds)

---

## Step 8 — LATER: switching payments on (when you're ready)

Payments are deliberately **stubbed**: the Buy button exists and calls
`/api/checkout`, which currently answers "not set up yet". To go live:

1. `npm install stripe`
2. Create a Stripe account → grab the **secret key** → put it in
   `STRIPE_SECRET_KEY` (in `.env.local` AND in Vercel's env variables)
3. Open `app/api/checkout/route.js`:
   - delete the block marked **NOT CONFIGURED**
   - uncomment the block marked **STRIPE**
4. Redeploy. The Buy button now sends people to a real Stripe Checkout page.

(For real money you'll also want a Stripe webhook to record orders — do that
AFTER launch day, not during your 5-hour sprint.)

---

## Troubleshooting (a.k.a. "it's always one of these")

- **"Supabase is not configured"** → `.env.local` is missing values, or you
  edited it without restarting `npm run dev`. Restart after ANY env change.
- **Auth0 "Callback URL mismatch"** → the URL in Auth0 settings doesn't match
  exactly. Check for trailing slashes and http vs https.
- **Logged in but /admin says "Admins only"** → `ADMIN_EMAIL` doesn't exactly
  match the email shown on that page. Fix, restart.
- **Works locally, broken on Vercel** → you forgot to add the env variables in
  Vercel, or `APP_BASE_URL` still says localhost. Redeploy after changing env vars.
- **New products don't appear** → hard-refresh; pages are dynamic, but browsers cache.
