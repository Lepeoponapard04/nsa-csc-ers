# NSA-CSC ERS — PWA Installation Guide
## Making Your App Installable on Any Device

---

## WHAT YOU GET
Your Engine Room System becomes a **Progressive Web App (PWA)** — it installs like a real app, works offline, has its own icon, and runs fullscreen with no browser bars.

---

## STEP 1: YOUR FINAL FOLDER STRUCTURE

After merging these files, your app folder must look like this:

```
your-app-folder/
├── manifest.json          ← NEW (from outputs/)
├── service-worker.js      ← NEW (from outputs/)
│
├── login.html             ← REPLACE with pwa-pages/ version
├── dashboard.html         ← REPLACE with pwa-pages/ version
├── daily-log.html         ← REPLACE
├── fuel-oil.html          ← REPLACE
├── maintenance.html       ← REPLACE
├── checklist.html         ← REPLACE
├── noon-report.html       ← REPLACE
├── arrival.html           ← REPLACE
├── departure.html         ← REPLACE
├── sosp-eosp.html         ← REPLACE
├── daily-summary.html     ← REPLACE
├── reports.html           ← REPLACE
│
└── assets/
    ├── style.css          ← keep yours
    ├── app.js             ← keep yours
    ├── bg.jpeg            ← keep yours
    ├── nsa_bg.png         ← keep yours
    ├── icon-192.png       ← NEW (from outputs/assets/)
    └── icon-512.png       ← NEW (from outputs/assets/)
```

---

## STEP 2: HOST THE APP (REQUIRED FOR PWA)

PWAs must be served over **HTTPS** (or localhost). You have several free options:

### Option A — GitHub Pages (Free, Permanent, Recommended)
1. Create a free account at https://github.com
2. Create a new repository (e.g. `nsa-csc-ers`)
3. Upload ALL your app files maintaining the folder structure above
4. Go to repo **Settings → Pages → Source: main branch / root**
5. Your app will be live at: `https://yourusername.github.io/nsa-csc-ers/login.html`

### Option B — Netlify Drop (Easiest, 1 minute)
1. Go to https://app.netlify.com/drop
2. Drag your entire app folder into the browser
3. Get an instant HTTPS link — done!

### Option C — Local Network (for ship/LAN use)
Run a simple local server on any PC:
```bash
# If Python is installed (Windows/Mac/Linux):
python -m http.server 8080

# Then open on any device on the same WiFi:
http://[your-pc-ip]:8080/login.html
```
Note: Service worker won't work on plain http:// (only on localhost or https://)

---

## STEP 3: INSTALL ON DEVICES

### On Android (Chrome) — Best Experience
1. Open your app URL in Chrome
2. Tap the **⋮ menu → "Add to Home Screen"** or
3. Look for the **"Install App"** banner/button that appears automatically
4. Tap Install — it appears on your home screen with the icon!

### On iPhone/iPad (Safari)
1. Open your app URL in Safari
2. Tap the **Share button** (box with arrow)
3. Scroll down → tap **"Add to Home Screen"**
4. Tap Add

### On Windows/Mac (Chrome or Edge)
1. Open your app URL
2. Look for the **install icon** (⊕) in the address bar, or
3. Go to **Menu → "Install NSA-CSC ERS..."**
4. Click Install — it opens as a standalone desktop app!

---

## WHAT WORKS OFFLINE
Once installed and opened at least once with internet:
- ✅ All pages load offline
- ✅ All data (logs, fuel, maintenance) — stored in localStorage
- ✅ All charts and forms work
- ✅ Login works offline

What needs internet:
- ❌ Chart.js library (first load only — after that it's cached)
- ❌ Backup/restore from file (still works — just needs the file)

---

## UPDATING THE APP
When you update your files and re-upload them, the service worker will detect the change on next open (when online) and update automatically. Users may need to close and reopen the app once.

To force an update: change `CACHE_NAME = 'nsa-csc-ers-v3'` to `v4` in `service-worker.js`.

---

## TROUBLESHOOTING

| Problem | Fix |
|---|---|
| "Install" button doesn't appear | Must be on HTTPS. Check the URL starts with https:// |
| App not updating after changes | Open browser devtools → Application → Service Workers → "Update" |
| Data missing after reinstall | Data is in localStorage — export a backup first via Reports page |
| Offline doesn't work | Open the app online first so the cache can populate |

---

*NSA-CSC Engine Room System v3.0 — PWA Package*
