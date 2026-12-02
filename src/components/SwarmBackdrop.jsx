import { useEffect, useRef } from "react";
import { useMotionPreference } from "./MotionContext.jsx";

const SWARM_PALETTE = [
  { fill: "#d12031", darkText: false }, // deep crimson
  { fill: "#f2efeb", darkText: true },  // warm white
  { fill: "#38bdf8", darkText: true },  // cyan blue
  { fill: "#f59e0b", darkText: true },  // amber
  { fill: "#34d399", darkText: true },  // emerald
  { fill: "#a78bfa", darkText: true },  // violet
  { fill: "#fb7185", darkText: true },  // coral pink
];

const AGENT_TAGS = ["ui", "dev", "fx", "jsx", "css", "api"];

const FOLLOWER_COUNT = 5;
const ROAMER_COUNT = 10;
const TOTAL_AGENTS = FOLLOWER_COUNT + ROAMER_COUNT;

function drawPointerGlyph(ctx, x, y, angle, palette, size, tag) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.shadowColor = palette.fill;
  ctx.shadowBlur = 7;

  // Clean Figma-style cursor arrow without trailing tails
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(size * 0.28, size * 1.08);
  ctx.lineTo(size * 0.52, size * 0.76);
  ctx.lineTo(size * 0.98, size * 0.66);
  ctx.closePath();

  ctx.fillStyle = palette.fill;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineJoin = "round";
  ctx.strokeStyle = palette.darkText
    ? "rgba(4, 4, 5, 0.9)"
    : "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = 1.3;
  ctx.stroke();
  ctx.restore();

  if (tag) {
    ctx.save();
    ctx.font = '700 9.5px "Manrope", sans-serif';
    const textW = ctx.measureText(tag).width;
    const pillW = textW + 11;
    const pillH = 16;
    const bx = x + size * 0.85;
    const by = y + size * 0.78;

    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 6;
    ctx.fillStyle = palette.fill;
    ctx.beginPath();
    ctx.roundRect(bx, by, pillW, pillH, 6);
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = "rgba(4, 4, 5, 0.35)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    ctx.fillStyle = palette.darkText ? "#040405" : "#ffffff";
    ctx.fillText(tag, bx + 5.5, by + 11);
    ctx.restore();
  }
}

/**
 * Full-viewport multi-cursor swarm & blueprint guide canvas.
 * Combines 10 page-wide roaming cursors with 5 pointer-following cursors
 * rendered cleanly without trailing tail lines.
 */
export function SwarmBackdrop() {
  const canvasRef = useRef(null);
  const { motionEnabled } = useMotionPreference();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let animationId = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    if (!motionEnabled) {
      ctx.clearRect(0, 0, width, height);
      window.addEventListener("resize", resize);
      return () => window.removeEventListener("resize", resize);
    }

    const activePointers = new Map();
    const pulses = [];
    let primaryPointer = {
      x: width * 0.58,
      y: height * 0.44,
      active: false,
      lastMove: 0,
    };
    let scrollPrintTarget = {
      x: width * 0.5,
      y: height * 0.5,
      until: 0,
    };
    let gatherUntil = 0;

    const agents = Array.from({ length: TOTAL_AGENTS }, (_, i) => {
      const isRoamer = i >= FOLLOWER_COUNT;
      const theta = (i / TOTAL_AGENTS) * Math.PI * 2;
      const startX = isRoamer
        ? ((i * 193) % 88 + 6) * 0.01 * width
        : primaryPointer.x + Math.cos(theta) * 52;
      const startY = isRoamer
        ? ((i * 127) % 84 + 8) * 0.01 * height
        : primaryPointer.y + Math.sin(theta) * 52;

      const hasTag = i % 4 === 0;
      const size = hasTag ? 14.5 : i % 2 === 0 ? 13 : 11.5;

      return {
        isRoamer,
        x: startX,
        y: startY,
        vx: Math.cos(theta) * 1.2,
        vy: Math.sin(theta) * 1.2,
        angle: -0.35,
        palette: SWARM_PALETTE[i % SWARM_PALETTE.length],
        size,
        tag: hasTag ? AGENT_TAGS[(i / 4) % AGENT_TAGS.length] : "",
        orbitRadius: 42 + (i % 5) * 16,
        orbitSpeed: (i % 2 === 0 ? 1 : -1) * (1.05 + (i % 4) * 0.25),
        freqX: 0.24 + (i % 5) * 0.08,
        freqY: 0.19 + (i % 4) * 0.09,
        phase: theta,
        spring: isRoamer ? 0.02 : 0.05 + (i % 3) * 0.012,
      };
    });

    function recordPointer(event) {
      activePointers.set(event.pointerId, {
        x: event.clientX,
        y: event.clientY,
        isTouch: event.pointerType === "touch",
      });
      primaryPointer = {
        x: event.clientX,
        y: event.clientY,
        active: true,
        lastMove: performance.now(),
      };
    }

    function onPointerDown(event) {
      recordPointer(event);
      gatherUntil = performance.now() + 1300;
      pulses.push({
        x: event.clientX,
        y: event.clientY,
        radius: 6,
        alpha: 0.75,
      });

      for (const agent of agents) {
        const dx = agent.x - event.clientX;
        const dy = agent.y - event.clientY;
        const dist = Math.max(14, Math.hypot(dx, dy));
        if (dist < 220) {
          const push = ((220 - dist) / 220) * 4.8;
          agent.vx += (dx / dist) * push;
          agent.vy += (dy / dist) * push;
        }
      }
    }

    function onPointerMove(event) {
      recordPointer(event);
    }

    function onPointerEnd(event) {
      activePointers.delete(event.pointerId);
    }

    function onWindowBlur() {
      activePointers.clear();
      primaryPointer.active = false;
    }

    function onSwarmFocus(event) {
      if (!event.detail) return;
      scrollPrintTarget = {
        x: event.detail.x,
        y: event.detail.y,
        until: performance.now() + 900,
      };
      pulses.push({
        x: event.detail.x,
        y: event.detail.y,
        radius: 4,
        alpha: 0.4,
      });
    }

    function getFollowerAnchor(index, t) {
      const pointers = Array.from(activePointers.values());
      if (pointers.length > 0) {
        return pointers[index % pointers.length];
      }
      if (
        primaryPointer.active &&
        performance.now() - primaryPointer.lastMove < 6000
      ) {
        return primaryPointer;
      }
      if (performance.now() < scrollPrintTarget.until) {
        return scrollPrintTarget;
      }
      return {
        x: width * (0.5 + 0.28 * Math.sin(t * 0.42)),
        y: height * (0.46 + 0.22 * Math.sin(t * 0.68 + 0.6)),
      };
    }

    function drawBlueprintGuides(anchor, isInteractive) {
      if (!isInteractive) return;
      ctx.save();
      ctx.setLineDash([4, 5]);
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";

      ctx.beginPath();
      ctx.moveTo(0, anchor.y);
      ctx.lineTo(width, anchor.y);
      ctx.moveTo(anchor.x, 0);
      ctx.lineTo(anchor.x, height);
      ctx.stroke();

      ctx.setLineDash([]);

      const coordText = `${Math.round(anchor.x)}, ${Math.round(anchor.y)}`;
      const boxX = Math.min(width - 78, anchor.x + 14);
      const boxY = Math.max(24, anchor.y - 16);
      ctx.fillStyle = "rgba(8, 8, 9, 0.88)";
      ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.roundRect(boxX, boxY - 12, 64, 16, 4);
      ctx.fill();
      ctx.stroke();

      ctx.font = '600 9.5px "Manrope", monospace';
      ctx.fillStyle = "rgba(242, 239, 235, 0.9)";
      ctx.fillText(coordText, boxX + 6, boxY - 1);
      ctx.restore();
    }

    function tick(now) {
      const t = now * 0.001;
      ctx.clearRect(0, 0, width, height);

      const isUserActive =
        activePointers.size > 0 ||
        (primaryPointer.active && now - primaryPointer.lastMove < 6000);
      const leadAnchor = getFollowerAnchor(0, t);
      const gatherAll = now < gatherUntil;
      const printingScroll = now < scrollPrintTarget.until;

      const spotlight = ctx.createRadialGradient(
        leadAnchor.x,
        leadAnchor.y,
        0,
        leadAnchor.x,
        leadAnchor.y,
        isUserActive ? 240 : 190
      );
      spotlight.addColorStop(0, "rgba(209, 32, 49, 0.06)");
      spotlight.addColorStop(0.55, "rgba(56, 189, 248, 0.02)");
      spotlight.addColorStop(1, "rgba(4, 4, 5, 0)");
      ctx.fillStyle = spotlight;
      ctx.fillRect(0, 0, width, height);

      drawBlueprintGuides(leadAnchor, isUserActive);

      for (let i = 0; i < agents.length; i += 1) {
        const a = agents[i];
        let targetX;
        let targetY;

        if (!a.isRoamer || (gatherAll && i % 2 === 0)) {
          const anchor = getFollowerAnchor(i, t);
          const orbitAngle = t * a.orbitSpeed + a.phase;
          const ringScale = gatherAll && a.isRoamer ? 1.5 : 1;
          targetX =
            anchor.x + Math.cos(orbitAngle) * a.orbitRadius * ringScale;
          targetY =
            anchor.y + Math.sin(orbitAngle) * a.orbitRadius * ringScale;
        } else if (printingScroll && i % 2 === 0) {
          const orbitAngle = t * a.orbitSpeed + a.phase;
          targetX = scrollPrintTarget.x + Math.cos(orbitAngle) * 110;
          targetY = scrollPrintTarget.y + Math.sin(orbitAngle) * 65;
        } else {
          targetX =
            width * (0.5 + 0.42 * Math.sin(t * a.freqX + a.phase * 1.7));
          targetY =
            height * (0.5 + 0.4 * Math.cos(t * a.freqY + a.phase * 1.3));
        }

        a.vx += (targetX - a.x) * a.spring;
        a.vy += (targetY - a.y) * a.spring;

        for (let j = 0; j < agents.length; j += 1) {
          if (i === j) continue;
          const b = agents[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.1 && dist < 38) {
            const repulse = ((38 - dist) / 38) * 0.44;
            a.vx += (dx / dist) * repulse;
            a.vy += (dy / dist) * repulse;
          }
        }

        a.vx *= 0.84;
        a.vy *= 0.84;
        a.x += a.vx;
        a.y += a.vy;

        const speed = Math.hypot(a.vx, a.vy);
        if (speed > 0.14) {
          const targetAngle = Math.atan2(a.vy, a.vx) - 0.55;
          a.angle += (targetAngle - a.angle) * 0.22;
        }
      }

      for (const a of agents) {
        drawPointerGlyph(ctx, a.x, a.y, a.angle, a.palette, a.size, a.tag);
      }

      for (const ptr of activePointers.values()) {
        if (ptr.isTouch) {
          ctx.beginPath();
          ctx.arc(ptr.x, ptr.y, 18, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(209, 32, 49, 0.55)";
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }
      }

      for (let i = pulses.length - 1; i >= 0; i -= 1) {
        const p = pulses[i];
        p.radius += 3.1;
        p.alpha *= 0.92;
        if (p.alpha < 0.03) {
          pulses.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(209, 32, 49, ${p.alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      animationId = window.requestAnimationFrame(tick);
    }

    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerEnd, { passive: true });
    window.addEventListener("pointercancel", onPointerEnd, { passive: true });
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("swarm:focus", onSwarmFocus);
    animationId = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerEnd);
      window.removeEventListener("pointercancel", onPointerEnd);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("swarm:focus", onSwarmFocus);
      if (animationId) window.cancelAnimationFrame(animationId);
    };
  }, [motionEnabled]);

  return <canvas ref={canvasRef} className="swarm-canvas" aria-hidden="true" />;
}
