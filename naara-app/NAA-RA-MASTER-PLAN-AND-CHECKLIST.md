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
| **Map & GIS Developer** | Wire live MapLibre GL JS + OpenFreeMap, 2D/3D toggle, Misamis Occidental center, custom purok/brgy pins | PENDING (Currently styled placeholder box in `App.jsx`) | NOT TESTED |
| **Backend and Database Developer** | Supabase SQL (`001_schema.sql`, `002_features.sql`), RLS, Google Auth, Realtime, Edge Functions | IN PROGRESS (SQL files copied; not yet run on live Supabase) | NOT TESTED |
| **Android and Location Developer** | Capacitor setup, background GPS plugin, Android status bar insets, FCM, APK build | PENDING | NOT TESTED |
| **QA Tester** | Independent browser & real-phone testing (Android notch/punch-hole, iPhone PWA, GPS accuracy, offline) | PENDING (Must be separate from code author) | NOT TESTED |
| **Security and Privacy Reviewer** | Independent review of RLS policies, secrets, consent flow, account deletion Edge Function | PENDING (Must be separate from code author) | NOT TESTED |
| **Image Generation** | Generate 14 mascot poses (`public/mascot/*.webp`, under 60 KB each) using `mascot-full.png` | PENDING (Using `public/assets/mascot-full.png` for now) | NOT TESTED |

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
  - [x] `BottomSheet` (grabber, close X, backdrop)
  - [x] `CodeInput` (6-digit segmented OTP input with paste & backspace)
  - [x] `Toast` (non-blocking dismissible banner)
  - [x] `EmptyState` (zero fake/demo data)
  - [x] `FloatingNav` (MAP, FAMILY, CHAT, PROFILE pill bar)
  - [x] `CenteredSosButton` (centered and solo above the nav)
- [x] All 8 frontend screens implemented in `src/app/App.jsx`
- [x] Production build verified (`npm install && npm run build` — 0 vulnerabilities, clean `dist/`)
- [ ] Wire real Supabase Google OAuth login (`@supabase/supabase-js`)
- [ ] Connect `create_circle`, `create_invite`, `join_circle`, `approve_member` RPCs
- [ ] Waiting screen with Cancel request & Owner approval/reject flow

### Phase 2: Live Map, Local Labels, GPS & Profiles
- [ ] Install `maplibre-gl` and wire live **OpenFreeMap** style
- [ ] Center map at `lat 8.0610490, lon 123.7514644`, zoom 17 (Misamis Occidental)
- [ ] Working 2D default / **3D View** toggle (pitch + 3D buildings where available)
- [ ] Display OSM street, barangay, and tagged building names with visible attribution
- [ ] Custom Purok / Barangay / Building / Place pins saved in `public.places`
- [ ] Optional custom GeoJSON overlay for additional Misamis Occidental purok/barangay names
- [ ] Live GPS tracking with accuracy circle (`±m`), jump filter, direction arrow, speed, distance
- [ ] Status tracking (`Live`, `Paused`, `Location off`, `Walang signal`) + heartbeat
- [ ] Profile avatar upload (compressed) to private `avatars` bucket + phone number for SMS SOS
- [ ] Save per-viewer relationship labels to `public.member_labels`

### Phase 3: SOS, Check-in, Places, Alerts & History
- [x] SOS Bottom Sheet UI (Hold 3 seconds, Call, Map, Seen, I'm Safe, offline SMS note)
- [ ] Persist SOS / Safe / Arrive / Leave events to `public.events`
- [ ] SOS received screen with real `tel:` Call, external Directions link, and "Nakita ko na"
- [ ] SMS fallback integration when offline (never show unsent SOS as sent)
- [ ] Place geofence arrive/leave alerts (Home, Work, School, custom radius 50-1000 m)
- [ ] 7-day location history view + verify `pg_cron` purge job on live Supabase

### Phase 4: Chat, Language, Notifications & Offline
- [x] i18n helper in `src/i18n/messages.js` (English, Tagalog, Bisaya descriptions; English titles/buttons)
- [ ] Wire live family chat (`public.messages` + Supabase Realtime, date/AM-PM time, Sent status)
- [ ] Offline message queue & unread badge on `CHAT` tab
- [ ] Offline cache for last map, pins, chat, and places + "Offline · last update ..." banner
- [ ] Clear cache on logout, leave circle, or member removal
- [ ] Web Push (VAPID) for iPhone/web PWA
- [ ] Supabase Edge Function for account deletion

### Phase 5: Mascot, Android APK & Real-Phone QA
- [ ] Generate and get owner approval for all 14 mascot poses in `public/mascot/*.webp`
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
