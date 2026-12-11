# Resource directory

A tagged snapshot of the Resources section of [stealth.pm](https://www.stealth.pm): outside sites in nine subgroups, each split into topics. Every skill that sources anything reads its part of this file; it widens a sweep and never sets the order. Stealth UI's own components are not part of it and stay out of every source map.

- **Refresh:** `pnpm resources` re-reads the site and rewrites this file; `pnpm resources --check` fails when the site has changed. Never edit the tables by hand: tags live in `tools/resource-directory/overrides.json` (per site) and `topics.ts` (per topic).
- **Kind:** registry (a shadcn registry ui-sources can read), library (components without a registry), package (installed through stackcraft), design system (brings its own primitives), reference (to study, never to copy), authoring app, web tool, asset source, reading, service, agent tooling, desktop app.
- **Status:** `new` means nobody has vetted it yet. Every site is vetted like any other source before it is used; a banned or lint-banned site is never proposed.

## [Components](https://www.stealth.pm/components) (56)

### Headless primitives

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Radix Primitives](https://www.radix-ui.com/primitives) | package | lint-banned | pagecraft (ui-sources), stackcraft | Unstyled, accessible React parts under much of the ecosystem. |
| [Base UI](https://base-ui.com) | package | in use: the primitive base | pagecraft (ui-sources), stackcraft | Unstyled components from the Radix, Floating UI and MUI teams. |
| [React Aria](https://react-aria.adobe.com) | package | lint-banned | pagecraft (ui-sources), stackcraft | Adobe's hooks with the deepest a11y and i18n coverage. |
| [Ark UI](https://ark-ui.com) | package | out: Base UI is the base | pagecraft (ui-sources), stackcraft | Headless components driven by state machines. |
| [Headless UI](https://headlessui.com) | package | out: Base UI is the base | pagecraft (ui-sources), stackcraft | Small set of unstyled components built for Tailwind. |
| [Floating UI](https://floating-ui.com) | package | new | pagecraft (ui-sources), stackcraft | Positioning engine for tooltips, popovers and menus. |
| [cmdk](https://cmdk.paco.me) | package | new | pagecraft (ui-sources), stackcraft | Fast, composable command menu for React. |
| [Vaul](https://vaul.emilkowal.ski) | package | new | pagecraft (ui-sources), stackcraft | Drawer with native-feeling drag and snap points. |
| [Sonner](https://sonner.emilkowal.ski) | package | new | pagecraft (ui-sources), stackcraft | Opinionated toasts with stacking and swipe to dismiss. |

### Component libraries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [shadcn/ui](https://ui.shadcn.com) | registry | in source map | pagecraft (ui-sources) | Components you copy into your repo and own. |
| [21st.dev](https://21st.dev) | registry | in source map | pagecraft (ui-sources) | Community registry of shadcn-style components, installable by command. |
| [Origin UI](https://originui.com) | registry | lint-banned: built on Radix | pagecraft (ui-sources) | Hundreds of shadcn-compatible variants for inputs and tables. |
| [HeroUI](https://www.heroui.com) | design system | lint-banned: built on React Aria | pagecraft (ui-sources) | Themeable React library with polished defaults. |
| [Mantine](https://mantine.dev) | design system | out: own primitives, Base UI is the base | pagecraft (ui-sources) | Full-featured library with hooks, forms and dates. |
| [Park UI](https://park-ui.com) | design system | out: built on Ark UI, Base UI is the base | pagecraft (ui-sources) | Styled layer on top of Ark UI. |
| [Chakra UI](https://chakra-ui.com) | design system | out: own primitives, Base UI is the base | pagecraft (ui-sources) | Accessible, prop-driven components with theming. |
| [Tailwind Plus](https://tailwindcss.com/plus) | library | new: paid | pagecraft (ui-sources) | Official Tailwind components, templates and blocks. |
| [Tremor](https://www.tremor.so) | library | new | pagecraft (ui-sources) | Dashboard components and charts on Tailwind. |
| [Bencho](https://bencho.dev) | registry | new: registry at /r/registry.json | pagecraft (ui-sources) | Interactive UI blocks you can tweak in place before taking the code. |
| [devl.dev](https://devl.dev) | registry | new: registry @devl, pulls coss primitives (ledger: coss waiting 1) | pagecraft (ui-sources) | Two years of UI experiments, 159 components on the shadcn registry. |
| [Shoogle](https://shoogle.dev) | registry | new: registry @shoogle | pagecraft (ui-sources) | Search components and blocks across every shadcn registry at once. |
| [crd-ui](https://crd-ui.juanda.co) | registry | new: registry @crd-ui | pagecraft (ui-sources) | Payment card field with live brand detection and a 3D flip. |

### Micro-interactions

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [interior.dev](https://www.interior.dev) | registry | new: registry @interior | pagecraft (ui-sources), stagecraft | React micro-interactions tuned frame by frame. |
| [React Bits](https://www.reactbits.dev) | registry | in source map | pagecraft (ui-sources), stagecraft | Animated text, backgrounds and components with prop playgrounds. |
| [React Bits Pro](https://pro.reactbits.dev) | registry | paid tier of a source-map registry | pagecraft (ui-sources), stagecraft | Paid React Bits tier: marketing and app blocks, templates, and an agent kit that installs them. |
| [Motion Primitives](https://motion-primitives.com) | registry | in source map | pagecraft (ui-sources), stagecraft | Copy-paste Motion components: text effects, morphing dialogs. |
| [Fancy Components](https://www.fancycomponents.dev) | registry | new: registry @fancy | pagecraft (ui-sources), stagecraft | Playful, experimental React components with motion. |
| [Cult UI](https://www.cult-ui.com) | registry | in source map | pagecraft (ui-sources), stagecraft | Distinctive shadcn-compatible components with texture. |
| [Magic UI](https://magicui.design) | registry | in source map | pagecraft (ui-sources), stagecraft | Animated components for landing pages. |
| [Aceternity UI](https://ui.aceternity.com) | registry | in source map | pagecraft (ui-sources), stagecraft | Showy Tailwind and Motion effects for heroes. |
| [Cursify](https://cursify.vercel.app) | library | new | pagecraft (ui-sources), stagecraft | Custom cursor effects as drop-in React components. |
| [NumberFlow](https://number-flow.barvian.me) | library | new | pagecraft (ui-sources), stagecraft | Animated number transitions with correct digit rolling. |
| [Animata](https://animata.design) | library | new | pagecraft (ui-sources), stagecraft | Hand-crafted interaction and animation snippets. |
| [Kokonut UI](https://kokonutui.com) | registry | new | pagecraft (ui-sources), stagecraft | Modern components with subtle motion. |
| [Framer University Resources](https://framer.university/resources) | library | new | pagecraft (ui-sources), stagecraft | Free Framer components, effects and templates. |
| [Rare UI](https://www.rareui.com) | library | new | pagecraft (ui-sources), stagecraft | Animated React components, one file each, installed with the shadcn CLI. |
| [Transitions.dev](https://transitions.dev) | library | new | pagecraft (ui-sources), stagecraft | The handful of transitions web apps actually need, ready to paste in. |
| [morphicons](https://www.morphicons.com) | library | new | pagecraft (ui-sources), stagecraft | Morph any SVG icon into another with spring physics. |
| [Calligraph](https://calligraph.raphaelsalaja.com) | library | new | pagecraft (ui-sources), stagecraft | Fluid text transitions built on Motion. |
| [Torph](https://torph.lochie.me) | library | new | pagecraft (ui-sources), stagecraft | Animated text component with no dependencies. |

### Agent interfaces

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Beautiful UI](https://www.beautifului.dev) | registry | new: registry at /r/registry.json | pagecraft (ui-sources) | Primitives for agent products: traces, tool chips, approvals. |
| [AI Elements](https://ai-sdk.dev/elements) | registry | new: registry @ai-elements | pagecraft (ui-sources) | Vercel's components for chat, reasoning and sources. |
| [assistant-ui](https://www.assistant-ui.com) | registry | new: registry @assistant-ui | pagecraft (ui-sources) | Composable React primitives for chat interfaces. |
| [prompt-kit](https://www.prompt-kit.com) | registry | new: registry @prompt-kit | pagecraft (ui-sources) | Prompt inputs, message lists and markdown blocks. |
| [CopilotKit](https://www.copilotkit.ai) | library | new | pagecraft (ui-sources) | In-app copilots and generative UI wired to app state. |
| [AICSS](https://aicss.dev) | library | new | pagecraft (ui-sources) | Thinking states, tool calls and citations for agent chat, in React, Vue and Svelte. |
| [Thinking orbs](https://orbs.jakubantalik.com) | library | new | pagecraft (ui-sources) | Dotted thought-orbs for the wait between prompt and answer. |
| [Dot Matrix](https://dotmatrix.zzzzshawn.cloud) | registry | new: registry @dotmatrix | pagecraft (ui-sources) | Dot-matrix loaders you install from the shadcn registry and own. |

### Charts, tables & canvases

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [TanStack Table](https://tanstack.com/table) | package | new | pagecraft (ui-sources), stackcraft | Headless table logic: sorting, grouping, virtualisation. |
| [React Flow](https://reactflow.dev) | package | new | pagecraft (ui-sources), stackcraft | Node-based editors and diagrams in React. |
| [visx](https://airbnb.io/visx) | package | new | pagecraft (ui-sources), stackcraft | Low-level visualization primitives built on D3. |
| [Recharts](https://recharts.org) | package | new | pagecraft (ui-sources), stackcraft | Declarative charts with sensible defaults. |
| [Embla Carousel](https://www.embla-carousel.com) | package | new | pagecraft (ui-sources), stackcraft | Lightweight carousel with precise swiping. |
| [Sandpack](https://sandpack.codesandbox.io) | package | new | pagecraft (ui-sources), stackcraft | Live, editable code playgrounds for docs. |
| [Liveline](https://github.com/benjitaylor/liveline) | package | new | pagecraft (ui-sources), stackcraft | Real-time line chart for React that stays smooth under a live feed. |
| [dither-kit](https://www.tripwire.sh/dither-kit) | registry | new: registry at /r/registry.json | pagecraft (ui-sources), stackcraft | Dithered charts with a Recharts-style children-as-config API. |

## [Look](https://www.stealth.pm/look) (34)

### Web galleries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Recent](https://recent.design) | reference | new | stagecraft, pagecraft (ui-sources) | Motion-heavy web design, recorded as video so you see the interaction, not a still. |
| [Minimal Gallery](https://minimal.gallery) | reference | new | stagecraft, pagecraft (ui-sources) | Sites that do more with less: whitespace, type and one idea. |
| [SiteInspire](https://www.siteinspire.com) | reference | new | stagecraft, pagecraft (ui-sources) | Long-running, hand-picked showcase of restrained, typographic sites. |
| [Httpster](https://httpster.net) | reference | new | stagecraft, pagecraft (ui-sources) | Opinionated picks of sites with a point of view. |
| [loadmo.re](https://loadmo.re) | reference | new | stagecraft, pagecraft (ui-sources) | Archive of unusual mobile websites and mobile-first experiments. |
| [Inspora](https://inspora.design) | reference | new | stagecraft, pagecraft (ui-sources) | Design inspiration refreshed hourly across web, branding, product, motion and print. |
| [Curated Design](https://www.curated.design) | reference | new | stagecraft, pagecraft (ui-sources) | Web design filtered by style and category. |
| [Land-book](https://land-book.com) | reference | new | stagecraft, pagecraft (ui-sources) | Landing pages sorted by industry, style and color. |
| [Lapa Ninja](https://www.lapa.ninja) | reference | new | stagecraft, pagecraft (ui-sources) | Large landing page archive with a free design book section. |
| [Saaspo](https://saaspo.com) | reference | new | stagecraft, pagecraft (ui-sources) | Software landing pages, tagged by section and layout. |
| [SaaS Landing Page](https://saaslandingpage.com) | reference | new | stagecraft, pagecraft (ui-sources) | Marketing pages split into hero, pricing and proof sections. |
| [SEESAW](https://www.seesaw.website) | reference | new | stagecraft, pagecraft (ui-sources) | Inspiration sorted by page section rather than whole site. |
| [Supahero](https://www.supahero.io) | reference | new | stagecraft, pagecraft (ui-sources) | Nothing but hero sections, for when the first screen is the problem. |
| [One Page Love](https://onepagelove.com) | reference | new | stagecraft, pagecraft (ui-sources) | Single-page sites and portfolios, curated since 2008. |
| [Dark Mode Design](https://www.darkmodedesign.com) | reference | new | stagecraft, pagecraft (ui-sources) | Sites built dark-first, for when dark has to feel intentional. |
| [Layers](https://layers.to) | reference | new | stagecraft, pagecraft (ui-sources) | Community where designers post work in progress and finished pieces. |
| [Awwwards](https://www.awwwards.com) | reference | new | stagecraft, pagecraft (ui-sources) | Juried awards for experimental web work. Read it for technique. |

### App & flow libraries

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Mobbin](https://mobbin.com) | reference | connector available in Claude sessions | pagecraft (ui-sources) | Full flows from shipping iOS, Android and web apps, searchable by pattern. |
| [Refero](https://refero.design) | reference | new | pagecraft (ui-sources) | Product UI reference with deep filtering by component and page type. |
| [Page Flows](https://pageflows.com) | reference | new | pagecraft (ui-sources) | Recorded journeys: onboarding, checkout, upgrade prompts, empty states. |
| [Screenlane](https://screenlane.com) | reference | new | pagecraft (ui-sources) | Mobile and web screens tagged by pattern, sent weekly. |

### Interaction references

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [60fps](https://60fps.design) | reference | new | stagecraft, pagecraft (ui-sources) | Screen recordings of app interactions that move well. |
| [Design Spells](https://www.designspells.com) | reference | new | stagecraft, pagecraft (ui-sources) | Small details in software that feel like magic, broken down. |

### Game & HUD UI

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Game UI Database](https://www.gameuidatabase.com) | reference | new | stagecraft | Thousands of game screens, filterable by screen type and genre. |
| [HUDS+GUIS](https://www.hudsandguis.com) | reference | new | stagecraft | Fictional and film interfaces: HUDs, FUI and sci-fi screens. |
| [Interface In Game](https://interfaceingame.com) | reference | new | stagecraft | Game interfaces collected by game and element, with video. |

### Brand & visual systems

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Rebrand](https://www.rebrand.gallery) | reference | new | pagecraft (ui-sources) layer 4, stagecraft | Before-and-after identity refreshes from studios worldwide. |
| [SearchSystem](https://searchsystem.co) | reference | new | pagecraft (ui-sources) layer 4, stagecraft | Long-running archive of graphic design and visual systems. |

### Moodboards & visual search

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Cosmos](https://www.cosmos.so) | reference | new | stagecraft, pagecraft (ui-sources) | Visual bookmarking with clean clustering. |
| [Same Energy](https://same.energy) | reference | new | stagecraft, pagecraft (ui-sources) | Search images by vibe instead of keywords. |
| [SOOT Spiral](https://spiral.soot.com/spiral) | reference | new | stagecraft, pagecraft (ui-sources) | Endless visual exploration from SOOT, one image leading to the next. |
| [Savee](https://savee.it) | reference | new | stagecraft, pagecraft (ui-sources) | Moodboards with a strong editorial and brand-design community. |
| [Pinterest](https://pinterest.com) | reference | new | stagecraft, pagecraft (ui-sources) | The widest net for visual reference, if you filter hard. |
| [Dribbble](https://dribbble.com) | reference | new | stagecraft, pagecraft (ui-sources) | Shots from independent designers. A sketchbook, not a spec. |

## [Design](https://www.stealth.pm/design) (39)

### Interface canvases

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Figma](https://www.figma.com) | authoring app | new | pagecraft (ui-sources) | The default for interface design, prototyping and handoff. |
| [Framer](https://www.framer.com) | authoring app | new | pagecraft (ui-sources) | Design and publish sites with real components and motion. |
| [Paper](https://paper.design) | authoring app | new | pagecraft (ui-sources) | Design canvas that works in real HTML and CSS. |
| [Stitch](https://stitch.withgoogle.com) | authoring app | new | pagecraft (ui-sources) | Google Labs tool that turns prompts and sketches into UI and code. |
| [pen.dev](https://pen.dev) | authoring app | new | pagecraft (ui-sources) | Agentic design canvas: import any app, design with models on it, export HTML back to code. |
| [Penpot](https://penpot.app) | authoring app | new | pagecraft (ui-sources) | Open-source design tool built on web standards. |
| [Origami Studio](https://origami.design) | authoring app | new | pagecraft (ui-sources) | Meta's tool for high-fidelity interaction prototypes. |
| [Webflow](https://webflow.com) | authoring app | new | pagecraft (ui-sources) | Visual development with a real CMS and interactions. |

### Motion design

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Rive](https://rive.app) | authoring app | new | stagecraft | Interactive, state-machine vector animation with tiny runtimes. |
| [Jitter](https://jitter.video) | authoring app | new | stagecraft | Motion design for UI, exported as video or Lottie. |
| [Cavalry](https://cavalry.scenegroup.co) | authoring app | new | stagecraft | Procedural 2D animation for data, type and generative motion. |
| [Lottie Creator](https://lottiefiles.com/lottie-creator) | authoring app | new | stagecraft | Browser-based editor for making and tweaking Lottie files. |
| [Lottielab](https://www.lottielab.com) | authoring app | new | stagecraft | Animate in the browser and export Lottie for product UI. |
| [Theatre.js](https://www.theatrejs.com) | authoring app | new | stagecraft | Visual timeline editor for code-driven animation. |

### 3D & spatial

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Spline](https://spline.design) | authoring app | new | stagecraft | Collaborative 3D design in the browser with web export. |
| [Blender](https://www.blender.org) | authoring app | used for headless bakes and renders | stagecraft | Open-source 3D suite for modeling, rendering and animation. |
| [Houdini](https://www.sidefx.com) | authoring app | new | stagecraft | Procedural 3D and VFX. Steep, and unmatched for simulation. |
| [Womp](https://womp.com) | authoring app | new | stagecraft | Friendly browser 3D modeling built on soft, blobby shapes. |
| [Bezi](https://www.bezi.com) | authoring app | new | stagecraft | AI assistant inside the Unity Editor for code, shaders and debugging. |

### Scanning & splats

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Luma AI](https://lumalabs.ai/interactive-scenes) | authoring app | new | stagecraft | Turn phone video into interactive 3D scenes. |
| [Polycam](https://poly.cam) | authoring app | new | stagecraft | Photogrammetry, LiDAR and splat capture on phone or web. |
| [KIRI Engine](https://www.kiriengine.app) | authoring app | new | stagecraft | 3D scanning app with photogrammetry and Gaussian splatting. |
| [RealityScan](https://www.unrealengine.com/en-US/realityscan) | authoring app | new | stagecraft | Epic's free app for turning photos into 3D models. |
| [SuperSplat](https://superspl.at/editor) | authoring app | new | stagecraft | Open-source browser editor for cleaning and publishing splats. |
| [Depthkit](https://www.depthkit.tv) | authoring app | new | stagecraft | Volumetric video capture for people and performances. |

### Node & generative

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [TouchDesigner](https://derivative.ca) | authoring app | new | stagecraft | Node-based real-time visuals for installations and live shows. |
| [cables.gl](https://cables.gl) | authoring app | new | stagecraft | Browser-based node editor for WebGL, exportable to the web. |
| [Nodes](https://nodes.io) | authoring app | new | stagecraft | Visual programming that composes reusable code blocks into programs. |
| [Bitspace](https://bitspace.sh) | authoring app | new | stagecraft | Node-based creative canvas for generative experiments. |

### Digital fashion

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [CLO](https://www.clo3d.com) | authoring app | new | stagecraft | Industry-standard 3D garment design and fitting. |
| [Marvelous Designer](https://www.marvelousdesigner.com) | authoring app | new | stagecraft | Cloth simulation for characters, games and film. |
| [Style3D](https://www.linctex.com) | authoring app | new | stagecraft | 3D fashion design and digital sampling platform. |

### Whiteboards

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [tldraw](https://www.tldraw.com) | authoring app | new | stagecraft concept | Infinite canvas, and an SDK for building your own. |
| [Excalidraw](https://excalidraw.com) | authoring app | new | stagecraft concept | Hand-drawn diagrams with encrypted sharing. |
| [FigJam](https://www.figma.com/figjam) | authoring app | new | stagecraft concept | Figma's whiteboard for workshops and flows. |
| [Muse](https://museapp.com) | authoring app | new | stagecraft concept | Spatial canvas for thinking with notes, PDFs and images. |
| [Whimsical](https://whimsical.com) | authoring app | new | stagecraft concept | Fast flowcharts, wireframes and mind maps. |
| [Eraser](https://www.eraser.io) | authoring app | new | stagecraft concept | Diagrams as code for architecture docs. |
| [Miro](https://miro.com) | authoring app | new | stagecraft concept | Large collaborative canvas with templates. |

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
| [GSAP](https://gsap.com) | package | the stage's only scroll owner when a stage is built | stagecraft, stackcraft | Timelines with ScrollTrigger, SplitText and Flip. All plugins free. |
| [Motion](https://motion.dev) | package | new | stagecraft, stackcraft | Springs, layout animation and presence for React and vanilla JS. |
| [Lenis](https://lenis.darkroom.engineering) | package | new | stagecraft, stackcraft | Smooth scroll that keeps native behavior and syncs with GSAP. |
| [React Spring](https://www.react-spring.dev) | package | new | stagecraft, stackcraft | Physics-based animation hooks. |
| [Anime.js](https://animejs.com) | package | new | stagecraft, stackcraft | Lightweight animation engine with a timeline API. |
| [AutoAnimate](https://auto-animate.formkit.com) | package | new | stagecraft, stackcraft | One line to animate list additions, removals and moves. |
| [Lottie](https://airbnb.io/lottie) | package | new | stagecraft, stackcraft | Play After Effects and Lottie animations natively. |

### WebGL & shaders

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Three.js](https://threejs.org) | package | new | stagecraft, stackcraft | The standard 3D library for the web. |
| [React Three Fiber](https://r3f.docs.pmnd.rs) | package | new | stagecraft, stackcraft | React renderer for Three.js from Poimandres. |
| [OGL](https://github.com/oframe/ogl) | package | new | stagecraft, stackcraft | Minimal WebGL library for shader planes and light scenes. |
| [Paper Shaders](https://shaders.paper.design) | package | new | stagecraft, stackcraft | Zero-dependency shaders: mesh gradients, grain, dithering. |
| [ShaderGradient](https://www.shadergradient.co) | package | new | stagecraft, stackcraft | Animated 3D gradients as a React component. |
| [Unicorn Studio](https://www.unicorn.studio) | package | new | stagecraft, stackcraft | No-code WebGL effects exported as embeds. |
| [Shadertoy](https://www.shadertoy.com) | package | new | stagecraft, stackcraft | Community fragment shaders to read and fork. |
| [The Book of Shaders](https://thebookofshaders.com) | package | new | stagecraft, stackcraft | Step-by-step guide to fragment shaders. |
| [gltfjsx](https://github.com/pmndrs/gltfjsx) | package | new | stagecraft, stackcraft | Turns glTF models into reusable React Three Fiber components. |
| [gltfpack](https://github.com/zeux/meshoptimizer/blob/master/gltf/README.md) | package | new | stagecraft, stackcraft | Compresses and optimizes glTF files for fast web delivery. |
| [Needle Viewer](https://viewer.needle.tools) | package | new | stagecraft, stackcraft | Drop in a glTF to inspect it and check what it will cost. |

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
| [Easing Wizard](https://easingwizard.com) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Design cubic-bezier, spring and bounce curves visually. |
| [Anime.js Easing Editor](https://animejs.com/easing-editor) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Tune easing curves and springs with a live preview. |
| [Easing Gradients](https://larsenwork.com/easing-gradients) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Gradients with eased stops, so fades lose their hard edge. |
| [cubic-bezier.com](https://cubic-bezier.com) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Compare two curves side by side. |
| [Easings.net](https://easings.net) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Reference of standard easing functions. |
| [Clippy](https://bennettfeely.com/clippy) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Visual clip-path builder. |
| [Easing Graphs](https://www.easing.dev) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Curated easing curves, graphed side by side. |
| [shadowLab](https://shadowlab.mocarski.design) | web tool | new | stagecraft, pagecraft (ui-sources) layer 1 | Build box shadows for web and React Native in one place. |

### Color & contrast

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [OKLCH Picker](https://oklch.com) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft | Pick and convert colors in OKLCH. |
| [Color.review](https://color.review) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft | Contrast checker that previews your pair as real text. |
| [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft | Quick WCAG contrast check for any pair. |
| [OKLCH.fyi](https://oklch.fyi) | web tool | new | pagecraft (ui-sources) layer 1, auditcraft | Generate and explore uniform OKLCH palettes. |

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
| [SVGOMG](https://jakearchibald.github.io/svgomg) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Optimize SVGs with a live preview. |
| [SVG Path Editor](https://yqnn.github.io/svg-path-editor) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Edit path commands point by point. |
| [Squoosh](https://squoosh.app) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Compare image codecs and compress in the browser. |
| [RealFaviconGenerator](https://realfavicongenerator.net) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Every favicon and touch icon from one source. |
| [Transform](https://transform.tools) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Convert SVG to JSX, JSON to TypeScript and more. |
| [OG Playground](https://og-playground.vercel.app) | web tool | new | pagecraft (ui-sources) layer 4, stagecraft | Prototype OG images with Satori. |

### Code & product shots

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [ray.so](https://ray.so) | web tool | new | stagecraft | Beautiful images of code snippets. |
| [ui.camera](https://ui.camera) | web tool | new | stagecraft | Product photography and video of interfaces, made in the browser. |
| [RegExr](https://regexr.com) | web tool | new | stagecraft | Build and test regular expressions with live highlighting. |

### Performance & accessibility

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [PageSpeed Insights](https://pagespeed.web.dev) | web tool | new | auditcraft, stagecraft | Lab and field Core Web Vitals for any URL. |
| [axe DevTools](https://www.deque.com/axe) | web tool | new | auditcraft, stagecraft | Automated accessibility testing in the browser. |
| [WAVE](https://wave.webaim.org) | web tool | new | auditcraft, stagecraft | Visual accessibility report on the page. |
| [Bundlephobia](https://bundlephobia.com) | web tool | new | auditcraft, stagecraft | Cost of an npm package before you install it. |
| [Polypane](https://polypane.app) | web tool | new | auditcraft, stagecraft | Browser for building responsive, accessible sites. |
| [Responsively](https://responsively.app) | web tool | new | auditcraft, stagecraft | Open-source multi-viewport dev browser. |
| [rams](https://www.rams.ai) | web tool | new | auditcraft, stagecraft | Automated design review for generated code: accessibility and visual bugs. |
| [Agentation](https://www.agentation.com) | web tool | new | auditcraft, stagecraft | Gives an agent visual feedback on what it just built. |
| [Remediate](https://www.remediate.ski) | web tool | new | auditcraft, stagecraft | In-app feedback with screenshots and annotations, routed to your tracker. |

## [Assets](https://www.stealth.pm/assets) (45)

### Typefaces

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Fontshare](https://www.fontshare.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Quality free fonts from Indian Type Foundry. |
| [Free Faces](https://www.freefaces.gallery) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Curated free typefaces with real specimens. |
| [UNCUT](https://uncut.wtf) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Free and open-source display faces with a contemporary edge. |
| [Best Free Fonts](https://bestfreefonts.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Hand-sorted list of free fonts worth using. |
| [Google Fonts](https://fonts.google.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Open-source variable fonts with a pairing view. |
| [Fontsource](https://fontsource.org) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Self-host open-source fonts as npm packages. |
| [Pangram Pangram](https://pangrampangram.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Contemporary foundry with free trials. |
| [Klim Type Foundry](https://klim.co.nz) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Carefully made typefaces with essays on each. |
| [Typewolf](https://www.typewolf.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Which fonts real sites use, and what pairs with them. |
| [Fonts In Use](https://fontsinuse.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Typography in the wild, indexed by typeface. |
| [Inter alternatives](https://yeptype.com/article/inter-alternatives) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Two real criteria for picking a UI font, plus ten that are not Inter. |

### Icons & emoji

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Lucide](https://lucide.dev) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Clean, consistent open-source icons with React bindings. |
| [Phosphor](https://phosphoricons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Flexible family in six weights, thin to duotone. |
| [Heroicons](https://heroicons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Hand-drawn SVG icons from the Tailwind team. |
| [Tabler Icons](https://tabler.io/icons) | asset source | ledger: permanently banned | pagecraft (ui-sources) layer 4, stackcraft | Thousands of 24px stroke icons, MIT licensed. |
| [Radix Icons](https://www.radix-ui.com/icons) | asset source | lint-banned: under @radix-ui | pagecraft (ui-sources) layer 4, stackcraft | Crisp 15px icons for dense UI. |
| [Iconoir](https://iconoir.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Clean, geometric open-source icons. |
| [Remix Icon](https://remixicon.com) | asset source | ledger: waiting 1 | pagecraft (ui-sources) layer 4, stackcraft | Neutral line and fill pairs for every glyph. |
| [Hugeicons](https://hugeicons.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Very large set in multiple styles. |
| [Iconify](https://icon-sets.iconify.design) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Search across 200k icons from every major set. |
| [Streamline](https://www.streamlinehq.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Huge icon and illustration library with a Figma plugin. |
| [SVGL](https://svgl.app) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Brand logos as clean SVGs. |
| [MakeEmoji](https://makeemoji.com) | asset source | new | pagecraft (ui-sources) layer 4, stackcraft | Generate custom emoji from a prompt, sized for Slack and Discord. |

### Illustration

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [unDraw](https://undraw.co) | asset source | new | pagecraft (ui-sources), stagecraft | Open-source illustrations with a recolor control. |
| [Blush](https://blush.design) | asset source | new | pagecraft (ui-sources), stagecraft | Mix-and-match illustration systems from many artists. |
| [Open Peeps](https://www.openpeeps.com) | asset source | new | pagecraft (ui-sources), stagecraft | Hand-drawn character library you can recombine. |
| [Humaaans](https://www.humaaans.com) | asset source | new | pagecraft (ui-sources), stagecraft | Modular people illustrations. |
| [Hashvatar](https://www.hashvatar.com) | asset source | new | pagecraft (ui-sources), stagecraft | Deterministic avatars from any string, in gradient or dither. |

### Color systems

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Radix Colors](https://www.radix-ui.com/colors) | asset source | new | pagecraft (ui-sources) layer 1 | 12-step scales designed for UI states, with dark mode. |
| [Realtime Colors](https://www.realtimecolors.com) | asset source | new | pagecraft (ui-sources) layer 1 | Preview a palette and type pairing on a real page. |
| [Leonardo](https://leonardocolor.io) | asset source | new | pagecraft (ui-sources) layer 1 | Contrast-based color scale generator from Adobe. |
| [Huetone](https://huetone.ardov.me) | asset source | new | pagecraft (ui-sources) layer 1 | Accessible palettes with perceptual lightness. |
| [Coolors](https://coolors.co) | asset source | new | pagecraft (ui-sources) layer 1 | Generate and lock palettes with the spacebar. |

### Textures, models & photo

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [fffuel](https://www.fffuel.co) | asset source | new | stagecraft | SVG generators for noise, blobs, gradients and patterns. |
| [Haikei](https://haikei.app) | asset source | new | stagecraft | Generative SVG shapes and backgrounds. |
| [Poly Haven](https://polyhaven.com) | asset source | used for stage textures and HDRIs | stagecraft | HDRIs, textures and models, all CC0. |
| [Sketchfab](https://sketchfab.com) | asset source | new | stagecraft | 3D model marketplace with an embeddable viewer. |
| [Unsplash](https://unsplash.com) | asset source | new | stagecraft | Free high-resolution photography. |
| [Images in motion](https://iim.smartsquad.io) | asset source | new | stagecraft | Continuous animated image columns running in opposite directions. |

### Audio

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [ElevenLabs](https://elevenlabs.io) | asset source | new | stagecraft | AI voices, sound effects and music generation. |
| [Splice](https://splice.com/features/sounds) | asset source | new | stagecraft | Royalty-free sample library for sound design. |
| [FMOD](https://www.fmod.com) | asset source | new | stagecraft | Adaptive audio middleware for games and interactive work. |
| [soundcn](https://soundcn.xyz) | asset source | new | stagecraft | 700+ UI sound effects curated for web apps. |
| [Cuelume](https://cuelume.dev) | asset source | new | stagecraft | Interaction sounds synthesised live with Web Audio, no files to ship. |
| [@web-kits/audio](https://audio.raphaelsalaja.com) | asset source | new | stagecraft | Declarative audio synthesis for the web. |

## [Learn](https://www.stealth.pm/learn) (44)

### Essays & craft

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Invisible Details of Interaction Design](https://rauno.me/craft/interaction-design) | reading | new | pagecraft (ui-sources), stagecraft | Why good interactions feel inevitable, with live demos. |
| [Josh W. Comeau](https://www.joshwcomeau.com) | reading | new | pagecraft (ui-sources), stagecraft | Interactive CSS and React explainers. The spring and shadow posts are essential. |
| [Emil Kowalski](https://emilkowal.ski) | reading | new | pagecraft (ui-sources), stagecraft | Writing on animation and component craft. |
| [Ahmad Shadeed](https://ishadeed.com) | reading | new | pagecraft (ui-sources), stagecraft | Deep CSS layout write-ups with interactive figures. |
| [Codrops](https://tympanus.net/codrops) | reading | new | pagecraft (ui-sources), stagecraft | Experimental front-end tutorials: WebGL, scroll, transitions. |
| [web.dev](https://web.dev) | reading | new | pagecraft (ui-sources), stagecraft | Guides on performance, Core Web Vitals and platform features. |
| [Smashing Magazine](https://www.smashingmagazine.com) | reading | new | pagecraft (ui-sources), stagecraft | Long-form articles on front-end, UX and accessibility. |
| [CSS-Tricks](https://css-tricks.com) | reading | new | pagecraft (ui-sources), stagecraft | Archive of CSS techniques and almanac entries. |
| [Nielsen Norman Group](https://www.nngroup.com/articles) | reading | new | pagecraft (ui-sources), stagecraft | Research-backed usability articles. |
| [You Don't Need Animations](https://emilkowal.ski/ui/you-dont-need-animations) | reading | new | pagecraft (ui-sources), stagecraft | The case against animating what people see a hundred times a day. |
| [Developing Taste](https://emilkowal.ski/ui/developing-taste) | reading | new | pagecraft (ui-sources), stagecraft | Taste as a trained instinct, and how to train it. |
| [Details That Make Interfaces Feel Better](https://jakub.kr/writing/details-that-make-interfaces-feel-better) | reading | new | pagecraft (ui-sources), stagecraft | Small decisions that separate a good interface from a right one. |
| [Family Values](https://benji.org/family-values) | reading | new | pagecraft (ui-sources), stagecraft | How Family decided what its app should feel like. |
| [Limit the number of details](https://design.lightspark.com/limit-the-number-of-details) | reading | new | pagecraft (ui-sources), stagecraft | Every detail spends attention. Cutting some is what funds the rest. |
| [HTML Can Do That](https://chrisburnell.com/html-can-do-that) | reading | new | pagecraft (ui-sources), stagecraft | Behavior that used to need JavaScript and now ships in HTML. |
| [Front-of-the-front-end](https://bradfrost.com/blog/post/front-of-the-front-end-and-back-of-the-front-end-web-development) | reading | new | pagecraft (ui-sources), stagecraft | The split inside front-end work, finally named clearly. |
| [Anatomy of AI Input](https://ibelick.com/anatomy-ai-input) | reading | new | pagecraft (ui-sources), stagecraft | What an agent input is actually made of, part by part. |

### Courses & books

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [animations.dev](https://animations.dev) | reading | new | pagecraft (ui-sources), stagecraft | Course on web animation: easing, timing, springs and restraint. |
| [Refactoring UI](https://www.refactoringui.com) | reading | new | pagecraft (ui-sources), stagecraft | Tactical visual design advice written for developers. |
| [Practical Typography](https://practicaltypography.com) | reading | new | pagecraft (ui-sources), stagecraft | Matthew Butterick's online book on type for screens. |
| [The Shape of Design](https://shapeofdesignbook.com) | reading | new | pagecraft (ui-sources), stagecraft | Frank Chimero's short book on why and how we make things. |
| [Stripe Press](https://press.stripe.com) | reading | new | pagecraft (ui-sources), stagecraft | Beautifully made books on technology and craft. |
| [InnerPing](https://www.innerping.com) | reading | new | pagecraft (ui-sources), stagecraft | Field manual on how consumer products earn attention, habits and word of mouth. |
| [Design Books](https://designbooks.org) | reading | new | pagecraft (ui-sources), stagecraft | A reading list sorted by what you want to get better at. |
| [Interactive SVG Animations](https://www.svg.guide) | reading | new | pagecraft (ui-sources), stagecraft | A short interactive course on animating SVG properly. |
| [A Five-Minute Guide to Better Typography](https://www.pierrickcalvez.com/journal/a-five-minute-guide-to-better-typography) | reading | new | pagecraft (ui-sources), stagecraft | The short version of what most type mistakes have in common. |

### Patterns & guidelines

| Site | Kind | Status | Used by | What it is |
| --- | --- | --- | --- | --- |
| [Vercel Web Interface Guidelines](https://vercel.com/design/guidelines) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Concrete rules for interaction, forms, motion and layout. |
| [The Component Gallery](https://component.gallery) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Components compared across public design systems. |
| [Laws of UX](https://lawsofux.com) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Psychology behind interface decisions, each with an example. |
| [Apple Human Interface Guidelines](https://developer.apple.com/design/human-interface-guidelines) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Platform conventions for touch, motion and type. |
| [Material Design 3](https://m3.material.io) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Google's system, with detailed motion and state specs. |
| [Inclusive Components](https://inclusive-components.design) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Accessible patterns, one component at a time. |
| [Every Layout](https://every-layout.dev) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Intrinsic CSS layout primitives that respond without breakpoints. |
| [UI Patterns](https://ui-patterns.com) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Classic interaction patterns and the problems they solve. |
| [Checklist Design](https://www.checklist.design) | reading | new | pagecraft (ui-sources) baselines, auditcraft | What each page or component needs before it ships. |
| [Linear Method](https://linear.app/method) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Short principles on building product with focus. |
| [Adele](https://adele.uxpin.com) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Comparison table of public design systems. |
| [Interface Cheat Sheet](https://interfaces.dev/cheat-sheet) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Quick fixes that lift an interface, in one scannable list. |
| [Devouring Details](https://devouringdetails.com) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Interactive manual on the details inside interactions. |
| [Design Principles](https://principles.design) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Decision frameworks teams actually published, collected. |
| [Design Systems Surf](https://designsystems.surf) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Public design systems with components and foundations indexed. |
| [Design System Checklist](https://www.designsystemchecklist.com) | reading | new | pagecraft (ui-sources) baselines, auditcraft | What a design system needs before you can call it one. |
| [UI Playbook](https://uiplaybook.dev) | reading | new | pagecraft (ui-sources) baselines, auditcraft | Each common component documented with its states and edge cases. |
| [userinterface.wiki](https://userinterface.wiki) | reading | new | pagecraft (ui-sources) baselines, auditcraft | A living manual on interface principles, motion and type. |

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
| [Screen Studio](https://screen.studio) | desktop app | new | stagecraft capture, stackcraft | Screen recordings with automatic zoom and smooth cursor. |
| [Recordly](https://recordly.dev) | desktop app | new | stagecraft capture, stackcraft | Open-source recorder with auto-zoom, animated cursor and webcam. |
| [CleanShot X](https://cleanshot.com) | desktop app | new | stagecraft capture, stackcraft | Screenshots, scrolling capture and recording. |
| [Cap](https://cap.so) | desktop app | new | stagecraft capture, stackcraft | Open-source recorder with shareable links. |
| [OBS Studio](https://obsproject.com) | desktop app | new | stagecraft capture, stackcraft | Free, open-source recording and live streaming. |
| [ShareX](https://getsharex.com) | desktop app | new | stagecraft capture, stackcraft | Open-source capture and upload tool for Windows. |
| [Shottr](https://shottr.cc) | desktop app | new | stagecraft capture, stackcraft | Fast screenshots with pixel measurement and OCR. |
| [Kap](https://getkap.co) | desktop app | new | stagecraft capture, stackcraft | Open-source recorder that exports GIF and MP4. |
| [Rotato](https://rotato.app) | desktop app | new | stagecraft capture, stackcraft | Animated 3D device mockups from recordings. |
| [Loom](https://www.loom.com) | desktop app | new | stagecraft capture, stackcraft | Async video messages with transcripts. |
| [LosslessCut](https://mifi.no/losslesscut) | desktop app | new | stagecraft capture, stackcraft | Trim and cut video instantly without re-encoding. |
| [OpenCut](https://opencut.app) | desktop app | new | stagecraft capture, stackcraft | Open-source video editor that runs anywhere. |
| [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) | desktop app | new | stagecraft capture, stackcraft | Pro editing, color and audio, with a generous free tier. |
| [NVIDIA ShadowPlay](https://www.nvidia.com/en-us/software/nvidia-app/#shadowplay) | desktop app | new | stagecraft capture, stackcraft | Low-overhead capture and instant replay on NVIDIA GPUs. |
| [Parsec](https://parsec.app) | desktop app | new | stagecraft capture, stackcraft | Low-latency remote desktop, good enough for design and games. |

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
