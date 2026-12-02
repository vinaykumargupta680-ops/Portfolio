import { site } from "../config/site.js";
import { BlueprintReveal, ScrollPrintText } from "./ScrollReveal.jsx";

export function About({ projects }) {
  const { identity, portfolio, preferences } = site;

  const projectTools = Array.from(
    new Set(projects.flatMap((project) => project.tools || []))
  );

  return (
    <section id="about" className="section" aria-labelledby="about-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Profile</p>
            <h2 id="about-heading" className="section-title">
              <ScrollPrintText
                text="More Than Code."
                accentText="Building Experiences."
              />
            </h2>
          </div>
        </div>

        <div className="about-grid">
          <BlueprintReveal delay={0.05}>
            <p className="about-copy">
              <ScrollPrintText
                text={identity.about}
                speedMs={11}
                showCaret={false}
              />
            </p>

            {portfolio.skills.length > 0 && (
              <div className="about-panel">
                <p className="dossier-label">Skills</p>
                <ul className="tag-list" style={{ marginBottom: 0 }}>
                  {portfolio.skills.map((skill) => (
                    <li key={skill} className="tag-item">
                      {skill}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {projectTools.length > 0 && (
              <div className="about-panel">
                <p className="dossier-label">Technologies Used in Projects</p>
                <ul className="tag-list" style={{ marginBottom: 0 }}>
                  {projectTools.map((tool) => (
                    <li key={tool} className="tag-item">
                      {tool}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {preferences.showAwards && portfolio.awards.length > 0 && (
              <div className="about-panel">
                <p className="dossier-label">Recognition</p>
                <ul className="tag-list" style={{ marginBottom: 0 }}>
                  {portfolio.awards.map((award) => (
                    <li key={award} className="tag-item">
                      {award}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </BlueprintReveal>

          <BlueprintReveal delay={0.14}>
            <div className="manifesto-card">
              <p className="manifesto-quote">{identity.headline}</p>
              <p className="manifesto-signature">{identity.displayName}</p>
            </div>

            <div className="about-panel" style={{ marginTop: "1.25rem" }}>
              <p className="dossier-label">Verified Details</p>
              <dl className="about-facts">
                <div className="about-fact-row">
                  <dt>Name</dt>
                  <dd>{identity.fullName}</dd>
                </div>
                <div className="about-fact-row">
                  <dt>Focus</dt>
                  <dd>{identity.profession}</dd>
                </div>
                {identity.location && (
                  <div className="about-fact-row">
                    <dt>Based In</dt>
                    <dd>{identity.location}</dd>
                  </div>
                )}
                {identity.availability && (
                  <div className="about-fact-row">
                    <dt>Availability</dt>
                    <dd>{identity.availability}</dd>
                  </div>
                )}
              </dl>
            </div>
          </BlueprintReveal>
        </div>
      </div>
    </section>
  );
}
