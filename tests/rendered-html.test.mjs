import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);

async function render(pathname) {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}-${pathname}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(new URL(pathname, "http://localhost/"), {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("renders all three portfolio pages", async () => {
  const pages = [
    ["/", /Peyton Jackson/],
    ["/research", /Research &amp; Projects/],
    ["/writings", /Writings/],
  ];

  for (const [pathname, expected] of pages) {
    const response = await render(pathname);
    assert.equal(response.status, 200, pathname);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);
    const html = await response.text();
    assert.match(html, expected);
    assert.match(html, /Switch to/);
    assert.match(html, /Skip to main content/);
    assert.match(html, /route-stage/);
    assert.match(html, /favicon-pj\.png/);
    assert.match(html, /favicon\.ico/);
    assert.match(html, /apple-touch-icon\.png/);
    assert.doesNotMatch(html, /class="name-mark"/);
    assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
  }
});

test("shows profile content, projects, and published writing", async () => {
  const [home, research, writings, blogPost] = await Promise.all([
    render("/").then((response) => response.text()),
    render("/research").then((response) => response.text()),
    render("/writings").then((response) => response.text()),
    render("/writings/slop-in-the-age-of-agi").then((response) =>
      response.text(),
    ),
  ]);

  assert.match(
    home,
    /Columbia undergrad interested in using tools from mathematics and statistics to interpret complex machine learning models/,
  );
  assert.match(home, /pj2465@columbia\.edu/);
  assert.match(home, /Technical AI Safety Fellowship/);
  assert.match(home, /Explorations in Number Theory/);
  assert.match(home, /Student testimonials/);
  assert.match(home, /Syllabus — Coming soon/);
  assert.match(research, /Acting Aligned: Topological and Geometric Analysis/);
  assert.match(research, /Interpretable Latents Do Not Imply Causal Biosecurity Use/);
  assert.match(research, /Current Work/);
  assert.match(research, /CRIS Lab Research/);
  assert.match(research, /Probabilistic Modeling of Transformer Circuits/);
  assert.match(research, /PMLR — Coming soon/);
  assert.match(research, /opd-manuscript-draft\.pdf/);
  assert.match(research, /Manuscript draft/);
  assert.match(home, /profile-cropped\.png/);
  assert.match(home, /Fort Tryon Park/);
  assert.match(home, /google\.com\/maps\/search/);
  assert.match(home, /Picture thanks to David Eirew/);
  assert.doesNotMatch(home, /Open research|Browse writing/);
  assert.doesNotMatch(home, /Built for quiet reading|©/);
  assert.match(
    research,
    /Topological and Geometric Signals of Alignment Faking/,
  );
  assert.match(research, /BlueDot Impact/);
  assert.match(research, /August 2026/);
  assert.match(research, /alignment-faking-pilot\.pdf/);
  assert.match(research, /Pilot PDF/);
  assert.match(
    research,
    /Pilot study of topological and geometric features associated with alignment faking/,
  );
  assert.match(research, /Optimized Persistence Distance/);
  assert.match(research, /METAGENE-1 Interpretability/);
  assert.match(research, /NSF REU/);
  assert.match(research, /CAIAC/);
  assert.match(research, /metagene-1-interpretability\.pdf/);
  assert.match(research, /Coming soon/);
  assert.match(research, /LDP in Graph Theoretic Metric Spaces/);
  assert.match(research, /Duke\/AMT/);
  assert.match(research, /May 2025/);
  assert.match(research, /Probably never/);
  assert.match(research, /Polyomino Tilings/);
  assert.match(research, /NCSSM/);
  assert.match(research, /January 2025/);
  assert.match(research, /polyomino-tilings\.pdf/);
  assert.match(research, /Published in Broad Street Scientific 24-25/);
  assert.match(research, /broadstreetscientific\.ncssm\.edu\/archive/);
  assert.ok(
    research.indexOf("Topological and Geometric Signals of Alignment Faking") <
      research.indexOf("Optimized Persistence Distance") &&
      research.indexOf("Optimized Persistence Distance") <
      research.indexOf("METAGENE-1 Interpretability"),
    "projects should render newest first",
  );
  assert.ok(
    research.indexOf("METAGENE-1 Interpretability") <
      research.indexOf("LDP in Graph Theoretic Metric Spaces") &&
      research.indexOf("LDP in Graph Theoretic Metric Spaces") <
        research.indexOf("Polyomino Tilings"),
    "2025 projects should follow 2026 projects in reverse chronological order",
  );
  assert.match(writings, /Most forbidden technique alert\?/);
  assert.match(writings, /August 7, 2026/);
  assert.match(writings, /Read my quick take on LessWrong/);
  assert.match(writings, /c8motPmnvJCJELmce/);
  assert.match(writings, /Slop in the Age of AGI/);
  assert.match(writings, /August 27, 2026/);
  assert.ok(
    writings.indexOf("Slop in the Age of AGI") <
      writings.indexOf("Most forbidden technique alert?"),
    "writing should render newest first",
  );
  assert.match(blogPost, /Slop in the Age of AGI/);
  assert.match(blogPost, /August 27, 2026/);
  assert.match(blogPost, /data-footnotes="true"/);
  assert.match(blogPost, /id="user-content-fn-0"/);
  assert.match(blogPost, /class="katex"/);
  assert.match(blogPost, /<math xmlns="http:\/\/www\.w3\.org\/1998\/Math\/MathML"/);
});

test("keeps owner-editable content files in place", async () => {
  const [site, research, writings, template, guide] = await Promise.all([
    readFile(new URL("content/site.json", projectRoot), "utf8"),
    readFile(new URL("content/research.json", projectRoot), "utf8"),
    readFile(new URL("content/writings.generated.json", projectRoot), "utf8"),
    readFile(new URL("content/writings/_template.md", projectRoot), "utf8"),
    readFile(new URL("content/README.md", projectRoot), "utf8"),
  ]);

  assert.match(site, /"bio"/);
  const researchItems = JSON.parse(research);
  assert.equal(researchItems.length, 9);
  assert.equal(researchItems.filter((item) => item.current).length, 2);
  assert.deepEqual(researchItems.filter((item) => !item.current).map((item) => item.sortDate), [
    "2026-12-01", "2026-12-01", "2026-08-01", "2026-07-01", "2026-04-01", "2025-05-01", "2025-01-01",
  ]);
  const generatedWritings = JSON.parse(writings);
  assert.equal(generatedWritings.length, 4);
  assert.equal(
    generatedWritings.filter((item) => item.published).length,
    3,
  );
  assert.match(template, /published: false/);
  assert.match(guide, /public\/files/);
  assert.match(guide, /short-fiction/);
});
