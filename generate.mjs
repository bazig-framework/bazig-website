import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
import { layout, home, arrow, chameleon } from "./layout.mjs";

const read = (path) => readFileSync(path, "utf8");
const root = "vendor/bazig";
const framework = (path) => read(root + "/" + path);
const revision = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();
const commit = revision("rev-parse", ":" + root);
if (commit !== revision("-C", root, "rev-parse", "HEAD"))
  throw Error("Run bun run build to check out the pinned Bazig revision");
const escape = Bun.escapeHTML;
const version = framework("build.zig.zon").match(/\.version = "([^"]+)"/)[1];
const repo = "https://github.com/bazig-framework/bazig";
const siteUrl = "https://www.bazig.tech";
const output = "src/generated/";
mkdirSync(output, { recursive: true });
const files = [];
const routes = [];
function emit(path, data, type = "text/html; charset=utf-8") {
  const file = files.length + (extname(path) || ".html");
  writeFileSync(output + file, data);
  files.push(`    .{ "${path}", @embedFile("${file}"), "${type}" },`);
}

if (!/^\d+\.\d+\.\d+$/.test(version)) throw Error("Invalid installer version");
for (const script of ["install.sh", "install.ps1"]) {
  const body = framework(script).replaceAll("@BAZIG_COMMIT@", commit).replaceAll("@BAZIG_VERSION@", version);
  emit("/" + script, body, "text/plain; charset=utf-8");
}

const groups = {
  Tutorials: "quickstart first-route tutorial",
  Essentials: "development generators http contracts openapi typescript cookbook",
  "User interfaces": "views assets i18n vue inertia feed",
  "Data and accounts": "data persistence identity keys storage cache redis",
  "Application services": "services queue scheduler events notifications mail realtime modules",
  Production: "deployment metrics observability troubleshooting",
  Examples: "journal fullstack",
  Reference: "changelog compatibility api-stability dependencies",
};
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
};
const docs = new Map();
const api = new Map();
const index = [];
const slug = (text) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9 _-]/g, "")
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

for (const [group, names] of Object.entries(groups)) {
  for (const name of names.split(" ")) {
    const base = name === "changelog" ? "" : "docs/";
    let source = ["quickstart", "first-route"].includes(name)
      ? read("content/" + name + ".md")
      : framework(base + (name === "changelog" ? "CHANGELOG" : name) + ".md");
    if (name === "quickstart") source = source.replaceAll("@VERSION@", version);
    const route = "/docs/" + name;
    const idFor = anchorIds();
    const toc = [];
    const [heading, ...body] = source.trim().split("\n");
    const title = heading.slice(2).trim().replaceAll("`", "");
    const label = labels[name] || title;
    index.push([label, group, route]);
    const html = Bun.markdown
      .html(body.join("\n"))
      .replace(/href="([^"]+)"/g, (attr, url) => {
        if (/^(?:[a-z]+:|[/#])/.test(url)) return attr;
        const target = new URL(url, repo + "/blob/" + commit + "/" + base).href;
        const guide = target.match(/\/blob\/[^/]+\/docs\/([\w-]+)\.md(#.*)?$/);
        return `href="${guide ? "/docs/" + guide[1] + (guide[2] || "") : target}"`;
      })
      .replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, text) => {
        const section = plain(text);
        const id = idFor(section);
        index.push([section, label, route + "#" + id]);
        if (level === "2") toc.push([section, "#" + id]);
        return `<h${level} id="${id}"><a href="#${id}">${text}</a></h${level}>`;
      })
      .replaceAll("<table>", '<div class="scroll"><table>')
      .replaceAll("</table>", "</table></div>");
    docs.set(route, { group, title, label, toc, html });
  }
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
  const title = label === "root" ? "bazig" : label;
  index.push([title, "API reference", route]);
  let html = isZig
    ? `<p><a href="${repo}/blob/${commit}/${file}">${file}</a></p>`
    : '<p>See <a href="/docs/development">the CLI guide</a> for usage and configuration.</p>';
  let pos = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    let signature = line.trim();
    const name =
      signature.match(/^(?:pub (?:inline |extern |threadlocal )?(?:const|fn|var) )?([\w]+)\b/)?.[1] ||
      signature;
    const id = idFor(name === "bazig" ? signature : name);
    const symbol = isZig ? title + "." + name : signature;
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
    html += `<section id="${id}" class="signature"><a href="#${id}"><code>${escape(signature)}</code></a>${detail ? "<p>" + escape(detail).replace(/`([^`]+)`/g, "<code>$1</code>") + "</p>" : ""}</section>`;
  }
  api.set(route, { group, title, label, html, toc: [] });
}

function contents(pages, filter = () => true) {
  return [...new Set([...pages.values()].map((p) => p.group))]
    .filter(filter)
    .map(
      (group) =>
        `<section><h2>${group}</h2>${[...pages]
          .filter(([, p]) => p.group === group)
          .map(([url, p]) => `<a href="${url}">${escape(p.label)}${arrow}</a>`)
          .join("")}</section>`,
    )
    .join("");
}
function page(route, title, html) {
  routes.push(route);
  emit(route, layout({ route, title, html, version, repo, siteUrl, commit }));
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
  index.push([title, "A request in Bazig", tourUrl(i)]);
  page(
    tourUrl(i),
    title,
    `<main id="main" class="wrap presentation">
    <p>A request in Bazig · ${i + 1} of ${tour.length}</p>
    <h1>${title}</h1><p>${body}</p>
    <pre><code class="language-zig">${escape(code)}</code></pre>
    <a href="${link}">${action}</a>
    <nav class="actions" aria-label="Slides">
    <a rel="prev" href="${i ? tourUrl(i - 1) : "/"}">${i ? "Previous" : "Home"}</a>
    <a rel="next" class="primary" href="${i + 1 < tour.length ? tourUrl(i + 1) : "/docs/quickstart"}">${i + 1 < tour.length ? "Next" : "Get started"} ${arrow}</a>
    </nav></main>`,
  );
});
page("/", "The full-stack web framework for Zig", home(repo));
for (const [path, title, pages, filter] of [
  ["/docs", "Documentation", docs],
  ["/tutorials", "Tutorials", docs, (g) => g === "Tutorials"],
  ["/guides", "Guides", docs, (g) => !["Tutorials", "Reference", "Examples"].includes(g)],
  ["/examples", "Examples", docs, (g) => g === "Examples"],
  ["/api", "API reference", api],
]) {
  index.push([title, "Bazig", path]);
  const text = {
    "/docs": "Start with a local app or jump to a topic.",
    "/tutorials": "Work through the first two lessons in order, then take a notes app to production.",
    "/examples":
      `Watch a request go from URL to JSON in <a href="/tour">a four-slide presentation</a>, or run a project from the checkout. For WebSockets, <code>zig build chat</code> serves <a href="${repo}/blob/${commit}/examples/chat/main.zig">a chat room</a>.`,
    "/guides": "Choose the part of your application you’re working on.",
    "/api": "Browse public declarations by source file, or search by symbol, such as Context.json.",
  }[path];
  page(
    path,
    title,
    `<main class="wrap directory" id="main"><h1 class="${path.slice(1)}">${chameleon("zigzag")}${title}</h1><p>${text}</p><div class="topics">${contents(pages, filter)}</div></main>`,
  );
}
for (const pages of [docs, api]) {
  const isApi = pages === api;
  const urls = [...pages.keys()];
  for (const [route, p] of pages) {
    const side = contents(pages).replace(`href="${route}"`, `aria-current="page" href="${route}"`);
    const next = urls[urls.indexOf(route) + 1];
    const parent = isApi ? "/api" : "/docs";
    page(
      route,
      p.title,
      `<main class="wrap reader" id="main">
      <nav class="side" aria-label="Topics"><details open><summary>Browse ${isApi ? "API" : "documentation"}</summary>${side}</details></nav>
      <article><a href="${parent}">${isApi ? "API reference" : "Docs"}</a> / ${p.group}
      <h1>${escape(p.title)}</h1>${p.html}
      ${next && pages.get(next).group === p.group ? `<a class="next" href="${next}">Next · ${escape(pages.get(next).label)} ${arrow}</a>` : ""}</article>
      <nav class="toc" aria-label="On this page">${p.toc.length ? "<strong>On this page</strong>" : ""}${p.toc.map(([text, href]) => `<a href="${href}">${escape(text)}</a>`).join("")}</nav>
    </main>`,
    );
  }
}
writeFileSync(
  output + "missing.html",
  layout({
    route: "",
    title: "Page not found",
    version,
    repo,
    siteUrl,
    commit,
    html: `<main class="wrap directory missing" id="main">${chameleon("miss")}<h1>Page not found</h1>
    <p>Nothing lives at this address. Check the link or search the docs.</p>
    <div class="actions"><a class="primary" href="/docs">Browse the docs ${arrow}</a><a href="/">Go home</a></div></main>`,
  }),
);
emit("/search.json", JSON.stringify(index), "application/json");
emit(
  "/robots.txt",
  `User-agent: *\nAllow: /\nSitemap: ${siteUrl}/sitemap.xml\n`,
  "text/plain; charset=utf-8",
);
emit(
  "/sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${routes.map((route) => `  <url><loc>${siteUrl}${route}</loc></url>`).join("\n")}\n</urlset>\n`,
  "application/xml; charset=utf-8",
);
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".txt": "text/plain",
};
for (const name of readdirSync("public").sort())
  emit("/" + name, readFileSync("public/" + name), types[extname(name)]);
writeFileSync(output + "files.zig", "pub const files = .{\n" + files.join("\n") + "\n};\n");
