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

assert.match(await read("/"), /href="\/docs\/quickstart"/);
const guide = await read("/docs/quickstart");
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
assert.match(await read("/api/context"), /pub fn json/);
assert.match(await read("/docs/changelog"), /First public release of Bazig/);
assert.match(await read("/robots.txt"), /Sitemap: https:\/\/www\.bazig\.tech\/sitemap\.xml/);
assert.match(await read("/sitemap.xml"), /<loc>https:\/\/www\.bazig\.tech\/docs\/quickstart<\/loc>/);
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
for (const path of ["/unknown", "/docs/unknown", "/docs/a/b"]) {
  const response = await fetch(base + path);
  assert.equal(response.status, 404, path);
  assert.match(await response.text(), /Page not found/);
}
for (const [symbol, group, href] of JSON.parse(await read("/search.json"))) {
  const [path, id] = href.split("#");
  const page = await read(path);
  if (id) assert.ok(page.includes('id="' + id + '"'), group + " search for " + symbol);
}
for (const [path, page] of pages) {
  if (!page.startsWith("<!doctype")) continue;
  assert.equal(page.match(/href="\/bazig.svg#logo"/g)?.length, 2, path + " header and footer branding");
  for (const [, url] of page.matchAll(/(?:href|src)="([/#][^"]*)"/g)) {
    const [route, hash] = url.split("#");
    const target = await read(route || path);
    if (hash) assert.ok(target.includes('id="' + hash + '"'), path + " links to " + url);
  }
}
console.log("Checked", pages.size, "linked resources");
