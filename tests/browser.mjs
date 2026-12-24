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
    await page.getByRole("button", { name: "Toggle dark mode" }).click();
    await capture("home");
    for (const pre of await page.locator(".demo pre").all())
      assert.ok(await pre.evaluate((el) => el.scrollWidth <= el.clientWidth));
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copy code" }).first().click();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /try app.get/);
    await page.getByRole("button", { name: "Run example" }).click();
    await page.locator(".caught output").filter({ hasText: "Ada" }).waitFor();
    await page.getByRole("textbox", { name: "Message" }).fill("salama");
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
    await page.evaluate(() => scrollTo(0, 0));
    await capture("api");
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
    await page.keyboard.press("ArrowRight");
    await page.waitForURL("**/tour/2");
    await page.keyboard.press("ArrowLeft");
    await page.waitForURL("**/tour");
    assert.deepEqual(errors, []);
    await page.close();
    console.log(width, "passed");
  }
} finally {
  await browser.close();
}
