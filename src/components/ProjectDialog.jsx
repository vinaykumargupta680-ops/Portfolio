import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Github, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { motionEase } from "../config/site.js";
import { resolveProjectAsset } from "../data/projectAssets.js";
import { useMotionPreference } from "./MotionContext.jsx";

function getYouTubeEmbedUrl(rawUrl) {
  if (!rawUrl) return "";
  try {
    const parsed = new URL(rawUrl);
    let videoId = "";
    if (parsed.hostname.includes("youtu.be")) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.hostname.includes("youtube.com")) {
      videoId = parsed.searchParams.get("v") || "";
    }
    if (!videoId) return "";
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0`;
  } catch {
    return "";
  }
}

export function ProjectDialog({ project, onClose }) {
  const { motionEnabled } = useMotionPreference();
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const embedUrl = getYouTubeEmbedUrl(project.videoUrl);

  return (
    <AnimatePresence>
      <div
        className="dialog-backdrop"
        role="presentation"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <motion.div
          ref={panelRef}
          className="dialog-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="project-dialog-title"
          initial={motionEnabled ? { opacity: 0, y: 20, scale: 0.98 } : false}
          animate={motionEnabled ? { opacity: 1, y: 0, scale: 1 } : false}
          exit={motionEnabled ? { opacity: 0, y: 12, scale: 0.98 } : undefined}
          transition={{ duration: 0.25, ease: motionEase }}
        >
          <div className="dialog-header">
            <div>
              {project.category && (
                <span className="project-category-badge">
                  {project.category}
                  {project.year ? ` · ${project.year}` : ""}
                </span>
              )}
              <h2 id="project-dialog-title" className="dialog-title">
                {project.title}
              </h2>
            </div>

            <button
              ref={closeBtnRef}
              type="button"
              className="dialog-close"
              aria-label="Close project details"
              onClick={onClose}
            >
              <X size={20} />
            </button>
          </div>

          {project.coverImage && (
            <div className="dialog-media-frame">
              <img
                src={resolveProjectAsset(project.coverImage)}
                alt={`${project.title} screenshot`}
                className="dialog-media-img"
              />
            </div>
          )}

          {project.role && (
            <>
              <p className="dialog-section-label">Role</p>
              <p className="dialog-copy">{project.role}</p>
            </>
          )}

          <p className="dialog-section-label">Overview</p>
          <p className="dialog-copy">
            {project.description || project.summary}
          </p>

          {project.description && project.summary && (
            <p className="dialog-copy" style={{ marginTop: "0.75rem", color: "var(--muted)" }}>
              {project.summary}
            </p>
          )}

          {project.tools && project.tools.length > 0 && (
            <>
              <p className="dialog-section-label">Stack &amp; Tools</p>
              <ul className="tag-list" style={{ marginBottom: 0 }}>
                {project.tools.map((tool) => (
                  <li key={tool} className="tag-item">
                    {tool}
                  </li>
                ))}
              </ul>
            </>
          )}

          {embedUrl && (
            <iframe
              className="dialog-video-frame"
              src={embedUrl}
              title={`${project.title} video preview`}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}

          {(project.liveUrl || project.sourceUrl) && (
            <div className="dialog-links">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  className="btn btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  <span>Visit Live Site</span>
                </a>
              )}
              {project.sourceUrl && (
                <a
                  href={project.sourceUrl}
                  className="btn btn-secondary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github size={16} aria-hidden="true" />
                  <span>View Source</span>
                </a>
              )}
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
