# Source ledger

Two sheets that track where rejected work came from. A "source" is the place a thing came from: a component registry or site, a library or package, an icon or font set, a theme or palette.

## Rules

- **Waiting:** each time the owner rejects something, its source gets a row here, or its count goes up by one. Nothing is added or counted until the owner has been told what is going in and agreed.
- **Permanent ban:** a source moves here when its waiting count reaches 3, or straight away when the owner explicitly asks for it to be banned.
- A permanently banned source is never proposed, ranked or used again. Anything already built on it is listed for replacement, and nothing is removed until the replacement is approved.

## Waiting

| Source | Kind | Times rejected | What was rejected (date) |
| --- | --- | --- | --- |
| MingCute (`@mingcute/react`) | Icon set | 1 | Passed over as the Tabler replacement; owner: "mingqcute also out" (2026-12-04) |
| Remix Icon (`@remixicon/react`) | Icon set | 1 | Passed over as the Tabler replacement (2026-12-04) |
| Material Symbols | Icon set | 1 | Passed over as the Tabler replacement (2026-12-04) |
| dashboardblocks (`@dashboardblocks`) | Component registry | 2 | Traffic card: the area chart with big figure tabs and the daily bars with a peak label were both its `chart-panel` designs (2026-12-06); the `app-shell` sidebar, look and mechanics (2026-12-06) |
| shadcn blocks (`@shadcn` blocks only, not its primitives) | Component registry | 1 | `sidebar-09` (icon rail plus mail-style panel) passed over for the starter sidebar (2026-12-06) |
| hirael (`@hirael`) | Component registry | 1 | `app-shell-06` (drill-in sliding layers) passed over for the starter sidebar (2026-12-06) |
| coss (`@coss`) | Component registry | 1 | Button: passed over in the button rebuild, "they look the same" (2026-12-07). |
| hextaui (`@hextaui`) | Component registry | 1 | Button (feedback flow): passed over in the button rebuild (2026-12-07) |
| Bevel (`@bevel`, [bevel-ui.vercel.app](https://bevel-ui.vercel.app)) | Component registry | 1 | Button: the Key (keycap) button, struck by the owner in the button rebuild; Taut picked instead (2026-12-07) |

## Permanent ban

| Source | Kind | Why | Date | Still to replace |
| --- | --- | --- | --- | --- |
| neobrutal-ui (`@neobrutal-ui`, [neobrutal-ui.andongmin.com](https://neobrutal-ui.andongmin.com)) | Component registry | Owner asked for it explicitly ("ban neobrutal") after seeing its button and tabs in the button and range-control rebuilds | 2026-12-07 | Nothing; never landed |
| sunui (`@sunui`, [sunui.synvize.com](https://sunui.synvize.com)) | Component registry | Owner asked for it explicitly ("on sun also", after the keyline ban) after seeing its app shell | 2026-12-06 | Nothing; never landed |
| keyline-ui (`@keyline-ui`, [keyline-ui.dev](https://keyline-ui.dev)) | Component registry | Owner asked for it explicitly ("hard ban on keyline") after seeing its sidebar | 2026-12-06 | Nothing; never landed |
| Tabler Icons (`@tabler/icons-react`) | Icon set | Owner asked for it explicitly | 2026-12-04 | Nothing; the starter has no icons |
