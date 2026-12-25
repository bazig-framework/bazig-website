import { readFileSync } from "node:fs";

// Caddy caches assets for a day, so the URL has to change with the content.
const asset = (path) => `${path}?v=${Bun.hash(readFileSync("public" + path)).toString(36)}`;
const icon = (path, size = 20) =>
  `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
export const arrow = icon("M4 12h16m-7-7 7 7-7 7", 18);
const github = `<svg width="21" height="21" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .7a11.6 11.6 0 0 0-3.67 22.61c.58.11.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.71.08-.71 1.17.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.41-1.26.74-1.55-2.57-.29-5.28-1.29-5.28-5.73 0-1.27.45-2.3 1.19-3.12-.12-.3-.52-1.48.12-3.08 0 0 .97-.31 3.19 1.19a11.1 11.1 0 0 1 5.81 0c2.22-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.78.12 3.08.74.82 1.19 1.85 1.19 3.12 0 4.45-2.71 5.43-5.3 5.72.42.36.79 1.07.79 2.15v3.19c0 .31.21.68.8.56A11.6 11.6 0 0 0 12 .7"/></svg>`;
const search = icon("M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6");
const nav = {
  "/docs": "Docs",
  "/tutorials": "Tutorials",
  "/guides": "Guides",
  "/api": "API reference",
  "/examples": "Examples",
};
const esc = (text) => Bun.escapeHTML(String(text));
const jsonLd = (data) =>
  `<script type="application/ld+json">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script>\n`;

export const chameleon = (tongue) =>
  `<svg class="chameleon" aria-hidden="true" viewBox="112 124 968 490"><use href="/bazig.svg#paint"/><use href="/bazig.svg#chameleon"/><use class="tongue" href="/bazig.svg#${tongue}"/></svg>`;

export const homeFaqs = [
  {
    q: "What is Bazig?",
    a: "Bazig is an MIT-licensed full-stack web framework for Zig. It includes HTTP/1.1 routing, typed route contracts, OpenAPI 3.1 and TypeScript client generation, Server-Sent Events, WebSockets, SQLite/PostgreSQL/MySQL/MariaDB drivers and ORM, identity and sessions, native .bz.html templates, Vue 3 and Inertia starters, storage, caching, queues, events, mail, scheduling, Atom 1.0 feeds, Prometheus metrics, and fault-injection testing with bazig.testing.sweep.",
  },
  {
    q: "Which Zig version and operating systems does Bazig support?",
    a: "Bazig 0.1.0 requires Zig 0.17.1. Each minor release supports exactly one Zig version. Development targets Windows 11 and Linux, and production deployment targets Linux x86_64 (aarch64 compiles with -Dtarget=aarch64-linux). macOS is outside the supported scope.",
  },
  {
    q: "How do I install Bazig and start a new project?",
    a: "On Linux, run curl -fsSL https://www.bazig.tech/install.sh | sh. On Windows PowerShell, run irm https://www.bazig.tech/install.ps1 | iex. Both install a pinned commit into your user directory. Then run bazig new hello --minimal, cd hello, bazig test, and bazig serve.",
  },
  {
    q: "Which databases, caches, and frontend integrations does Bazig include?",
    a: "Database drivers cover bundled SQLite 3.55.0 (or -Dsqlite=system), pure-Zig PostgreSQL (tested on 15 and 19, with 18 passing the fault suite), MySQL 8.4 LTS and 9.x, and MariaDB 11.4 LTS. Caching supports memory, SQL, Redis 7, and Valkey 8. Frontend options include native .bz.html templates, fingerprinted assets, localization catalogs, Vue 3 SPAs, and Inertia with Vue 3.",
  },
  {
    q: "How fast is Bazig and how much memory does it use?",
    a: "Measured on bare-metal Arch Linux (Ryzen 9 9900X, Zig 0.17.1 ReleaseFast), in-process bench-http ran plaintext in 87.2 ns/req with zero timed heap allocations. Four-worker loopback benchmarks reached 712,087 req/s plaintext and 769,023 req/s JSON at 4.5 MiB peak RSS. The full-stack Bazig Journal SQLite app, measured under WSL2 on the same processor, served 5,157 to 5,302 req/s (0.69 to 0.73 ms p50) with 11.6 MB idle RSS and a 2.8 MB stripped ReleaseSafe binary.",
  },
  {
    q: "What security defaults does Bazig ship with?",
    a: "Servers listen on 127.0.0.1 by default behind a TLS reverse proxy with BAZIG_EPOLL_CONNECTIONS enabled for slow clients. Browser sessions use random server-side tokens in HttpOnly, SameSite=Lax, and Secure cookies with CSRF protection. Passwords use Argon2id with OWASP parameters, signing keys support rotation, and remote PostgreSQL, MySQL, and Redis connections support sslmode=verify-full.",
  },
  {
    q: "Where can AI assistants and coding tools read Bazig documentation cleanly?",
    a: "Every documentation and API reference page has a clean Markdown mirror at its .md URL (linked via rel=\"alternate\" type=\"text/markdown\") and also responds with Markdown directly when requested with Accept: text/markdown. Bazig also publishes /llms.txt as a structured index and /llms-full.txt as a single concatenated Markdown corpus.",
  },
  {
    q: "What license is Bazig released under and what is its stability policy?",
    a: "Bazig is MIT licensed. Version 0.1.0 is pre-1.0: minor releases can change the public API, normally after one minor release of deprecation. Security fixes can require immediate breaking changes. See the compatibility matrix and API stability policy for details.",
  },
];

export function layout({
  route,
  title,
  description,
  html,
  version,
  repo,
  siteUrl,
  commit,
  lang = "en",
  robots,
  ogType,
  alternateMarkdown,
  alternates,
  schema,
}) {
  const brand = `<a href="/" class="brand"><svg role="img" aria-label="Bazig" viewBox="112 124 1966 490" width="165" height="41"><use href="/bazig.svg#logo"/></svg></a>`;
  const pageTitle = esc(route === "/" ? `Bazig — ${title}` : `${title} · Bazig`);
  const desc = esc(
    description || `${title}. Build web applications and APIs with Bazig and Zig.`,
  );
  const canonical = route ? `${siteUrl}${route}` : "";
  const robotsMeta =
    robots || "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";
  const currentSection = route.startsWith("/fr/") ? "docs" : route.split("/")[1];
  const ogLocale = lang === "fr" ? "fr_FR" : "en_US";
  const ogAltLocale = alternates ? (lang === "fr" ? "en_US" : "fr_FR") : "";
  const hreflangTags = alternates
    ? alternates
        .map(([code, href]) => `<link rel="alternate" hreflang="${esc(code)}" href="${siteUrl}${href}">`)
        .join("\n") + "\n"
    : "";
  return `<!doctype html>
<html lang="${esc(lang)}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pageTitle}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="${esc(robotsMeta)}">
<meta name="theme-color" content="#f65310">
<meta name="application-name" content="Bazig">
${canonical ? `<link rel="canonical" href="${canonical}">\n<meta property="og:url" content="${canonical}">\n` : ""}${hreflangTags}<meta property="og:locale" content="${ogLocale}">
${ogAltLocale ? `<meta property="og:locale:alternate" content="${ogAltLocale}">\n` : ""}<meta property="og:type" content="${esc(ogType || "website")}">
<meta property="og:site_name" content="Bazig">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${siteUrl}/og.png">
<meta property="og:image:type" content="image/png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bazig — The full-stack web framework for Zig">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${pageTitle}">
<meta name="twitter:description" content="${desc}">
<meta name="twitter:image" content="${siteUrl}/og.png">
<meta name="twitter:image:alt" content="Bazig — The full-stack web framework for Zig">
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<link rel="alternate" type="application/atom+xml" title="Bazig" href="${siteUrl}/feed.xml">
<link rel="sitemap" type="application/xml" href="${siteUrl}/sitemap.xml">
${alternateMarkdown ? `<link rel="alternate" type="text/markdown" href="${siteUrl}${alternateMarkdown}">\n` : ""}<link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/jetbrains-mono.woff2" as="font" type="font/woff2" crossorigin>
<script>try{var t=localStorage.getItem("theme")}catch{}document.documentElement.classList.toggle("dark",t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)</script>
<link rel="stylesheet" href="${asset("/style.css")}"><script src="${asset("/app.js")}" defer></script>
${schema ? jsonLd(schema) : ""}</head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar">${brand}<a href="/docs/changelog" class="version">v${version}</a>
<nav id="nav" aria-label="Main">${Object.entries(nav)
    .map(
      ([url, text]) =>
        `<a href="${url}"${currentSection === url.slice(1) ? ' aria-current="page"' : ""}>${text}</a>`,
    )
    .join("")}</nav>
<button id="search" aria-label="Search documentation">${search}<span>Search docs</span><kbd>Ctrl K</kbd></button>
<button id="keyboard" aria-label="Keyboard shortcuts" title="Keyboard shortcuts (?)" aria-haspopup="dialog">${icon("M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM6 9h.1M10 9h.1M14 9h.1M18 9h.1M6 12h.1M10 12h.1M14 12h.1M18 12h.1M9 15h6", 22)}</button>
<button id="theme" aria-label="Toggle dark mode" aria-pressed="false">${icon("M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z")}${icon("M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5")}</button>
<a class="git" href="${repo}" aria-label="GitHub">${github}</a>
<button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icon("M3 6h18M3 12h18M3 18h18")}</button>
</div></header>${html}
<footer class="wrap">${brand}<a href="/docs/api-stability">API stability</a><a href="/docs/changelog">Changelog</a><a href="/fr/docs">Français</a><a href="/llms.txt">llms.txt</a><a href="/feed.xml">Feed</a><a href="/sitemap.xml">Sitemap</a><a href="${repo}/blob/${commit}/LICENSE">MIT license</a></footer>
<dialog id="search-dialog" aria-label="Search documentation"><form method="dialog">${search}<input type="search" aria-label="Search docs and API" placeholder="Search docs and API…" autofocus><button>Close</button></form><div id="results"></div></dialog>
<dialog id="shortcuts" aria-labelledby="shortcut-title">
<form method="dialog"><h2 id="shortcut-title">Keyboard shortcuts</h2><button>Close</button></form>
<label><input type="checkbox" id="vim" checked> Enable Vim navigation</label>
<dl>
<div><dt>Scroll down / up</dt><dd><kbd>j</kbd> <kbd>k</kbd></dd></div>
<div><dt>Half page down / up</dt><dd><kbd>d</kbd> <kbd>u</kbd></dd></div>
<div><dt>Jump to top / bottom</dt><dd><kbd>gg</kbd> <kbd>G</kbd></dd></div>
<div><dt>Previous / next page or slide</dt><dd><kbd>h</kbd> <kbd>l</kbd></dd></div>
<div><dt>Follow a link by typing its label</dt><dd><kbd>f</kbd></dd></div>
<div><dt>Search documentation</dt><dd><kbd>/</kbd></dd></div>
<div><dt>Show shortcuts</dt><dd><kbd>?</kbd></dd></div>
<div><dt>Cancel or close</dt><dd><kbd>Esc</kbd></dd></div>
</dl>
</dialog>
<template id="copy"><button class="copy" aria-label="Copy code" title="Copy code">${icon("M9 8h11v13H9zM5 16H4V3h11v1", 18)}${icon("m4 12.5 5.5 5.5L20 7", 18)}<span role="status"></span></button></template>
</body></html>`;
}

const file = icon("M4 3h10l6 6v12H4zM14 3v6h6M8 13h8M8 17h5", 17);
const play = icon("M6 4v16l13-8z", 15);
const jsonTarget = `<span class="catch-target" aria-hidden="true"><code>{}</code></span>`;
const wsMascot = `<div class="ws-mascot" aria-hidden="true">${chameleon("zigzag")}<span class="ws-zzz">z<span>z</span></span></div>`;
const sweepOkIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.4 2.4 4.8-5.4"/></svg>`;
const sweepFailIcon = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="m9.5 9.5 5 5m0-5-5 5"/></svg>`;

const builtIn = [
  ["/docs/contracts", "Routing and APIs", "Typed route contracts that export OpenAPI 3.1 and generate TypeScript clients."],
  ["/docs/data", "Databases", "Drivers for SQLite, PostgreSQL, MySQL and MariaDB, with an ORM and migrations."],
  ["/docs/identity", "Accounts", "Argon2id passwords, server-side sessions and CSRF protection."],
  ["/docs/views", "Interfaces", "Native .bz.html templates, Vue 3 single-page apps, or Inertia with Vue."],
  ["/docs/services", "Services", "Queues, scheduling, mail, storage and events. Cache in memory, SQL, Redis or Valkey."],
  ["/docs/deployment", "Production", "Linux deployment behind a TLS proxy, with Prometheus metrics when you want them."],
];
// Orders/receipts left after each fault, recorded from a real sweep of this checkout on SQLite.
const sweepFaults = ["busy", "dropped", "reply_lost", "crash"];
const sweepCalls = [
  ["BEGIN", "BEGIN", null, ["0/0", "0/0", "0/0", "0/0"]],
  ["INSERT orders", "INSERT INTO orders DEFAULT VALUES", ["0/0", "0/0", "1/0", "0/0"], ["0/0", "0/0", "0/0", "0/0"]],
  ["INSERT receipts", "INSERT INTO receipts DEFAULT VALUES", ["1/0", "1/0", "1/1", "1/0"], ["0/0", "0/0", "0/0", "0/0"]],
  ["COMMIT", "COMMIT", null, ["0/0", "0/0", "1/1", "0/0"]],
];
const sweepRows = sweepCalls
  .map(
    ([label, call, plain, tx]) =>
      `<tr${plain ? "" : " hidden"}><th scope="row">${label}</th>${sweepFaults
        .map(
          (fault, i) =>
            `<td><button type="button" class="sweep-cell${plain && plain[i][0] !== plain[i][2] ? " is-fail" : ""}" data-fault="${fault}" data-call="${call}"${plain ? ` data-plain="${plain[i]}"` : ""} data-tx="${tx[i]}">${sweepOkIcon}${sweepFailIcon}</button></td>`,
        )
        .join("")}</tr>`,
  )
  .join("");
const lessons = [
  ["/docs/quickstart", "Your first Bazig app", "Install the CLI, create a project and serve a page."],
  ["/docs/first-route", "Add a JSON route", "Turn a name in the URL into a tested JSON response."],
  ["/docs/tutorial", "Deploy a notes app", "Add accounts and SQLite, then put it on a Linux server."],
  ["/tour", "Take the four-slide tour", "Follow one request from URL to JSON without installing anything."],
];
const linkRows = (entries) =>
  `<div class="rows">${entries
    .map(([url, name, text]) => `<a href="${url}"><h3>${esc(name)}</h3><p>${esc(text)}</p>${arrow}</a>`)
    .join("")}</div>`;
// Every bar in a chart shares one scale, so its length always matches its number.
const bars = (rows) => {
  const max = Math.max(...rows.map(([, , value]) => value));
  return `<div class="bars">${rows
    .map(
      ([label, note, value, text, reference]) =>
        `<div class="bar-row"><span class="bar-label">${label} <small>${note}</small></span><span class="bar-track"><span class="bar-fill${reference ? " is-reference" : ""}" style="width:${((100 * value) / max).toFixed(1)}%"></span></span><strong>${text}</strong></div>`,
    )
    .join("")}</div>`;
};
const throughput = (rows) => bars(rows.map(([label, note, value, text]) => [label, note, value, text || `${value.toLocaleString("en-US")} req/s`]));
const latency = (engine, raw, batched, loop) =>
  `<div class="bar-group"><h4>${engine} <em>${(loop / batched).toFixed(1)}× faster than N+1</em></h4>${bars([
    ["Batched <code>db.load</code>", "2 queries", batched, `${batched} µs`],
    ["Raw SQL JOIN", "1 query", raw, `${raw} µs`, true],
    ["N+1 loop", "21 queries", loop, `${loop} µs`, true],
  ])}</div>`;
export function home(repo, version, siteUrl) {
  return `<main id="main">
<section class="hero"><div class="wrap intro">
<div><h1>The full-stack<br>web framework<br>for <em>Zig.</em></h1>
<p>Build web apps and APIs with routing, authentication, databases, templates, and WebSockets built in.</p>
<div class="actions"><a class="primary" href="/docs/quickstart">Get started ${arrow}</a><a href="${repo}">${github} View on GitHub</a></div>
<dl class="install"><div><dt>Linux</dt><dd><code>curl -fsSL ${siteUrl}/install.sh | sh</code></dd></div>
<div><dt>Windows</dt><dd><code>irm ${siteUrl}/install.ps1 | iex</code></dd></div></dl>
<p class="needs">Bazig ${esc(version)} needs Zig 0.17.1 and Git.</p></div>
<div class="demo"><div class="filename">${file}routes.zig</div>
<pre><code class="language-zig">const bazig = @import("bazig");

pub fn register(app: *bazig.Application) !void {
    try app.get("/hello/:name", hello);
}

fn hello(ctx: *bazig.Context) !void {
    const name = ctx.param("name").?;
    try ctx.json(.{ .hello = name });
}</code></pre>
<div class="run"><code><b>GET</b> /hello/Ada</code><button id="run" aria-label="Run example">${play} Run example</button></div>
<div class="catch">${chameleon("zigzag")}<output aria-live="polite">Waiting for a request</output>${jsonTarget}</div></div>
</div></section>
<section class="wrap built"><h2>Built in, from route to deploy</h2>
${linkRows(builtIn)}</section>
<section class="wrap intro live"><div><h2>Add live features with WebSockets</h2>
<p>Register a socket next to your other routes. Bazig hands you whole messages in order, and an idle socket holds no worker.</p>
<a href="/docs/realtime#websockets">Read the WebSocket guide ${arrow}</a></div>
<div class="demo"><div class="filename">${file}echo.zig</div>
<pre><code class="language-zig">const bazig = @import("bazig");
const Socket = bazig.websocket.Socket;
const Message = bazig.websocket.Message;

pub fn register(app: *bazig.Application) !void {
    try app.websocket("/echo", "echo", .{
        .max_sockets = 100,
        .max_message = 1024,
    }, echo);
}

fn echo(ctx: *bazig.Context) !void {
    _ = try ctx.websocket({}, .{ .message = reply });
}

fn reply(_: void, s: Socket, m: Message) !void {
    try s.send(m.kind, m.data);
}</code></pre>
<div class="ws-wire ws-idle" id="ws-wire" aria-hidden="true">
<span class="ws-node">Browser</span>
<div class="ws-track"><span class="ws-line"></span><span class="ws-packet"></span><span class="ws-status" id="ws-status">not connected</span></div>
${wsMascot}
</div>
<form class="run" id="echo"><b>WS</b><input name="text" aria-label="Message" value="Hello, Bazig" maxlength="200" autocomplete="off" required><button>${play} Send message</button></form><output aria-live="polite">Waiting for a message</output></div></section>
<section class="wrap intro live flip"><div><h2>Fail every database call in one test</h2>
<p>A sweep reruns an operation and breaks a different call each time. This checkout saves its order and receipt without a transaction, and the sweep names each call that can lose the receipt.</p>
<a href="/docs/development#fail-every-database-call">Read the testing guide ${arrow}</a></div>
<div class="demo"><div class="filename">${file}checkout_test.zig</div>
<pre><code class="language-zig">const Faults = bazig.testing.Faults;

const Checkout = struct {
    shop: Shop,

    pub fn init(c: *Checkout, faults: *Faults) !void {
        try c.shop.open(faults);
    }
    pub fn deinit(c: *Checkout) void {
        c.shop.close();
    }
    pub fn act(c: *Checkout) !void {
        try c.shop.placeOrder();
    }
    pub fn check(c: *Checkout) !void {
        const orders = try c.shop.count("orders");
        const receipts = try c.shop.count("receipts");
        if (orders != receipts)
            return error.MissingReceipt;
    }
};

test "every order has a receipt" {
    try bazig.testing.sweep(Checkout, .{});
}</code></pre>
<div class="sweep-lab" id="sweep-lab">
<div class="sweep-head"><span id="sweep-title">What each fault does to the checkout</span><button type="button" class="sweep-toggle" id="sweep-tx">Wrap in transaction</button></div>
<table aria-labelledby="sweep-title"><thead><tr><th scope="col">Call</th>${sweepFaults.map((fault) => `<th scope="col">${fault.replace("_", "_<wbr>")}</th>`).join("")}</tr></thead>
<tbody>${sweepRows}</tbody></table>
</div>
<output class="failed" id="sweep-out" aria-live="polite"><span class="fail">sweep: step 1, dropped at INSERT INTO receipts DEFAULT VALUES: MissingReceipt</span><small>sweep: 4 of 8 faults broke the case</small></output></div></section>
<section class="wrap measured"><h2>Measured, and ready to rerun</h2>
<p>Every run used a Ryzen 9 9900X and Zig 0.17.1. Each report names its script, settings and limits.</p>
<div class="bench-box" id="bench-box">
<div class="bench-tabs" role="tablist" aria-label="Benchmark suites">
<button type="button" role="tab" id="tab-http" aria-selected="true" aria-controls="panel-http">HTTP</button>
<button type="button" role="tab" id="tab-data" aria-selected="false" aria-controls="panel-data">Database</button>
<button type="button" role="tab" id="tab-journal" aria-selected="false" aria-controls="panel-journal">Full app</button>
</div>
<div class="bench-panel" role="tabpanel" id="panel-http" aria-labelledby="tab-http">
<div class="bench-head"><h3>HTTP/1.1 requests per second</h3><p>Bare-metal Arch Linux, ReleaseFast. The epoll run uses more workers and connections than the loopback runs.</p></div>
${throughput([
    ["Linux epoll baseline", "12 workers, 4,096 connections, 1.08 ms p50", 3770000, "3.77M req/s"],
    ["JSON over loopback", "4 workers, 4 clients, 4.6 µs p50", 769023],
    ["Plaintext over loopback", "4 workers, 4 clients, 5.3 µs p50", 712087],
  ])}
<div class="bench-stats"><span><b>87.2 ns</b> per request in-process</span><span><b>4.5 MiB</b> loopback peak RSS</span><span><b>33.8 MiB</b> for 100,000 open connections</span><a href="/docs/benchmarking#native-linux-measurements--2026-12-21">Full HTTP report ${arrow}</a></div>
</div>
<div class="bench-panel" role="tabpanel" id="panel-data" aria-labelledby="tab-data" hidden>
<div class="bench-head"><h3>Time to load 20 posts and their authors</h3><p>Bare-metal Arch Linux, ReleaseFast. Shorter bars are faster. Each database has its own scale.</p></div>
<div class="bars-grouped">${latency("PostgreSQL 18.7", 33, 34, 224)}${latency("MariaDB 13.1.2", 16, 22, 142)}${latency("SQLite 3.55, in memory", 3, 8, 24)}</div>
<div class="bench-stats"><span><b>+1 µs</b> over raw SQL on PostgreSQL</span><a href="/docs/data-performance">Full database report ${arrow}</a></div>
</div>
<div class="bench-panel" role="tabpanel" id="panel-journal" aria-labelledby="tab-journal" hidden>
<div class="bench-head"><h3>Bazig Journal, 1,000 articles in SQLite</h3><p>WSL2 Ubuntu, ReleaseSafe. Server-rendered HTML pages requested by 4 persistent clients.</p></div>
${throughput([
    ["Search, a few matches", "0.69 ms p50", 5302],
    ["Article page", "0.71 ms p50", 5241],
    ["Category page", "0.73 ms p50", 5201],
    ["Home, pages 1–10", "0.73 ms p50", 5157],
    ["Search, all 1,000 match", "1.85 ms p50", 2077],
  ])}
<div class="bench-stats"><span><b>3.3 ms</b> startup</span><span><b>11.6 MB</b> idle RSS</span><span><b>22.8 MB</b> peak RSS</span><span><b>2.8 MB</b> stripped binary</span><a href="/docs/journal-performance">Full Journal report ${arrow}</a></div>
</div>
</div></section>
<section class="wrap faq" aria-labelledby="faq-heading">
<div><h2 id="faq-heading">Frequently asked questions</h2>
<p class="faq-note">Using an AI assistant or editor? Point it at <a href="/llms.txt">llms.txt</a> or <a href="/llms-full.txt">llms-full.txt</a>, or request any doc with <code>Accept: text/markdown</code>.</p></div>
<div class="faq-list">${homeFaqs
    .map(
      ({ q, a }) =>
        `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`,
    )
    .join("")}</div>
</section>
<section class="start"><div class="wrap"><h2>${chameleon("zigzag")}Start building</h2>
${linkRows(lessons)}</div></section>
</main>`;
}
