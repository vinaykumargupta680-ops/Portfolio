import { useEffect, useRef, useState } from "react";
import { Menu, Sparkles, X } from "lucide-react";
import { site } from "../config/site.js";
import { useMotionPreference } from "./MotionContext.jsx";

export function Header({ sections, activeSection }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { motionEnabled, toggleMotion } = useMotionPreference();
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a
          href="#top"
          className="brand-wordmark"
          aria-label={`${site.identity.fullName} — back to top`}
        >
          <span>{site.identity.displayName}</span>
          <span className="brand-dot" aria-hidden="true" />
        </a>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="nav-link"
              data-active={activeSection === section.id}
              aria-current={activeSection === section.id ? "location" : undefined}
            >
              {section.label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="motion-toggle"
            aria-pressed={motionEnabled}
            aria-label={motionEnabled ? "Turn motion off" : "Turn motion on"}
            onClick={toggleMotion}
          >
            <span className="motion-indicator" aria-hidden="true" />
            <Sparkles size={15} aria-hidden="true" />
            <span className="motion-toggle-text">
              Motion: {motionEnabled ? "On" : "Off"}
            </span>
          </button>

          <a href="#contact" className="header-cta">
            Let&apos;s Talk
          </a>

          <button
            ref={menuButtonRef}
            type="button"
            className="mobile-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-navigation" className="mobile-drawer">
          <nav className="container mobile-drawer-links" aria-label="Mobile navigation">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="nav-link"
                data-active={activeSection === section.id}
                onClick={() => setMenuOpen(false)}
              >
                <span>{section.label}</span>
              </a>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
