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
export const chameleon = (tongue) =>
  `<svg class="chameleon" aria-hidden="true" viewBox="112 124 968 490"><use href="/bazig.svg#paint"/><use href="/bazig.svg#chameleon"/><use class="tongue" href="/bazig.svg#${tongue}"/></svg>`;
export function layout({ route, title, html, version, repo, siteUrl, commit }) {
  const brand = `<a href="/" class="brand"><svg role="img" aria-label="Bazig" viewBox="112 124 1966 490" width="165" height="41"><use href="/bazig.svg#logo"/></svg></a>`;
  const pageTitle = `${Bun.escapeHTML(title)} · Bazig`;
  const description = `${Bun.escapeHTML(title)}. Learn to build web applications and APIs with Bazig and Zig.`;
  const canonical = route ? `${siteUrl}${route}` : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pageTitle}</title>
<meta name="description" content="${description}">
${canonical ? `<link rel="canonical" href="${canonical}">\n<meta property="og:url" content="${canonical}">\n` : ""}<meta property="og:type" content="website">
<meta property="og:site_name" content="Bazig">
<meta property="og:title" content="${pageTitle}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${siteUrl}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Bazig — The full-stack web framework for Zig">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${siteUrl}/og.png">
<link rel="icon" href="/mark.svg"><link rel="preload" href="/manrope.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css"><script src="/app.js" defer></script></head>
<body><a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar">${brand}<a href="/docs/changelog" class="version">v${version}</a>
<nav id="nav" aria-label="Main">${Object.entries(nav)
    .map(
      ([url, text]) =>
        `<a href="${url}"${route.split("/")[1] === url.slice(1) ? ' aria-current="page"' : ""}>${text}</a>`,
    )
    .join("")}</nav>
<button id="search" aria-label="Search documentation">${search}<span>Search docs</span><kbd>Ctrl K</kbd></button>
<button id="theme" aria-label="Toggle dark mode" aria-pressed="false">${icon("M20.7 14A9 9 0 0 1 10 3.3 9 9 0 1 0 20.7 14Z")}${icon("M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5")}</button>
<a class="git" href="${repo}" aria-label="GitHub">${github}</a>
<button id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">${icon("M3 6h18M3 12h18M3 18h18")}</button>
</div></header>${html}
<footer class="wrap">${brand}<a href="/docs/api-stability">API stability</a><a href="/docs/changelog">Changelog</a><a href="${repo}/blob/${commit}/LICENSE">MIT license</a></footer>
<dialog aria-label="Search documentation"><form method="dialog">${search}<input type="search" aria-label="Search docs and API" placeholder="Search docs and API…" autofocus><button>Close</button></form><div id="results"></div></dialog>
<template id="copy"><button class="copy" aria-label="Copy code" title="Copy code">${icon("M9 8h11v13H9zM5 16H4V3h11v1", 18)}<span role="status"></span></button></template>
</body></html>`;
}

const paths = [
  [
    "/tutorials",
    "Tutorials",
    "Build your first app, add a JSON route, then deploy a notes app.",
    "M2 5q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1zM12 6v15",
  ],
  [
    "/guides",
    "Guides",
    "Connect a database, handle sign-in, or render a page with Vue.",
    "m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5",
  ],
  [
    "/api",
    "API reference",
    "Look up Zig types, function signatures, and CLI commands.",
    "M8 3H6q-2 0-2 3v3q0 3-3 3 3 0 3 3v3q0 3 2 3h2M16 3h2q2 0 2 3v3q0 3 3 3-3 0-3 3v3q0 3-2 3h-2",
  ],
];
export function home(repo) {
  return `<main id="main">
<section class="hero"><div class="wrap intro">
<div><h1>The full-stack<br>web framework<br>for <em>Zig.</em></h1>
<p>Build web apps and APIs with routing, authentication, databases, templates, and WebSockets built in.</p>
<div class="actions"><a class="primary" href="/docs/quickstart">Get started ${arrow}</a><a href="${repo}">${github} View on GitHub</a></div></div>
<div class="demo"><div class="filename">${icon("M4 3h10l6 6v12H4zM14 3v6h6M8 13h8M8 17h5", 17)}routes.zig</div>
<pre><code class="language-zig">const bazig = @import("bazig");

pub fn register(app: *bazig.Application) !void {
    try app.get("/hello/:name", hello);
}

fn hello(ctx: *bazig.Context) !void {
    const name = ctx.param("name").?;
    try ctx.json(.{ .hello = name });
}</code></pre>
<div class="run"><code><b>GET</b> /hello/Ada</code><button id="run" aria-label="Run example">${icon("M6 4v16l13-8z", 15)} Run example</button></div>
<div class="catch">${chameleon("zigzag")}<output aria-live="polite">Waiting for a request</output></div></div>
</div></section>
<section class="wrap explore"><h2>Explore Bazig</h2>
<div class="paths">${paths.map(([url, name, description, path]) => `<a href="${url}"><div>${icon(path, 26)}<h3>${name}</h3>${arrow}</div><p>${description}</p></a>`).join("")}</div></section>
<section class="wrap intro live"><div><h2>Add live features with WebSockets</h2>
<p>Register a socket next to your other routes. Bazig hands you whole messages in order, and an idle socket holds no worker.</p>
<a href="/docs/realtime#websockets">Read the WebSocket guide ${arrow}</a></div>
<div class="demo"><div class="filename">${icon("M4 3h10l6 6v12H4zM14 3v6h6M8 13h8M8 17h5", 17)}echo.zig</div>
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
<form class="run" id="echo"><b>WS</b><input name="text" aria-label="Message" value="Hello from my browser" maxlength="200" autocomplete="off" required><button>${icon("M6 4v16l13-8z", 15)} Send message</button></form><output aria-live="polite">Waiting for a message</output></div></section>
<section class="wrap intro live"><div><h2>Fail every database call in one test</h2>
<p>A sweep reruns an operation and breaks a different call each time. This checkout saves its order and receipt without a transaction, and the sweep names each call that can lose the receipt.</p>
<a href="/docs/development#fail-every-database-call">Read the testing guide ${arrow}</a></div>
<div class="demo"><div class="filename">${icon("M4 3h10l6 6v12H4zM14 3v6h6M8 13h8M8 17h5", 17)}checkout_test.zig</div>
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
<output>sweep: step 1, dropped at INSERT INTO receipts DEFAULT VALUES: MissingReceipt<br>sweep: 4 of 8 faults broke the case</output></div></section>
<section class="wrap more"><section><h2>Build with Bazig</h2><a href="/tour">Take the four-slide tour ${arrow}</a></section>
<div>${[
    ["development", "Create a typed API"],
    ["views", "Render native templates"],
    ["identity", "Add user accounts"],
    ["data", "Work with databases"],
    ["queue", "Run background jobs"],
    ["deployment", "Deploy on Linux"],
  ]
    .map(([url, label]) => `<a href="/docs/${url}">${label}${arrow}</a>`)
    .join("")}</div></section>
</main>`;
}
