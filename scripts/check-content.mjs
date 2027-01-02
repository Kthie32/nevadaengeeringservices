#!/usr/bin/env node
/**
 * Acceptance checks run against the BUILT HTML (run `npm run build` first).
 *   npm run check:content
 * Exits 1 if any check fails.
 */
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(".next/server/app");
if (!fs.existsSync(root)) {
  console.error("No build output found. Run `npm run build` first.");
  process.exit(1);
}

const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(dir)) {
    const p = path.join(dir, f);
    if (fs.statSync(p).isDirectory()) walk(p);
    else if (f.endsWith(".html")) pages.push(p);
  }
})(root);

const forbidden = [
  [/href="#"/, 'href="#"'],
  [/chatgpt\.com/i, "chatgpt.com link"],
  [/ftwitter/i, "ftwitter typo"],
  [/href="https?:\/\/(www\.)?(facebook|youtube|twitter|instagram|linkedin|x)\.com\/?"/i, "bare social-domain link"],
  [/\bAgency\b/, '"Agency" template leftover'],
  [/Assiatance/i, '"Assiatance" typo'],
  [/googles/i, '"googles" typo'],
  [/gmial/i, '"gmial" typo'],
  [/Add a line that tells users/i, "builder instruction text"],
  [/ekit_modal/i, "Elementor modal ID"],
  [/Bweyogeree\b/, '"Bweyogeree" misspelling'],
  [/ISO[- ]compliant|OSHA|absolute integrity|state-of-the-art/i, "unsupported claim"],
  [/Lorem ipsum/i, "lorem ipsum"],
];

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">");

let failures = 0;
const fail = (page, msg) => {
  failures++;
  console.log(`✗ ${page}: ${msg}`);
};

const seenTitles = new Map();

for (const file of pages) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  if (rel.startsWith("_not-found")) continue;
  const html = fs.readFileSync(file, "utf8");

  for (const [re, label] of forbidden) if (re.test(html)) fail(rel, `contains ${label}`);

  const title = decode((html.match(/<title>([^<]*)<\/title>/) || [])[1] ?? "");
  const desc = decode((html.match(/<meta name="description" content="([^"]*)"/) || [])[1] ?? "");
  if (!title) fail(rel, "missing <title>");
  else if (title.length > 60) fail(rel, `title is ${title.length} chars (>60): "${title}"`);
  if (title) {
    if (seenTitles.has(title)) fail(rel, `duplicate title also used on ${seenTitles.get(title)}`);
    seenTitles.set(title, rel);
  }
  if (!desc) fail(rel, "missing meta description");
  else if (desc.length < 150 || desc.length > 160) fail(rel, `meta description is ${desc.length} chars (want 150–160)`);
  if (!/<link rel="canonical"/.test(html)) fail(rel, "missing canonical");
  if (!/property="og:title"/.test(html) || !/name="twitter:card"/.test(html)) fail(rel, "missing Open Graph / Twitter tags");

  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) fail(rel, `has ${h1s} <h1> elements`);

  for (const img of html.match(/<img\b[^>]*>/g) || []) if (!/\salt="/.test(img)) fail(rel, `image without alt: ${img.slice(0, 80)}…`);

  for (const wa of html.match(/https:\/\/wa\.me\/[^"]*/g) || []) if (!/\?text=/.test(wa)) fail(rel, `WhatsApp link without prefilled text: ${wa}`);
}

// Content-level checks
// (Content is stored in src/content/data/*.json — edited from /admin.)
const readJson = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const { productCategories, products } = readJson("src/content/data/products.json");
const descs = [...productCategories, ...products].map((p) => p.description);
const dupes = descs.filter((d, i) => descs.indexOf(d) !== i);
if (dupes.length) fail("src/content/data/products.json", `duplicate descriptions: ${dupes.join(" | ")}`);

const { services } = readJson("src/content/data/services.json");
const slugs = services.map((s) => s.slug);
if (!slugs.length || new Set(slugs).size !== slugs.length) fail("src/content/data/services.json", `service slugs must be unique (found ${slugs.length}, ${new Set(slugs).size} unique)`);
const bulletBlocks = services.map((s) => JSON.stringify(s.bullets));
if (new Set(bulletBlocks).size !== bulletBlocks.length) fail("src/content/data/services.json", "two services share identical bullets");

console.log(`\nChecked ${pages.length} pages.`);
if (pages.length < 10) {
  console.log("Too few built pages found — did the build fail?");
  process.exit(1);
}
if (failures) {
  console.log(`${failures} problem(s) found.`);
  process.exit(1);
}
console.log("All acceptance checks passed ✓");
