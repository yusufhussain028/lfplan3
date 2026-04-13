# Deployment Guide — LFPlan3

## Step 1 — Clerk Dashboard Setup (do this FIRST)

Go to https://dashboard.clerk.com → your app → **Configure** tab:

### Enable Auth Methods
1. **User & Authentication → Email, Phone, Username**
   - ✅ Email address (required)
   - ✅ Password
2. **User & Authentication → Sign-in Methods**
   - ✅ Email verification link (Magic Links)
   - ✅ Email verification code (OTP)
   - ✅ Password

### Set Redirect URLs (after you have your deployed URLs)
Go to **Paths** → set:
- Sign-in URL: `https://your-pages-url.pages.dev/sign-in`
- Sign-up URL: `https://your-pages-url.pages.dev/sign-up`
- After sign-in: `https://your-pages-url.pages.dev/dashboard`
- After sign-up: `https://your-pages-url.pages.dev/dashboard`

---

## Step 2 — Push to GitHub

```bash
cd C:\Users\Lenovo\Desktop\astraCad\claudeApp3

git init
git add .
git commit -m "feat: initial LFPlan3 monorepo"

# Create a repo on github.com, then:
git remote add origin https://github.com/YOUR_USERNAME/lfplan3.git
git push -u origin main
```

---

## Step 3 — Deploy API to Fly.io

### Install Fly CLI
Download from: https://fly.io/docs/hands-on/install-flyctl/
Or via PowerShell:
```powershell
iwr https://fly.io/install.ps1 -useb | iex
```

### Deploy
```bash
# Login
fly auth login

# From the repo root:
cd apps/api
fly launch --name lfplan3-api --region ord --no-deploy

# Set secrets (one time)
fly secrets set \
  DATABASE_URL="postgresql://neondb_owner:npg_Wsg90xCpGUto@ep-cold-block-ajqsmboa-pooler.c-3.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require" \
  CLERK_SECRET_KEY="sk_test_L0bW9ugWdNBfJdyLj43ygWvNvt6XqZVct4h79VxYV9" \
  CLERK_PUBLISHABLE_KEY="pk_test_a2V5LWJsb3dmaXNoLTc0LmNsZXJrLmFjY291bnRzLmRldiQ" \
  RESEND_API_KEY="re_2jSkuqB3_BqoeNQzN6sg12RgE2M7yzbri" \
  RESEND_FROM_EMAIL="onboarding@resend.dev" \
  NODE_ENV="production" \
  FRONTEND_URL="https://YOUR_PAGES_URL.pages.dev"

# Deploy
fly deploy --dockerfile ../../Dockerfile

# Your API URL will be: https://lfplan3-api.fly.dev
```

---

## Step 4 — Deploy Frontend to Cloudflare Pages

1. Go to https://dash.cloudflare.com → **Pages** → **Create a project**
2. Connect your GitHub repo
3. Set **Build settings**:
   - Framework preset: **None**
   - Build command: `cd apps/web && pnpm build`
   - Build output directory: `apps/web/dist`
   - Root directory: `/` (leave blank)
4. Set **Environment variables**:
   ```
   VITE_CLERK_PUBLISHABLE_KEY = pk_test_a2V5LWJsb3dmaXNoLTc0LmNsZXJrLmFjY291bnRzLmRldiQ
   VITE_API_URL = https://lfplan3-api.fly.dev
   NODE_VERSION = 20
   ```
5. Click **Save and Deploy**
6. After deploy, copy your `*.pages.dev` URL

---

## Step 5 — Update CORS on API

After you have your Cloudflare Pages URL, update it in Fly.io:
```bash
fly secrets set FRONTEND_URL="https://lfplan3-abc123.pages.dev"
fly deploy
```

Also update Clerk redirect URLs with your Pages URL (Step 1 above).

---

## Step 6 — Run DB Migration (if not already done)

```bash
cd apps/api
pnpm db:migrate
```

This already ran locally and the `users` table is in your Neon DB.

---

## Local Development

```bash
# Terminal 1 - API
cd apps/api && pnpm dev

# Terminal 2 - Web
cd apps/web && pnpm dev

# Open http://localhost:5173
```

---

## How auth works

| Feature | Where |
|---|---|
| Sign in with password | Clerk SignIn component → `/sign-in` |
| Sign in with magic link | Clerk SignIn component → `/sign-in` |
| Sign in with OTP | Clerk SignIn component → `/sign-in` |
| Forgot password | Clerk SignIn → "Forgot password?" link |
| Sign up | Clerk SignUp component → `/sign-up` |
| Sign out | Click avatar → "Sign out" |
| Change password | Click avatar → "Manage account" → Security tab |
| Profile | Click avatar → "Manage account" |

All auth UI is provided by Clerk's pre-built React components. The avatar/UserButton in the top-right and bottom-left of the dashboard opens the profile modal.
