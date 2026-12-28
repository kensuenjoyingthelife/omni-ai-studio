# DESIGN.md — Andromeda v2 (Obsidian Monochrome Industrial Command System)

## 1. Pinned Visual DNA (Matched to User Reference: `bossrod.games` Editorial Industrial UI)
- **Color Architecture (Pure High-Contrast Obsidian & Stark White)**:
  - Ground / Canvas: `#09090B` (Pure Obsidian Black — zero blue/purple tint)
  - Elevated Panel / Monitor Surface: `#101012` (Matte Carbon)
  - Active Row / Subtle Surface: `#16161A`
  - Hairline Dividers & Borders: `1px solid #242429` (Hover border: `#52525B`)
  - Primary Display & Action Ink: `#FFFFFF` (Stark White)
  - Body Copy Ink: `#A1A1AA` (Cool Silver — WCAG AA `7.9:1` on `#09090B`)
  - Spec Key / Kicker Ink: `#71717A` (Muted Ash — WCAG AA `4.6:1` on `#09090B`)
  - Status Dots Only (Minimalist): `#22C55E` (Pass), `#F59E0B` (Warn >=75%), `#EF4444` (Critic Reject / >=85%)

## 2. Typography System
- **Display Headings (`ANDROMEDA`, Lobby Hero, Stage Titles)**:
  - Heavy Condensed Industrial Display (`'Impact', 'Haettenschweiler', 'Arial Narrow Bold', system-ui, sans-serif`), `uppercase`, tight tracking (`0.02em`), line-height `0.95`, `#FFFFFF`.
- **Kicker Badges & Spec Table Keys (`NEW`, `LIVE`, `GENRE`, `LAYER`, `CAM-01`)**:
  - Technical Monospace / Grotesque (`ui-monospace, 'SFMono-Regular', 'JetBrains Mono', monospace`), `uppercase`, wide tracking (`0.16em`), `12px`.
  - Solid Kicker Badge: `background: #FFFFFF; color: #09090B; padding: 2px 8px; border-radius: 2px; font-weight: 700;`.
- **Body Copy & Spec Values**:
  - Clean Geometric Sans (`'Inter', -apple-system, BlinkMacSystemFont, sans-serif`), `13px–14px`, line-height `1.55`, `font-variant-numeric: tabular-nums`.

## 3. Button & Spec-Row Architecture
- **Corner Radius**: Sharp architectural `2px` (`rounded-[2px]`) across all buttons, badges, inputs, and monitor frames.
- **Primary CTA Button (`LAUNCH 4-CAM ↗`, `RUN BUILD ↗`)**:
  - Solid `#FFFFFF` fill, `#09090B` text, `min-height: 44px`, `uppercase`, `letter-spacing: 0.16em`, `font-size: 12px`, `font-weight: 600`, paired with crisp directional glyph (`↗`, `→`, `▶`, `↓`).
- **Secondary / Ghost Button (`STUDIO LOBBY ↓`, `DOM AUDIT ▶`, `DETAILS →`)**:
  - `#09090B` or `#101012` fill, `1px solid #2A2A30` (`hover:border-[#FFFFFF]`), `#FFFFFF` text, `min-height: 44px`, `uppercase`, `letter-spacing: 0.16em`.
- **Spec-List Rows**:
  - Full-bleed horizontal `1px` top/bottom hairlines (`border-b border-[#222226]`), fixed left-column tracked key (`120px–140px`, `#71717A`) + right-column crisp `#FAFAFA` value.
