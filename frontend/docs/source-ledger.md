# Source ledger

One sheet that tracks where rejected work came from. A "source" is the place a thing came from: a component registry or site, a library or package, an icon or font set, a theme or palette.

## Rules

- **Permanent ban:** a source is banned when the owner rejects work from it or asks for it to be banned. Nothing is added until the owner has been told what is going in and agreed. There is no waiting list (dropped 2026-12-12; everything on it was banned).
- A permanently banned source is never proposed, ranked or used again. Anything already built on it is listed for replacement, and nothing is removed until the replacement is approved.

## Permanent ban

| Source | Kind | Why | Date | Still to replace |
| --- | --- | --- | --- | --- |
| Mantine (`@mantine/*`, [mantine.dev](https://mantine.dev)) | Design system | Owner asked for it explicitly ("mantine"); it was a port source with its own primitives | 2026-12-12 | Nothing; never landed |
| blode (`@blode`, [blode.co/ui](https://blode.co/ui)) | Component registry | Owner asked for it explicitly ("blode", after the Park UI ban) | 2026-12-12 | Nothing; never landed |
| Park UI (`park-ui`, [park-ui.com](https://park-ui.com)) | Design system | Owner asked for it explicitly ("ban park"); it was a port source, built on Ark UI | 2026-12-12 | Nothing; never landed |
| MingCute (`@mingcute/react`; Iconify prefix `mingcute`) | Icon set | Was waiting 1: Passed over as the Tabler replacement; owner: "mingqcute also out" (2026-12-04). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| Remix Icon (`@remixicon/react`; Iconify prefix `ri`) | Icon set | Was waiting 1: Passed over as the Tabler replacement (2026-12-04). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| Material Symbols (Iconify prefix `material-symbols`) | Icon set | Was waiting 1: Passed over as the Tabler replacement (2026-12-04). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| dashboardblocks (`@dashboardblocks`) | Component registry | Was waiting 2: Traffic card: the area chart with big figure tabs and the daily bars with a peak label were both its `chart-panel` designs (2026-12-06); the `app-shell` sidebar, look and mechanics (2026-12-06). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| shadcn blocks (`@shadcn` blocks only, not its primitives) | Component registry | Was waiting 1: `sidebar-09` (icon rail plus mail-style panel) passed over for the starter sidebar (2026-12-06). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| hirael (`@hirael`) | Component registry | Was waiting 1: `app-shell-06` (drill-in sliding layers) passed over for the starter sidebar (2026-12-06). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| coss (`@coss`) | Component registry | Was waiting 1: Button: passed over in the button rebuild, "they look the same" (2026-12-07). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| hextaui (`@hextaui`) | Component registry | Was waiting 1: Button (feedback flow): passed over in the button rebuild (2026-12-07). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| Bevel (`@bevel`, [bevel-ui.vercel.app](https://bevel-ui.vercel.app)) | Component registry | Was waiting 1: Button: the Key (keycap) button, struck by the owner in the button rebuild; Taut picked instead (2026-12-07). Banned when the waiting list was dropped | 2026-12-12 | Nothing; never landed |
| neobrutal-ui (`@neobrutal-ui`, [neobrutal-ui.andongmin.com](https://neobrutal-ui.andongmin.com)) | Component registry | Owner asked for it explicitly ("ban neobrutal") after seeing its button and tabs in the button and range-control rebuilds | 2026-12-07 | Nothing; never landed |
| sunui (`@sunui`, [sunui.synvize.com](https://sunui.synvize.com)) | Component registry | Owner asked for it explicitly ("on sun also", after the keyline ban) after seeing its app shell | 2026-12-06 | Nothing; never landed |
| keyline-ui (`@keyline-ui`, [keyline-ui.dev](https://keyline-ui.dev)) | Component registry | Owner asked for it explicitly ("hard ban on keyline") after seeing its sidebar | 2026-12-06 | Nothing; never landed |
| Tabler Icons (`@tabler/icons-react`; Iconify prefix `tabler`) | Icon set | Owner asked for it explicitly | 2026-12-04 | Nothing; the starter has no icons |
