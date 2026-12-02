import { ArrowUpRight, Search } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { site } from "../config/site.js";
import { resolveProjectAsset } from "../data/projectAssets.js";
import { ProjectDialog } from "./ProjectDialog.jsx";
import { BlueprintReveal, ScrollImageReveal, ScrollPrintText } from "./ScrollReveal.jsx";

const PAGE_SIZE = 4;

export function ProjectGrid({ projects }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [activeProject, setActiveProject] = useState(null);
  const lastTriggerRef = useRef(null);

  const orderedProjects = useMemo(() => {
    const featuredIds = site.portfolio.featuredProjectIds || [];
    const list = site.preferences.showProjectArchive
      ? projects
      : projects.filter(
          (item) => item.featured || featuredIds.includes(item.id)
        );
    const source = list.length > 0 ? list : projects;
    return [...source].sort((a, b) => {
      const aIndex = featuredIds.indexOf(a.id);
      const bIndex = featuredIds.indexOf(b.id);
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
      if (aIndex !== -1) return -1;
      if (bIndex !== -1) return 1;
      return Number(Boolean(b.featured)) - Number(Boolean(a.featured));
    });
  }, [projects]);

  const categories = useMemo(() => {
    const configured = site.portfolio.categories || [];
    const derived = Array.from(
      new Set(orderedProjects.map((item) => item.category).filter(Boolean))
    );
    return ["All", ...(configured.length > 0 ? configured : derived)];
  }, [orderedProjects]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orderedProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === "All" || project.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      const haystack = [
        project.title,
        project.category,
        project.summary,
        project.description,
        project.role,
        ...(project.tools || []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [orderedProjects, selectedCategory, searchQuery]);

  const visibleProjects = filteredProjects.slice(0, visibleCount);
  const hasMore = visibleProjects.length < filteredProjects.length;

  function openProject(project, triggerElement) {
    lastTriggerRef.current = triggerElement;
    setActiveProject(project);
  }

  function closeDialog() {
    setActiveProject(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }

  return (
    <section id="work" className="section" aria-labelledby="work-heading">
      <div className="container">
        <div className="section-header">
          <div>
            <p className="section-eyebrow">Selected Work</p>
            <h2 id="work-heading" className="section-title">
              <ScrollPrintText text="Work That" accentText="Speaks." />
            </h2>
          </div>
          <p className="section-subtitle">
            Web applications and interfaces built with clean markup, modern
            frontend architecture, and real backend integrations.
          </p>
        </div>

        {orderedProjects.length > 0 && (
          <div className="project-controls">
            <div className="filter-group" role="group" aria-label="Filter projects by category">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className="filter-pill"
                  aria-pressed={selectedCategory === category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setVisibleCount(PAGE_SIZE);
                  }}
                >
                  {category}
                </button>
              ))}
            </div>

            <div className="search-box">
              <Search size={16} className="search-icon" aria-hidden="true" />
              <label htmlFor="project-search" className="sr-only">
                Search projects
              </label>
              <input
                id="project-search"
                type="search"
                className="search-input"
                placeholder="Search by title, stack, or role..."
                value={searchQuery}
                onChange={(event) => {
                  setSearchQuery(event.target.value);
                  setVisibleCount(PAGE_SIZE);
                }}
              />
            </div>
          </div>
        )}

        {visibleProjects.length === 0 ? (
          <div className="empty-state">
            {orderedProjects.length === 0 ? (
              <p>
                No projects have been published yet. Add entries in{" "}
                <code>src/data/projects.js</code> to showcase your work here.
              </p>
            ) : (
              <p>
                No projects matched &ldquo;{searchQuery || selectedCategory}
                &rdquo;.{" "}
                <button
                  type="button"
                  className="card-action-btn"
                  style={{ marginLeft: "0.5rem" }}
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchQuery("");
                  }}
                >
                  Reset Filters
                </button>
              </p>
            )}
          </div>
        ) : (
          <div className="projects-grid">
            {visibleProjects.map((project, index) => {
              const coverSrc = resolveProjectAsset(project.coverImage);
              return (
              <BlueprintReveal
                key={project.id}
                as="article"
                className="project-card"
                delay={index * 0.1}
              >
                <div className={`project-media ${coverSrc ? "has-image" : ""}`}>
                    {coverSrc ? (
                      <div className="project-frame">
                        <div className="project-frame-bar" aria-hidden="true">
                          <div className="project-frame-dots">
                            <span />
                            <span />
                            <span />
                          </div>
                          <span className="project-frame-label">
                            {project.title}
                            {project.category ? ` · ${project.category}` : ""}
                          </span>
                        </div>
                        <ScrollImageReveal
                          className="project-frame-screen"
                          badge="Image"
                          delay={index * 0.08}
                        >
                          <img
                            src={coverSrc}
                            alt={`${project.title} preview`}
                          />
                        </ScrollImageReveal>
                      </div>
                    ) : (
                      <>
                        <div className="project-plate-top">
                          <span className="project-index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {project.category && (
                            <span className="project-category-badge">
                              {project.category}
                            </span>
                          )}
                        </div>
                        <div className="project-plate-wordmark" aria-hidden="true">
                          {project.title}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="project-body">
                    <div className="project-meta-line">
                      <span>{project.role}</span>
                      {project.year && <span>{project.year}</span>}
                    </div>

                    <h3 className="project-title">
                      <ScrollPrintText text={project.title} speedMs={28} badge="Frame" />
                    </h3>
                    <p className="project-summary">{project.summary}</p>

                    {project.tools && project.tools.length > 0 && (
                      <ul className="tag-list" aria-label={`${project.title} technologies`}>
                        {project.tools.map((tool) => (
                          <li key={tool} className="tag-item">
                            {tool}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="project-card-footer">
                      <button
                        type="button"
                        className="card-action-btn"
                        onClick={(event) => openProject(project, event.currentTarget)}
                      >
                        <span>Project Details</span>
                        <ArrowUpRight size={16} aria-hidden="true" />
                      </button>

                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          className="card-action-btn"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <span>Live Demo</span>
                          <ArrowUpRight size={16} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
              </BlueprintReveal>
              );
            })}
          </div>
        )}

        {hasMore && (
          <div className="load-more-wrap">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
            >
              Load More Projects
            </button>
          </div>
        )}
      </div>

      {activeProject && (
        <ProjectDialog project={activeProject} onClose={closeDialog} />
      )}
    </section>
  );
}
