import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/chromium" });
try {
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    const base = process.argv[2] || "http://127.0.0.1:8000";
    async function capture(name) {
      await page.evaluate(() => document.fonts.ready);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name);
      await page.screenshot({ path: `.zig-cache/browser-review/${name}-${width}.png`, fullPage: true });
    }
    await page.goto(base);
    const press = (key) => page.keyboard.press(key);
    const scroll = () => page.evaluate(() => scrollY);
    await press("j");
    assert.ok(await scroll() > 0);
    await press("k");
    assert.equal(await scroll(), 0);
    await press("d");
    assert.equal(await scroll(), 450);
    await press("u");
    assert.equal(await scroll(), 0);
    await press("G");
    assert.ok(await page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 1));
    await press("g");
    await press("Escape");
    await press("g");
    assert.ok(await scroll() > 0);
    await press("g");
    assert.equal(await scroll(), 0);

    const vim = page.getByRole("checkbox", { name: "Enable Vim navigation" });
    await press("?");
    await vim.uncheck();
    await press("Escape");
    await page.reload();
    await press("j");
    assert.equal(await scroll(), 0);
    await page.getByRole("button", { name: "Keyboard shortcuts" }).click();
    assert.equal(await vim.isChecked(), false);
    await vim.check();
    await press("Escape");
    await press("/");
    const search = page.getByRole("searchbox");
    await search.pressSequentially("hjklggGf?/");
    assert.equal(await search.inputValue(), "hjklggGf?/");
    await search.fill("");
    await press("Escape");
    await page.locator("#search-dialog").waitFor({ state: "hidden" });
    const brands = page.getByRole("link", { name: "Bazig", exact: true });
    assert.equal(await brands.count(), 2);
    for (const logo of await brands.locator("use").all())
      assert.ok(
        await logo.evaluate((use) => {
          const { x, y, width, height } = use.getBBox();
          const view = use.ownerSVGElement.viewBox.baseVal;
          const stroke = 20;
          return (
            width > 1900 &&
            x - stroke >= view.x &&
            y - stroke >= view.y &&
            x + width <= view.x + view.width &&
            y + height <= view.y + view.height
          );
        }),
        "The full logo fits its frame",
      );
    await page.getByRole("button", { name: "Toggle dark mode" }).click();
    assert.equal(
      await page.getByRole("button", { name: "Toggle dark mode" }).getAttribute("aria-pressed"),
      "true",
    );
    if (width === 1440) {
      await page.waitForTimeout(300);
      await capture("home-dark");
    }
    await page.getByRole("button", { name: "Toggle dark mode" }).click();
    await page.waitForTimeout(300);
    await capture("home");
    for (const pre of await page.locator(".demo pre").all())
      assert.ok(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy code" }).first().click();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /try app.get/);
    const copy = page.getByRole("button", { name: "Copy Linux install command" });
    const size = await copy.boundingBox();
    await copy.click();
    await page.locator(".install .copied svg + svg").waitFor();
    assert.deepEqual(await copy.boundingBox(), size, "Copy feedback does not move the layout");
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^curl -fsSL .+\/install\.sh \| sh$/);
    const features = page.locator(".built .rows a");
    assert.equal(await features.count(), 6);
    assert.equal(await page.locator(".built :is(img, figure, use)").count(), 0);
    for (const row of await features.all()) {
      const background = () => row.evaluate((link) => getComputedStyle(link).backgroundColor);
      const before = await background();
      await row.hover();
      assert.equal(await background(), before, "Feature links keep their background on hover");
    }
    const cells = page.locator(".sweep-cell:visible");
    const lost = page.locator(".sweep-cell.is-fail:visible");
    const report = page.locator("#sweep-out");
    assert.deepEqual([await cells.count(), await lost.count()], [8, 4]);
    await page.getByRole("button", { name: "reply_lost at INSERT INTO orders DEFAULT VALUES: receipt lost" }).click();
    await report.filter({ hasText: "step 0, reply_lost at INSERT INTO orders DEFAULT VALUES: MissingReceipt" }).waitFor();
    await page.getByRole("button", { name: "Wrap in transaction" }).click();
    assert.deepEqual([await cells.count(), await lost.count()], [16, 0]);
    await page.getByRole("button", { name: "reply_lost at COMMIT: data intact" }).click();
    await report.filter({ hasText: "orders 1, receipts 1" }).waitFor();
    await page.getByRole("button", { name: "Remove transaction" }).click();
    await report.filter({ hasText: "4 of 8 faults broke the case" }).waitFor();
    for (const [name, id] of [["Database", "data"], ["Full app", "journal"], ["HTTP", "http"]]) {
      await page.getByRole("tab", { name, exact: true }).click();
      const tracks = page.locator(`#panel-${id} .bars`).first().locator(".bar-track");
      const widths = await tracks.evaluateAll((all) => all.map((el) => Math.round(el.getBoundingClientRect().width)));
      assert.ok(widths[0] > 0 && new Set(widths).size === 1, "Bars in a chart share one scale");
    }
    await page.getByRole("button", { name: "Run example" }).click();
    await page.locator(".caught output").filter({ hasText: "Ada" }).waitFor();
    const message = page.getByRole("textbox", { name: "Message" });
    await message.fill("");
    await message.pressSequentially("hjklggGf?/");
    assert.equal(await message.inputValue(), "hjklggGf?/");
    await message.fill("salama");
    await page.getByRole("button", { name: "Send message" }).click();
    await page.locator("output").filter({ hasText: "salama" }).waitFor();
    await capture("live");
    const offline = await browser.newPage();
    await offline.routeWebSocket("**/echo", (socket) => socket.close({ code: 1011 }));
    await offline.goto(base);
    await offline.getByRole("button", { name: "Send message" }).click();
    await offline.locator("output").filter({ hasText: "Connection closed" }).waitFor();
    await offline.close();
    await page.getByRole("link", { name: "Get started", exact: true }).first().click();
    await page.waitForURL("**/docs/quickstart");
    await capture("guide");
    const nextPage = await page.locator('a[rel="next"]').getAttribute("href");
    await press("l");
    await page.waitForURL(base + nextPage);
    await press("h");
    await page.waitForURL("**/docs/quickstart");
    if (await page.locator('a[href="/install.sh"]').count()) {
      for (const [i, pattern] of [/^curl -fsSL https?:\/\/[^ ]+\/install\.sh \| sh$/, /^irm https?:\/\/[^ ]+\/install\.ps1 \| iex$/].entries()) {
        await page.getByRole("button", { name: "Copy code" }).nth(i).click();
        assert.match((await page.evaluate(() => navigator.clipboard.readText())).trim(), pattern);
      }
    }
    await page.route("**/search.json", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 300));
      await route.continue();
    });
    await page.keyboard.press("Control+k");
    await page.getByRole("searchbox").fill("Context.json");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/api/context#json", { timeout: 5000 });
    assert.ok(
      await page
        .locator("#json")
        .evaluate((el) => el.getBoundingClientRect().top >= document.querySelector("header").offsetHeight),
    );
    await page.goto(base + "/api/context");
    if (width === 1440) {
      const current = page.locator('.toc [aria-current="location"]');
      assert.equal(await current.count(), 1);
      await page.locator('.toc a[href="#json"]').click();
      await current.filter({ hasText: /^json$/ }).waitFor();
      await page.goto(base + "/api/routing");
      for (const link of await page.locator(".toc a").all()) {
        await link.click();
        await current.filter({ hasText: await link.textContent() }).waitFor();
        assert.equal(await link.getAttribute("aria-current"), "location", "The outline marks the link just followed");
      }
      await page.goto(base + "/api/context");
    }
    await page.evaluate(() => scrollTo(0, 0));
    await capture("api");
    const hints = page.locator(".link-hint");
    await press("f");
    assert.ok(await hints.count() > 1);
    await press("Escape");
    assert.equal(await hints.count(), 0);
    await press("f");
    const homeHint = await hints.first().textContent();
    for (const key of homeHint) await press(key.toUpperCase());
    await page.waitForURL(base + "/");
    await page.goto(base + "/api/context");
    if (width === 390) {
      await page.getByText("Browse API").click();
      await page.getByRole("link", { name: "Application", exact: true }).click();
      await page.waitForURL("**/api/application");
      await page.getByRole("button", { name: "Menu", exact: true }).click();
      await page.getByRole("link", { name: "Guides", exact: true }).click();
      await page.waitForURL("**/guides");
    }
    await page.goto(base + "/docs");
    const title = page.locator("h1");
    const lines = await title.evaluate((el) => el.offsetHeight / parseFloat(getComputedStyle(el).fontSize));
    assert.ok(lines < 2, "The tongue touches the title on the same line");
    await page.goto(base + "/guides");
    await capture("guides");
    await page.goto(base + "/docs/unknown");
    await capture("missing");
    await page.getByRole("link", { name: "Browse the docs" }).click();
    await page.waitForURL("**/docs");
    await page.goto(base + "/tour");
    await press("l");
    await page.waitForURL("**/tour/2");
    await press("h");
    await page.waitForURL("**/tour");
    await page.keyboard.press("ArrowRight");
    await page.waitForURL("**/tour/2");
    await page.keyboard.press("ArrowLeft");
    await page.waitForURL("**/tour");
    const system = await browser.newPage({ colorScheme: "dark" });
    await system.goto(base);
    assert.equal(await system.getByRole("button", { name: "Toggle dark mode" }).getAttribute("aria-pressed"), "true");
    await system.getByRole("button", { name: "Toggle dark mode" }).click();
    await system.reload();
    assert.equal(await system.getByRole("button", { name: "Toggle dark mode" }).getAttribute("aria-pressed"), "false");
    await system.close();
    assert.deepEqual(errors, []);
    await page.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
