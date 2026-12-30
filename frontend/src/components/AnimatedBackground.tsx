import React, { useEffect, useRef } from "react";

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  opacity: number;
  duration: string;
  delay: string;
  variant: "animate-particle-a" | "animate-particle-b" | "animate-particle-c";
  glow: boolean;
}

// Low-density, deterministic particle field for subtle depth without clutter
const GOLD_PARTICLES: ParticleSpec[] = [
  { id: 1, left: "8%", top: "18%", size: 2.5, opacity: 0.42, duration: "21s", delay: "-4s", variant: "animate-particle-a", glow: false },
  { id: 2, left: "16%", top: "68%", size: 3.5, opacity: 0.5, duration: "25s", delay: "-11s", variant: "animate-particle-b", glow: true },
  { id: 3, left: "24%", top: "36%", size: 2, opacity: 0.3, duration: "19s", delay: "-7s", variant: "animate-particle-c", glow: false },
  { id: 4, left: "31%", top: "82%", size: 3, opacity: 0.38, duration: "27s", delay: "-15s", variant: "animate-particle-a", glow: false },
  { id: 5, left: "39%", top: "14%", size: 3.5, opacity: 0.48, duration: "23s", delay: "-3s", variant: "animate-particle-b", glow: true },
  { id: 6, left: "46%", top: "54%", size: 2, opacity: 0.26, duration: "20s", delay: "-9s", variant: "animate-particle-c", glow: false },
  { id: 7, left: "54%", top: "26%", size: 2.5, opacity: 0.36, duration: "26s", delay: "-13s", variant: "animate-particle-a", glow: false },
  { id: 8, left: "61%", top: "74%", size: 4, opacity: 0.46, duration: "28s", delay: "-6s", variant: "animate-particle-b", glow: true },
  { id: 9, left: "68%", top: "42%", size: 2, opacity: 0.28, duration: "18s", delay: "-10s", variant: "animate-particle-c", glow: false },
  { id: 10, left: "75%", top: "15%", size: 3, opacity: 0.44, duration: "24s", delay: "-2s", variant: "animate-particle-a", glow: true },
  { id: 11, left: "82%", top: "62%", size: 2.5, opacity: 0.34, duration: "22s", delay: "-14s", variant: "animate-particle-b", glow: false },
  { id: 12, left: "89%", top: "30%", size: 3.5, opacity: 0.45, duration: "25s", delay: "-8s", variant: "animate-particle-c", glow: true },
  { id: 13, left: "93%", top: "80%", size: 2, opacity: 0.28, duration: "21s", delay: "-5s", variant: "animate-particle-a", glow: false },
  { id: 14, left: "12%", top: "48%", size: 2, opacity: 0.24, duration: "23s", delay: "-12s", variant: "animate-particle-c", glow: false },
  { id: 15, left: "48%", top: "88%", size: 3, opacity: 0.36, duration: "26s", delay: "-16s", variant: "animate-particle-b", glow: false },
  { id: 16, left: "72%", top: "88%", size: 2.5, opacity: 0.32, duration: "20s", delay: "-1s", variant: "animate-particle-a", glow: false },
];

/**
 * Global layered background: deep midnight navy base, flowing aurora gradients,
 * low-density floating gold particles, and a desktop-only smoothed cursor glow.
 */
export function AnimatedBackground() {
  const glowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glowEl = glowRef.current;
    if (!glowEl || typeof window === "undefined") return;

    const supportsHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!supportsHover || prefersReducedMotion) return;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;
    let currentX = targetX;
    let currentY = targetY;
    let visible = false;
    let rafId = 0;

    const tick = () => {
      currentX += (targetX - currentX) * 0.08;
      currentY += (targetY - currentY) * 0.08;
      glowEl.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      rafId = window.requestAnimationFrame(tick);
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (!visible) {
        visible = true;
        glowEl.style.opacity = "1";
      }
    };

    const handleLeave = () => {
      visible = false;
      glowEl.style.opacity = "0";
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("mousemove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 select-none overflow-hidden bg-[#080D1B]"
    >
      {/* Layer 0: Deep midnight navy radial depth */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(20,31,61,0.72),rgba(8,13,27,0.96)_72%)]" />

      {/* Layer 1: Flowing Aurora Gradient Shapes */}
      <div className="absolute -left-[12%] -top-[18%] h-[58vmax] w-[58vmax] rounded-full bg-[radial-gradient(circle,rgba(37,99,235,0.14)_0%,rgba(30,64,175,0.05)_45%,transparent_72%)] blur-[110px] will-change-transform animate-aurora-1" />
      <div className="absolute -right-[10%] -top-[12%] h-[52vmax] w-[52vmax] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.11)_0%,rgba(200,168,92,0.04)_48%,transparent_72%)] blur-[120px] will-change-transform animate-aurora-2" />
      <div className="absolute -bottom-[22%] left-[18%] h-[54vmax] w-[54vmax] rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.09)_0%,rgba(15,118,110,0.035)_46%,transparent_72%)] blur-[120px] will-change-transform animate-aurora-3" />
      <div className="absolute bottom-[5%] right-[12%] h-[40vmax] w-[40vmax] rounded-full bg-[radial-gradient(circle,rgba(99,102,241,0.08)_0%,transparent_70%)] blur-[110px] will-change-transform animate-aurora-1" />

      {/* Layer 2: Subtle interactive mouse glow (desktop pointer only) */}
      <div
        ref={glowRef}
        style={{ opacity: 0 }}
        className="fixed left-0 top-0 h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.095)_0%,rgba(59,130,246,0.055)_42%,transparent_72%)] blur-[40px] transition-opacity duration-500 will-change-transform"
      />

      {/* Layer 3: Low-density floating champagne-gold particles */}
      <div className="absolute inset-0">
        {GOLD_PARTICLES.map((p) => (
          <span
            key={p.id}
            className={`absolute rounded-full bg-[#E5CF95] will-change-transform ${p.variant}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
                animationDelay: p.delay,
                "--p-dur": p.duration,
                boxShadow: p.glow ? "0 0 10px rgba(212, 175, 55, 0.55)" : undefined,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Layer 4: Subtle edge vignette so foreground cards & text stay crisp */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_110%_100%_at_50%_50%,transparent_55%,rgba(5,9,18,0.55)_100%)]" />
    </div>
  );
}
