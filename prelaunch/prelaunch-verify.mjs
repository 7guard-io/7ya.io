#!/usr/bin/env node
/** 7YA prelaunch P0 verification.
 *  Deterministic checks over the built corpus fetched from 7guard-io/7ya.io main.
 *  Exit 0 = every automated P0 gate green.
 *  Checks that need a human (Safari iOS, GA4 Realtime, share debuggers, inbox delivery)
 *  are printed as MANUAL and never count as green.
 */
import { readFileSync, existsSync } from "node:fs";

const CORPUS = new URL("./corpus/", import.meta.url);
const read = (p) => readFileSync(new URL(p, CORPUS), "utf8");
const tree = JSON.parse(read("tree.json"));
const PATHS = new Set(tree.paths);
const file = (name) => {
  const p = `files/${name.replaceAll("/", "__")}`;
  return existsSync(new URL(p, CORPUS)) ? read(p) : null;
};

const results = [];
const record = (gate, name, ok, detail) => results.push({ gate, name, ok, detail });

/* ---------- P0-1 quarantine + privacy zero-leak ---------- */
const HELD = ["ZRrVRuSF4cA", "eDtVMFWmf1I"];
const PUBLIC_ARTIFACTS = [
  "index.html", "en/index.html", "ru/index.html", "ar/index.html",
  "media/wall/index.html", "media/wall/en.html", "media/wall/ru.html", "media/wall/ar.html",
  "media/wall/ledger.json", "sitemap.xml",
];
{
  const leaks = [];
  for (const a of PUBLIC_ARTIFACTS) {
    const body = file(a);
    if (body === null) continue;
    for (const id of HELD) if (body.includes(id)) leaks.push(`${a} -> ${id}`);
  }
  record("P0-1 privacy", "no held IDs in public artifacts", leaks.length === 0,
    leaks.length ? leaks.join("; ") : `${PUBLIC_ARTIFACTS.length} artifacts scanned`);
}
{
  const led = JSON.parse(file("media/wall/ledger.json"));
  const bad = led.items.filter((i) => i.publication_status !== "APPROVED");
  record("P0-1 privacy", "ledger emits APPROVED only", bad.length === 0,
    bad.length ? bad.map((b) => `${b.video_id}:${b.publication_status}`).join(", ")
      : `${led.items.length} records, all APPROVED`);
  record("P0-1 privacy", "no quarantine array shipped", !("held" in led),
    "held" in led ? "ledger still contains a held[] block" : "held[] removed from public ledger");
}

/* ---------- P0-3 noindex hygiene ---------- */
{
  const publicPages = ["index.html", "en/index.html", "ru/index.html", "ar/index.html", "media/wall/index.html"];
  const bad = publicPages.filter((p) => { const b = file(p); return b && /noindex/i.test(b); });
  record("P0-3 SEO", "no noindex on public routes", bad.length === 0,
    bad.length ? bad.join(", ") : `${publicPages.length} public pages clean`);
  const review = file("media/wall/review.html");
  record("P0-3 SEO", "review page is noindex,nofollow",
    !!review && /noindex/i.test(review) && /nofollow/i.test(review),
    review ? "review.html marked" : "review.html missing");
}

/* ---------- P0-3 hreflang reciprocity ---------- */
{
  const locales = { he: "index.html", en: "en/index.html", ru: "ru/index.html", ar: "ar/index.html" };
  const problems = [];
  for (const [loc, p] of Object.entries(locales)) {
    const body = file(p);
    if (!body) { problems.push(`${loc}: page missing`); continue; }
    const tags = [...body.matchAll(/<link[^>]+hreflang="[^"]+"[^>]*>/gi)].map((m) => m[0]);
    const hrefOf = (t) => (t.match(/href="([^"]+)"/i) || [])[1];
    const have = tags.map((t) => (t.match(/hreflang="([^"]+)"/i) || [])[1]);
    for (const need of ["he", "en", "ru", "ar", "x-default"]) {
      if (!have.includes(need)) problems.push(`${loc}: missing hreflang=${need}`);
    }
    const nonAbs = tags.filter((t) => !/^https:\/\/7ya\.io\//.test(hrefOf(t) || ""));
    if (nonAbs.length) problems.push(`${loc}: ${nonAbs.length} non-absolute hreflang hrefs`);
  }
  record("P0-3 SEO", "hreflang reciprocal + x-default + absolute", problems.length === 0,
    problems.length ? problems.slice(0, 6).join("; ") : "4 locales, 5 alternates each");
}

/* ---------- P0-3 Open Graph ---------- */
{
  const locales = { he: "index.html", en: "en/index.html", ru: "ru/index.html", ar: "ar/index.html" };
  const problems = [];
  for (const [loc, p] of Object.entries(locales)) {
    const body = file(p) || "";
    const og = (prop) => (body.match(new RegExp(`<meta[^>]+property="og:${prop}"[^>]+content="([^"]*)"`, "i")) || [])[1];
    if (!og("title")) problems.push(`${loc}: og:title missing`);
    if (!og("description")) problems.push(`${loc}: og:description missing`);
    const img = og("image");
    if (!img) problems.push(`${loc}: og:image missing`);
    else if (!/^https:\/\//.test(img)) problems.push(`${loc}: og:image not absolute`);
  }
  record("P0-3 SEO", "og:title/description/image per locale", problems.length === 0,
    problems.length ? problems.join("; ") : "4 locales complete");
}

/* ---------- P0-3 JSON-LD ---------- */
{
  const pages = ["index.html", "en/index.html", "ru/index.html", "ar/index.html"];
  const problems = [];
  let blocks = 0;
  for (const p of pages) {
    const body = file(p) || "";
    const found = [...body.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
    if (!found.length) { problems.push(`${p}: no JSON-LD`); continue; }
    for (const raw of found) {
      blocks++;
      try {
        const j = JSON.parse(raw);
        const types = JSON.stringify(j);
        if (!/"(Person|WebSite|CreativeWork|ProfilePage)"/.test(types)) problems.push(`${p}: JSON-LD without Person/WebSite`);
      } catch { problems.push(`${p}: JSON-LD does not parse`); }
    }
  }
  record("P0-3 SEO", "JSON-LD parses and names the entity", problems.length === 0,
    problems.length ? problems.join("; ") : `${blocks} blocks parsed`);
}

/* ---------- P0-3 internal link resolution ---------- */
{
  const pages = ["index.html", "en/index.html", "ru/index.html", "ar/index.html", "media/wall/index.html"];
  const missing = new Set();
  let checked = 0;
  for (const p of pages) {
    const body = file(p) || "";
    const hrefs = [...body.matchAll(/href="(\/[^"#?]*)/g)].map((m) => m[1]);
    for (const h of hrefs) {
      if (h === "/") continue;
      if (/\.[a-z0-9]{2,5}$/i.test(h) && !/\.html$/i.test(h)) continue;
      checked++;
      const asFile = h.endsWith("/") ? `${h.slice(1)}index.html` : h.replace(/^\//, "");
      if (!PATHS.has(asFile) && !PATHS.has(`${asFile}/index.html`)) missing.add(h);
    }
  }
  record("P0-3 SEO", "internal links resolve in repo", missing.size === 0,
    missing.size ? [...missing].slice(0, 8).join(", ") : `${checked} links resolved`);
}

/* ---------- P0-3 robots + sitemap ---------- */
{
  const robots = file("robots.txt");
  record("P0-3 SEO", "robots.txt served at root", !!robots, robots ? `${robots.length} bytes` : "missing");
  const sm = file("sitemap.xml");
  let urls = 0, offDomain = 0;
  if (sm) {
    const all = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
    urls = all.length;
    offDomain = all.filter((u) => !u.startsWith("https://7ya.io/")).length;
  }
  record("P0-3 SEO", "sitemap.xml present and on-domain", !!sm && offDomain === 0,
    sm ? `${urls} URLs, ${offDomain} off-domain` : "missing");
}

/* ---------- manual gates, never green ---------- */
const manual = [
  "Safari iOS + Chrome Android physical devices, 4 languages",
  "In-app browsers (WhatsApp / Instagram / TikTok) player fallback",
  "GA4 Realtime: sevenya_player_view / play_start / search_outcome / contact_click",
  "WhatsApp + LinkedIn + X share preview per language",
  "Contact paths deliver to the real inbox (not spam)",
  "Cloudflare Pages build green on main + rollback commit recorded",
];

const fail = results.filter((r) => !r.ok);
const pad = (s, n) => (s + " ".repeat(n)).slice(0, n);
for (const r of results) console.log(`${r.ok ? "PASS" : "FAIL"}  ${pad(r.gate, 12)} ${pad(r.name, 44)} ${r.detail}`);
console.log("\nMANUAL (not counted as green):");
for (const m of manual) console.log(`  - ${m}`);
console.log(`\n${results.length - fail.length}/${results.length} automated gates green`);
process.exit(fail.length ? 1 : 0);
