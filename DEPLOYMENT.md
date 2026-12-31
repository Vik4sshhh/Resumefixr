# ResumeFixr — GitHub & Cloudflare Pages Deployment Guide

## 1. Push to a New GitHub Repository

1. Create a new empty repository on GitHub (e.g., `resumefixr-web`). Do **not** initialize it with a README or `.gitignore` (this project already has them).
2. From `C:\Users\91700\.gemini\antigravity\scratch\resumefixr`, commit and push:

```powershell
git add .
git commit -m "feat: initial ResumeFixr website and browser-side ATS checker"
git remote add origin https://github.com/<your-username>/resumefixr-web.git
git push -u origin main
```

---

## 2. Deploy on Cloudflare Pages (Auto-Deploy on Push)

1. Log in to the **Cloudflare Dashboard** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Select your `resumefixr-web` repository.
3. Configure the build settings:
   - **Production branch:** `main`
   - **Framework preset:** `Astro` (or `None`)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Click **Save and Deploy**. Every future push to `main` will automatically trigger a Cloudflare Pages deployment.

---

## 3. Connect Custom Subdomain (`resumefixr.vikashgupta.online`)

1. Once the first Cloudflare Pages deployment succeeds, open your project in **Cloudflare Pages** → **Custom domains**.
2. Click **Set up a custom domain** and enter:
   `resumefixr.vikashgupta.online`
3. Cloudflare will automatically create the `CNAME` record for `resumefixr` pointing to `<project>.pages.dev` (if `vikashgupta.online` is on Cloudflare DNS) and provision SSL.

---

## 4. Add Analytics Later (Optional)

In **Cloudflare Pages → Settings → Environment variables** (Production), add any of these public keys and trigger a redeploy:

- `PUBLIC_GA_MEASUREMENT_ID` (e.g., `G-XXXXXXXXXX`)
- `PUBLIC_GTM_ID` (e.g., `GTM-XXXXXXX`)
- `PUBLIC_META_PIXEL_ID` (e.g., `123456789012345`)
- `PUBLIC_GSC_VERIFICATION` (Google Search Console verification token)
