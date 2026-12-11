import { spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";

const VIEWPORTS = [[390, 844], [768, 1024], [1440, 900]];
const THEMES = ["light", "dark"];
const THEME_STORAGE_KEY = "theme";
const AXE_URL = "https://cdn.jsdelivr.net/npm/axe-core@4/axe.min.js";
const SETTLE_MS = 3000;
const BUDGET = { lcp: 2500, cls: 0.1, inp: 200 };
const USAGE = `Pagecraft verify step: node tools/verify-page.mjs <url> [--out dir] [--click "css selector"]
For 390, 768 and 1440 wide, light and dark, with reduced motion on: a screenshot, an axe-core run
(injected from its CDN, never installed) and Core Web Vitals (LCP, CLS, and INP from one scripted
click). Starts headless Chrome for this run only and kills it after, whatever happens.`;

const args = process.argv.slice(2);
const flag = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const url = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.startsWith("--"));
if (!url) { console.error(USAGE); process.exit(1); }
const out = flag("out") ?? join(process.env.HOME, ".cache", "anypay-verify", new Date().toISOString().slice(0, 19));
const clickSelector = flag("click");
mkdirSync(out, { recursive: true });

const CHROME = process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = await new Promise((r) => { const s = createServer().listen(0, () => { const p = s.address().port; s.close(() => r(p)); }); });
const profile = mkdtempSync(join(tmpdir(), "verify-"));
const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank"], { stdio: "ignore" });
const done = (code) => { chrome.kill(); setTimeout(() => { rmSync(profile, { recursive: true, force: true }); process.exit(code); }, 500); };
["SIGINT", "SIGTERM"].forEach((s) => process.on(s, () => done(130)));
setTimeout(() => { console.error("timed out"); done(2); }, 10 * 60_000);

let ws;
for (let i = 0; i < 80 && !ws; i++) {
    try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page")?.webSocketDebuggerUrl; } catch {}
    if (!ws) await sleep(250);
}
if (!ws) { console.error("chrome did not start"); done(2); }
const socket = new WebSocket(ws);
await new Promise((r) => (socket.onopen = r));
let seq = 0;
const waiting = new Map();
socket.onmessage = (e) => { const d = JSON.parse(e.data); if (d.id && waiting.has(d.id)) { waiting.get(d.id)(d); waiting.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const id = ++seq; waiting.set(id, r); socket.send(JSON.stringify({ id, method, params })); });
const evaluate = async (expression) => (await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })).result?.result?.value;

const VITALS_PROBE = `(() => { window.__vitals = { lcp: 0, cls: 0, inp: 0 };
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__vitals.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__vitals.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
  new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__vitals.inp = Math.max(window.__vitals.inp, e.duration); }).observe({ type: "event", buffered: true, durationThreshold: 16 });
})()`;

await send("Page.enable");
await send("Runtime.enable");
await send("Page.addScriptToEvaluateOnNewDocument", { source: VITALS_PROBE });
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });

const report = [];
for (const theme of THEMES) {
    await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem(${JSON.stringify(THEME_STORAGE_KEY)}, ${JSON.stringify(theme)})` });
    for (const [width, height] of VIEWPORTS) {
        await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 768 });
        await send("Emulation.setTouchEmulationEnabled", { enabled: width < 768 });
        await send("Page.navigate", { url });
        await sleep(SETTLE_MS);
        const name = `${width}-${theme}`;
        const shot = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true });
        writeFileSync(join(out, `${name}.png`), Buffer.from(shot.result.data, "base64"));
        if (clickSelector) await evaluate(`document.querySelector(${JSON.stringify(clickSelector)})?.click()`);
        await sleep(500);
        const axe = await evaluate(`new Promise((ok) => { const s = document.createElement("script"); s.src = ${JSON.stringify(AXE_URL)};
          s.onload = () => axe.run(document, { resultTypes: ["violations"] }).then((r) => ok(r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }))));
          s.onerror = () => ok("axe failed to load"); document.head.append(s); })`);
        const vitals = await evaluate("window.__vitals");
        const misses = Object.entries(BUDGET).filter(([k, max]) => (vitals?.[k] ?? 0) > max).map(([k]) => k);
        report.push({ view: name, axe, vitals, misses });
        console.log(`${name}: axe ${Array.isArray(axe) ? axe.length + " violation(s)" : axe}; LCP ${Math.round(vitals?.lcp ?? 0)}ms, CLS ${(vitals?.cls ?? 0).toFixed(3)}, INP ${Math.round(vitals?.inp ?? 0)}ms${misses.length ? ` MISS: ${misses.join(", ")}` : ""}`);
    }
}
writeFileSync(join(out, "report.json"), JSON.stringify(report, null, 2));
console.log(`shots and report: ${out}`);
done(0);
