# Economy Coverage Map

Sixty-three sectors, grouped by position in the production chain rather than by industry label. Two are built. Both sit in trade — nothing yet touches extraction, production or public services, which is where the interface problems still unsolved are concentrated: telemetry, geospatial, scheduling, batch traceability.

Each sector carries its interface archetype rather than just a name. That line is the reason to build it — it says what the project will force you to solve.

|           | Sectors mapped | Built | Open | Coverage |
| --------- | -------------- | ----- | ---- | -------- |
| **Total** | 63             | 2     | 61   | 3%       |

| Tier       | What it is                         | Built   |
| ---------- | ---------------------------------- | ------- |
| Primary    | Extraction and cultivation         | 0 of 6  |
| Secondary  | Production and construction        | 0 of 9  |
| Tertiary   | Trade, movement, consumer services | 2 of 17 |
| Quaternary | Knowledge, information, capital    | 0 of 20 |
| Quinary    | Public, health, human services     | 0 of 11 |

---

## The next ten

Ordered so each one forces an interface pattern the two built projects never required. The order carries the argument: taken top down, no two consecutive projects share a structure.

| #   | Sector                     | Interface archetype                          |
| --- | -------------------------- | -------------------------------------------- |
| 01  | Banking & Fintech          | Ledgers, statements, transfers, KYC          |
| 02  | Logistics & Freight        | Live tracking maps, ETAs, load plans         |
| 03  | Manufacturing              | Line telemetry, OEE gauges, alarm states     |
| 04  | Energy & Utilities         | Load curves, tariffs, interval meter data    |
| 05  | Government & Civic         | Long forms, permits, public records          |
| 06  | Insurance                  | Quote logic, policy docs, claim workflow     |
| 07  | HR, Recruitment & Staffing | Hiring pipelines, org charts, shift rotas    |
| 08  | Agriculture & AgTech       | Season calendars, field maps, yield curves   |
| 09  | Hospitality & Restaurants  | Floor plans, covers, kitchen display         |
| 10  | Legal & LegalTech          | Document annotation, clause diffs, billables |

---

## Primary — 0 of 6

Extraction and cultivation. Value pulled from land, water and rock — the layer almost no web developer builds for.

- [ ] **Agriculture & AgTech** — Season calendars, field maps, yield curves · `#8` · world `survey-map`
- [ ] **Fishing & Aquaculture** — Catch logs, quota ledgers, vessel tracks · world `survey-map`
- [ ] **Forestry & Timber** — Parcel maps, growth cycles, harvest plans · world `survey-map`
- [ ] **Mining & Metals** — Assay tables, site telemetry, ore grades · world `instrument-panel`
- [ ] **Oil & Gas** — Wellhead gauges, pipeline schematics · world `instrument-panel`
- [ ] **Water & Resources** — Flow meters, quality thresholds, outage maps · world `instrument-panel`

## Secondary — 0 of 9

Production and construction. Things get made, assembled or generated — state is physical, continuous and alarming.

- [ ] **Manufacturing** — Line telemetry, OEE gauges, alarm states · `#3` · world `shop-drawing`
- [ ] **Energy & Utilities** — Load curves, tariffs, interval meter data · `#4` · world `instrument-panel`
- [ ] **Construction & AEC** — Gantt schedules, punch lists, site photos · world `site-schedule`
- [ ] **Automotive** — Configurators, service bays, fleet tables · world `catalogue`
- [ ] **Aerospace & Defense** — Mission timelines, telemetry streams · world `instrument-panel`
- [ ] **Chemicals & Materials** — Batch records, safety sheets, spec limits · world `batch-record`
- [ ] **Food & Beverage Production** — Lot traceability, cold chain, recall trees · world `batch-record`
- [ ] **Pharma & Biotech** — Trial protocols, dose schedules, lab results · world `batch-record`
- [ ] **Waste & Recycling** — Collection routes, weighbridge tickets · world `site-schedule`

## Tertiary — 2 of 17

Trade, movement and consumer services. Goods and people change hands — booking, inventory and location dominate.

- [x] **Logistics & Freight** — Live tracking maps, ETAs, load plans · `#2` · world `survey-map`
- [ ] **Hospitality & Restaurants** — Floor plans, covers, kitchen display · `#9` · world `service-floor`
- [ ] **E-commerce** — Catalogue, cart, checkout, order status · world `catalogue`
- [ ] **Retail (physical)** — POS grid, shelf counts, planograms · world `service-floor`
- [ ] **Transport & Mobility** — Route maps, live vehicles, fare rules · world `live-board`
- [ ] **Travel** — Search, itineraries, seat maps · world `live-board`
- [x] **Real Estate** — Listings, galleries, mortgage math · world `catalogue`
- [ ] **Fitness** — Programs, streaks, progress charts · world `service-floor`
- [ ] **Home Services & Trades** — Dispatch board, quotes, technician routes · world `site-schedule`
- [ ] **Salon & Personal Care** — Stylist calendars, chair booking, deposits · world `service-floor`
- [ ] **Fashion & Beauty Retail** — Lookbooks, size guides, seasonal drops · world `catalogue`
- [ ] **Pet Care & Veterinary** — Patient charts, vaccination schedules · world `care-record`
- [ ] **Events & Weddings** — Seating charts, vendor boards, run-of-show · world `playbill`
- [ ] **Dating & Social** — Match queues, chat, safety controls · world `correspondence`
- [ ] **Gambling & Betting** — Live odds, bet slips, deposit limits · world `live-board`
- [ ] **Cannabis & Regulated Retail** — Seed-to-sale traceability, purchase caps · world `batch-record`
- [ ] **Funeral Services** — Arrangement steps, obituaries, service orders · world `case-file`

## Quaternary — 0 of 20

Knowledge, information and capital. Nothing physical moves — the interface is the product, and precision of numbers and documents is the whole job.

- [ ] **Banking & Fintech** — Ledgers, statements, transfers, KYC · `#1` · world `ledger`
- [ ] **Insurance** — Quote logic, policy docs, claim workflow · `#6` · world `case-file`
- [ ] **Legal & LegalTech** — Document annotation, clause diffs, billables · `#10` · world `case-file`
- [ ] **Software** — Docs, dashboards, settings, billing · world `printed-page`
- [ ] **Consulting** — Engagements, deliverables, case studies · world `printed-page`
- [ ] **Media & News** — Feeds, articles, editorial workflow · world `printed-page`
- [ ] **Entertainment** — Catalogues, players, watchlists · world `playbill`
- [ ] **Education** — Courses, lessons, progress, grading · world `printed-page`
- [ ] **Capital Markets & Investing** — Order books, portfolios, candlesticks · world `live-board`
- [ ] **Accounting & Tax** — Double entry, reconciliations, period close · world `ledger`
- [ ] **Crypto & Web3** — Wallets, on-chain data, gas and slippage · world `live-board`
- [ ] **Telecommunications** — Coverage maps, plan usage, provisioning · world `instrument-panel`
- [ ] **Data & AI Infrastructure** — Pipeline DAGs, run logs, eval leaderboards · world `run-log`
- [ ] **Marketing & Advertising** — Funnels, attribution, spend pacing · world `ledger`
- [ ] **Research & Science** — Citations, datasets, peer review · world `batch-record`
- [ ] **Publishing** — Manuscript stages, rights, royalties · world `printed-page`
- [ ] **Gaming & Esports** — Leaderboards, brackets, live lobbies · world `live-board`
- [ ] **Music & Audio** — Waveforms, playlists, royalty splits · world `playbill`
- [ ] **Sports & Leagues** — Live scores, standings, player stats · world `live-board`
- [ ] **Arts, Museums & Auctions** — Provenance, lot pages, live bidding · world `catalogue`

## Quinary — 0 of 11

Public, health and human services. Duty of care is the constraint — accessibility, audit trails and long regulated forms.

- [ ] **Government & Civic** — Long forms, permits, public records · `#5` · world `case-file`
- [ ] **HR, Recruitment & Staffing** — Hiring pipelines, org charts, shift rotas · `#7` · world `case-file`
- [ ] **Healthcare** — Records, appointments, triage · world `care-record`
- [ ] **Non-profit** — Donations, campaigns, impact reports · world `ledger`
- [ ] **Public Safety & Emergency** — Incident dispatch, live units, call logs · world `instrument-panel`
- [ ] **Childcare & Family Services** — Rosters, ratios, daily parent reports · world `care-record`
- [ ] **Eldercare & Social Care** — Care plans, medication rounds, family portal · world `care-record`
- [ ] **Religion & Faith Communities** — Membership, giving, service schedules · world `playbill`
- [ ] **Environment & Climate** — Carbon ledgers, ESG disclosures · world `ledger`
- [ ] **Aid & International Development** — Grant tracking, field reports, indicators · world `survey-map`
- [ ] **Security & Risk** — Access control, incident response, audit · world `instrument-panel`

---

`#n` marks a sector's place in the next ten. `world` is the domain world the sector's look is drawn from; the stagecraft sets each world's artefacts become are in `.claude/skills/stagecraft/worlds.md`. A sector whose own artefacts need different sets adds a sets field to its line (`` · sets `a, b, c` ``), which replaces the world's list. Tick a box as you build, and update the counts in the tier headings and the summary table.

## Second worlds

A sector whose work spans two worlds names the second here; a build takes it when the client's work is the second kind, and records the reason in the brief.

| Sector | World | Second world | When |
| ------ | ----- | ------------ | ---- |
| Manufacturing | `shop-drawing` | `instrument-panel` | Continuous process lines, where the line's telemetry is the product |
| HR, Recruitment & Staffing | `case-file` | `site-schedule` | Shift rotas and staffing, where the week's sequence is the product |
| Aid & International Development | `survey-map` | `ledger` | Grant tracking, where the money's trail is the product |
| Marketing & Advertising | `ledger` | `printed-page` | Creative and media work, where the proof and the brief are the product |
go with the r