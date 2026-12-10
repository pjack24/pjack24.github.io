import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { EmptyState } from "../components/EmptyState";
import { researchItems, withBasePath, type ResearchItem } from "../content";
import { ResourceLinks } from "../components/ResourceLinks";

export const metadata: Metadata = {
  title: "Research & Projects",
  description: "Research papers, projects, talks, datasets, and useful artifacts.",
};

function ResearchCard({ item }: { item: ResearchItem }) {
  const actingAlignedPoster = item.title.startsWith("Acting Aligned:")
    ? ["acting-aligned-poster.pdf", "Acting_Aligned_Poster_v2(1).pdf"].find((filename) =>
        existsSync(join(process.cwd(), "public/files", filename)),
      )
    : undefined;
  return (
    <article
      className="research-card"
      key={`${item.title}-${item.sortDate}`}
    >
      <div className="research-card-body">
        <div className="item-meta">
          <time dateTime={item.sortDate}>{item.date}</time>
          {item.affiliation && (
            <span className="item-affiliation">{item.affiliation}</span>
          )}
        </div>
        <h2>{item.title}</h2>
        <p>{item.summary}</p>
        {item.tags.length > 0 && (
          <div className="tag-row" aria-label="Topics">
            {item.tags.map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        )}
        <div className="item-links">
          {item.pdf && (
            <a
              href={withBasePath(item.pdf)}
              target="_blank"
              rel="noreferrer"
            >
              {item.pdfLabel}
              {item.fileSize ? ` · ${item.fileSize}` : ""}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          <ResourceLinks links={item.links.map((link) => actingAlignedPoster && link.label === "Poster" ? { ...link, url: `/files/${encodeURIComponent(actingAlignedPoster)}`, comingSoon: false, tooltip: "" } : link)} />
          {item.title === "Interpretable Latents Do Not Imply Causal Biosecurity Use" && existsSync(join(process.cwd(), "public/files/187_Interpretable_latents_do_n.pdf")) && (
            <a href={withBasePath("/files/187_Interpretable_latents_do_n.pdf")} target="_blank" rel="noreferrer">Local PDF<span className="sr-only"> (opens in a new tab)</span></a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function ResearchPage() {
  const current = researchItems.filter((item) => item.current);
  const archive = researchItems.filter((item) => !item.current);
  return (
    <main className="page-shell inner-page" id="main-content" data-page="research">
      <header className="page-intro">
        <h1>Research &amp; Projects</h1>
      </header>
      {current.length > 0 && (
        <section className="current-work" aria-labelledby="current-work-title">
          <div className="section-heading-row"><h2 id="current-work-title">Current Work</h2></div>
          <div className="research-grid">{current.map((item) => <ResearchCard item={item} key={item.title} />)}</div>
        </section>
      )}
      {archive.length === 0 ? (
        <EmptyState title="In progress — check back soon." />
      ) : (
        <section className="research-grid" aria-label="Research and projects, newest first">
          {archive.map((item) => <ResearchCard item={item} key={item.title} />)}
        </section>
      )}
    </main>
  );
}
