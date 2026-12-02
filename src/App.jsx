import { motion, useScroll } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { About } from "./components/About.jsx";
import { Contact } from "./components/Contact.jsx";
import { Experience } from "./components/Experience.jsx";
import { Footer } from "./components/Footer.jsx";
import { Header } from "./components/Header.jsx";
import { Hero } from "./components/Hero.jsx";
import {
  MotionProvider,
  useMotionPreference,
} from "./components/MotionContext.jsx";
import { ProjectGrid } from "./components/ProjectGrid.jsx";
import { SwarmBackdrop } from "./components/SwarmBackdrop.jsx";
import { site } from "./config/site.js";
import { education, experience } from "./data/experience.js";
import { projects } from "./data/projects.js";

function PortfolioShell() {
  const { motionEnabled } = useMotionPreference();
  const { scrollYProgress } = useScroll();
  const [activeSection, setActiveSection] = useState("work");

  const hasTimeline =
    (site.preferences.showExperience && experience.length > 0) ||
    (site.preferences.showEducation && education.length > 0);

  const sections = useMemo(() => {
    const list = [
      { id: "work", label: "Work" },
      { id: "about", label: "About" },
    ];
    if (hasTimeline) {
      list.push({ id: "experience", label: "Experience" });
    }
    list.push({ id: "contact", label: "Contact" });
    return list;
  }, [hasTimeline]);

  useEffect(() => {
    const root = document.documentElement;
    const { appearance } = site;
    if (appearance.background) root.style.setProperty("--bg", appearance.background);
    if (appearance.text) root.style.setProperty("--text", appearance.text);
    if (appearance.accent) root.style.setProperty("--accent", appearance.accent);
    if (appearance.muted) root.style.setProperty("--muted", appearance.muted);
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return undefined;
    const observers = [];
    for (const section of sections) {
      const el = document.getElementById(section.id);
      if (!el) continue;
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              setActiveSection(section.id);
            }
          }
        },
        { rootMargin: "-35% 0px -50% 0px" }
      );
      observer.observe(el);
      observers.push(observer);
    }
    return () => observers.forEach((observer) => observer.disconnect());
  }, [sections]);

  return (
    <>
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-glow ambient-glow-primary" />
        <div className="ambient-glow ambient-glow-secondary" />
        <div className="ambient-grain" />
      </div>

      <SwarmBackdrop />

      {motionEnabled && (
        <motion.div
          className="scroll-progress"
          style={{ scaleX: scrollYProgress }}
          aria-hidden="true"
        />
      )}

      <Header sections={sections} activeSection={activeSection} />

      <main id="main-content">
        <Hero projectCount={projects.length} />
        <ProjectGrid projects={projects} />
        <About projects={projects} />
        <Experience />
        <Contact />
      </main>

      <Footer />
    </>
  );
}

export function App() {
  return (
    <MotionProvider>
      <PortfolioShell />
    </MotionProvider>
  );
}
