# Owner decisions

Every UI question put to the owner in a chat, with the answer (behaviour, deploy and process questions are not recorded here). Append-only: a reversed answer gets a new row that names the row it replaces. Rule: `.claude/skills/pagecraft/SKILL.md` › Owner questions are recorded.

| # | Date | Asked by | Question | Options (recommended marked ★) | Answer | Applied |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-12 | coordinator | Layer 1–2 token & typography direction | ★ 1. Mint Ledger (Cool Slate + Solana Mint-Teal, Space Grotesk / IBM Plex Sans / IBM Plex Mono, Dark primary) · 2. Cobalt Terminal (Pure Graphite + Electric Cobalt + Fuchsia devnet, Archivo / Public Sans / Chivo Mono, Light primary) · 3. Warm Carbon (Warm Stone + Chartreuse-Lime, Bricolage Grotesque / Plus Jakarta Sans / Source Code Pro, Dark primary) | 2 | `docs/design-brief.md`, `styles/tokens.css`, `styles/globals.css`, `app/layout.tsx` (Layer 1, 2, 14) |
| 2 | 2026-12-12 | owner | Keep the Layer 1–2 direction while the UI restarts from scratch? | ★ 1. Keep Cobalt Terminal · 2. Reverse it | 2: reverses #1; the UI restarts with no token or typography direction chosen | `docs/design-brief.md`, `styles/tokens.css`, `styles/globals.css`, `app/layout.tsx` reverted to the last commit |
