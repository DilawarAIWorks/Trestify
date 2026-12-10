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
assert((await read("/robots.txt")).includes("Sitemap:"), "Missing sitemap declaration");
let links = 0;
for (const url of urls) {
  const path = url.pathname;
  assert(!/^\/(admin|api|out|search)(\/|$)/.test(path), `Private route in sitemap: ${path}`);
  const document = htmlParser.parse(await read(path));
  const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute("href");
  assert(canonical, `Missing canonical for ${path}`);
  assert.equal(new URL(canonical).href, url.href, `Canonical for ${path}`);
  const anchors = document.querySelectorAll('a').filter(anchor => anchor.getAttribute("href")?.startsWith("/out/"));
  if (path.startsWith("/products/")) {
    assert(anchors.length, `Missing product CTA on ${path}`);
    const schemas = document.querySelectorAll('script[type="application/ld+json"]').map(script => JSON.parse(script.innerHTML));
    assert(schemas.some(schema => schema["@type"] === "Product"), `Missing Product schema on ${path}`);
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
