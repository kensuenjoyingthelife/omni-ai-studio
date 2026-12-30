# Andromeda PC Collector (Phase 1)

1. Kopyahin ang `.env.example` bilang `.env` sa folder na ito (`andromeda-studio/collector/.env`).
2. Ilagay ang iyong **Supabase Service Role Key** sa `SUPABASE_SERVICE_ROLE_KEY` (huwag i-commit sa git — naka-`.gitignore` na ito).
3. Buksan ang terminal sa PC at patakbuhin:
   ```bash
   node andromeda-studio/collector/collector.mjs
   ```
4. Habang nakabukas ito at ang Antigravity IDE, bawat totoong file edit at command ay ia-upload sa Supabase `events` table (may offline queue + 15s heartbeat).
