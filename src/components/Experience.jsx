import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { site } from "../config/site.js";
import { education, experience } from "../data/experience.js";

export function Experience() {
  const showExperience =
    site.preferences.showExperience && experience.length > 0;
  const showEducation = site.preferences.showEducation && education.length > 0;
  const [openId, setOpenId] = useState(null);

  if (!showExperience && !showEducation) {
    return null;
  }

  const items = [
    ...(showExperience ? experience : []),
    ...(showEducation ? education : []),
  ];

  return (
    <section
      id="experience"
      className="section"
      aria-labelledby="experience-heading"
    >
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Background</p>
            <h2 id="experience-heading" className="section-title">
              Experience &amp; Education
            </h2>
          </div>
        </div>

        <div className="timeline-list">
          {items.map((item) => {
            const expanded = openId === item.id;
            return (
              <article key={item.id} className="timeline-item">
                <button
                  type="button"
                  className="timeline-toggle"
                  aria-expanded={expanded}
                  onClick={() => setOpenId(expanded ? null : item.id)}
                >
                  <div>
                    <strong>{item.title}</strong>
                    <div style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
                      {item.organization}
                      {item.period ? ` · ${item.period}` : ""}
                    </div>
                  </div>
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    style={{
                      transform: expanded ? "rotate(180deg)" : "none",
                      transition: "transform 0.2s ease",
                    }}
                  />
                </button>
                {expanded && item.description && (
                  <p style={{ margin: "0.85rem 0 0", color: "var(--muted)" }}>
                    {item.description}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
