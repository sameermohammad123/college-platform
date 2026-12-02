import assert from "node:assert/strict";
import { chromium } from "playwright";

const baseUrl = process.env.BASE_URL || "http://127.0.0.1:3000";
const routes = ["/about", "/departments", "/placements", "/faculty", "/campus-life", "/news", "/admissions", "/login", "/admin/login"];
const viewports = [
  { name: "mobile", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 }
];

const browser = await chromium.launch({ headless: true });
const failures = [];
try {
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height } });
    const page = await context.newPage();
    page.on("pageerror", error => failures.push(`${viewport.name}: uncaught browser error: ${error.message}`));
    try {
      await page.goto(baseUrl + "/", { waitUntil: "domcontentloaded", timeout: 20000 });
      await page.waitForURL(url => url.pathname === "/about" || url.pathname === "/about/", { timeout: 5000 });
      const rawPath = new URL(page.url()).pathname;
      const landingPath = rawPath.endsWith("/") ? rawPath.slice(0, -1) : rawPath;
      assert.ok(landingPath === "/about", `homepage should redirect to /about; received ${new URL(page.url()).pathname}`);
    } catch (error) {
      failures.push(`${viewport.name} homepage redirect: ${error.message}`);
    }

    for (const route of routes) {
      try {
        const response = await page.goto(baseUrl + route, { waitUntil: "domcontentloaded", timeout: 20000 });
        assert.ok(response && response.status() < 400, `${route} returned ${response?.status()}`);
        await page.waitForTimeout(500);
        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: Math.max(document.documentElement.scrollWidth, document.body.scrollWidth)
        }));
        assert.ok(
          dimensions.document <= dimensions.viewport + 2,
          `${route} horizontal overflow at ${viewport.name}: ${dimensions.document}px > ${dimensions.viewport}px`
        );
        assert.ok(await page.locator("body").isVisible(), `${route} body should be visible`);
      } catch (error) {
        failures.push(`${viewport.name} ${route}: ${error.message}`);
      }
    }

    if (viewport.width < 1024) {
      try {
        const toggle = page.getByRole("button", { name: "Toggle navigation" });
        await page.goto(baseUrl + "/about", { waitUntil: "domcontentloaded" });
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-expanded"), "true");
        assert.ok(await page.locator("#mobile-site-navigation").isVisible());
        await page.locator("#mobile-site-navigation").getByRole("link", { name: "About" }).click();
        assert.equal(await toggle.getAttribute("aria-expanded"), "false");
      } catch (error) {
        failures.push(`${viewport.name} mobile navigation: ${error.message}`);
      }
    }
    await context.close();
  }
} finally {
  await browser.close();
}

if (failures.length) {
  for (const failure of failures) process.stderr.write(failure + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`Responsive smoke checks passed for ${routes.length} routes at 3 viewport sizes.\n`);
}
