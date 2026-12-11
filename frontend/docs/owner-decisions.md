# Owner decisions

Every UI question put to the owner in a chat, with the answer (behaviour, deploy and process questions are not recorded here). Append-only: a reversed answer gets a new row that names the row it replaces. Rule: `.claude/skills/pagecraft/SKILL.md` › Owner questions are recorded.

| # | Date | Asked by | Question | Options (recommended marked ★) | Answer | Applied |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 2026-12-10 | frontend-36 | Web3 or web2 look for the rebuild? | web3; web2 | "well i need it web 3" | `docs/design-brief.md` look; token dossier |
| 2 | 2026-12-10 | frontend-36 | Icon set after the Tabler ban: Hugeicons Free or Pro ($99/yr)? | Hugeicons Free; Hugeicons Pro | Hugeicons Free ("not willing to pay"); Pro kept as the upgrade path | `docs/stack.md`; `eslint.config.ts` ICON_SET; `components.json` |
| 3 | 2026-12-10 | frontend-36 | Approve the token and font plan (dark default, aqua action, plum devnet marker, Archivo + Chivo Mono, 15px / 1.125 scale, 4px spacing) and the primitive set? | approve ★; change items | "approved" | `styles/tokens.css`, `styles/globals.css`, `lib/theme/*`, `components/ui/*` |
| 4 | 2026-12-10 | frontend-36 | Checkout layout at desktop width | token list main + sticky rail ★; bill and Pay left, list right | Token list main, sticky rail | frontend-57 (page composition), frontend-8a, frontend-de told |
| 5 | 2026-12-10 | frontend-36 | Alert component source | PanelUI alert ★; Hirael callout | PanelUI alert | `components/ui/alert*` (subagent building) |
| 6 | 2026-12-10 | frontend-36 | Receipt page title and link preview show the amount? | No amount ★; show the amount | No amount | frontend-de (receipt metadata, OG image) |
| 7 | 2026-12-10 | frontend-36 | Bill on the checkout: card or open ruled list? | Card ★; open ruled list | Card | frontend-de (bill section) |
| 8 | 2026-12-11 | frontend-83 | D2: tokens the wallet can't pay with | Plain "Can't pay with" list ★; greyed-out rows | Plain list | frontend-53 (excluded-token-list.tsx, already built that way) |
| 9 | 2026-12-11 | frontend-83 | D4: risky-confirm checkbox wording | "I understand this token is risky"; "I understand this token may not be worth its price" (no ★) | "I understand this token is risky" | frontend-53 (copy constant) |
| 10 | 2026-12-11 | frontend-83 | Approve Checkbox (PanelUI), Collapsible (Taut UI), pay-bar height and row height tokens? | Approve all ★; Checkbox only | Approve all | `components/ui/checkbox*`, `components/ui/collapsible*`, `styles/tokens.css` (`--sizes-pay-bar`, `--sizes-row`) |
