import { motion, useInView } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { motionEase } from "../config/site.js";
import { useMotionPreference } from "./MotionContext.jsx";

function notifySwarmTarget(element) {
  if (!element || typeof window === "undefined") return;
  const rect = element.getBoundingClientRect();
  window.dispatchEvent(
    new CustomEvent("swarm:focus", {
      detail: {
        x: Math.min(window.innerWidth - 40, Math.max(40, rect.left + rect.width * 0.5)),
        y: Math.min(window.innerHeight - 40, Math.max(80, rect.top + Math.min(rect.height * 0.35, 160))),
      },
    })
  );
}

/**
 * Progressively types/prints text inside a blue rectangular Figma-style
 * bounding box with 4 corner handles every time it scrolls into view.
 */
export function ScrollPrintText({
  text,
  accentText = "",
  speedMs = 24,
  showCaret = true,
  badge = "Text",
}) {
  const { motionEnabled } = useMotionPreference();
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.2 });
  const fullText = accentText ? `${text} ${accentText}` : text;
  const [charCount, setCharCount] = useState(motionEnabled ? 0 : fullText.length);
  const [boxVisible, setBoxVisible] = useState(false);

  useEffect(() => {
    if (!motionEnabled) {
      setCharCount(fullText.length);
      setBoxVisible(false);
      return undefined;
    }

    if (!inView) {
      setCharCount(0);
      setBoxVisible(false);
      return undefined;
    }

    notifySwarmTarget(ref.current);
    setCharCount(0);
    setBoxVisible(true);

    let fadeTimer;
    const timer = window.setInterval(() => {
      setCharCount((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(timer);
          fadeTimer = window.setTimeout(() => setBoxVisible(false), 650);
          return fullText.length;
        }
        return prev + 1;
      });
    }, speedMs);

    return () => {
      window.clearInterval(timer);
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [motionEnabled, inView, fullText, speedMs]);

  if (!motionEnabled) {
    return (
      <>
        {text}
        {accentText ? (
          <>
            {" "}
            <span className="hero-title-accent">{accentText}</span>
          </>
        ) : null}
      </>
    );
  }

  const baseLimit = text.length;
  const visibleBase = fullText.slice(0, Math.min(charCount, baseLimit));
  const visibleAccent =
    charCount > baseLimit + 1
      ? fullText.slice(baseLimit + 1, charCount)
      : "";
  const isTyping = inView && charCount < fullText.length;

  return (
    <span
      ref={ref}
      className={`scroll-print-wrap ${boxVisible ? "is-printing" : ""}`}
      aria-label={fullText}
    >
      <span className="scroll-print-box" aria-hidden="true">
        <span className="box-handle box-handle-tl" />
        <span className="box-handle box-handle-tr" />
        <span className="box-handle box-handle-bl" />
        <span className="box-handle box-handle-br" />
        <span className="scroll-print-badge">{badge}</span>
      </span>

      <span className="scroll-print-ghost" aria-hidden="true">
        {text}
        {accentText ? (
          <>
            {" "}
            <span className="hero-title-accent">{accentText}</span>
          </>
        ) : null}
      </span>
      <span className="scroll-print-live" aria-hidden="true">
        {visibleBase}
        {visibleAccent ? (
          <>
            {" "}
            <span className="hero-title-accent">{visibleAccent}</span>
          </>
        ) : null}
        {showCaret && isTyping && (
          <span className="print-caret" aria-hidden="true">
            |
          </span>
        )}
      </span>
    </span>
  );
}

/**
 * Scroll-revealed container that prints into view inside a brief blue Figma frame
 * each time it enters the viewport.
 */
export function BlueprintReveal({
  children,
  className = "",
  delay = 0,
  as = "div",
}) {
  const { motionEnabled } = useMotionPreference();
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.08 });
  const Component = motion[as] || motion.div;

  useEffect(() => {
    if (motionEnabled && inView) {
      notifySwarmTarget(ref.current);
    }
  }, [motionEnabled, inView]);

  if (!motionEnabled) {
    const PlainTag = as;
    return <PlainTag className={className}>{children}</PlainTag>;
  }

  return (
    <Component
      ref={ref}
      className={`blueprint-reveal ${inView ? "is-revealed" : ""} ${className}`.trim()}
      initial={{ opacity: 0, y: 28, clipPath: "inset(0 0 18% 0)" }}
      animate={
        inView
          ? { opacity: 1, y: 0, clipPath: "inset(0 0 0% 0)" }
          : { opacity: 0, y: 28, clipPath: "inset(0 0 18% 0)" }
      }
      transition={{ duration: 0.6, delay: inView ? delay : 0, ease: motionEase }}
    >
      {children}
      <span className="blueprint-frame-overlay" aria-hidden="true">
        <span className="box-handle box-handle-tl" />
        <span className="box-handle box-handle-tr" />
        <span className="box-handle box-handle-bl" />
        <span className="box-handle box-handle-br" />
      </span>
    </Component>
  );
}

/**
 * Repeatable scroll-triggered reveal with a blue Figma selection box
 * around images (hero portrait and project screenshots).
 */
export function ScrollImageReveal({
  children,
  className = "",
  badge = "Image",
  tightFrame = false,
  delay = 0,
}) {
  const { motionEnabled } = useMotionPreference();
  const ref = useRef(null);
  const inView = useInView(ref, { once: false, amount: 0.2 });
  const [boxVisible, setBoxVisible] = useState(false);

  useEffect(() => {
    if (!motionEnabled) {
      setBoxVisible(false);
      return undefined;
    }

    if (!inView) {
      setBoxVisible(false);
      return undefined;
    }

    notifySwarmTarget(ref.current);
    setBoxVisible(true);
    const timer = window.setTimeout(() => setBoxVisible(false), 1150);
    return () => window.clearTimeout(timer);
  }, [motionEnabled, inView]);

  if (!motionEnabled) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={`scroll-image-wrap ${boxVisible ? "is-printing" : ""} ${tightFrame ? "is-tight-frame" : ""} ${className}`.trim()}
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={
        inView
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 18, scale: 0.97 }
      }
      transition={{ duration: 0.65, delay: inView ? delay : 0, ease: motionEase }}
    >
      {children}
      <span className="scroll-image-box" aria-hidden="true">
        <span className="box-handle box-handle-tl" />
        <span className="box-handle box-handle-tr" />
        <span className="box-handle box-handle-bl" />
        <span className="box-handle box-handle-br" />
        <span className="scroll-print-badge">{badge}</span>
      </span>
    </motion.div>
  );
}
