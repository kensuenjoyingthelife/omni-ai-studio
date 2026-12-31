# Andromeda Desktop App
Developed by **KHENT ANDREI G. TENCHAVEZ**

## Paano patakbuhin sa Windows PC / Laptop
1. Buksan ang terminal sa `andromeda-desktop/`:
   ```bash
   npm install
   npm start
   ```
   *(Puwede ring i-double-click ang `START_ANDROMEDA.bat`.)*
2. Puwede kang pumasok agad gamit ang **Continue in Local Mode** (kahit walang Supabase), o mag-connect sa Supabase project mo para sa sync ng PC at laptop.

## Paano gumawa ng Windows `.exe` Installer
```bash
cd andromeda-desktop
npm install
npm run dist:win
```
Lalabas ang installer sa `andromeda-desktop/release/Andromeda-Setup-0.1.0.exe`.
> **Paalala:** Unsigned ang installer, kaya magpapakita ng *"Windows protected your PC"* SmartScreen warning sa unang bukas — pindutin ang **More info → Run anyway**.
