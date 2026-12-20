import assert from "node:assert/strict";
import { chromium, firefox, webkit } from "playwright";
import axe from "axe-core";

const url = "http://127.0.0.1:8730/";
const engines = { chromium, firefox, webkit };
const name = process.argv[2];
const browser = await engines[name].launch();
const errors = [];

async function audit(page) {
  await page.evaluate(axe.source);
  const violations = await page.evaluate(async () => {
    const result = await window.axe.run({ rules: { "label-content-name-mismatch": { enabled: true } } });
    return result.violations.map(({ id, nodes }) => [id, nodes.map((node) => node.target)]);
  });
  assert.deepEqual(violations, []);
}

try {
  const page = await browser.newPage({ reducedMotion: "reduce", hasTouch: true });
  page.setDefaultTimeout(10000);
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(response.url());
  });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  for (const width of [320, 390, 768, 820, 821, 1024, 1440, 1920, 2560, 3440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width}px`);
  }
  await page.setViewportSize({ width: 1440, height: 900 });
  if (name === "chromium") await audit(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.tap("#menu");
  await page.waitForSelector("nav a:focus");
  await page.keyboard.press("Escape");
  await page.waitForSelector("#menu:focus");
  await page.click(".primary");
  for (const [grade, count] of [["X", 3], ["XI", 4], ["XII", 3], ["all", 10]]) {
    await page.click(`[data-filter="${grade}"]`);
    const photos = page.locator(".photo:visible");
    assert.equal(await photos.count(), count);
    await photos.first().focus();
    await page.keyboard.press("Enter");
    await page.waitForSelector("dialog[open]");
    if (grade === "XI" && name === "chromium") await audit(page);
    for (let i = 0; i < count; i++) {
      const expected = await photos.nth(i).evaluate((link) => link.href);
      assert.equal(await page.getAttribute("#original", "href"), expected);
      await page.locator("#full").evaluate((image) => image.decode());
      await page.keyboard.press("ArrowRight");
    }
    await page.keyboard.press("Escape");
    await page.waitForSelector(".photo:focus");
    assert.equal(await photos.count(), count);
  }
  await page.click("summary");
  await page.waitForSelector("details[open] p");
  const fallback = await browser.newPage({ javaScriptEnabled: false });
  await fallback.goto(url);
  assert.equal(await fallback.locator(".photo:visible").count(), 10);
  assert(await fallback.isVisible("nav"));
  assert.deepEqual(errors, []);
  console.log(`${name} ${browser.version()} passed`);
} finally {
  await browser.close();
}
