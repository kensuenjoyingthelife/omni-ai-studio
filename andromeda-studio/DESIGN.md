# DESIGN.md — Andromeda (4-Monitor CCTV Multi-Agent Engineering Studio)

## 1. Direction (`unslop` + `impeccable` Operate Mode)
- **Product**: Multi-agent 4-monitor CCTV command center for building, auditing, and previewing Websites, Enterprise System Applications, and Mobile Apps.
- **Character**: Precise, tactical, tactile.
- **World**: Broadcast mission-control instrument deck — calm graphite surfaces, 1px optical hairlines, high-contrast tabular readouts, zero decorative neon or emoji clutter.
- **Moments**:
  1. **CAM-01 Live Interactive Stage** featuring a real-time 60fps 3D spatial canvas, optical Liquid Glass surface card, tactile interactive controls, and live named agent cursors.
  2. **OmniRoute Per-Model Daily & Weekly Quota Telemetry** + **CAM-04 Automated DOM Customer POV Critic** measuring real pixel geometry and WCAG contrast.
- **Signature**: Tactical CCTV `CAM-01..04` corner reticles with live timecode, keycap shortcuts (`1`–`4`, `0`), and per-monitor Minimize-to-Dock / Full-Screen window controls.

## 2. Spacing & Grid Scale (Strict 4px Rhythm)
- Base unit: `4px` (`4, 8, 12, 16, 20, 24, 32px`).
- Outer viewport: Full-bleed fluid `100%` width (`minmax(0, 1fr)` grid tracks), zero dead left/right margin gaps, zero horizontal overflow across `360px–2560px` and `50%–200%` browser zoom.
- Nested border-radius rule: Panel `12px` -> Inner card `8px` -> Control/Keycap `6px`.

## 3. Typography & Hierarchy
- Sentence case across all UI labels, tabs, buttons, and table headers (except technical acronyms: `CAM-01`, `AST`, `API`, `DB`, `RBAC`, `OWASP`, `WCAG`).
- Minimum font size: `12px` (`0.75rem`), weights `400`, `500`, `600` only.
- All metrics, percentages, pixel deltas, token counts, and timestamps use `font-variant-numeric: tabular-nums`.
- Locked 6-role type scale enforced by Customer POV Critic:
  1. `Stage Title`: `18px–20px` (`font-semibold`, `leading-tight`)
  2. `Panel / Card Heading`: `14px` (`font-medium`)
  3. `Body & Control Text`: `13px–14px` (`font-normal`)
  4. `Description / Secondary`: `12px` (`text-[var(--muted-foreground)]`)
  5. `Input Placeholder`: `13px` (`text-[var(--placeholder)]`)
  6. `Telemetry / Code Mono`: `12px` (`font-mono tabular-nums`)

## 4. Color & Optical Contrast
- Uses semantic surface/ink tokens (`--background`, `--card`, `--sidebar`, `--border`, `--foreground`, `--muted-foreground`, `--primary`, `--success`, `--warning`, `--error`).
- WCAG AA minimum contrast: `>= 4.5:1` for all text, `>= 3.0:1` for active borders and UI controls, including translucent Liquid Glass surfaces.
- Zero purple/indigo AI gradients, zero gradient text, zero glowing shadows, zero pulsing decorative blobs.
