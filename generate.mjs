import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
import { layout, home, homeFaqs, arrow, chameleon } from "./layout.mjs";

const read = (path) => readFileSync(path, "utf8");
const root = "vendor/bazig";
const framework = (path) => read(root + "/" + path);
const revision = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = revision("rev-parse", ":" + root);
if (commit !== revision("-C", root, "rev-parse", "HEAD"))
  throw Error("Run git submodule update --init to check out the pinned Bazig revision");
const commitDateIso = revision("-C", root, "show", "-s", "--format=%cI", "HEAD");
const updatedAt = new Date(commitDateIso).toISOString().replace(/\.\d{3}Z$/, "Z");
const lastmod = updatedAt.slice(0, 10);
const escape = Bun.escapeHTML;
const xmlEscape = (text) =>
  String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
const version = framework("build.zig.zon").match(/\.version = "([^"]+)"/)[1];
const repo = "https://github.com/bazig-framework/bazig";
const siteUrl = "https://www.bazig.tech";
const output = "src/generated/";
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
const files = [];
const routes = [];
const sitemapAlternates = new Map();
const mdRoutes = [];
const mdFiles = new Map();
function emit(path, data, type = "text/html; charset=utf-8", mdFile = null) {
  const file = files.length + (extname(path) || ".html");
  writeFileSync(output + file, data);
  const mdExpr = mdFile ? `@embedFile("${mdFile}")` : "null";
  files.push(`    .{ "${path}", @embedFile("${file}"), "${type}", ${mdExpr} },`);
  return file;
}

if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error("Invalid installer version");
for (const script of ["install.sh", "install.ps1"]) {
  const body = framework(script)
    .replaceAll("@BAZIG_COMMIT@", commit)
    .replaceAll("@BAZIG_VERSION@", version);
  emit("/" + script, body, "text/plain; charset=utf-8");
}

const groups = {
  Tutorials: "quickstart first-route tutorial",
  Essentials: "development generators http contracts openapi typescript cookbook",
  "User interfaces": "views assets i18n vue inertia feed",
  "Data and accounts": "data persistence identity keys storage cache redis",
  "Application services": "services queue scheduler events notifications mail realtime modules",
  Production: "deployment metrics observability troubleshooting",
  Engineering: "architecture benchmarking data-performance journal-performance services-performance",
  Examples: "journal fullstack",
  Reference: "changelog compatibility api-stability dependencies",
};
const engineeringDocs = new Set(groups.Engineering.split(" "));
const labels = {
  quickstart: "Your first Bazig app",
  "first-route": "Add a JSON route",
  tutorial: "Deploy a notes app",
  development: "CLI, API starter and tests",
  data: "Databases and ORM",
  http: "HTTP and routing",
  persistence: "Forms and sessions",
  inertia: "Inertia",
  keys: "Signing keys",
  deployment: "Linux deployment",
  dependencies: "Dependencies",
  architecture: "Architecture and philosophy",
  benchmarking: "Performance measurements",
  "data-performance": "Data Mapper performance",
  "journal-performance": "Journal performance",
  "services-performance": "Services performance",
};
const docDescriptions = {
  development:
    "Use the Bazig CLI, scaffold API and MVC starters, run live reload, write fast in-process tests, and run fault-injection sweeps with bazig.testing.sweep.",
  http: "Configure Bazig HTTP/1.1 routing, middleware, request lifetimes, streaming uploads, gzip/Brotli, Linux epoll, OpenSSL 3 TLS, and graceful shutdown.",
  contracts:
    "Declare typed route contracts next to Zig handlers to validate inputs and outputs, export OpenAPI 3.1 schemas, and generate typed Fetch clients.",
  openapi:
    "Export OpenAPI 3.1 documents, interactive Scalar API docs, schema diffs, and generated Fetch clients directly from Bazig typed route contracts.",
  cookbook:
    "Practical Bazig recipes for Zig 0.17.1 covering routing, validation, databases, sessions, uploads, queues, mail, SSE, WebSockets, and deployment.",
  views:
    "Compile native .bz.html templates into checked Zig code with automatic HTML escaping, layouts, partials, and request-scoped view models.",
  data: "Driver-free bazig_db SQL/ORM layer with bundled SQLite 3.55.0 and pure-Zig PostgreSQL, MySQL, and MariaDB drivers, migrations, and batched relations.",
  persistence:
    "Store application data in SQLite, render and validate HTML forms, and protect user actions with server-side sessions and CSRF tokens in Bazig.",
  keys: "Sign and verify values, cookies, and URLs with HMAC-SHA256 using bazig.keys.Keyring and zero-downtime key rotation via BAZIG_PREVIOUS_KEYS.",
  cache:
    "Configure bounded in-memory, SQL, and distributed lock caches with explicit entry/byte budgets and TTL expiration in bazig_cache.",
  services:
    "Combine Bazig storage, cache, queues, events, mail, notifications, and scheduler modules into one resilient Zig application with failure recovery.",
  queue:
    "Run typed background jobs inline, record them in tests, or persist them in SQLite, PostgreSQL, or MySQL with leases, retries, and worker recovery.",
  benchmarking:
    "Reproducible Bazig v0.1.0 benchmarks on native Linux (Zig 0.17.1): 87.2 ns/req in-process, 712K req/s loopback, 3.77M req/s epoll, and 100K conns in 33.8 MiB.",
  "data-performance":
    "Benchmark comparison of raw SQL JOIN, Bazig Data Mapper batched db.load, and N+1 loops on SQLite, PostgreSQL 18.7 (6.6x faster), and MariaDB 13.1 (6.5x).",
  "journal-performance":
    "Linux performance report for Bazig Journal (1,000 SQLite FTS5 articles): 5,157 to 5,302 req/s, 0.71 ms p50, 11.6 MB idle RSS, 2.8 MB stripped binary.",
  "services-performance":
    "Measured overhead of Bazig memory cache, local storage, SQL queue, events, mail encoding, scheduler, and Redis/Valkey against raw hand-written baselines.",
  compatibility:
    "Supported platforms for Bazig 0.1.1: Zig 0.17.1, Linux x86_64/aarch64, Windows 11, PostgreSQL 15–19, MySQL 8.4/9, MariaDB 11.4, SQLite 3.55, Redis/Valkey.",
  "api-stability":
    "Pre-1.0 public API stability policy for Bazig: deprecation windows, security fixes, api-surface.txt tracking, and one Zig compiler version per minor release.",
  changelog:
    "Bazig release notes and upgrade steps. 0.1.1 brings faster SQLite and HTTP, lower memory use, quicker Journal search, and safer Vite detection in the CLI.",
};

// French documentation (vendor/bazig/docs/fr/) paired with English equivalents for hreflang
const frDocsOrder = [
  ["demarrage", "Démarrage rapide", "/docs/quickstart"],
  ["tutoriel", "Tutoriel de production", "/docs/tutorial"],
  ["http", "HTTP/1.1 et routage", "/docs/http"],
  ["donnees", "Bases de données et ORM", "/docs/data"],
  ["identite", "Identité et comptes", "/docs/identity"],
  ["deploiement", "Déploiement Linux", "/docs/deployment"],
  ["compatibilite", "Matrice de compatibilité", "/docs/compatibility"],
  ["stabilite-api", "Stabilité de l’API", "/docs/api-stability"],
  ["depannage", "Dépannage", "/docs/troubleshooting"],
];
const enToFr = new Map([["/docs", "/fr/docs"]]);
const frToEn = new Map([["/fr/docs", "/docs"]]);
for (const [slugName, , enRoute] of frDocsOrder) {
  const frRoute = "/fr/docs/" + slugName;
  enToFr.set(enRoute, frRoute);
  frToEn.set(frRoute, enRoute);
}
function pairAlternates(route) {
  if (enToFr.has(route)) {
    const fr = enToFr.get(route);
    return [
      ["en", route],
      ["fr", fr],
      ["x-default", route],
    ];
  }
  if (frToEn.has(route)) {
    const en = frToEn.get(route);
    return [
      ["en", en],
      ["fr", route],
      ["x-default", en],
    ];
  }
  return null;
}

const docs = new Map();
const frDocs = new Map();
const api = new Map();
const index = [];
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^\p{L}\p{N} _-]/gu, "")
    .replaceAll(" ", "-");
const plain = (html) => html.replace(/<[^>]*>/g, "").replaceAll("&amp;", "&");
function anchorIds() {
  const seen = new Set(["main", "theme", "menu", "nav", "copy", "results", "search"]);
  return (text) => {
    const base = slug(text) || "section";
    let id = base;
    for (let i = 1; seen.has(id); i++) id = base + "-" + i;
    seen.add(id);
    return id;
  };
}
function truncate(text, max = 158) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const slice = clean.slice(0, max - 1);
  const sentence = Math.max(slice.lastIndexOf(". "), slice.lastIndexOf("! "), slice.lastIndexOf("? "));
  if (sentence >= 72) return slice.slice(0, sentence + 1).trim();
  const word = slice.lastIndexOf(" ");
  return (word > 60 ? slice.slice(0, word) : slice).replace(/[,;:\s]+$/, "") + "…";
}
function summarize(markdown, fallback) {
  const stripped = markdown
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(/^#{1,6}\s.*$/gm, "\n")
    .replace(/^\|.*$/gm, "\n")
    .replace(/^[>*\-\d.]+\s+/gm, "")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/\*([^*]+)\*/g, "$1");
  const paragraphs = stripped
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 25 && !p.startsWith("<"));
  if (!paragraphs.length) return fallback;
  let combined = paragraphs[0];
  if (combined.length < 95 && paragraphs[1]) combined += " " + paragraphs[1];
  return truncate(combined);
}
function decodeHash(url) {
  const i = url.indexOf("#");
  if (i < 0) return url;
  try {
    return url.slice(0, i + 1) + decodeURIComponent(url.slice(i + 1));
  } catch {
    return url;
  }
}
function resolveDocUrl(url, base, absolute = false) {
  if (/^(?:[a-z]+:|#)/.test(url)) return url.startsWith("#") ? decodeHash(url) : url;
  if (url.startsWith("/")) return absolute ? siteUrl + url : url;
  const target = new URL(url, repo + "/blob/" + commit + "/" + base).href;
  const frGuide = target.match(/\/blob\/[^/]+\/docs\/fr\/([\w-]+)\.md(#.*)?$/);
  if (frGuide) return (absolute ? siteUrl : "") + "/fr/docs/" + frGuide[1] + decodeHash(frGuide[2] || "");
  const guide = target.match(/\/blob\/[^/]+\/docs\/(?:engineering\/)?([\w-]+)\.md(#.*)?$/);
  if (guide) return (absolute ? siteUrl : "") + "/docs/" + guide[1] + decodeHash(guide[2] || "");
  return target;
}
function rewriteMarkdownLinks(markdown, base) {
  return markdown.replace(/\]\(([^)\s]+)\)/g, (match, url) => {
    const resolved = resolveDocUrl(url, base, true);
    return `](${resolved})`;
  });
}
function breadcrumbLd(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: siteUrl + path,
    })),
  };
}
function organizationLd() {
  return {
    "@type": "Organization",
    "@id": siteUrl + "/#organization",
    name: "Bazig",
    url: siteUrl + "/",
    logo: siteUrl + "/og.png",
    sameAs: [repo],
  };
}

for (const [group, names] of Object.entries(groups)) {
  for (const name of names.split(" ")) {
    const isEngineering = engineeringDocs.has(name);
    const base = name === "changelog" ? "" : isEngineering ? "docs/engineering/" : "docs/";
    let source = ["quickstart", "first-route"].includes(name)
      ? read("content/" + name + ".md")
      : framework(base + (name === "changelog" ? "CHANGELOG" : name) + ".md");
    if (name === "quickstart") source = source.replaceAll("@VERSION@", version);
    const route = "/docs/" + name;
    const idFor = anchorIds();
    const toc = [];
    const [heading, ...body] = source.trim().split("\n");
    const rawBody = body.join("\n").trim();
    const title = heading.slice(2).trim().replaceAll("`", "");
    const label = labels[name] || title;
    const seoTitle = title.length > 52 ? label : title;
    const description =
      docDescriptions[name] ||
      summarize(rawBody, `${title}. Documentation for Bazig v${version} and Zig 0.17.1.`);
    index.push([label, group, route]);
    const html = Bun.markdown
      .html(rawBody)
      .replace(/href="([^"]+)"/g, (attr, url) => `href="${resolveDocUrl(url, base, false)}"`)
      .replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, text) => {
        const section = plain(text);
        const id = idFor(section);
        index.push([section, label, route + "#" + id]);
        if (level === "2") toc.push([section, "#" + id]);
        return `<h${level} id="${id}"><a href="#${id}">${text}</a></h${level}>`;
      })
      .replaceAll("<table>", '<div class="scroll"><table>')
      .replaceAll("</table>", "</table></div>");
    const markdown =
      `# ${title}\n\n` +
      `> Source: ${siteUrl}${route}\n` +
      `> Group: ${group} · Bazig v${version} (Zig 0.17.1)\n\n` +
      rewriteMarkdownLinks(rawBody, base) +
      "\n";
    docs.set(route, { name, group, title, seoTitle, label, description, toc, html, markdown });
  }
}

for (const [name, label] of frDocsOrder) {
  const base = "docs/fr/";
  const source = framework(base + name + ".md");
  const route = "/fr/docs/" + name;
  const idFor = anchorIds();
  const toc = [];
  const [heading, ...body] = source.trim().split("\n");
  const rawBody = body.join("\n").trim();
  const title = heading.slice(2).trim().replaceAll("`", "");
  const seoTitle = label;
  const description = summarize(
    rawBody,
    `${title}. Documentation Bazig v${version} pour Zig 0.17.1 en français.`,
  );
  index.push([label, "Français", route]);
  const html = Bun.markdown
    .html(rawBody)
    .replace(/href="([^"]+)"/g, (attr, url) => `href="${resolveDocUrl(url, base, false)}"`)
    .replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, text) => {
      const section = plain(text);
      const id = idFor(section);
      if (level === "2") toc.push([section, "#" + id]);
      return `<h${level} id="${id}"><a href="#${id}">${text}</a></h${level}>`;
    })
    .replaceAll("<table>", '<div class="scroll"><table>')
    .replaceAll("</table>", "</table></div>");
  const markdown =
    `# ${title}\n\n` +
    `> Source: ${siteUrl}${route}\n` +
    `> Langue: fr · Bazig v${version} (Zig 0.17.1)\n\n` +
    rewriteMarkdownLinks(rawBody, base) +
    "\n";
  frDocs.set(route, { name, group: "Guides en français", title, seoTitle, label, description, toc, html, markdown });
}

for (const part of framework("api-surface.txt").trim().split(/^# /m).slice(1)) {
  const [file, ...lines] = part.trim().split("\n");
  const isZig = file.endsWith(".zig");
  const name = isZig ? file.slice(4, -4) : file;
  const label =
    {
      context: "Context",
      application: "Application",
      config: "Config",
      server: "Server",
      workspace: "Workspace",
    }[name] || name;
  const group = label.includes("/") ? label.split("/")[0] : isZig ? "Core" : "CLI";
  const route = "/api/" + name.replaceAll("/", "-").replace("bazig --help", "cli");
  const source = isZig ? framework(file).split(/\r?\n/) : [];
  const idFor = anchorIds();
  const toc = [];
  const title = label === "root" ? "bazig" : label;
  index.push([title, "API reference", route]);
  let html = isZig
    ? `<p><a href="${repo}/blob/${commit}/${file}">${file}</a></p>`
    : '<p>See <a href="/docs/development">the CLI guide</a> for usage and configuration.</p>';
  const mdLines = [
    `# ${title}`,
    "",
    `> Source: ${siteUrl}${route}`,
    isZig
      ? `> File: ${repo}/blob/${commit}/${file}`
      : `> Usage: ${siteUrl}/docs/development`,
    "",
  ];
  const symbolNames = [];
  let pos = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    let signature = line.trim();
    const symName =
      signature.match(/^(?:pub (?:inline |extern |threadlocal )?(?:const|fn|var) )?([\w]+)\b/)?.[1] ||
      signature;
    const id = idFor(symName === "bazig" ? signature : symName);
    const symbol = isZig ? title + "." + symName : signature;
    if (symbolNames.length < 6 && !symbolNames.includes(symName)) symbolNames.push(symName);
    index.push([symbol, "API reference", route + "#" + id]);
    let detail = "";
    if (isZig) {
      const start = source.findIndex((s, i) => i >= pos && s.trim().startsWith(signature));
      if (start >= 0) {
        pos = start + 1;
        let first = start;
        while (source[first - 1]?.trim().startsWith("///")) first--;
        detail = source
          .slice(first, start)
          .map((s) => s.trim().slice(3))
          .join(" ")
          .trim();
        if (signature.endsWith("(")) {
          for (const s of source.slice(pos)) {
            signature += "\n" + s.trimEnd().replace(/ \{$/, "");
            if (s.trim().startsWith(")")) break;
          }
        }
      }
    }
    if (isZig) toc.push([symName, "#" + id]);
    html += `<section id="${id}" class="signature"><a href="#${id}"><code${isZig ? ' class="language-zig"' : ""}>${escape(signature)}</code></a>${detail ? "<p>" + escape(detail).replace(/`([^`]+)`/g, "<code>$1</code>") + "</p>" : ""}</section>`;
    mdLines.push("```zig", signature, "```");
    if (detail) mdLines.push("", detail);
    mdLines.push("");
  }
  const description = isZig
    ? truncate(
        `API reference for ${title} (${file}) in Bazig v${version} for Zig 0.17.1. Public declarations include ${symbolNames.join(", ")}.`,
      )
    : `API reference for ${title} in Bazig v${version}. View flags, subcommands, environment variables, and configuration options.`;
  api.set(route, {
    group,
    title,
    seoTitle: title,
    label,
    description,
    html,
    toc,
    markdown: mdLines.join("\n").trim() + "\n",
  });
}

// Emit /llms.txt first so "/" can negotiate Accept: text/markdown directly to it
const llmsSections = [
  "# Bazig",
  "",
  `> Bazig v${version} is an MIT-licensed full-stack web framework for Zig 0.17.1. It provides HTTP/1.1 routing, typed route contracts, OpenAPI 3.1 and TypeScript client generation, Server-Sent Events, WebSockets, SQLite/PostgreSQL/MySQL/MariaDB drivers and ORM, identity and sessions (Argon2id + CSRF), native .bz.html templates, Vue 3 and Inertia starters, storage, caching (memory, SQL, Redis, Valkey), queues, events, mail, scheduling, Atom 1.0 feeds, Prometheus metrics, and fault-injection testing (bazig.testing.sweep).`,
  "",
  `Key facts: Zig 0.17.1 required; Linux x86_64 production deployment (aarch64 compiles) and Windows 11/Linux development; macOS unsupported; pre-1.0 MIT license; repository ${repo}.`,
  "",
  "## Install & Discovery",
  "",
  `- [Linux installer](${siteUrl}/install.sh): Pin and build the Bazig CLI on Linux`,
  `- [Windows PowerShell installer](${siteUrl}/install.ps1): Pin and build the Bazig CLI on Windows`,
  `- [Full Markdown corpus](${siteUrl}/llms-full.txt): Single-file complete documentation and API reference`,
  `- [Atom 1.0 feed](${siteUrl}/feed.xml): Releases and core documentation updates`,
  `- [XML sitemap](${siteUrl}/sitemap.xml): Full index of HTML documentation pages`,
  "",
];
for (const [group, names] of Object.entries(groups)) {
  llmsSections.push(`## ${group}`, "");
  for (const name of names.split(" ")) {
    const route = "/docs/" + name;
    const p = docs.get(route);
    llmsSections.push(`- [${p.label}](${siteUrl}${route}.md): ${p.description}`);
  }
  llmsSections.push("");
}
llmsSections.push("## Guides en français", "");
for (const [route, p] of frDocs) {
  llmsSections.push(`- [${p.label}](${siteUrl}${route}.md): ${p.description}`);
}
llmsSections.push("", "## Optional", "");
for (const [route, p] of api) {
  llmsSections.push(`- [API: ${p.title}](${siteUrl}${route}.md): ${p.description}`);
}
llmsSections.push("");
const llmsFile = emit("/llms.txt", llmsSections.join("\n"), "text/plain; charset=utf-8");

function contents(pages, filter = () => true) {
  return [...new Set([...pages.values()].map((p) => p.group))]
    .filter(filter)
    .map(
      (group) =>
        `<section><h2>${group}</h2>${[...pages]
          .filter(([, p]) => p.group === group)
          .map(([url, p]) => `<a href="${url}">${escape(p.label.replace(group + "/", ""))}</a>`)
          .join("")}</section>`,
    )
    .join("");
}
function described(pages, group) {
  return `<div class="rows">${[...pages]
    .filter(([, p]) => p.group === group)
    .map(([url, p]) => `<a href="${url}"><h2>${escape(p.label)}</h2><p>${escape(p.description)}</p>${arrow}</a>`)
    .join("")}</div>`;
}
function page(route, title, html, opts = {}) {
  routes.push(route);
  if (opts.alternates) sitemapAlternates.set(route, opts.alternates);
  emit(
    route,
    layout({
      route,
      title,
      description: opts.description,
      html,
      version,
      repo,
      siteUrl,
      commit,
      lang: opts.lang || "en",
      robots: opts.robots,
      ogType: opts.ogType,
      alternateMarkdown: opts.alternateMarkdown,
      alternates: opts.alternates,
      schema: opts.schema,
    }),
    "text/html; charset=utf-8",
    opts.mdFile || null,
  );
}
function crumbsHtml(items) {
  return `<nav class="crumbs" aria-label="Breadcrumb"><ol>${items
    .map(([name, path], i) =>
      i === items.length - 1
        ? `<li aria-current="page">${escape(name)}</li>`
        : `<li><a href="${path}">${escape(name)}</a></li>`,
    )
    .join("")}</ol></nav>`;
}

const tour = [
  [
    "Match a route",
    "A browser asks for /hello/Ada. Bazig matches the GET method and the path, then calls hello with a request context.",
    'try app.get("/hello/:name", hello);',
    "/docs/http",
    "HTTP and routing",
  ],
  [
    "Read the name",
    "The route reserves one segment for :name. The handler can read it as a slice that lives for this request.",
    'const name = ctx.param("name").?;',
    "/api/context#param",
    "Context.param",
  ],
  [
    "Send JSON",
    "The handler gives Bazig a Zig value. Bazig serializes it and sends the response with the JSON content type.",
    "try ctx.json(.{ .hello = name });",
    "/hello/Ada",
    "See the live response",
  ],
  [
    "Test the result",
    "The test client exercises the same route without starting a server. Check both the HTTP status and the exact response body.",
    'try response.expectStatus(.ok);\ntry response.expectBody("{\\"hello\\":\\"Ada\\"}");',
    "/docs/first-route",
    "Build and test this route",
  ],
];
const tourUrl = (i) => (i === 0 ? "/tour" : "/tour/" + (i + 1));
tour.forEach(([title, body, code, link, action], i) => {
  const url = tourUrl(i);
  const crumbs = [
    ["Home", "/"],
    ["Examples", "/examples"],
    [title, url],
  ];
  index.push([title, "A request in Bazig", url]);
  page(
    url,
    title,
    `<main id="main" class="wrap presentation">
    ${crumbsHtml(crumbs)}
    <h1>${title}</h1><p>${body}</p>
    <pre><code class="language-zig">${escape(code)}</code></pre>
    <a href="${link}">${action}</a>
    <nav class="actions" aria-label="Slides">
    <a rel="prev" href="${i ? tourUrl(i - 1) : "/"}">${i ? "Previous" : "Home"}</a>
    <span>A request in Bazig, ${i + 1} of ${tour.length}</span>
    <a rel="next" class="primary" href="${i + 1 < tour.length ? tourUrl(i + 1) : "/docs/quickstart"}">${i + 1 < tour.length ? "Next" : "Get started"} ${arrow}</a>
    </nav></main>`,
    {
      description: truncate(`Slide ${i + 1} of ${tour.length} in the Bazig request tour: ${body}`),
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "LearningResource",
            name: `${title} — Bazig request tour (${i + 1}/${tour.length})`,
            description: body,
            url: siteUrl + url,
            inLanguage: "en",
            programmingLanguage: "Zig",
            about: { "@id": siteUrl + "/#software" },
            isPartOf: { "@id": siteUrl + "/#website" },
          },
          breadcrumbLd(crumbs),
        ],
      },
    },
  );
});

const homeDescription =
  `Bazig v${version}: MIT-licensed full-stack web framework for Zig 0.17.1 with routing, SQL/ORM, auth, templates, Vue/Inertia, WebSockets, and fault testing.`;
page("/", "The full-stack web framework for Zig", home(repo, version, siteUrl), {
  description: homeDescription,
  alternateMarkdown: "/llms.txt",
  mdFile: llmsFile,
  schema: {
    "@context": "https://schema.org",
    "@graph": [
      organizationLd(),
      {
        "@type": "WebSite",
        "@id": siteUrl + "/#website",
        name: "Bazig",
        url: siteUrl + "/",
        description: homeDescription,
        inLanguage: ["en", "fr"],
        publisher: { "@id": siteUrl + "/#organization" },
      },
      {
        "@type": "SoftwareApplication",
        "@id": siteUrl + "/#software",
        name: "Bazig",
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Linux, Windows",
        softwareVersion: version,
        license: "https://opensource.org/licenses/MIT",
        url: siteUrl + "/",
        downloadUrl: repo,
        codeRepository: repo,
        programmingLanguage: "Zig",
        description: homeDescription,
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
        },
        author: { "@id": siteUrl + "/#organization" },
      },
      {
        "@type": "SoftwareSourceCode",
        name: "Bazig Framework",
        codeRepository: repo,
        programmingLanguage: "Zig",
        runtimePlatform: "Zig 0.17.1",
        license: "https://opensource.org/licenses/MIT",
        targetProduct: { "@id": siteUrl + "/#software" },
      },
      {
        "@type": "FAQPage",
        mainEntity: homeFaqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: {
            "@type": "Answer",
            text: a,
          },
        })),
      },
    ],
  },
});

const directoryDescriptions = {
  "/docs":
    "Bazig docs for Zig 0.17.1: tutorials, HTTP routing, SQL/ORM, auth, templates, Vue/Inertia, services, benchmarks, and Linux deployment.",
  "/tutorials":
    "Step-by-step Bazig tutorials: install the CLI, create your first Zig web app, add a JSON route with tests, and deploy a notes app to Linux.",
  "/guides":
    "Bazig guides for HTTP, typed contracts, OpenAPI 3.1, TypeScript clients, databases, identity, queues, mail, WebSockets, SSE, and deployment.",
  "/examples":
    "Interactive and runnable Bazig examples: the four-slide request tour, WebSocket chat, Bazig Journal, services demo, and Inertia Vue app.",
  "/api":
    "Searchable API reference for public Zig declarations, configuration fields, environment variables, and CLI commands in Bazig v" +
    version +
    ".",
};
for (const [path, title, pages, filter] of [
  ["/docs", "Documentation", docs],
  ["/tutorials", "Tutorials", docs, "Tutorials"],
  ["/guides", "Guides", docs, (g) => !["Tutorials", "Reference", "Examples", "Engineering"].includes(g)],
  ["/examples", "Examples", docs, "Examples"],
  ["/api", "API reference", api],
]) {
  const desc = directoryDescriptions[path];
  const crumbs = [
    ["Home", "/"],
    [title, path],
  ];
  index.push([title, "Bazig", path]);
  const text = {
    "/docs":
      'Start with a local app or jump to a topic. Core guides are also available in <a href="/fr/docs">French</a>.',
    "/tutorials": "Work through the first two lessons in order, then take a notes app to production.",
    "/examples":
      `Watch a request go from URL to JSON in <a href="/tour">a four-slide presentation</a>, or run a project from the checkout. For WebSockets, <code>zig build chat</code> serves <a href="${repo}/blob/${commit}/examples/chat/main.zig">a chat room</a>.`,
    "/guides": "Choose the part of your application you’re working on.",
    "/api": "Browse public declarations by source file, or search by symbol, such as Context.json.",
  }[path];
  page(
    path,
    title,
    `<main class="wrap directory" id="main"><h1 class="${path.slice(1)}">${chameleon("zigzag")}${title}</h1><p>${text}</p>${typeof filter === "string" ? described(pages, filter) : `<div class="topics">${contents(pages, filter)}</div>`}</main>`,
    {
      description: desc,
      alternates: pairAlternates(path),
      schema: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "CollectionPage",
            name: `${title} · Bazig`,
            description: desc,
            url: siteUrl + path,
            inLanguage: "en",
            about: { "@id": siteUrl + "/#software" },
            isPartOf: { "@id": siteUrl + "/#website" },
          },
          breadcrumbLd(crumbs),
        ],
      },
    },
  );
}

// French docs index
const frIndexDesc =
  "Documentation Bazig v" +
  version +
  " en français pour Zig 0.17.1 : démarrage rapide, tutoriel, HTTP/1.1, bases de données, identité, déploiement Linux et dépannage.";
page(
  "/fr/docs",
  "Documentation en français",
  `<main class="wrap directory" id="main"><h1 class="docs">${chameleon("zigzag")}Documentation</h1><p>Guides principaux de Bazig v${version} en français. Consultez également <a href="/docs">toute la documentation en anglais</a>.</p><div class="topics">${contents(frDocs)}</div></main>`,
  {
    lang: "fr",
    description: frIndexDesc,
    alternates: pairAlternates("/fr/docs"),
    schema: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          name: "Documentation en français · Bazig",
          description: frIndexDesc,
          url: siteUrl + "/fr/docs",
          inLanguage: "fr",
          about: { "@id": siteUrl + "/#software" },
          isPartOf: { "@id": siteUrl + "/#website" },
        },
        breadcrumbLd([
          ["Accueil", "/"],
          ["Documentation en français", "/fr/docs"],
        ]),
      ],
    },
  },
);

for (const [pages, cfg] of [
  [docs, { isApi: false, lang: "en", parent: "/docs", parentLabel: "Docs", homeLabel: "Home", browse: "Browse documentation", tocLabel: "On this page", mdLabel: "View as Markdown", prevLabel: "Previous", nextLabel: "Next" }],
  [frDocs, { isApi: false, lang: "fr", parent: "/fr/docs", parentLabel: "Docs (FR)", homeLabel: "Accueil", browse: "Parcourir les guides", tocLabel: "Sur cette page", mdLabel: "Voir en Markdown", prevLabel: "Précédent", nextLabel: "Suivant" }],
  [api, { isApi: true, lang: "en", parent: "/api", parentLabel: "API reference", homeLabel: "Home", browse: "Browse API", tocLabel: "On this page", mdLabel: "View as Markdown", prevLabel: "Previous", nextLabel: "Next" }],
]) {
  const urls = [...pages.keys()];
  for (let i = 0; i < urls.length; i++) {
    const route = urls[i];
    const p = pages.get(route);
    const mdRoute = route + ".md";
    const mdFile = emit(mdRoute, p.markdown, "text/markdown; charset=utf-8");
    mdRoutes.push(mdRoute);
    mdFiles.set(route, mdFile);
    const side = contents(pages).replace(`href="${route}"`, `aria-current="page" href="${route}"`);
    const prev = urls[i - 1];
    const next = urls[i + 1];
    const crumbs = [
      [cfg.homeLabel, "/"],
      [cfg.parentLabel, cfg.parent],
      [p.label, route],
    ];
    const alternates = pairAlternates(route);
    const langSwitch =
      cfg.lang === "en" && enToFr.has(route)
        ? `<a href="${enToFr.get(route)}">Français</a>`
        : cfg.lang === "fr" && frToEn.has(route)
          ? `<a href="${frToEn.get(route)}">English</a>`
          : "";
    const pagerLinks = [
      prev ? `<a class="prev" rel="prev" href="${prev}">${cfg.prevLabel} · ${escape(pages.get(prev).label)}</a>` : "<span></span>",
      next ? `<a class="next" rel="next" href="${next}">${cfg.nextLabel} · ${escape(pages.get(next).label)} ${arrow}</a>` : "",
    ].join("");
    const articleLd = cfg.isApi
      ? {
          "@type": "APIReference",
          headline: p.title,
          description: p.description,
          url: siteUrl + route,
          mainEntityOfPage: siteUrl + route,
          dateModified: updatedAt,
          inLanguage: "en",
          programmingLanguage: "Zig",
          assemblyVersion: version,
          targetPlatform: "Zig 0.17.1",
          about: { "@id": siteUrl + "/#software" },
          author: { "@id": siteUrl + "/#organization" },
          publisher: { "@id": siteUrl + "/#organization" },
          isPartOf: { "@id": siteUrl + "/#website" },
        }
      : {
          "@type": "TechArticle",
          headline: p.title,
          description: p.description,
          url: siteUrl + route,
          mainEntityOfPage: siteUrl + route,
          dateModified: updatedAt,
          inLanguage: cfg.lang,
          programmingLanguage: "Zig",
          articleSection: p.group,
          about: { "@id": siteUrl + "/#software" },
          author: { "@id": siteUrl + "/#organization" },
          publisher: { "@id": siteUrl + "/#organization" },
          isPartOf: { "@id": siteUrl + "/#website" },
        };
    page(
      route,
      p.seoTitle || p.title,
      `<main class="wrap reader" id="main">
      <nav class="side" aria-label="Topics"><details open><summary>${cfg.browse}</summary>${side}</details></nav>
      <article><div class="meta-bar">${crumbsHtml(crumbs)}<div class="meta-links">${langSwitch}<a href="${mdRoute}">${cfg.mdLabel}</a></div></div>
      <h1>${escape(p.title)}</h1>${p.html}
      <nav class="pager" aria-label="Page navigation">${pagerLinks}</nav></article>
      <nav class="toc" aria-label="${cfg.tocLabel}">${p.toc.length ? `<strong>${cfg.tocLabel}</strong>` : ""}${p.toc.map(([text, href]) => `<a href="${href}">${escape(text)}</a>`).join("")}</nav>
    </main>`,
      {
        lang: cfg.lang,
        description: p.description,
        ogType: "article",
        alternateMarkdown: mdRoute,
        alternates,
        mdFile,
        schema: {
          "@context": "https://schema.org",
          "@graph": [articleLd, breadcrumbLd(crumbs)],
        },
      },
    );
  }
}

writeFileSync(
  output + "missing.html",
  layout({
    route: "",
    title: "Page not found",
    description:
      "The requested page could not be found on Bazig. Browse the documentation, tutorials, guides, or API reference.",
    robots: "noindex, follow",
    version,
    repo,
    siteUrl,
    commit,
    html: `<main class="wrap directory missing" id="main">${chameleon("miss")}<h1>Page not found</h1>
    <p>Nothing lives at this address. Check the link or search the docs.</p>
    <div class="actions"><a class="primary" href="/docs">Browse the docs ${arrow}</a><a href="/">Go home</a></div></main>`,
  }),
);

// Build /llms-full.txt (complete clean Markdown corpus)
const llmsFull = [
  "# Bazig — Complete Documentation & API Reference",
  "",
  `> Version: ${version} | Zig: 0.17.1 | License: MIT | Commit: ${commit} | Updated: ${lastmod}`,
  `> Website: ${siteUrl} | Repository: ${repo}`,
  "",
  "## Frequently asked questions",
  "",
  ...homeFaqs.flatMap(({ q, a }) => [`### ${q}`, "", a, ""]),
  "---",
  "",
  ...[...docs.values()].map((p) => p.markdown + "\n---\n"),
  ...[...api.values()].map((p) => p.markdown + "\n---\n"),
].join("\n");
emit("/llms-full.txt", llmsFull, "text/plain; charset=utf-8");

// Build RFC 4287 Atom 1.0 feed (/feed.xml)
const feedRoutes = [
  "/docs/changelog",
  "/docs/quickstart",
  "/docs/first-route",
  "/docs/architecture",
  "/docs/benchmarking",
  "/docs/journal-performance",
  "/docs/data-performance",
  "/docs/services-performance",
  "/docs/compatibility",
  "/docs/deployment",
].filter((r) => docs.has(r));
const feedXml = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <id>${siteUrl}/feed.xml</id>
  <title>Bazig — Web Framework for Zig</title>
  <subtitle>Releases, documentation, architecture notes, and Linux benchmarks for Bazig v${xmlEscape(version)}.</subtitle>
  <updated>${updatedAt}</updated>
  <author><name>Bazig</name><uri>${siteUrl}/</uri></author>
  <link rel="alternate" type="text/html" href="${siteUrl}/"/>
  <link rel="self" type="application/atom+xml" href="${siteUrl}/feed.xml"/>
${feedRoutes
  .map((route) => {
    const p = docs.get(route);
    return `  <entry>
    <id>${siteUrl}${route}?v=${xmlEscape(version)}</id>
    <title>${xmlEscape(p.label)}</title>
    <link rel="alternate" type="text/html" href="${siteUrl}${route}"/>
    <updated>${updatedAt}</updated>
    <summary type="text">${xmlEscape(p.description)}</summary>
  </entry>`;
  })
  .join("\n")}
</feed>
`;
emit("/feed.xml", feedXml, "application/atom+xml; charset=utf-8");

emit("/search.json", JSON.stringify(index), "application/json");
const aiBots = [
  "OAI-SearchBot",
  "GPTBot",
  "ChatGPT-User",
  "ClaudeBot",
  "Claude-Web",
  "PerplexityBot",
  "Google-Extended",
  "Applebot-Extended",
  "Amazonbot",
  "meta-externalagent",
  "DuckAssistBot",
];
emit(
  "/robots.txt",
  [
    "# Bazig — https://www.bazig.tech",
    `# AI documentation index: ${siteUrl}/llms.txt`,
    `# Full Markdown corpus: ${siteUrl}/llms-full.txt`,
    "",
    "User-agent: *",
    "Content-Signal: ai-train=yes, search=yes, ai-input=yes",
    "Allow: /",
    "",
    ...aiBots.flatMap((bot) => [`User-agent: ${bot}`, "Allow: /", ""]),
    `Sitemap: ${siteUrl}/sitemap.xml`,
    "",
  ].join("\n"),
  "text/plain; charset=utf-8",
);

const sitemapUrls = routes
  .map((route) => {
    const alts = sitemapAlternates.get(route);
    const altXml = alts
      ? "\n" +
        alts
          .map(([code, href]) => `    <xhtml:link rel="alternate" hreflang="${code}" href="${siteUrl}${href}"/>`)
          .join("\n") +
        "\n  "
      : "";
    return `  <url><loc>${siteUrl}${route}</loc><lastmod>${lastmod}</lastmod>${altXml}</url>`;
  })
  .join("\n");
emit(
  "/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${sitemapUrls}\n</urlset>\n`,
  "application/xml; charset=utf-8",
);
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".txt": "text/plain",
};
for (const name of readdirSync("public").sort())
  emit("/" + name, readFileSync("public/" + name), types[extname(name)]);
writeFileSync(output + "files.zig", "pub const files = .{\n" + files.join("\n") + "\n};\n");
console.log(
  `Generated ${routes.length} HTML routes (${frDocs.size + 1} FR), ${mdRoutes.length} Markdown mirrors, llms.txt, llms-full.txt, feed.xml, sitemap.xml, and ${files.length} embedded files (lastmod ${lastmod}).`,
);
