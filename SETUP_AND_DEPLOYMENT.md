# Shree Vakrthonda Foundation — Setup & Deployment Guide

This guide walks through connecting the **brand-new Supabase database**, creating the **two authorized Super Admin accounts**, and publishing the site to a **free public HTTPS link** (Vercel or Netlify).

No coding is required.

---

## Step 1: Create a New Free Supabase Project

1. Go to [supabase.com](https://supabase.com) and sign in (free account).
2. Click **New Project**.
3. Name it `shree-vakrthonda-foundation`, choose the **Mumbai (ap-south-1)** region for fastest loading in Maharashtra, and set a strong database password (save it somewhere safe).
4. Wait ~2 minutes for the project to finish creating.

## Step 2: Run the Database & Security Schema

1. In your new Supabase project, open **SQL Editor** (left sidebar) → **New Query**.
2. Copy the entire contents of [`supabase/schema.sql`](./supabase/schema.sql) and paste it into the editor.
3. Click **Run**.

This creates:
- `authorized_admins` (locked to **EXACTLY TWO** emails only)
- Database trigger blocking all public signups and any third email address
- `activities`, `gallery_images`, `donations`, `expenses`, `assistance_applications`, `announcements`, `site_settings`
- Zero-trust **Row Level Security (RLS)** on every table (applicant data is completely hidden from public view)
- Safe public views (`public_donations`, `public_expenses`) and live calculation RPC (`get_financial_summary`)
- Public-read, admin-write Storage bucket `foundation-media` (5 MB image limit, JPG/PNG/WebP/AVIF)

## Step 3: Turn Off Public Signups & Create the Two Super Admin Accounts

1. In Supabase, go to **Authentication → Sign In / Providers → Email**:
   - Keep **Email** enabled.
   - Turn **OFF** **"Allow new users to sign up"** (this reinforces the database trigger).
   - Click **Save**.
2. Go to **Authentication → Users → Add user → Invite user** (or **Create new user**):
   - **Admin 1 (Website Manager — Super Admin):** `varadrajpatil77@gmail.com`
   - **Admin 2 (Foundation Founder — Super Admin):** `shrivakrthondafoundation@gmail.com`
   - If inviting by email, each admin clicks the link in their email and sets their own strong password independently.
   - If creating with a password, give each admin a unique strong password (10+ characters) and have them change it via **Forgot Password** on `/admin/login`.
3. Under **Authentication → URL Configuration**:
   - Set **Site URL** to your deployed HTTPS URL (e.g. `https://your-site.vercel.app`).
   - Add Redirect URL: `https://your-site.vercel.app/admin/reset-password`.

> Both administrators have **100% equal Super Admin permissions** and work completely independently on any phone or computer. Neither can add a third admin through the website.

## Step 4: Copy Your Public Supabase Keys

1. In Supabase, go to **Project Settings → API**.
2. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon / public key** → `VITE_SUPABASE_ANON_KEY`

> **Security:** NEVER put the `service_role` secret key in the website or Vercel/Netlify frontend environment variables.

## Step 5: Deploy for Free (Public HTTPS Link)

### Option A: Vercel (Recommended — Free Tier)
1. Push this project folder to a new GitHub repository.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import the repository.
3. Add these two **Environment Variables**:
   - `VITE_SUPABASE_URL` = your Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon public key
4. Click **Deploy**.
5. Vercel will give you a live public `https://...vercel.app` link in ~60 seconds.

### Option B: Netlify (Free Tier)
1. Import the GitHub repository into [netlify.com](https://app.netlify.com).
2. Build command: `npm run build` · Publish directory: `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Site configuration → Environment variables**.
4. Click **Deploy site** (`public/_redirects` is already included for smooth page routing).

## Step 6: Post-Launch Verification Checklist

- [ ] Open the live HTTPS URL on Android, iPhone, and desktop.
- [ ] Confirm English / मराठी switching works across all pages.
- [ ] Verify `/admin/dashboard` redirects to `/admin/login` when logged out.
- [ ] Log in as Admin 1 (`varadrajpatil77@gmail.com`) and verify dashboard access.
- [ ] Log in independently as Admin 2 (`shrivakrthondafoundation@gmail.com`) on another device/browser and verify equal access.
- [ ] Verify Forgot Password sends a reset email to an authorized admin email.
- [ ] Submit a test Senior Citizen Assistance form and confirm:
  - It shows a confirmation & reference code.
  - It appears inside **Admin Dashboard → Assistance**.
  - It is NOT publicly visible anywhere.
- [ ] Add a real activity with photos, a gallery image, an announcement, a donation, and an expense, then verify **Financial Transparency** displays exact database totals (`donations - expenses = balance`).
- [ ] Upload Founder photo and official UPI QR / bank details in **Admin Dashboard → Website**.
- [ ] Delete any test entries after testing so public records contain only genuine data.
