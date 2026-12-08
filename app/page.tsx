import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { site, withBasePath } from "./content";
import { ResourceLinks } from "./components/ResourceLinks";

export const metadata: Metadata = {
  title: "Home",
};

function Portrait() {
  if (site.photo) {
    return (
      <figure className="portrait-card portrait-card-with-image">
        <div className="portrait-image-frame">
          {/* A plain image keeps user-supplied portraits simple on GitHub Pages. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={withBasePath(site.photo)} alt={site.photoAlt} />
        </div>
        <figcaption>
          <a
            href="https://www.google.com/maps/search/?api=1&query=Fort%20Tryon%20Park%2C%20New%20York%2C%20NY"
            target="_blank"
            rel="noreferrer"
          >
            Fort Tryon Park
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <span>Picture thanks to David Eirew</span>
        </figcaption>
      </figure>
    );
  }

  return (
    <figure
      className="portrait-card portrait-placeholder"
      aria-label="Portrait not added yet"
    >
      <div className="portrait-placeholder-copy" aria-hidden="true">
        <span className="portrait-plus">+</span>
        <strong>Photo coming soon</strong>
        <span>In progress — check back soon</span>
      </div>
    </figure>
  );
}

export default function Home() {
  const hasBio = site.bio.some((paragraph) => paragraph.trim().length > 0);
  const quizAvailable = existsSync(join(process.cwd(), "public/files/CAIAC_Tech.pdf"));

  return (
    <main
      className="page-shell home-page"
      id="main-content"
      data-page="home"
    >
      <section className="home-hero" aria-labelledby="home-title">
        <div className="hero-copy">
          {site.eyebrow && <p className="eyebrow">{site.eyebrow}</p>}
          <h1 id="home-title">{site.headline}</h1>
          <div className="bio-copy">
            {hasBio ? (
              site.bio.map((paragraph, index) => (
                <p key={paragraph}>
                  {paragraph}
                  {index === site.bio.length - 1 && site.email && (
                    <>
                      <br />
                      <a className="bio-email" href={`mailto:${site.email}`}>
                        {site.email}
                      </a>
                    </>
                  )}
                </p>
              ))
            ) : (
              <p>Bio in progress — check back soon.</p>
            )}
          </div>
          {site.links.length > 0 && (
            <div className="profile-links" aria-label="Profile links">
              {site.links.map((link) => (
                <a href={withBasePath(link.url)} key={link.label}>
                  {link.label}
                </a>
              ))}
            </div>
          )}
        </div>
        <Portrait />
      </section>
      {site.teaching.length > 0 && (
        <section className="teaching-section" aria-labelledby="teaching-title">
          <div className="section-heading-row"><h2 id="teaching-title">Teaching</h2></div>
          <div className="teaching-grid">
            {site.teaching.map((course) => (
              <article className="teaching-card" key={course.title}>
                <div className="item-meta"><span>{course.date}</span><span className="item-affiliation">{course.affiliation}</span></div>
                <h3>{course.title}</h3>
                <p>{course.summary}</p>
                <div className="item-links"><ResourceLinks links={course.links.map((link) => quizAvailable && course.title === "Technical AI Safety Fellowship" && link.label === "Final quiz" ? { ...link, url: "/files/CAIAC_Tech.pdf", comingSoon: false, tooltip: "" } : link)} /></div>
              </article>
            ))}
          </div>
          <div className="section-heading-row testimonials-heading"><h2 id="testimonials-title">Student testimonials</h2></div>
          <div className="testimonial-grid" aria-labelledby="testimonials-title">
            {site.testimonials.length ? site.testimonials.map((testimonial) => (
              <figure className="testimonial-card" key={testimonial.quote}>
                <blockquote>“{testimonial.quote}”</blockquote>
                {testimonial.attribution && <figcaption>{testimonial.attribution}</figcaption>}
              </figure>
            )) : <div className="testimonial-card testimonial-pending">Coming soon.</div>}
          </div>
        </section>
      )}
    </main>
  );
}
