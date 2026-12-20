import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const page = readFileSync("index.html", "utf8");
const site = "https://rehanamrllh.github.io/classico.github.io/";
test("both cover prints open a memory in the album, with an original link offline", () => {
  const prints = [...page.matchAll(/class="print [^"]+"\s+href="([^"]+)"/g)];
  assert.equal(new Set(prints.map((match) => match[1])).size, 2);
  for (const [, url] of prints) assert.ok(page.split('class="gallery"')[1].includes(`href="${url}"`));
});
test("viewer keeps the current image accessible and adjacent frames decorative", () => {
  assert.match(page, /class="reel"/);
  assert.equal(page.match(/<img[^>]+aria-hidden="true"/g)?.length, 2);
  assert.match(page, /id="full"[^>]*draggable="false"/);
});
test("sharing metadata points to the Pages project and a local JPEG", () => {
  assert.ok(page.includes(`rel="canonical" href="${site}"`));
  assert.ok(page.includes(`property="og:url" content="${site}"`));
  const image = page.match(/property="og:image"\s+content="([^"]+)"/)?.[1];
  assert.ok(image?.startsWith(site) && existsSync(image.slice(site.length)));
  assert.ok(page.includes('name="twitter:card" content="summary_large_image"'));
});
test("old bookmarks and the nested 404 route lead back to the yearbook", () => {
  for (const [file, target] of Object.entries({
    "inner-page.html": "about",
    "photos-details.html": "photos",
    "schedule-page.html": "hero",
  })) {
    const html = readFileSync(file, "utf8");
    assert.ok(html.includes(`href="index.html#${target}"`) && page.includes(`id="${target}"`));
    assert.ok(html.includes('content="noindex"'));
  }
  const missing = readFileSync("404.html", "utf8");
  assert.ok(missing.includes(`href="${new URL(site).pathname}"`));
});
test("page landmarks are named and repeated profile links identify the person", () => {
  assert.equal(page.match(/<section\b[^>]*aria-labelledby=/g)?.length, 4);
  assert.equal(page.match(/aria-label="(?:Instagram|Facebook) [^"]+"/g)?.length, 9);
  const ids = [...page.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, id] of page.matchAll(/aria-(?:controls|labelledby)="([^"]+)"/g))
    assert.ok(ids.includes(id), id);
});
test("gallery announces results and each preview has a full-size asset", () => {
  assert.match(page, /id="results" role="status"/);
  const thumbs = [...page.split('class="gallery"')[1].matchAll(/src="(assets\/album\/thumb-[^"]+)"/g)];
  assert.equal(thumbs.length, 10);
  for (const [, thumb] of thumbs) {
    assert.ok(existsSync(thumb.replace("/thumb-", "/")), thumb);
  }
});
test("footer has a named route home and class contact details", () => {
  const footer = page.split("<footer")[1];
  assert.match(footer, /Kembali ke atas/);
  assert.match(footer, /href="mailto:/);
  assert.match(footer, /instagram\.com\/classiccoo_\//);
  assert.doesNotMatch(page, /href="tel:|discord\.gg/);
});
test("preserves grade assignments, portraits and public profile links", () => {
  const grades = [...page.matchAll(/data-grade="(XII|XI|X)"/g)].map((m) => m[1]);
  assert.deepEqual(
    ["X", "XI", "XII"].map((g) => grades.filter((x) => x === g).length),
    [3, 4, 3],
  );
  assert.match(page, /data-grade="XI"\s+href="assets\/img\/photos\/2023%204\.png"/);
  assert.equal(page.match(/<article>/g)?.length, 6);
  assert.equal(page.match(/href="https:\/\/www\.facebook\.com\//g)?.length, 4);
  assert.equal(page.match(/href="https:\/\/instagram\.com\//g)?.length, 4);
  assert.doesNotMatch(page, /<article>[\s\S]*?<small>[^<]*(nyontek|bjir|Beban Kelas)/i);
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
  assert.equal(page.match(/class="photo"/g)?.length, 10);
  assert.equal(new Set(photos.map((m) => m[1])).size, 10);
  assert.equal(page.match(/data-filter=/g)?.length, 4);
  assert.equal(page.match(/<img[^>]*loading="lazy"[^>]*thumb-/g)?.length, 10);
});
test("keyboard controls and class memories", () => {
  assert.ok(page.includes('aria-controls="nav"') && page.includes("<dialog"));
  assert.equal(page.match(/<blockquote/g)?.length, 6);
});
