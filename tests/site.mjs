import assert from "node:assert/strict";

const base = process.argv[2] || "http://127.0.0.1:8000";
const pages = new Map();
async function read(path) {
  if (!pages.has(path)) {
    const response = await fetch(base + path);
    assert.equal(response.status, 200, path);
    pages.set(path, await response.text());
  }
  return pages.get(path);
}

const home = await read("/");
assert.match(home, /href="\/docs\/quickstart"/);
assert.match(home, /"@type":"SoftwareApplication"/);
assert.match(home, /"@type":"SoftwareSourceCode"/);
assert.match(home, /"@type":"FAQPage"/);
const guide = await read("/docs/quickstart");
assert.match(guide, /rel="alternate" type="text\/markdown" href="https:\/\/www\.bazig\.tech\/docs\/quickstart\.md"/);
assert.match(guide, /rel="alternate" hreflang="fr" href="https:\/\/www\.bazig\.tech\/fr\/docs\/demarrage"/);
const frGuide = await read("/fr/docs/demarrage");
assert.match(frGuide, /<html lang="fr">/);
assert.match(frGuide, /rel="alternate" hreflang="en" href="https:\/\/www\.bazig\.tech\/docs\/quickstart"/);
assert.match(await read("/fr/docs"), /Documentation en français/);
for (const script of ["/install.sh", "/install.ps1"]) {
  const body = await read(script);
  assert.ok(guide.includes("https://www.bazig.tech" + script));
  assert.doesNotMatch(body, /@BAZIG_/);
  assert.match(body, /zig build install-cli/);
  assert.match(body, /git fetch|git -C .* fetch/);
  assert.match(body, /commit='[a-f0-9]{40}'|commit = '[a-f0-9]{40}'/);
}
assert.match(await read("/tour"), /A request in Bazig/);
assert.match(await read("/docs/first-route"), /ctx\.json/);
assert.match(await read("/docs/architecture"), /Ten engineering principles/);
assert.match(await read("/docs/benchmarking"), /Performance measurements/);
assert.match(await read("/docs/journal-performance"), /5,241/);
assert.match(await read("/api/context"), /pub fn json/);
assert.match(await read("/api/context"), /"@type":"APIReference"/);
assert.match(await read("/docs/changelog"), /First public release of Bazig/);

// Markdown mirrors + Accept: text/markdown content negotiation
const quickMd = await fetch(base + "/docs/quickstart.md");
assert.equal(quickMd.status, 200, "/docs/quickstart.md");
assert.match(quickMd.headers.get("content-type") || "", /text\/markdown/);
assert.match(await quickMd.text(), /^# Your first Bazig app/m);
const negotiatedDoc = await fetch(base + "/docs/quickstart", { headers: { Accept: "text/markdown" } });
assert.equal(negotiatedDoc.status, 200, "negotiated /docs/quickstart");
assert.match(negotiatedDoc.headers.get("content-type") || "", /text\/markdown/);
assert.match(await negotiatedDoc.text(), /^# Your first Bazig app/m);
const negotiatedHome = await fetch(base + "/", { headers: { Accept: "text/markdown" } });
assert.equal(negotiatedHome.status, 200, "negotiated /");
assert.match(negotiatedHome.headers.get("content-type") || "", /text\/markdown/);
assert.match(await negotiatedHome.text(), /^# Bazig/m);

const llms = await read("/llms.txt");
assert.match(llms, /^# Bazig/m);
assert.match(llms, /## Optional/);
assert.match(llms, /https:\/\/www\.bazig\.tech\/docs\/quickstart\.md/);
assert.match(llms, /https:\/\/www\.bazig\.tech\/fr\/docs\/demarrage\.md/);
assert.match(llms, /https:\/\/www\.bazig\.tech\/llms-full\.txt/);
const llmsFull = await read("/llms-full.txt");
assert.match(llmsFull, /# Bazig — Complete Documentation & API Reference/);
assert.match(llmsFull, /# Performance measurements/);
const feed = await fetch(base + "/feed.xml");
assert.equal(feed.status, 200, "/feed.xml");
assert.match(feed.headers.get("content-type") || "", /application\/atom\+xml/);
const feedBody = await feed.text();
assert.match(feedBody, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom" xml:lang="en">/);
assert.match(feedBody, /<entry>/);
const robots = await read("/robots.txt");
assert.match(robots, /Sitemap: https:\/\/www\.bazig\.tech\/sitemap\.xml/);
assert.match(robots, /Content-Signal: ai-train=yes, search=yes, ai-input=yes/);
assert.match(robots, /OAI-SearchBot/);
assert.match(robots, /PerplexityBot/);
const sitemap = await read("/sitemap.xml");
assert.match(sitemap, /<loc>https:\/\/www\.bazig\.tech\/docs\/quickstart<\/loc><lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/);
assert.match(sitemap, /xhtml:link rel="alternate" hreflang="fr" href="https:\/\/www\.bazig\.tech\/fr\/docs\/demarrage"/);
assert.match(sitemap, /<loc>https:\/\/www\.bazig\.tech\/docs\/architecture<\/loc>/);
const og = await fetch(base + "/og.png");
assert.equal(og.status, 200, "/og.png");
assert.equal(og.headers.get("content-type"), "image/png");
const socket = new WebSocket(base.replace(/^http/, "ws") + "/echo");
const reply = await new Promise((resolve, reject) => {
  socket.onopen = () => socket.send("ping");
  socket.onmessage = (event) => resolve(event.data);
  socket.onerror = () => reject(Error("The echo socket failed"));
});
assert.equal(reply, "ping");
socket.close();
for (const path of ["/unknown", "/docs/unknown", "/docs/a/b", "/fr/docs/unknown"]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 404, path);
  const body = await response.text();
  assert.match(body, /Page not found/);
  assert.match(body, /name="robots" content="noindex, follow"/);
}
for (const [symbol, group, href] of JSON.parse(await read("/search.json"))) {
  const [path, id] = href.split("#");
  const page = await read(path);
  if (id) assert.ok(page.includes('id="' + id + '"'), group + " search for " + symbol);
}
for (const [path, page] of pages) {
  if (!page.startsWith("<!doctype")) continue;
  assert.equal(page.match(/href="\/bazig.svg#logo"/g)?.length, 2, path + " header and footer branding");
  assert.match(page, /<meta name="description" content="[^"]{30,}"/, path + " description");
  assert.match(page, /<script type="application\/ld\+json">/, path + " JSON-LD");
  for (const [, url] of page.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
    const [route, hash] = url.split("#");
    const target = await read(route || path);
    if (hash) assert.ok(target.includes('id="' + hash + '"'), path + " links to " + url);
  }
}
console.log("Checked", pages.size, "linked resources");
