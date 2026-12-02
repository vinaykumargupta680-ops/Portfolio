import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowDownRight, Download, Github, Linkedin, Mail, MapPin } from "lucide-react";
import { useRef } from "react";
import { motionEase, site } from "../config/site.js";
import { resolveProjectAsset } from "../data/projectAssets.js";
import { useMotionPreference } from "./MotionContext.jsx";
import { ScrollImageReveal } from "./ScrollReveal.jsx";

export function Hero({ projectCount }) {
  const { motionEnabled } = useMotionPreference();
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  const parallaxY = useTransform(scrollYProgress, [0, 1], [0, motionEnabled ? 42 : 0]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, motionEnabled ? 22 : 0]);
  const backdropY = useTransform(scrollYProgress, [0, 1], [0, motionEnabled ? -26 : 0]);
  const { identity, contact, preferences } = site;
  const portraitSrc = resolveProjectAsset(identity.portrait);

  const reveal = (delay = 0) =>
    motionEnabled
      ? {
          initial: { opacity: 0, y: 28 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: motionEase },
        }
      : {};

  return (
    <section id="top" ref={sectionRef} className="hero-section">
      <motion.div
        className="hero-backdrop-word"
        style={{ y: backdropY }}
        aria-hidden="true"
      >
        PORTFOLIO
      </motion.div>

      <div
        className={`container hero-inner ${portraitSrc ? "has-portrait" : ""}`}
      >
        <motion.div className="hero-copy-col" style={{ y: parallaxY }}>
          <motion.p className="hero-greeting" {...reveal(0)}>
            Hello, I&apos;m
          </motion.p>

          <motion.h1 className="hero-title" {...reveal(0.06)}>
            {identity.displayName}
          </motion.h1>

          <motion.p className="hero-fullname" {...reveal(0.1)}>
            {identity.fullName}
          </motion.p>

          <motion.div className="hero-meta-row" {...reveal(0.14)}>
            <span className="hero-profession">{identity.profession}</span>
            {identity.availability && (
              <span className="availability-pill">
                <span className="availability-dot" aria-hidden="true" />
                {identity.availability}
              </span>
            )}
          </motion.div>

          <motion.p className="hero-intro" {...reveal(0.18)}>
            {identity.intro}
          </motion.p>

          <motion.div className="hero-actions" {...reveal(0.24)}>
            <a href="#work" className="btn btn-primary">
              <span>View Work</span>
              <ArrowDownRight size={18} aria-hidden="true" />
            </a>
            <a href="#contact" className="btn btn-secondary">
              <Mail size={17} aria-hidden="true" />
              <span>Contact</span>
            </a>
            {contact.github && (
              <a
                href={contact.github}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
              >
                <Github size={17} aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            {contact.linkedin && (
              <a
                href={contact.linkedin}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
              >
                <Linkedin size={17} aria-hidden="true" />
                <span>LinkedIn</span>
              </a>
            )}
            {preferences.showDownloadResume && identity.resume && (
              <a
                href={identity.resume}
                className="btn btn-secondary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Download size={17} aria-hidden="true" />
                <span>Resume</span>
              </a>
            )}
          </motion.div>
        </motion.div>

        {portraitSrc ? (
          <>
            <motion.div
              className="hero-portrait-stage"
              style={{ y: portraitY }}
            >
              <ScrollImageReveal badge="Portrait" tightFrame delay={0.1}>
                <img
                  src={portraitSrc}
                  alt={`${identity.fullName} — ${identity.profession}`}
                  className="hero-portrait-img"
                  fetchPriority="high"
                />
              </ScrollImageReveal>
            </motion.div>

            <motion.aside
              className="hero-stats-rail"
              aria-label="Verified profile highlights"
              {...reveal(0.24)}
            >
              {projectCount > 0 && (
                <div className="hero-stat-item">
                  <span className="hero-stat-value">
                    {String(projectCount).padStart(2, "0")}
                  </span>
                  <span className="hero-stat-label">Featured Projects</span>
                </div>
              )}
              {identity.location && (
                <div className="hero-stat-item">
                  <span className="hero-stat-value hero-stat-text">
                    {identity.location.split(",")[0]}
                  </span>
                  <span className="hero-stat-label">
                    <MapPin size={12} aria-hidden="true" /> {identity.location}
                  </span>
                </div>
              )}
              {identity.availability && (
                <div className="hero-stat-item">
                  <span className="hero-stat-value hero-stat-blue">OPEN</span>
                  <span className="hero-stat-label">{identity.availability}</span>
                </div>
              )}
            </motion.aside>
          </>
        ) : (
          <motion.aside
            className="hero-dossier"
            aria-label="Profile overview"
            {...reveal(0.2)}
          >
            <div className="dossier-emblem" aria-hidden="true">
              <span>{identity.displayName.slice(0, 1)}</span>
            </div>
            <p className="dossier-headline">{identity.headline}</p>
            <dl className="dossier-list">
              <div className="dossier-row">
                <dt>Focus</dt>
                <dd>{identity.profession}</dd>
              </div>
              {identity.location && (
                <div className="dossier-row">
                  <dt>Location</dt>
                  <dd>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                      <MapPin size={14} aria-hidden="true" style={{ color: "var(--accent)" }} />
                      {identity.location}
                    </span>
                  </dd>
                </div>
              )}
              {identity.roleLine2 && (
                <div className="dossier-row">
                  <dt>Status</dt>
                  <dd>{identity.roleLine2}</dd>
                </div>
              )}
              {projectCount > 0 && (
                <div className="dossier-row">
                  <dt>Featured Projects</dt>
                  <dd>{String(projectCount).padStart(2, "0")}</dd>
                </div>
              )}
            </dl>
          </motion.aside>
        )}
      </div>
    </section>
  );
}
