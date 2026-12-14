# Resource directory

A tagged snapshot of the Resources section of [stealth.pm](https://www.stealth.pm): outside sites in nine subgroups, each split into topics. Every skill that sources anything reads its part of this file; it widens a sweep and never sets the order. Stealth UI's own components are not part of it and stay out of every source map.

- **Refresh:** `pnpm resources` re-reads the site and rewrites this file; `pnpm resources --check` fails when the site has changed. Never edit the tables by hand: tags live in `tools/resource-directory/overrides.json` (per site), `additions.json` (sources stealth.pm does not list) and `topics.ts` (per topic).
- **Layers:** the pagecraft layers a source covers, by number, plus `micro` (a micro-interaction on a control), `effect` (a decorative effect), `check` (a tool that tunes or verifies values: contrast, easing, SVG and images; never a source), `inspo` (a real product to learn structure, flow and states from; never a source and never its look) and `tool` (an app to design, generate, prototype or plan in; not a source, used when a need calls for it). A tag says where a source is known to have parts, not a limit: any code source (kind `registry`, `library` or `design system`) can supply any component layer, so the `ui-sources` agent sweeps every code source tagged with a layer from 3 to 12, `micro` or `effect` for each component need, and packages, authoring apps and asset sources only for their own tags, in shuffled order; no row outranks another.
- **Kind:** registry (a shadcn registry ui-sources can read), library (components without a registry), package (installed through stackcraft), design system (brings its own primitives), reference (to study, never to copy), authoring app, web tool, asset source, reading, service, agent tooling, desktop app.
- **Status:** `new` means nobody has vetted it yet. Every site is vetted like any other source before it is used; banned and lint-banned sources are left out of this file; `docs/source-ledger.md` and `eslint.config.ts` keep the record.

## [Components](https://www.stealth.pm/components) (50)

### Headless primitives

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Base UI](https://base-ui.com) | package | in use: the primitive base | pagecraft (ui-sources), stackcraft | Unstyled components from the Radix, Floating UI and MUI teams. |
| [Headless UI](https://headlessui.com) | package | out: unstyled, Base UI covers it | pagecraft (ui-sources), stackcraft | Small set of unstyled components built for Tailwind. |
| [Floating UI](https://floating-ui.com) | package | new | pagecraft (ui-sources), stackcraft; layers 3 | Positioning engine for tooltips, popovers and menus. |
| [cmdk](https://cmdk.paco.me) | package | new | pagecraft (ui-sources), stackcraft; layers 3, 12 | Fast, composable command menu for React. |
| [Vaul](https://vaul.emilkowal.ski) | package | new | pagecraft (ui-sources), stackcraft; layers 3 | Drawer with native-feeling drag and snap points. |
| [Sonner](https://sonner.emilkowal.ski) | package | new | pagecraft (ui-sources), stackcraft; layers 3, 8 | Opinionated toasts with stacking and swipe to dismiss. |

### Component libraries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com) | registry | vetted 2026-12-11: base-vega items are Base UI; MIT; the fallback; allowed for its primitives; only its blocks are on the ledger (2026-12-12) | pagecraft (ui-sources); layers 3, 12 | Components you copy into your repo and own. |
| [21st.dev](https://21st.dev) | registry | vetted 2026-12-11: base depends on the author, read each item's code with the API key; free 2 copies a day, Builder $6/mo | pagecraft (ui-sources); layers micro, effect | Community registry of shadcn-style components, installable by command. |
| [HeroUI](https://www.heroui.com) | design system | new: built on React Aria, port to Base UI on land | pagecraft (ui-sources); layers 3, 5-8 | Themeable React library with polished defaults. |
| [Chakra UI](https://chakra-ui.com) | design system | new: own primitives, port to Base UI on land | pagecraft (ui-sources); layers 3 | Accessible, prop-driven components with theming. |
| [Tailwind Plus](https://tailwindcss.com/plus) | library | vetted 2026-12-11: paid, price unread; React code thought to use Headless UI (out), unverified | pagecraft (ui-sources); layers 9, 11, 12 | Official Tailwind components, templates and blocks. |
| [Tremor](https://www.tremor.so) | library | vetted 2026-12-11: no registry; repo last push 2025-10; base unverified; Apache-2.0 | pagecraft (ui-sources); layers 6, 10 | Dashboard components and charts on Tailwind. |
| [Bencho](https://bencho.dev) | registry | vetted 2026-12-11: no primitives; registry at /r/registry.json, not in the index; licence unknown | pagecraft (ui-sources); layers 5-8, 9 | Interactive UI blocks you can tweak in place before taking the code. |
| [devl.dev](https://devl.dev) | registry | vetted 2026-12-11: registry @devl; 8 Base UI items, pulls coss primitives by URL (allowed; the coss parts it pulls are replaced with ours, since coss is on the ledger); licence unknown | pagecraft (ui-sources); layers 5-8, 9, micro, effect | Two years of UI experiments, 159 components on the shadcn registry. |
| [Shoogle](https://shoogle.dev) | web tool | tool: searches across shadcn registries; ui-sources already reads the full shadcn index directly, so it is not swept (checked 2026-12-12) | pagecraft (ui-sources); layers tool | Search components and blocks across every shadcn registry at once. |
| [crd-ui](https://crd-ui.juanda.co) | registry | vetted 2026-12-11: registry @crd-ui; one item, the payment-card field; licence unknown | pagecraft (ui-sources); layers 5 | Payment card field with live brand detection and a 3D flip. |

### Micro-interactions

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [interior.dev](https://www.interior.dev) | registry | vetted 2026-12-11: no primitives; MIT | pagecraft (ui-sources); layers micro | React micro-interactions tuned frame by frame. |
| [React Bits](https://www.reactbits.dev) | registry | vetted 2026-12-11: no primitives; MIT plus Commons Clause; always the TS and Tailwind variant | pagecraft (ui-sources); layers effect | Animated text, backgrounds and components with prop playgrounds. |
| [React Bits Pro](https://pro.reactbits.dev) | registry | paid tier of React Bits; not vetted | pagecraft (ui-sources); layers effect, 9 | Paid React Bits tier: marketing and app blocks, templates, and an agent kit that installs them. |
| [Motion Primitives](https://motion-primitives.com) | registry | vetted 2026-12-11: no primitives (one item mentions react-aria: check it); MIT | pagecraft (ui-sources); layers micro, effect | Copy-paste Motion components: text effects, morphing dialogs. |
| [Fancy Components](https://www.fancycomponents.dev) | registry | vetted 2026-12-11: no primitives; MIT | pagecraft (ui-sources); layers micro, effect | Playful, experimental React components with motion. |
| [Cult UI](https://www.cult-ui.com) | registry | vetted 2026-12-11: mixed: 15 Base UI, 18 Radix items (ported to Base UI on land); MIT | pagecraft (ui-sources); layers 3, micro, effect | Distinctive shadcn-compatible components with texture. |
| [Magic UI](https://magicui.design) | registry | vetted 2026-12-11: bento-grid is Radix (ported to Base UI on land), the rest use no primitives; MIT | pagecraft (ui-sources); layers effect, 9 | Animated components for landing pages. |
| [Aceternity UI](https://ui.aceternity.com) | registry | vetted 2026-12-11: degraded 80.9; 5 Radix items; most items paywalled; proprietary, $169 a year or $199 lifetime; pulls Tabler icons, swap to the chosen set; no reduced motion on its scroll items | pagecraft (ui-sources); layers effect, 9 | Showy Tailwind and Motion effects for heroes. |
| [Cursify](https://cursify.vercel.app) | library | down: cursify.vercel.app returns 402, deployment disabled (checked 2026-12-12); repo has no licence | pagecraft (ui-sources) | Custom cursor effects as drop-in React components. |
| [NumberFlow](https://number-flow.barvian.me) | package | vetted 2026-12-11: a package: goes through stackcraft; MIT | pagecraft (ui-sources); layers micro | Animated number transitions with correct digit rolling. |
| [Animata](https://animata.design) | library | vetted 2026-12-11: no registry; MIT | pagecraft (ui-sources); layers micro, effect | Hand-crafted interaction and animation snippets. |
| [Kokonut UI](https://kokonutui.com) | registry | vetted 2026-12-11: 3 Base UI items, the rest use no primitives; MIT; Pro $119 lifetime | pagecraft (ui-sources); layers micro, effect, 9, 5-8 | Modern components with subtle motion. |
| [Framer University Resources](https://framer.university/resources) | reference | Framer-only components, overrides and effects: recreate pixel for pixel on our primitives on land (checked 2026-12-12) | pagecraft (ui-sources); layers micro, effect | Free Framer components, effects and templates. |
| [Rare UI](https://www.rareui.com) | library | vetted 2026-12-11: unreachable (429) on two tries; not checked | pagecraft (ui-sources); layers micro, effect | Animated React components, one file each, installed with the shadcn CLI. |
| [Transitions.dev](https://transitions.dev) | library | vetted 2026-12-11: licence unknown; not checked | pagecraft (ui-sources); layers micro | The handful of transitions web apps actually need, ready to paste in. |
| [morphicons](https://www.morphicons.com) | library | vetted 2026-12-11: icon motion; MIT per site; not checked | pagecraft (ui-sources); layers 4, micro | Morph any SVG icon into another with spring physics. |
| [Calligraph](https://calligraph.raphaelsalaja.com) | package | vetted 2026-12-11: a package: goes through stackcraft; MIT | pagecraft (ui-sources); layers micro | Fluid text transitions built on Motion. |
| [Torph](https://torph.lochie.me) | package | vetted 2026-12-11: a package: goes through stackcraft; MIT | pagecraft (ui-sources); layers micro, effect | Animated text component with no dependencies. |

### Agent interfaces

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Beautiful UI](https://www.beautifului.dev) | registry | vetted 2026-12-11: no primitives; registry at /r/registry.json, not in the index; MIT | pagecraft (ui-sources); layers 5-8 | Primitives for agent products: traces, tool chips, approvals. |
| [AI Elements](https://ai-sdk.dev/elements) | registry | vetted 2026-12-11: degraded 86.1; pulls shadcn names and its own items by URL; licence file not standard | pagecraft (ui-sources); layers 5-8, 10 | Vercel's components for chat, reasoning and sources. |
| [assistant-ui](https://www.assistant-ui.com) | registry | vetted 2026-12-11: 2 Base UI, 9 Radix items (ported to Base UI on land); MIT | pagecraft (ui-sources); layers 5-8, 10 | Composable React primitives for chat interfaces. |
| [prompt-kit](https://www.prompt-kit.com) | registry | vetted 2026-12-11: pulls shadcn primitives; MIT | pagecraft (ui-sources); layers 5-8 | Prompt inputs, message lists and markdown blocks. |
| [CopilotKit](https://www.copilotkit.ai) | package | vetted 2026-12-11: a runtime framework: goes through stackcraft; MIT | pagecraft (ui-sources); layers 10 | In-app copilots and generative UI wired to app state. |
| [AICSS](https://aicss.dev) | library | vetted 2026-12-11: paid, Personal $89 one-time; not checked | pagecraft (ui-sources); layers 5-8 | Thinking states, tool calls and citations for agent chat, in React, Vue and Svelte. |
| [Thinking orbs](https://orbs.jakubantalik.com) | library | moved to libraries.dev/orbs (checked 2026-12-12); npm package thinking-orbs unchanged; licence unknown | pagecraft (ui-sources); layers micro, effect | Dotted thought-orbs for the wait between prompt and answer. |
| [Dot Matrix](https://dotmatrix.zzzzshawn.cloud) | registry | vetted 2026-12-11: registry @dotmatrix; no primitives; licence unverified | pagecraft (ui-sources); layers micro, 6 | Dot-matrix loaders you install from the shadcn registry and own. |

### Charts, tables & canvases

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [TanStack Table](https://tanstack.com/table) | package | new | pagecraft (ui-sources), stackcraft; layers 5-8, 10 | Headless table logic: sorting, grouping, virtualisation. |
| [React Flow](https://reactflow.dev) | package | new: a node editor on a console (10), or a read-only diagram in a section (9), weighed against plain SVG | pagecraft (ui-sources), stackcraft; layers 9, 10 | Node-based editors and diagrams in React. |
| [visx](https://airbnb.io/visx) | package | new | pagecraft (ui-sources), stackcraft; layers 6, 10 | Low-level visualization primitives built on D3. |
| [Recharts](https://recharts.org) | package | new | pagecraft (ui-sources), stackcraft; layers 6, 10 | Declarative charts with sensible defaults. |
| [Embla Carousel](https://www.embla-carousel.com) | package | new | pagecraft (ui-sources), stackcraft; layers 9 | Lightweight carousel with precise swiping. |
| [Sandpack](https://sandpack.codesandbox.io) | package | new | pagecraft (ui-sources), stackcraft; layers 9 | Live, editable code playgrounds for docs. |
| [Liveline](https://github.com/benjitaylor/liveline) | package | new | pagecraft (ui-sources), stackcraft; layers 6, 10 | Real-time line chart for React that stays smooth under a live feed. |
| [dither-kit](https://www.tripwire.sh/dither-kit) | registry | vetted 2026-12-11: registry at tripwire.sh/r/registry.json (the /dither-kit/r/ path 404s); no primitives; licence unknown | pagecraft (ui-sources), stackcraft; layers 6, 10 | Dithered charts with a Recharts-style children-as-config API. |

## [Look](https://www.stealth.pm/look) (34)

### Web galleries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Recent](https://recent.design) | reference | new | pagecraft (ui-sources); layers inspo | Motion-heavy web design, recorded as video so you see the interaction, not a still. |
| [Minimal Gallery](https://minimal.gallery) | reference | new | pagecraft (ui-sources); layers inspo | Sites that do more with less: whitespace, type and one idea. |
| [SiteInspire](https://www.siteinspire.com) | reference | new | pagecraft (ui-sources); layers inspo | Long-running, hand-picked showcase of restrained, typographic sites. |
| [Httpster](https://httpster.net) | reference | new | pagecraft (ui-sources); layers inspo | Opinionated picks of sites with a point of view. |
| [loadmo.re](https://loadmo.re) | reference | new | pagecraft (ui-sources); layers inspo | Archive of unusual mobile websites and mobile-first experiments. |
| [Inspora](https://inspora.design) | reference | new | pagecraft (ui-sources); layers inspo | Design inspiration refreshed hourly across web, branding, product, motion and print. |
| [Curated Design](https://www.curated.design) | reference | new | pagecraft (ui-sources); layers inspo | Web design filtered by style and category. |
| [Land-book](https://land-book.com) | reference | new | pagecraft (ui-sources); layers inspo | Landing pages sorted by industry, style and color. |
| [Lapa Ninja](https://www.lapa.ninja) | reference | new | pagecraft (ui-sources); layers inspo | Large landing page archive with a free design book section. |
| [Saaspo](https://saaspo.com) | reference | new | pagecraft (ui-sources); layers inspo | Software landing pages, tagged by section and layout. |
| [SaaS Landing Page](https://saaslandingpage.com) | reference | new | pagecraft (ui-sources); layers inspo | Marketing pages split into hero, pricing and proof sections. |
| [SEESAW](https://www.seesaw.website) | reference | new | pagecraft (ui-sources); layers inspo | Inspiration sorted by page section rather than whole site. |
| [Supahero](https://www.supahero.io) | reference | new | pagecraft (ui-sources); layers inspo | Nothing but hero sections, for when the first screen is the problem. |
| [One Page Love](https://onepagelove.com) | reference | new | pagecraft (ui-sources); layers inspo | Single-page sites and portfolios, curated since 2008. |
| [Dark Mode Design](https://www.darkmodedesign.com) | reference | new | pagecraft (ui-sources); layers inspo | Sites built dark-first, for when dark has to feel intentional. |
| [Layers](https://layers.to) | reference | new | pagecraft (ui-sources); layers inspo | Community where designers post work in progress and finished pieces. |
| [Awwwards](https://www.awwwards.com) | reference | new | pagecraft (ui-sources); layers inspo | Juried awards for experimental web work. Read it for technique. |

### App & flow libraries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Mobbin](https://mobbin.com) | reference | connector available in Claude sessions | pagecraft (ui-sources); layers inspo | Full flows from shipping iOS, Android and web apps, searchable by pattern. |
| [Refero](https://refero.design) | reference | new | pagecraft (ui-sources); layers inspo | Product UI reference with deep filtering by component and page type. |
| [Page Flows](https://pageflows.com) | reference | new | pagecraft (ui-sources); layers inspo | Recorded journeys: onboarding, checkout, upgrade prompts, empty states. |
| [Screenlane](https://screenlane.com) | reference | new | pagecraft (ui-sources); layers inspo | Mobile and web screens tagged by pattern, sent weekly. |

### Interaction references

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [60fps](https://60fps.design) | reference | new | pagecraft (ui-sources); layers inspo | Screen recordings of app interactions that move well. |
| [Design Spells](https://www.designspells.com) | reference | new | pagecraft (ui-sources); layers inspo | Small details in software that feel like magic, broken down. |

### Game & HUD UI

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Game UI Database](https://www.gameuidatabase.com) | reference | new: HUD and dense-screen references for consoles | pagecraft (ui-sources); layers inspo | Thousands of game screens, filterable by screen type and genre. |
| [HUDS+GUIS](https://www.hudsandguis.com) | reference | new: HUD and dense-screen references for consoles | pagecraft (ui-sources); layers inspo | Fictional and film interfaces: HUDs, FUI and sci-fi screens. |
| [Interface In Game](https://interfaceingame.com) | reference | new: HUD and dense-screen references for consoles | pagecraft (ui-sources); layers inspo | Game interfaces collected by game and element, with video. |

### Brand & visual systems

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Rebrand](https://www.rebrand.gallery) | reference | new | pagecraft (ui-sources) layer 4; layers inspo | Before-and-after identity refreshes from studios worldwide. |
| [SearchSystem](https://searchsystem.co) | reference | new | pagecraft (ui-sources) layer 4; layers inspo | Long-running archive of graphic design and visual systems. |

### Moodboards & visual search

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Cosmos](https://www.cosmos.so) | reference | new | pagecraft (ui-sources); layers inspo | Visual bookmarking with clean clustering. |
| [Same Energy](https://same.energy) | reference | new | pagecraft (ui-sources); layers inspo | Search images by vibe instead of keywords. |
| [SOOT Spiral](https://spiral.soot.com/spiral) | reference | new | pagecraft (ui-sources); layers inspo | Endless visual exploration from SOOT, one image leading to the next. |
| [Savee](https://savee.it) | reference | new | pagecraft (ui-sources); layers inspo | Moodboards with a strong editorial and brand-design community. |
| [Pinterest](https://pinterest.com) | reference | new | pagecraft (ui-sources); layers inspo | The widest net for visual reference, if you filter hard. |
| [Dribbble](https://dribbble.com) | reference | new | pagecraft (ui-sources); layers inspo | Shots from independent designers. A sketchbook, not a spec. |

## [Design](https://www.stealth.pm/design) (39)

### Interface canvases

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Figma](https://www.figma.com) | authoring app | new: Community blocked to agents, 403 by curl and headless (checked 2026-12-12); listed as a link for the owner to open | pagecraft (ui-sources); layers inspo | The default for interface design, prototyping and handoff. |
| [Framer](https://www.framer.com) | authoring app | new: Marketplace templates read headless (checked 2026-12-12); code not fetchable, recreate pixel for pixel on land | pagecraft (ui-sources); layers inspo | Design and publish sites with real components and motion. |
| [Paper](https://paper.design) | authoring app | tool: design canvas; its community page is only social links (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Design canvas that works in real HTML and CSS. |
| [Stitch](https://stitch.withgoogle.com) | authoring app | tool: generates UI from a prompt (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Google Labs tool that turns prompts and sketches into UI and code. |
| [pen.dev](https://pen.dev) | authoring app | tool: agent design canvas that lands in code (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Agentic design canvas: import any app, design with models on it, export HTML back to code. |
| [Penpot](https://penpot.app) | authoring app | new: libraries and templates gallery read by URL (checked 2026-12-12) | pagecraft (ui-sources); layers inspo | Open-source design tool built on web standards. |
| [Origami Studio](https://origami.design) | authoring app | tool: interaction prototyping (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Meta's tool for high-fidelity interaction prototypes. |
| [Webflow](https://webflow.com) | authoring app | new: Made in Webflow gallery read by URL (checked 2026-12-12); code not fetchable, recreate pixel for pixel on land | pagecraft (ui-sources); layers inspo | Visual development with a real CMS and interactions. |

### Motion design

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Rive](https://rive.app) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Interactive, state-machine vector animation with tiny runtimes. |
| [Jitter](https://jitter.video) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Motion design for UI, exported as video or Lottie. |
| [Cavalry](https://cavalry.scenegroup.co) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Procedural 2D animation for data, type and generative motion. |
| [Lottie Creator](https://lottiefiles.com/lottie-creator) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Browser-based editor for making and tweaking Lottie files. |
| [Lottielab](https://www.lottielab.com) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Animate in the browser and export Lottie for product UI. |
| [Theatre.js](https://www.theatrejs.com) | authoring app | new | pagecraft (ui-sources); layers micro, effect | Visual timeline editor for code-driven animation. |

### 3D & spatial

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Spline](https://spline.design) | authoring app | new | pagecraft (ui-sources); layers effect | Collaborative 3D design in the browser with web export. |
| [Blender](https://www.blender.org) | authoring app | tool: models and renders for a 3D effect, used when a need calls for it | pagecraft (ui-sources); layers tool | Open-source 3D suite for modeling, rendering and animation. |
| [Houdini](https://www.sidefx.com) | authoring app | new | pagecraft (ui-sources); layers effect | Procedural 3D and VFX. Steep, and unmatched for simulation. |
| [Womp](https://womp.com) | authoring app | new | pagecraft (ui-sources); layers effect | Friendly browser 3D modeling built on soft, blobby shapes. |
| [Bezi](https://www.bezi.com) | authoring app | new | pagecraft (ui-sources); layers effect | AI assistant inside the Unity Editor for code, shaders and debugging. |

### Scanning & splats

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Luma AI](https://lumalabs.ai/interactive-scenes) | authoring app | new | pagecraft (ui-sources); layers effect | Turn phone video into interactive 3D scenes. |
| [Polycam](https://poly.cam) | authoring app | new | pagecraft (ui-sources); layers effect | Photogrammetry, LiDAR and splat capture on phone or web. |
| [KIRI Engine](https://www.kiriengine.app) | authoring app | new | pagecraft (ui-sources); layers effect | 3D scanning app with photogrammetry and Gaussian splatting. |
| [RealityScan](https://www.unrealengine.com/en-US/realityscan) | authoring app | new | pagecraft (ui-sources); layers effect | Epic's free app for turning photos into 3D models. |
| [SuperSplat](https://superspl.at/editor) | authoring app | new | pagecraft (ui-sources); layers effect | Open-source browser editor for cleaning and publishing splats. |
| [Depthkit](https://www.depthkit.tv) | authoring app | new | pagecraft (ui-sources); layers effect | Volumetric video capture for people and performances. |

### Node & generative

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [TouchDesigner](https://derivative.ca) | authoring app | new | pagecraft (ui-sources); layers effect | Node-based real-time visuals for installations and live shows. |
| [cables.gl](https://cables.gl) | authoring app | new | pagecraft (ui-sources); layers effect | Browser-based node editor for WebGL, exportable to the web. |
| [Nodes](https://nodes.io) | authoring app | new | pagecraft (ui-sources); layers effect | Visual programming that composes reusable code blocks into programs. |
| [Bitspace](https://bitspace.sh) | authoring app | new | pagecraft (ui-sources); layers effect | Node-based creative canvas for generative experiments. |

### Digital fashion

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [CLO](https://www.clo3d.com) | authoring app | tool: 3D garment design (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Industry-standard 3D garment design and fitting. |
| [Marvelous Designer](https://www.marvelousdesigner.com) | authoring app | tool: 3D garment design (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Cloth simulation for characters, games and film. |
| [Style3D](https://www.linctex.com) | authoring app | tool: 3D garment design (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | 3D fashion design and digital sampling platform. |

### Whiteboards

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [tldraw](https://www.tldraw.com) | package | new: also the React package tldraw for an embedded whiteboard (checked 2026-12-12); goes through stackcraft | pagecraft (ui-sources); layers 10 | Infinite canvas, and an SDK for building your own. |
| [Excalidraw](https://excalidraw.com) | package | new: also the React package @excalidraw/excalidraw for an embedded whiteboard (checked 2026-12-12); goes through stackcraft | pagecraft (ui-sources); layers 10 | Hand-drawn diagrams with encrypted sharing. |
| [FigJam](https://www.figma.com/figjam) | authoring app | tool: whiteboard for planning (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Figma's whiteboard for workshops and flows. |
| [Muse](https://museapp.com) | authoring app | tool: whiteboard for planning (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Spatial canvas for thinking with notes, PDFs and images. |
| [Whimsical](https://whimsical.com) | authoring app | tool: diagrams and flows (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Fast flowcharts, wireframes and mind maps. |
| [Eraser](https://www.eraser.io) | authoring app | tool: diagrams and docs (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Diagrams as code for architecture docs. |
| [Miro](https://miro.com) | authoring app | tool: whiteboard for planning (checked 2026-12-12); not a source, used when a need calls for it | pagecraft (ui-sources); layers tool | Large collaborative canvas with templates. |

## [Build](https://www.stealth.pm/build) (67)

### Frameworks & runtimes

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [React](https://react.dev) | package | in use | stackcraft | The component model most of this list assumes. |
| [Next.js](https://nextjs.org) | package | in use | stackcraft | React framework with server rendering, routing and metadata. |
| [Astro](https://astro.build) | package | new | stackcraft | Content-first framework that ships zero JS by default. |
| [Vite](https://vite.dev) | package | new | stackcraft | Fast dev server and build tool for any front end. |
| [Svelte](https://svelte.dev) | package | new | stackcraft | Compiler-first framework with built-in transitions. |
| [Tailwind CSS](https://tailwindcss.com) | package | in use | stackcraft | Utility-first CSS with a token-driven theme. |
| [Bun](https://bun.sh) | package | new | stackcraft | JavaScript runtime, bundler and package manager in one. |
| [Storybook](https://storybook.js.org) | package | new | stackcraft | Build and test components in isolation. |
| [Biome](https://biomejs.dev) | package | new | stackcraft | One fast tool for formatting and linting. |
| [Turborepo](https://turborepo.com) | package | new | stackcraft | Monorepo builds with remote caching. |

### Editors & terminals

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Zed](https://zed.dev) | desktop app | new | stackcraft | Fast, multiplayer editor with agent editing built in. |
| [VS Code](https://code.visualstudio.com) | desktop app | in use | stackcraft | The editor most extensions and agents target first. |
| [Ghostty](https://ghostty.org) | desktop app | new | stackcraft | Native, GPU-accelerated terminal. |
| [Warp](https://www.warp.dev) | desktop app | new | stackcraft | Terminal with blocks, search and built-in agents. |

### Coding agents

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Claude Code](https://www.claude.com/product/claude-code) | agent tooling | in use | stackcraft | Agentic coding from the terminal, IDE or browser. |
| [Cursor](https://cursor.com) | agent tooling | new | stackcraft | AI editor with codebase-aware completions and agents. |
| [OpenAI Codex](https://openai.com/codex) | agent tooling | new | stackcraft | OpenAI's coding agent for the terminal, IDE and cloud. |
| [Gemini CLI](https://github.com/google-gemini/gemini-cli) | agent tooling | new | stackcraft | Google's open-source coding agent for the terminal. |
| [GitHub Copilot](https://github.com/features/copilot) | agent tooling | new | stackcraft | Completions, chat and a cloud coding agent across GitHub and your editor. |
| [Amp](https://ampcode.com) | agent tooling | new | stackcraft | Sourcegraph's coding agent for the terminal and editor. |
| [OpenCode](https://opencode.ai) | agent tooling | new | stackcraft | Open-source terminal coding agent that works with any model. |
| [Aider](https://aider.chat) | agent tooling | new | stackcraft | Pair programming in the terminal, committing as it goes. |
| [Cline](https://cline.bot) | agent tooling | new | stackcraft | Open-source coding agent that runs in your editor. |
| [Devin](https://devin.ai) | agent tooling | new | stackcraft | Cognition's autonomous engineer that takes tickets and opens PRs. |
| [Jules](https://jules.google) | agent tooling | new | stackcraft | Google's async coding agent that works on your repo in the cloud. |
| [Factory](https://factory.ai) | agent tooling | new | stackcraft | Droids that take on coding, review and migration work across your stack. |
| [Windsurf](https://windsurf.com) | agent tooling | new | stackcraft | AI editor with a collaborative agent mode. |
| [v0](https://v0.app) | agent tooling | new | stackcraft | Generate React and Tailwind UI from prompts and screenshots. |
| [Lovable](https://lovable.dev) | agent tooling | new | stackcraft | Describe an app and get a working full-stack build. |
| [Bolt](https://bolt.new) | agent tooling | new | stackcraft | Prompt, run and deploy full-stack apps in the browser. |
| [Replit](https://replit.com) | agent tooling | new | stackcraft | Browser IDE with an agent that builds and hosts apps. |

### MCP & agent context

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Model Context Protocol](https://modelcontextprotocol.io) | agent tooling | new | stackcraft | The open spec for connecting agents to tools and data. |
| [skills.sh](https://skills.sh) | agent tooling | new | stackcraft | Directory and leaderboard of reusable agent skills. |
| [Smithery](https://smithery.ai) | agent tooling | new | stackcraft | Registry for finding and installing MCP servers. |
| [Context7](https://context7.com) | agent tooling | in use | stackcraft | Up-to-date library docs served to coding agents. |
| [Playwright MCP](https://github.com/microsoft/playwright-mcp) | agent tooling | not allowed: no MCP browser server (global rule) | stackcraft | Lets an agent drive a real browser through accessibility snapshots. |
| [AGENTS.md](https://agents.md) | agent tooling | new | stackcraft | A README convention that tells coding agents how a repo works. |
| [Impeccable](https://impeccable.style) | agent tooling | new | stackcraft | One skill and twenty commands that hold an agent to a design floor. |
| [Taste Skill](https://www.tasteskill.dev) | agent tooling | new | stackcraft | Skill files that stop coding agents shipping generic frontends. |
| [UI Skills](https://www.ui-skills.com) | agent tooling | new | stackcraft | Skills for polishing an interface an agent built. |
| [emilkowalski/skills](https://github.com/emilkowalski/skills) | agent tooling | new | stackcraft | Emil Kowalski's design-engineering skills for agents. |
| [jakubkrehel/skills](https://github.com/jakubkrehel/skills) | agent tooling | new | stackcraft | Agent skills for animation, typography, layout and color. |

### Animation engines

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [GSAP](https://gsap.com) | package | new: page scroll only (ScrollTrigger, a scene that changes on scroll), never on app screens | pagecraft (ui-sources), stackcraft; layers 11, effect | Timelines with ScrollTrigger, SplitText and Flip. All plugins free. |
| [Motion](https://motion.dev) | package | new | pagecraft (ui-sources), stackcraft; layers micro, 3, 7-8, 11 | Springs, layout animation and presence for React and vanilla JS. |
| [Lenis](https://lenis.darkroom.engineering) | package | new: page scroll only, paired with GSAP; never on app screens | pagecraft (ui-sources), stackcraft; layers 11 | Smooth scroll that keeps native behavior and syncs with GSAP. |
| [React Spring](https://www.react-spring.dev) | package | new | pagecraft (ui-sources), stackcraft; layers micro | Physics-based animation hooks. |
| [Anime.js](https://animejs.com) | package | new | pagecraft (ui-sources), stackcraft; layers micro | Lightweight animation engine with a timeline API. |
| [AutoAnimate](https://auto-animate.formkit.com) | package | new | pagecraft (ui-sources), stackcraft; layers 7-8 | One line to animate list additions, removals and moves. |
| [Lottie](https://airbnb.io/lottie) | package | new | pagecraft (ui-sources), stackcraft; layers effect | Play After Effects and Lottie animations natively. |

### WebGL & shaders

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Three.js](https://threejs.org) | package | new: a 3D object or scene in a section (pagecraft 3d.md); a page told through 3D when the owner chooses it (pagecraft, 3D is the owner's call) | pagecraft (ui-sources), stackcraft; layers effect | The standard 3D library for the web. |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | package | new: a 3D object or scene in a section (pagecraft 3d.md); a page told through 3D when the owner chooses it (pagecraft, 3D is the owner's call) | pagecraft (ui-sources), stackcraft; layers effect | React renderer for Three.js from Poimandres. |
| [OGL](https://github.com/oframe/ogl) | package | new: a decorative background; needs its SEC-B14 fallback | pagecraft (ui-sources), stackcraft; layers effect | Minimal WebGL library for shader planes and light scenes. |
| [Paper Shaders](https://shaders.paper.design) | package | new: a decorative background; needs its SEC-B14 fallback | pagecraft (ui-sources), stackcraft; layers effect | Zero-dependency shaders: mesh gradients, grain, dithering. |
| [ShaderGradient](https://www.shadergradient.co) | package | new: a decorative background; needs its SEC-B14 fallback | pagecraft (ui-sources), stackcraft; layers effect | Animated 3D gradients as a React component. |
| [Unicorn Studio](https://www.unicorn.studio) | package | new: a decorative background; needs its SEC-B14 fallback | pagecraft (ui-sources), stackcraft; layers effect | No-code WebGL effects exported as embeds. |
| [Shadertoy](https://www.shadertoy.com) | reference | new: shaders to read and port, never to copy | pagecraft (ui-sources), stackcraft | Community fragment shaders to read and fork. |
| [The Book of Shaders](https://thebookofshaders.com) | reading | reading for the owner: a shader guide | pagecraft (ui-sources), stackcraft | Step-by-step guide to fragment shaders. |
| [gltfjsx](https://github.com/pmndrs/gltfjsx) | package | tool: turns a model into a React Three Fiber component | pagecraft (ui-sources), stackcraft; layers tool | Turns glTF models into reusable React Three Fiber components. |
| [gltfpack](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md) | package | new: compresses a model before it ships | pagecraft (ui-sources), stackcraft; layers check | Compresses and optimizes glTF files for fast web delivery. |
| [Needle Viewer](https://viewer.needle.tools) | package | new: shows what a model will cost before it ships | pagecraft (ui-sources), stackcraft; layers check | Drop in a glTF to inspect it and check what it will cost. |

### Deploy

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Vercel](https://vercel.com) | service | new | stackcraft | Framework-aware hosting with a preview URL per branch. |
| [Netlify](https://www.netlify.com) | service | new | stackcraft | Git deploys with forms, functions and edge handlers. |
| [Cloudflare Pages](https://pages.cloudflare.com) | service | new | stackcraft | Static and full-stack deploys on Cloudflare's network. |
| [Railway](https://railway.com) | service | new | stackcraft | Deploy services, databases and cron from a canvas. |
| [Fly.io](https://fly.io) | service | new | stackcraft | Run containers close to users in many regions. |
| [Render](https://render.com) | service | new | stackcraft | Managed web services, workers and Postgres. |
| [Supabase](https://supabase.com) | service | new | stackcraft | Postgres with auth, storage and realtime. |

## [Tools](https://www.stealth.pm/tools) (40)

### Motion & easing

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Easing Wizard](https://easingwizard.com) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Design cubic-bezier, spring and bounce curves visually. |
| [Anime.js Easing Editor](https://animejs.com/easing-editor) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Tune easing curves and springs with a live preview. |
| [Easing Gradients](https://larsenwork.com/easing-gradients) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Gradients with eased stops, so fades lose their hard edge. |
| [cubic-bezier.com](https://cubic-bezier.com) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Compare two curves side by side. |
| [Easings.net](https://easings.net) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Reference of standard easing functions. |
| [Clippy](https://bennettfeely.com/clippy) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Visual clip-path builder. |
| [Easing Graphs](https://www.easing.dev) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Curated easing curves, graphed side by side. |
| [shadowLab](https://shadowlab.mocarski.design) | web tool | new | pagecraft (ui-sources) layer 1; layers check | Build box shadows for web and React Native in one place. |

### Color & contrast

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [OKLCH Picker](https://oklch.com) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft; layers check | Pick and convert colors in OKLCH. |
| [Color.review](https://color.review) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft; layers check | Contrast checker that previews your pair as real text. |
| [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft; layers check | Quick WCAG contrast check for any pair. |
| [OKLCH.fyi](https://oklch.fyi) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft; layers check | Generate and explore uniform OKLCH palettes. |

### CSS & type

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Utopia](https://utopia.fyi) | web tool | new | pagecraft (ui-sources) layers 1-2 | Fluid type and space scales with clamp() output. |
| [Type Scale](https://typescale.com) | web tool | new | pagecraft (ui-sources) layers 1-2 | Preview modular type scales. |
| [Wakamai Fondue](https://wakamaifondue.com) | web tool | new | pagecraft (ui-sources) layers 1-2 | See a font's OpenType features and axes. |
| [Open Props](https://open-props.style) | web tool | new | pagecraft (ui-sources) layers 1-2 | CSS custom properties for type, space and easing. |
| [Modern CSS Solutions](https://moderncss.dev) | web tool | new | pagecraft (ui-sources) layers 1-2 | Modern fixes for old CSS problems. |
| [Can I use](https://caniuse.com) | web tool | new | pagecraft (ui-sources) layers 1-2 | Browser support tables for every web feature. |
| [Corner Radii](https://corner-radii.xyz) | web tool | new | pagecraft (ui-sources) layers 1-2 | Work out the inner radius so nested corners stay concentric. |
| [Design Tokens Generator](https://design.dev/ai/design-tokens-generator) | web tool | new | pagecraft (ui-sources) layers 1-2 | Brand colors in, semantic CSS variables and a Tailwind theme out. |
| [Gradient Border Plugin](https://gradient-border.floriankiem.com) | web tool | new | pagecraft (ui-sources) layers 1-2 | Tailwind plugin for gradient borders via mask-composite. |
| [kugiri](https://edoardolunardi.github.io/kugiri) | web tool | new | pagecraft (ui-sources) layers 1-2 | Splits text into lines, words and characters where the browser already broke it. |

### SVG & images

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [SVGOMG](https://jakearchibald.github.io/svgomg) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Optimize SVGs with a live preview. |
| [SVG Path Editor](https://yqnn.github.io/svg-path-editor) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Edit path commands point by point. |
| [Squoosh](https://squoosh.app) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Compare image codecs and compress in the browser. |
| [RealFaviconGenerator](https://realfavicongenerator.net) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Every favicon and touch icon from one source. |
| [Transform](https://transform.tools) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Convert SVG to JSX, JSON to TypeScript and more. |
| [OG Playground](https://og-playground.vercel.app) | web tool | new | pagecraft (ui-sources) layer 4; layers check | Prototype OG images with Satori. |

### Code & product shots

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [ray.so](https://ray.so) | web tool | new | pagecraft (ui-sources); layers 9 | Beautiful images of code snippets. |
| [ui.camera](https://ui.camera) | web tool | new | pagecraft (ui-sources); layers 9 | Product photography and video of interfaces, made in the browser. |
| [RegExr](https://regexr.com) | web tool | not a design source: a regex tester | pagecraft (ui-sources) | Build and test regular expressions with live highlighting. |

### Performance & accessibility

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [PageSpeed Insights](https://pagespeed.web.dev) | web tool | new | auditcraft | Lab and field Core Web Vitals for any URL. |
| [axe DevTools](https://www.deque.com/axe) | web tool | new | auditcraft | Automated accessibility testing in the browser. |
| [WAVE](https://wave.webaim.org) | web tool | new | auditcraft | Visual accessibility report on the page. |
| [Bundlephobia](https://bundlephobia.com) | web tool | new | auditcraft | Cost of an npm package before you install it. |
| [Polypane](https://polypane.app) | web tool | new | auditcraft | Browser for building responsive, accessible sites. |
| [Responsively](https://responsively.app) | web tool | new | auditcraft | Open-source multi-viewport dev browser. |
| [rams](https://www.rams.ai) | web tool | new | auditcraft | Automated design review for generated code: accessibility and visual bugs. |
| [Agentation](https://www.agentation.com) | web tool | new | auditcraft | Gives an agent visual feedback on what it just built. |
| [Remediate](https://www.remediate.ski) | web tool | new | auditcraft | In-app feedback with screenshots and annotations, routed to your tracker. |

## [Assets](https://www.stealth.pm/assets) (42)

### Typefaces

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Fontshare](https://www.fontshare.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Quality free fonts from Indian Type Foundry. |
| [Free Faces](https://www.freefaces.gallery) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Curated free typefaces with real specimens. |
| [UNCUT](https://uncut.wtf) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Free and open-source display faces with a contemporary edge. |
| [Best Free Fonts](https://bestfreefonts.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Hand-sorted list of free fonts worth using. |
| [Google Fonts](https://fonts.google.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Open-source variable fonts with a pairing view. |
| [Fontsource](https://fontsource.org) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Self-host open-source fonts as npm packages. |
| [Pangram Pangram](https://pangrampangram.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Contemporary foundry with free trials. |
| [Klim Type Foundry](https://klim.co.nz) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 1-2, 4 | Carefully made typefaces with essays on each. |
| [Typewolf](https://www.typewolf.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers check | Which fonts real sites use, and what pairs with them. |
| [Fonts In Use](https://fontsinuse.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers check | Typography in the wild, indexed by typeface. |
| [Inter alternatives](https://yeptype.com/article/inter-alternatives) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers check | Two real criteria for picking a UI font, plus ten that are not Inter. |

### Icons & emoji

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Lucide](https://lucide.dev) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Clean, consistent open-source icons with React bindings. |
| [Phosphor](https://phosphoricons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Flexible family in six weights, thin to duotone. |
| [Heroicons](https://heroicons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Hand-drawn SVG icons from the Tailwind team. |
| [Iconoir](https://iconoir.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Clean, geometric open-source icons. |
| [Hugeicons](https://hugeicons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Very large set in multiple styles. |
| [Iconify](https://icon-sets.iconify.design) | asset source | aggregator across every icon set, banned ones included: a set picked through it must not be on the ledger | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Search across 200k icons from every major set. |
| [Streamline](https://www.streamlinehq.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Huge icon and illustration library with a Figma plugin. |
| [SVGL](https://svgl.app) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft; layers 4 | Brand logos as clean SVGs. |
| [MakeEmoji](https://makeemoji.com) | asset source | tool: generates custom emoji from a prompt; not a source, used when a need calls for it | pagecraft (ui-sources) layer 4, stackcraft; layers tool | Generate custom emoji from a prompt, sized for Slack and Discord. |

### Illustration

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [unDraw](https://undraw.co) | asset source | new | pagecraft (ui-sources); layers 5-8, 9 | Open-source illustrations with a recolor control. |
| [Blush](https://blush.design) | asset source | new | pagecraft (ui-sources); layers 5-8, 9 | Mix-and-match illustration systems from many artists. |
| [Open Peeps](https://www.openpeeps.com) | asset source | new | pagecraft (ui-sources); layers 5-8, 9 | Hand-drawn character library you can recombine. |
| [Humaaans](https://www.humaaans.com) | asset source | new | pagecraft (ui-sources); layers 5-8, 9 | Modular people illustrations. |
| [Hashvatar](https://www.hashvatar.com) | asset source | new | pagecraft (ui-sources); layers 5-8, 9 | Deterministic avatars from any string, in gradient or dither. |

### Color systems

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Radix Colors](https://www.radix-ui.com/colors) | asset source | new | pagecraft (ui-sources) layer 1; layers 1-2 | 12-step scales designed for UI states, with dark mode. |
| [Realtime Colors](https://www.realtimecolors.com) | asset source | new | pagecraft (ui-sources) layer 1; layers 1-2 | Preview a palette and type pairing on a real page. |
| [Leonardo](https://leonardocolor.io) | asset source | new | pagecraft (ui-sources) layer 1; layers 1-2 | Contrast-based color scale generator from Adobe. |
| [Huetone](https://huetone.ardov.me) | asset source | new | pagecraft (ui-sources) layer 1; layers 1-2 | Accessible palettes with perceptual lightness. |
| [Coolors](https://coolors.co) | asset source | new | pagecraft (ui-sources) layer 1; layers 1-2 | Generate and lock palettes with the spacebar. |

### Textures, models & photo

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [fffuel](https://www.fffuel.co) | asset source | new | pagecraft (ui-sources); layers effect | SVG generators for noise, blobs, gradients and patterns. |
| [Haikei](https://haikei.app) | asset source | new | pagecraft (ui-sources); layers effect | Generative SVG shapes and backgrounds. |
| [Poly Haven](https://polyhaven.com) | asset source | new: HDRIs and models for a 3D effect | pagecraft (ui-sources); layers effect | HDRIs, textures and models, all CC0. |
| [Sketchfab](https://sketchfab.com) | asset source | new: models for a 3D effect; check each licence | pagecraft (ui-sources); layers effect | 3D model marketplace with an embeddable viewer. |
| [Unsplash](https://unsplash.com) | asset source | new | pagecraft (ui-sources); layers 9 | Free high-resolution photography. |
| [Images in motion](https://iim.smartsquad.io) | asset source | new | pagecraft (ui-sources); layers effect | Continuous animated image columns running in opposite directions. |

### Audio

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [ElevenLabs](https://elevenlabs.io) | asset source | new: generated UI sound effects, only when a need asks for one | pagecraft (ui-sources); layers micro | AI voices, sound effects and music generation. |
| [Splice](https://splice.com/features/sounds) | asset source | new: licensed UI sound samples, only when a need asks for one | pagecraft (ui-sources); layers micro | Royalty-free sample library for sound design. |
| [FMOD](https://www.fmod.com) | asset source | out: game audio middleware, too heavy for web UI sound | pagecraft (ui-sources) | Adaptive audio middleware for games and interactive work. |
| [soundcn](https://soundcn.xyz) | asset source | new: optional UI sound, only when a need asks for one | pagecraft (ui-sources); layers micro | 700+ UI sound effects curated for web apps. |
| [Cuelume](https://cuelume.dev) | asset source | new: optional UI sound, only when a need asks for one | pagecraft (ui-sources); layers micro | Interaction sounds synthesised live with Web Audio, no files to ship. |
| [@web-kits/audio](https://audio.raphaelsalaja.com) | asset source | new: optional UI sound, only when a need asks for one | pagecraft (ui-sources); layers micro | Declarative audio synthesis for the web. |

## [Learn](https://www.stealth.pm/learn) (44)

### Essays & craft

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) | reading | new | reading for the owner | Why good interactions feel inevitable, with live demos. |
| [Josh W. Comeau](https://www.joshwcomeau.com) | reading | new | reading for the owner | Interactive CSS and React explainers. The spring and shadow posts are essential. |
| [Emil Kowalski](https://emilkowal.ski) | reading | new | reading for the owner | Writing on animation and component craft. |
| [Ahmad Shadeed](https://ishadeed.com) | reading | new | reading for the owner | Deep CSS layout write-ups with interactive figures. |
| [Codrops](https://tympanus.net/codrops) | reading | new | reading for the owner | Experimental front-end tutorials: WebGL, scroll, transitions. |
| [web.dev](https://web.dev) | reading | new | reading for the owner | Guides on performance, Core Web Vitals and platform features. |
| [Smashing Magazine](https://www.smashingmagazine.com) | reading | new | reading for the owner | Long-form articles on front-end, UX and accessibility. |
| [CSS-Tricks](https://css-tricks.com) | reading | new | reading for the owner | Archive of CSS techniques and almanac entries. |
| [Nielsen Norman Group](https://www.nngroup.com/articles) | reading | new | reading for the owner | Research-backed usability articles. |
| [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) | reading | new | reading for the owner | The case against animating what people see a hundred times a day. |
| [Developing Taste](https://emilkowal.ski/ui/developing-taste) | reading | new | reading for the owner | Taste as a trained instinct, and how to train it. |
| [Details That Make Interfaces Feel Better](https://jakub.kr/writing/details-that-make-interfaces-feel-better) | reading | new | reading for the owner | Small decisions that separate a good interface from a right one. |
| [Family Values](https://benji.org/family-values) | reading | new | reading for the owner | How Family decided what its app should feel like. |
| [Limit the number of details](https://design.lightspark.com/limit-the-number-of-details) | reading | new | reading for the owner | Every detail spends attention. Cutting some is what funds the rest. |
| [HTML Can Do That](https://chrisburnell.com/html-can-do-that) | reading | new | reading for the owner | Behavior that used to need JavaScript and now ships in HTML. |
| [Front-of-the-front-end](https://bradfrost.com/blog/post/front-of-the-front-end-and-back-of-the-front-end-web-development) | reading | new | reading for the owner | The split inside front-end work, finally named clearly. |
| [Anatomy of AI Input](https://ibelick.com/anatomy-ai-input) | reading | new | reading for the owner | What an agent input is actually made of, part by part. |

### Courses & books

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [animations.dev](https://animations.dev) | reading | new | reading for the owner | Course on web animation: easing, timing, springs and restraint. |
| [Refactoring UI](https://www.refactoringui.com) | reading | new | reading for the owner | Tactical visual design advice written for developers. |
| [Practical Typography](https://practicaltypography.com) | reading | new | reading for the owner | Matthew Butterick's online book on type for screens. |
| [The Shape of Design](https://shapeofdesignbook.com) | reading | new | reading for the owner | Frank Chimero's short book on why and how we make things. |
| [Stripe Press](https://press.stripe.com) | reading | new | reading for the owner | Beautifully made books on technology and craft. |
| [InnerPing](https://www.innerping.com) | reading | new | reading for the owner | Field manual on how consumer products earn attention, habits and word of mouth. |
| [Design Books](https://designbooks.org) | reading | new | reading for the owner | A reading list sorted by what you want to get better at. |
| [Interactive SVG Animations](https://www.svg.guide) | reading | new | reading for the owner | A short interactive course on animating SVG properly. |
| [A Five-Minute Guide to Better Typography](https://www.pierrickcalvez.com/journal/a-five-minute-guide-to-better-typography) | reading | new | reading for the owner | The short version of what most type mistakes have in common. |

### Patterns & guidelines

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | reading | new | auditcraft | Concrete rules for interaction, forms, motion and layout. |
| [The Component Gallery](https://component.gallery) | reading | new | auditcraft | Components compared across public design systems. |
| [Laws of UX](https://lawsofux.com) | reading | new | auditcraft | Psychology behind interface decisions, each with an example. |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) | reading | new | auditcraft | Platform conventions for touch, motion and type. |
| [Material Design 3](https://m3.material.io) | reading | new | auditcraft | Google's system, with detailed motion and state specs. |
| [Inclusive Components](https://inclusive-components.design) | reading | new | auditcraft | Accessible patterns, one component at a time. |
| [Every Layout](https://every-layout.dev) | reading | new | auditcraft | Intrinsic CSS layout primitives that respond without breakpoints. |
| [UI Patterns](https://ui-patterns.com) | reading | new | auditcraft | Classic interaction patterns and the problems they solve. |
| [Checklist Design](https://www.checklist.design) | reading | new | auditcraft | What each page or component needs before it ships. |
| [Linear Method](https://linear.app/method) | reading | new | auditcraft | Short principles on building product with focus. |
| [Adele](https://adele.uxpin.com) | reading | new | auditcraft | Comparison table of public design systems. |
| [Interface Cheat Sheet](https://interfaces.dev/cheat-sheet) | reading | new | auditcraft | Quick fixes that lift an interface, in one scannable list. |
| [Devouring Details](https://devouringdetails.com) | reading | new | auditcraft | Interactive manual on the details inside interactions. |
| [Design Principles](https://principles.design) | reading | new | auditcraft | Decision frameworks teams actually published, collected. |
| [Design Systems Surf](https://designsystems.surf) | reading | new | auditcraft | Public design systems with components and foundations indexed. |
| [Design System Checklist](https://www.designsystemchecklist.com) | reading | new | auditcraft | What a design system needs before you can call it one. |
| [UI Playbook](https://uiplaybook.dev) | reading | new | auditcraft | Each common component documented with its states and edge cases. |
| [userinterface.wiki](https://userinterface.wiki) | reading | new | auditcraft | A living manual on interface principles, motion and type. |

## [Desk](https://www.stealth.pm/desk) (41)

### Launchers & productivity

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Raycast](https://www.raycast.com) | desktop app | new | stackcraft | Launcher with extensions, snippets, window management and AI. |
| [Claude Cowork](https://claude.com/product/cowork) | desktop app | new | stackcraft | Claude working across your files and apps from the desktop. |
| [Granola](https://www.granola.ai) | desktop app | new | stackcraft | AI meeting notes that build on what you jot down. |
| [Wispr Flow](https://wisprflow.ai) | desktop app | new | stackcraft | Voice dictation that writes cleanly in any app. |
| [LocalSend](https://localsend.org) | desktop app | new | stackcraft | Send files between nearby devices, no cloud needed. |
| [Deskflow](https://deskflow.org) | desktop app | new | stackcraft | Share one keyboard and mouse across computers. |
| [xScope](https://xscopeapp.com) | desktop app | new | stackcraft | Rulers, loupes and guides for measuring the screen. |
| [Sip](https://sipapp.io) | desktop app | new | stackcraft | Menu bar color picker that keeps palettes. |
| [Rectangle](https://rectangleapp.com) | desktop app | new | stackcraft | Keyboard window snapping for macOS. |
| [Maccy](https://maccy.app) | desktop app | new | stackcraft | Lightweight clipboard history for macOS. |

### Recording & video

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Screen Studio](https://screen.studio) | desktop app | new | stackcraft | Screen recordings with automatic zoom and smooth cursor. |
| [Recordly](https://recordly.dev) | desktop app | new | stackcraft | Open-source recorder with auto-zoom, animated cursor and webcam. |
| [CleanShot X](https://cleanshot.com) | desktop app | new | stackcraft | Screenshots, scrolling capture and recording. |
| [Cap](https://cap.so) | desktop app | new | stackcraft | Open-source recorder with shareable links. |
| [OBS Studio](https://obsproject.com) | desktop app | new | stackcraft | Free, open-source recording and live streaming. |
| [ShareX](https://getsharex.com) | desktop app | new | stackcraft | Open-source capture and upload tool for Windows. |
| [Shottr](https://shottr.cc) | desktop app | new | stackcraft | Fast screenshots with pixel measurement and OCR. |
| [Kap](https://getkap.co) | desktop app | new | stackcraft | Open-source recorder that exports GIF and MP4. |
| [Rotato](https://rotato.app) | desktop app | new | stackcraft | Animated 3D device mockups from recordings. |
| [Loom](https://www.loom.com) | desktop app | new | stackcraft | Async video messages with transcripts. |
| [LosslessCut](https://mifi.no/losslesscut) | desktop app | new | stackcraft | Trim and cut video instantly without re-encoding. |
| [OpenCut](https://opencut.app) | desktop app | new | stackcraft | Open-source video editor that runs anywhere. |
| [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | desktop app | new | stackcraft | Pro editing, color and audio, with a generous free tier. |
| [NVIDIA ShadowPlay](https://www.nvidia.com/en-us/software/nvidia-app/#shadowplay) | desktop app | new | stackcraft | Low-overhead capture and instant replay on NVIDIA GPUs. |
| [Parsec](https://parsec.app) | desktop app | new | stackcraft | Low-latency remote desktop, good enough for design and games. |

### Notes & organization

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Are.na](https://www.are.na) | desktop app | new | stackcraft | Slow, connected research boards. |
| [Obsidian](https://obsidian.md) | desktop app | new | stackcraft | Local-first markdown notes with links and plugins. |
| [Eagle](https://en.eagle.cool) | desktop app | new | stackcraft | Local library for images, fonts and design references. |
| [AFFiNE](https://affine.pro) | desktop app | new | stackcraft | Open-source docs, whiteboards and databases in one workspace. |
| [Linear](https://linear.app) | desktop app | new | stackcraft | Fast issue tracking for product teams. |
| [Trello](https://trello.com) | desktop app | new | stackcraft | Simple boards for lightweight planning. |

### AI assistants

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Claude](https://claude.ai) | service | new | stackcraft | Anthropic's assistant for writing, research and code. |
| [ChatGPT](https://chatgpt.com) | service | new | stackcraft | OpenAI's general assistant for research and drafting. |
| [Grok](https://grok.com) | service | new | stackcraft | xAI's assistant with live access to X and the web. |
| [Gemini](https://gemini.google.com) | service | new | stackcraft | Google's assistant, tied into Workspace and search. |
| [NotebookLM](https://notebooklm.google) | service | new | stackcraft | Ground an assistant in your own sources, with audio overviews. |
| [Buzz](https://buzz.xyz) | service | new | stackcraft | Your people and your agents working in one shared project. |

### Browsers

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Arc](https://arc.net) | desktop app | new | stackcraft | Browser with spaces, split view and a command bar. |
| [Zen](https://zen-browser.app) | desktop app | new | stackcraft | Open-source Firefox-based browser with vertical tabs. |
| [Firefox](https://www.mozilla.org/firefox/new) | desktop app | new | stackcraft | Independent engine and excellent CSS devtools. |
| [Brave](https://brave.com) | desktop app | new | stackcraft | Chromium browser with built-in blocking. |

## [People](https://www.stealth.pm/people) (0)

No sites listed.

## Added outside Stealth (12)

Component registries the `ui-sources` agent reads that stealth.pm does not list, mostly from the live shadcn index, vetted the same way.

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Animate UI](https://animate-ui.com) | registry | vetted 2026-12-11: registry @animate-ui; Base variants import the old @base-ui-components/react, rewrite to @base-ui/react; healthy 98.7; MIT plus Commons Clause | pagecraft (ui-sources); layers 3, micro, effect | Animated primitives with Base and Radix variants. |
| [dashboardcn](https://dashboardcn.com) | registry | vetted 2026-12-11: registry @dashboardcn; pulls shadcn names that install as Base UI; healthy 98.4; MIT | pagecraft (ui-sources); layers 10 | Dashboard blocks. |
| [gridcn](https://gridcn.vercel.app) | registry | vetted 2026-12-11: registry @gridcn; pulls shadcn primitives; healthy 98.6; licence not stated | pagecraft (ui-sources); layers 7-8, 10 | Data grid and table blocks. |
| [ilinxa](https://ui.ilinxa.com) | registry | vetted 2026-12-11: registry @ilinxa; pulls shadcn primitives; healthy 98.7; open-source claim only | pagecraft (ui-sources); layers 5-8, 10, 12 | Kanban, node editor, data and app-shell blocks. |
| [ndeko](https://ui.ndekocode.dev) | registry | vetted 2026-12-11: registry @ndeko; 132 Base UI, 0 Radix, 18 React Aria (ported to Base UI on land); healthy 96.2; MIT; strip its theme and primitives | pagecraft (ui-sources); layers 3, 5-8, 9, 10, 11, 12 | Large block library that pulls its own primitives by URL. |
| [PanelUI](https://panelui.dev/docs/web) | registry | vetted 2026-12-11: registry @panelui; 88 Base UI, 0 Radix; healthy 98.5; MIT per site | pagecraft (ui-sources); layers 3, 5-8, 10, 12 | Dense app components on Base UI. |
| [shadcnblocks](https://shadcnblocks.com) | registry | vetted 2026-12-11: registry @shadcnblocks; degraded 74.9; paywalled, base unknown; $149 / $299 / $399 one-time | pagecraft (ui-sources); layers 9, 11 | Large marketing block catalogue. |
| [SmoothUI](https://smoothui.dev) | registry | vetted 2026-12-11: registry @smoothui; 31 Base UI, 6 Radix (ported to Base UI on land); healthy 98.7; MIT | pagecraft (ui-sources); layers micro, 9 | Micro-interactions and section blocks. |
| [Tailark](https://tailark.com) | registry | vetted 2026-12-11: registry @tailark; degraded 75.1; mostly paywalled; 4 Radix items; free tier, $249 / $299 / $499 one-time | pagecraft (ui-sources); layers 9, 11 | Marketing blocks. |
| [Taut UI](https://taut-ui.com) | registry | vetted 2026-12-11: registry @taut-ui; 39 Base UI primitives; healthy 98.1; licence not stated | pagecraft (ui-sources); layers 3 | Primitives with pressed-surface detail. |
| [tweakcn](https://tweakcn.com) | web tool | vetted 2026-12-11: theme generator, read by URL; Apache-2.0 | pagecraft (ui-sources); layers 1-2 | Visual theme editor that writes shadcn tokens. |
| [Velora](https://velora.colorlib.com) | registry | vetted 2026-12-11: registry @velora; no primitives; healthy 98.6; MIT free tier, paid tiers coming | pagecraft (ui-sources); layers 9, 12 | Marketing sections and navbars. |
