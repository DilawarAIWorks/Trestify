import assert from "node:assert/strict";
import htmlParser from "next/dist/compiled/node-html-parser/index.js";

const origin = new URL(process.argv[2] || "http://127.0.0.1:3000");
async function read(path) {
  const response = await fetch(new URL(path, origin), { redirect: "manual" });
  assert.equal(response.status, 200, path);
  return response.text();
}

const sitemap = await read("/sitemap.xml");
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => new URL(match[1]));
assert(urls.some(url => url.pathname.startsWith("/products/")), "Expected a populated catalogue");
const robots = await read("/robots.txt");
assert(robots.includes("Sitemap:") && robots.includes("Allow: /api/images/"));
assert(!robots.includes("Disallow: /search"));
const search = htmlParser.parse(await read("/search"));
assert.match(search.querySelector('meta[name="robots"]').getAttribute("content"), /noindex/);
assert.equal(await read("/sitemap.xml"), sitemap, "Sitemap changed between requests");
const paths = new Set(urls.map(url => url.pathname));
const originExpected = urls[0].origin;
assert.match(originExpected, /^https:\/\//);
assert.doesNotMatch(originExpected, /localhost|127\.0\.0\.1/);
let links = 0;
for (const url of urls) {
  const path = url.pathname;
  assert(!/^\/(admin|api|out|search)(\/|$)/.test(path), `Private route in sitemap: ${path}`);
  const document = htmlParser.parse(await read(path));
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
  assert(canonical, `Missing canonical for ${path}`);
  assert.equal(new URL(canonical).href, url.href, `Canonical for ${path}`);
  assert.equal(document.querySelector("html").getAttribute("lang"), "en-US");
  const schemas = document.querySelectorAll('script[type="application/ld+json"]').map(script => JSON.parse(script.innerHTML));
  for (const schema of schemas) {
    assert.notEqual(schema["@type"], "Product", "Only publish Product with verified rich-result data");
    for (const value of JSON.stringify(schema).match(/https?:[^"]+/g) || []) {
      if (value !== "https://schema.org") assert.equal(new URL(value).origin, originExpected, path);
    }
  }
  for (const a of document.querySelectorAll("a")) {
    const href = a.getAttribute("href")?.split(/[?#]/)[0];
    if (/^\/(category|products|best|blog)\//.test(href)) assert(paths.has(href), path + " links to " + href);
  }
  let previous = 0;
  for (const h of document.querySelectorAll("h1,h2,h3,h4,h5,h6")) {
    const level = Number(h.tagName[1]);
    assert(level <= previous + 1, "Skipped heading on " + path + " " + h.text);
    previous = level;
  }
  const anchors = document.querySelectorAll('a').filter(anchor => anchor.getAttribute("href")?.startsWith("/out/"));
  if (path.startsWith("/products/")) {
    assert(anchors.length, `Missing product CTA on ${path}`);
    assert(schemas.some(schema => schema["@type"] === "WebPage"), path);
    assert.equal(document.querySelector('meta[property="og:type"]')?.getAttribute("content"), "product");
    const main = document.querySelector("main img");
    assert(main?.getAttribute("alt") && main.getAttribute("loading") !== "lazy", path);
    if (!main.getAttribute("src").endsWith(".svg")) assert(main.getAttribute("srcset"), path);
    const og = document.querySelector('meta[property="og:image"]').getAttribute("content");
    assert.equal(og, schemas.find(schema => schema["@type"] === "WebPage").image, path);
  }
  if (anchors.length) {
    document.querySelectorAll("script, style").forEach(element => element.remove());
    assert(document.structuredText.includes("As an Amazon Associate I earn from qualifying purchases."), `Missing disclosure on ${path}`);
  }
  for (const anchor of anchors) {
    const rel = (anchor.getAttribute("rel") || "").split(/\s+/);
    for (const token of ["sponsored", "nofollow", "noopener"]) {
      assert(rel.includes(token), `Missing ${token} on CTA at ${path}`);
    }
    links++;
  }
}
console.log(`Checked ${urls.length} sitemap pages and ${links} affiliate links.`);
