# Changelog

## Unreleased

- Documentation and installers for Bazig 0.1.1.
- Vim navigation for scrolling, following links, paging through docs and slides, and opening search. Press `?` to see the keys or turn them off.
- Homepage with install commands in the hero, a linked index of built-in features, benchmark charts that name each environment, a fault sweep to explore, and lessons to start from.
- Self-hosted JetBrains Mono for code, highlighted API signatures, and a page outline that follows the reader on guides and API pages.
- Theme follows the system preference until the visitor picks one, without a flash on load.
- Stylesheet and script URLs change with their content, so a deploy no longer mixes new pages with cached assets.
- Journal benchmark figures in the FAQ now name WSL2, where they were measured.

## 0.1.0

Initial public release of the Bazig website (`https://www.bazig.tech`).

- Interactive homepage with a live `/hello/:name` route, echo WebSocket demo, and failure-sweep example.
- Two introductory lessons, framework guides, API reference, example walkthroughs, and a four-slide tour.
- Keyboard search across guide headings, public Zig declarations, configuration, and CLI commands.
- Per-user installer scripts for Linux and Windows pinned to the bundled Bazig commit.
- `robots.txt`, `sitemap.xml`, canonical and Open Graph metadata, apex domain redirect, security headers, static asset caching, and CI workflow.
