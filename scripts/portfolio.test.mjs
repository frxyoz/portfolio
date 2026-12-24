import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

const read = file => readFileSync(`.next/server/app/${file}`, "utf8");
const home = read("index.html");
const interests = read("interests.html");
const minddo = read("projects/minddo.html");
const pages = new Map([["/", home], ["/interests", interests], ["/projects/minddo", minddo]]);

function bootstrap({ hash = "", scrollY = 0, motion = true } = {}) {
  const script = [...home.matchAll(/<script>([\s\S]*?)<\/script>/g)]
    .find(([, code]) => code.includes("window.scrollY"));
  assert.ok(script, "Missing intro bootstrap");
  const classes = new Set();
  let timeout;
  runInNewContext(script[1], {
    window: { location: { hash }, scrollY, matchMedia: () => ({ matches: motion }) },
    document: {
      documentElement: { classList: { add: name => classes.add(name), remove: name => classes.delete(name) } },
      querySelector: () => null,
    },
    setTimeout: callback => { timeout = callback; },
  });
  return { pending: () => classes.has("intro-is-pending"), timeout };
}

test("returning from interests skips the intro", () => {
  assert.match(interests, /<a [^>]*href="\/#home"[^>]*>[^<]*<span[^>]*>←<\/span> Back to portfolio/);
  assert.ok(home.includes('id="home"'));
  assert.equal(bootstrap({ hash: "#home" }).pending(), false);
});

test("fresh visits start the intro", () => {
  assert.equal(bootstrap().pending(), true);
});

test("reduced motion leaves the portfolio visible", () => {
  assert.equal(bootstrap({ motion: false }).pending(), false);
});

test("restored scroll positions bypass the curtain", () => {
  assert.equal(bootstrap({ scrollY: 100 }).pending(), false);
});

test("the intro releases the page if hydration stalls", () => {
  const intro = bootstrap();
  intro.timeout();
  assert.equal(intro.pending(), false);
});

test("the MindDo return link reaches projects without a curtain", () => {
  assert.ok(minddo.includes('href="/#projects"'));
  assert.ok(home.includes('id="projects"'));
  assert.equal(bootstrap({ hash: "#projects" }).pending(), false);
});

test("every skip link has a unique main target", () => {
  for (const [route, html] of pages) {
    assert.ok(html.includes('href="#main"'), route);
    assert.equal(html.match(/<main [^>]*id="main"/g)?.length, 1, route);
  }
});

test("each route declares its own canonical URL", () => {
  for (const [route, html] of pages) {
    const href = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(href && new URL(href).href, new URL(route, "https://olriczeng.com").href);
  }
});

test("Open Graph links point to the shared route", () => {
  for (const [route, html] of pages) {
    const url = html.match(/<meta property="og:url" content="([^"]+)"/)?.[1];
    assert.equal(url && new URL(url).href, new URL(route, "https://olriczeng.com").href);
  }
});

test("Twitter cards use the page title", () => {
  for (const [route, html] of pages) {
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1];
    assert.ok(title && html.includes(`name="twitter:title" content="${title}"`), route);
  }
});

test("the sitemap covers all public pages", () => {
  const sitemap = read("sitemap.xml.body");
  for (const route of pages.keys()) {
    assert.ok(sitemap.includes(`<loc>https://olriczeng.com${route === "/" ? "" : route}</loc>`), route);
  }
});

test("robots.txt advertises the sitemap", () => {
  assert.match(read("robots.txt.body"), /^Sitemap: https:\/\/olriczeng\.com\/sitemap\.xml$/m);
});

test("the published resume is a PDF", () => {
  assert.equal(readFileSync("public/resume.pdf").subarray(0, 5).toString(), "%PDF-");
});
