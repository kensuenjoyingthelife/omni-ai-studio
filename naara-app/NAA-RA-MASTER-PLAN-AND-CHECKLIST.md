# NAA RA: Master Plan, Dev Team Tracker & Complete Checklist

Owner and Final Approver: **Khent Andrei G. Tenchavez**  
App Name: **NAA RA**  
Tagline: **Stay Close to the Ones You Love.**  
Description: NAA RA is a location-sharing app that helps you see where your loved ones are, stay connected, and keep each other safe.  
Branch: `review/naara-app` (never push directly to `main`; requires `Approve Release`)

---

## 1. Summary of Owner Requirements

- **UI/UX Theme**: White (`#FFFFFF`) and Orange (`#FD5E01` / `#C2410C`), neutral text `#1F1F1F` / `#5F5F5F`, borders `#EAEAEA`, and `#C8102E` strictly for SOS and destructive actions.
- **Zero Emojis**: No emojis in the app UI, notifications, code, comments, documents, or replies. Use Phosphor Icons only.
- **Centered & Solo SOS**: On the **MAP** screen, the round red **SOS (HOLD 3s)** button sits centered and alone in its own dock above the floating pill navigation bar.
- **Safe Area (Release Blocker)**: Never draw under the phone status bar or bottom gesture bar. Solid white status bar with dark icons on every screen, map, sheet, and dialog.
- **Map & Local Labels**:
  - **MapLibre GL JS + OpenFreeMap** (100% free, no Google Maps API/billing, no copying/tracing Google Maps data).
  - Default center: `lat 8.0610490, lon 123.7514644` (zoom 17, Misamis Occidental).
  - 2D default with **3D View** toggle (similar to OSM 3D viewers like F4map).
  - Street, barangay, and tagged building names from OpenStreetMap, plus **custom Purok / Barangay / Building / Home / Work / School pins** stored in `public.places`.
- **No Fake or Demo Data**: Empty states are shown until real Supabase/GPS data is connected.
- **Free Only**: No paid APIs, billing accounts, or credit cards.

---

## 2. Dev Team Positions & Status Tracker

| Role | Responsibilities | Current Status | Verification |
|---|---|---|---|
| **Project Manager and Architect** | Plan, flowcharts, approvals, task split, review branch | DONE (Phase 1 plan & full `.md` tracker created) | PASS |
| **UI/UX Designer** | Full 8-screen preview, white/orange system, centered solo SOS, safe-area layout | DONE (Preview approved by owner) | PASS |
| **Frontend Developer** | React + Vite app, reusable components, 8 screens, i18n (EN/TL/CEB) | DONE (Initial build complete, `vite build` clean) | PASS (build) / NOT TESTED (live browser & real phones) |
| **Map & GIS Developer** | Wire live MapLibre GL JS + OpenFreeMap, 2D/3D toggle, Misamis Occidental center, custom purok/brgy pins | DONE (`LiveMap.jsx` wired with GPS marker & place markers) | PASS (build) / NOT TESTED (real phone GPS) |
| **Backend and Database Developer** | Supabase SQL (`001_schema.sql`, `002_features.sql`), RLS, Google Auth, Realtime, Edge Functions | IN PROGRESS (`supabase.js` + `api.js` + SQL ready; not yet run on live Supabase) | NOT TESTED |
| **Android and Location Developer** | Capacitor setup, background GPS plugin, Android status bar insets, FCM, APK build | PENDING | NOT TESTED |
| **QA Tester** | Independent browser & real-phone testing (Android notch/punch-hole, iPhone PWA, GPS accuracy, offline) | PENDING (Must be separate from code author) | NOT TESTED |
| **Security and Privacy Reviewer** | Independent review of RLS policies, secrets, consent flow, account deletion Edge Function | PENDING (Must be separate from code author) | NOT TESTED |
| **Image Generation** | Generate 14 mascot poses (`public/mascot/*.jpg`) using `mascot-full.png` | IN PROGRESS (12 of 14 generated; 2 hit image quota limit) | PASS (12/14 saved) |

---

## 3. Master Build Checklist

### Phase 0: Assets & Setup
- [x] Verify `naara-assets-44zfwn.zip` contains `assets/` (10 PNG files)
- [x] Extract `assets/` into `naara-app/public/assets/`
- [x] Create review branch `review/naara-app` (do not push to `main`)
- [x] Scaffold React + Vite (`package.json`, `vite.config.js`, `index.html`)
- [x] Add PWA `public/manifest.json` and `vercel.json` SPA rewrite
- [x] Enforce `viewport-fit=cover` and solid white `theme-color` / `apple-mobile-web-app-status-bar-style`

### Phase 1: Theme, UI/UX Components, Login, Linking & Approval
- [x] White & Orange iOS-style tokens in `src/styles/theme.css`
- [x] Zero-emoji Phosphor Icon system (`@phosphor-icons/react`)
- [x] Reusable components in `src/components/ui.jsx`:
  - [x] `TopBar` (with round Back button)
  - [x] `StatusPill` (icon/dot + text, never color-only)
  - [x] `BottomSheet` (grabber, close X, backdrop, Escape key)
  - [x] `CodeInput` (6-digit segmented OTP input with paste, backspace, responsive width fix)
  - [x] `Toast` (non-blocking dismissible banner)
  - [x] `EmptyState` (zero fake/demo data)
  - [x] `FloatingNav` (MAP, CIRCLE, CHAT, PROFILE pill bar)
  - [x] `CenteredSosButton` (centered and solo above the nav)
- [x] All frontend screens implemented in `src/app/App.jsx` (direct to MAP dashboard; optional My Circle)
- [x] Production build verified (`vite v6.4.6` — exit code 0)
- [x] Supabase client & API layer (`src/lib/supabase.js`, `src/lib/api.js`, `.env.example`)
- [ ] Run live Supabase Google OAuth login (requires owner `.env.local`)
- [ ] Connect live `create_circle`, `create_invite`, `join_circle`, `approve_member` RPCs

### Phase 2: Live Map, Local Labels, GPS & Profiles
- [x] Install `maplibre-gl` and wire live **OpenFreeMap** style (`LiveMap.jsx`)
- [x] Center map at `lat 8.0610490, lon 123.7514644`, zoom `16.5` (Misamis Occidental)
- [x] Working 2D default / **3D View** toggle (`pitch: 0` vs `pitch: 58`)
- [x] Display OSM street, barangay, and tagged building names with visible attribution
- [x] Custom Purok / Barangay / Building / Place pins saved locally and displayed on map
- [ ] Persist places to live `public.places` table
- [ ] Optional custom GeoJSON overlay for additional Misamis Occidental purok/barangay names
- [x] GPS Recenter button with `±m` accuracy toast and orange user dot marker
- [ ] Continuous background GPS tracking with jump filter, direction arrow, speed, heartbeat
- [ ] Profile avatar upload (compressed) to private `avatars` bucket
- [x] Optional custom nickname (no preset categories; falls back to real name when blank)

### Phase 3: SOS, Check-in, Places, Alerts & History
- [x] SOS Bottom Sheet UI (Hold 3 seconds, Call `tel:`, OpenStreetMap Map link, Seen, I'm Safe, offline SMS note)
- [x] Alerts & 7-Day History sheets + real local `events` state
- [ ] Persist SOS / Safe / Arrive / Leave events to live `public.events`
- [ ] SMS fallback integration when offline (never show unsent SOS as sent)
- [ ] Place geofence arrive/leave alerts (Home, Work, School, custom radius 50-1000 m)
- [ ] Verify `pg_cron` 7-day purge job on live Supabase

### Phase 4: Chat, Language, Notifications & Offline
- [x] i18n helper in `src/i18n/messages.js` (English, Tagalog, Bisaya descriptions; English titles/buttons)
- [x] Local chat message queue with AM/PM time + real `navigator.onLine` listener
- [ ] Wire live family chat (`public.messages` + Supabase Realtime)
- [ ] Offline cache for last map tiles + "Offline · last update ..." banner
- [x] Clear local cache on logout
- [ ] Web Push (VAPID) for iPhone/web PWA
- [ ] Supabase Edge Function for account deletion

### Phase 5: Mascot, Android APK & Real-Phone QA
- [x] Generate 12 of 14 mascot poses in `public/mascot/*.jpg` and wire `welcome`, `empty`, `sos`, `guide`, `permission`
- [ ] Generate remaining 2 mascot poses (`location-off`, `safe`) after image quota reset
- [ ] Confirm Android `appId` (suggestion: `ph.naara.app`)
- [ ] Initialize Capacitor Android project and configure non-overlaying status bar/system bars
- [ ] Integrate free open-source Capacitor background location plugin (verify version compatibility)
- [ ] Configure Firebase Cloud Messaging (FCM) for Android push + distinct SOS sound
- [ ] Build shareable Android APK (no Play Store)
- [ ] Real-phone testing on Android (notch/punch-hole) and iPhone PWA (release blocker)

---

## 4. Database Migrations Checklist

- [x] `supabase/migrations/001_schema.sql` saved (tables, helpers, linking RPCs, RLS, Realtime, `pg_cron` 7-day purge)
- [x] `supabase/migrations/002_features.sql` saved (`phone`, `language`, `speed`, `heading`, `member_status`, `member_labels`, private `avatars` bucket)
- [ ] Run `001_schema.sql` in Supabase Dashboard > SQL Editor
- [ ] Run `002_features.sql` in Supabase Dashboard > SQL Editor
- [ ] Verify RLS policies and `pg_cron` job on live Supabase

---

## 5. Owner Setup Steps (Required for Live Data)

1. Create a free **Supabase** project.
2. Create a **Google OAuth** client with redirect URI `https://<project-ref>.supabase.co/auth/v1/callback`.
3. Enable Google in Supabase Auth and add localhost, Vercel, and Android deep link redirect URLs.
4. Run `001_schema.sql` and `002_features.sql` in order in the Supabase SQL Editor.
5. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to `.env.local` (never put `service_role` in frontend code or git).
6. Push to GitHub, import into **Vercel Hobby**, and set the same environment variables.
7. Later: create a free Firebase project for FCM and generate VAPID keys for Web Push.
