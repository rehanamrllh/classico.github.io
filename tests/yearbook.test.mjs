import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const page = readFileSync("index.html", "utf8");
test("gallery announces results and each preview has a full-size asset", () => {
  assert.match(page, /id="results" role="status"/);
  const thumbs = [...page.matchAll(/src="(assets\/album\/thumb-[^"]+)"/g)];
  assert.equal(thumbs.length, 10);
  for (const [, thumb] of thumbs) {
    assert.ok(existsSync(thumb.replace("/thumb-", "/")), thumb);
  }
});
test("footer has a named route home and class contact details", () => {
  const footer = page.split("<footer")[1];
  assert.match(footer, /Kembali ke atas/);
  assert.match(footer, /href="mailto:/);
  assert.match(footer, /href="tel:/);
});
test("local links, images and navigation resolve", () => {
  for (const [, url] of page.matchAll(/(?:href|src)="([^"]*)"/g)) {
    assert.ok(url, "Empty URL");
    if (url.startsWith("#")) assert.ok(url.length > 1 && page.includes(`id="${url.slice(1)}"`), url);
    else if (!url.includes(":")) assert.ok(existsSync(decodeURI(url)), url);
  }
});
test("ten distinct photos, lazy thumbnails and four filters", () => {
  const photos = [...page.matchAll(/href="(assets\/img\/photos\/[^"]+)"/g)];
  assert.equal(photos.length, 10);
  assert.equal(new Set(photos.map((m) => m[1])).size, 10);
  assert.equal(page.match(/data-filter=/g)?.length, 4);
  assert.equal(page.match(/<img[^>]*loading="lazy"[^>]*thumb-/g)?.length, 10);
});
test("keyboard controls and class memories", () => {
  assert.ok(page.includes('aria-controls="nav"') && page.includes("<dialog"));
  assert.equal(page.match(/<blockquote/g)?.length, 6);
});
