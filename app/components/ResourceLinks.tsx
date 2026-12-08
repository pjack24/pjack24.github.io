import { withBasePath, type ResearchLink } from "../content";

export function ResourceLinks({ links }: { links: ResearchLink[] }) {
  return links.map((link) =>
    link.comingSoon ? (
      <span className="coming-soon-link" key={link.label} tabIndex={0} aria-label={`${link.label} — ${link.tooltip || "Coming soon"}`}>
        <span aria-hidden="true">{link.label}</span>
        <span className="coming-soon-tooltip" role="tooltip">{link.tooltip || "Coming soon"}</span>
      </span>
    ) : (
      <a href={withBasePath(link.url)} key={link.label} target="_blank" rel="noreferrer">
        {link.label} <span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    )
  );
}
