# Bazig website

Source code for [www.bazig.tech](https://www.bazig.tech), the documentation and landing site for the [Bazig](https://github.com/bazig-framework/bazig) web framework.

Looking to learn or use Bazig? Head to the [website](https://www.bazig.tech) or the [framework repository](https://github.com/bazig-framework/bazig).

## Development

Requires Git, Zig 0.17.1 and Bun 1.3.9.

```sh
bun run build run          # Initialize vendor/bazig, generate pages, and serve locally
bun run build test         # Run Zig unit tests
node tests/site.mjs        # Check routes, links, search index, installers and echo WebSocket
node tests/browser.mjs     # Run Playwright checks (Node 24, npm ci first)
```

To bump the pinned framework revision:

```sh
git -C vendor/bazig fetch origin
git -C vendor/bazig checkout <commit-or-tag>
git add vendor/bazig
```

## Deployment

Build with `bun run build -Doptimize=safe -Dcpu=baseline` on x86_64 Linux. Install `zig-out/bin/bazig-app` at `/opt/bazig-website/bazig-app` with mode `0755`, then restart `bazig-website` using [deploy/bazig-website.service](deploy/bazig-website.service) and [deploy/Caddyfile](deploy/Caddyfile). Run `node tests/site.mjs https://www.bazig.tech` after deploying.

[MIT licensed](LICENSE).
