import { useEffect, useRef, useState } from "react";

export const AVATAR_TONES = [
  "bg-[#C8A85C]/15 text-[#E5CF95] border-[#C8A85C]/25",
  "bg-sky-500/15 text-sky-200 border-sky-400/20",
  "bg-indigo-500/15 text-indigo-200 border-indigo-400/20",
  "bg-teal-500/15 text-teal-200 border-teal-400/20",
  "bg-slate-500/20 text-slate-200 border-slate-400/20",
  "bg-violet-500/15 text-violet-200 border-violet-400/20",
];

export function getMemberInitials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarTone(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return AVATAR_TONES[hash % AVATAR_TONES.length];
}

export function formatAttendanceDate(raw: string): string {
  if (!raw) return "Date TBD";
  const parsed = new Date(raw.length === 10 ? `${raw}T00:00:00` : raw);
  if (Number.isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function getTurnoutMeta(pct: number, totalMembers: number) {
  if (totalMembers === 0) {
    return {
      label: "No records yet",
      shortLabel: "No roster",
      stroke: "#475569",
      dotClass: "bg-slate-500",
      textClass: "text-slate-300",
      badgeClass: "border-slate-700/80 bg-slate-800/60 text-slate-300",
      barClass: "bg-slate-600",
      stripeClass: "bg-slate-600/70",
    };
  }
  if (pct >= 80) {
    return {
      label: "Excellent Standing",
      shortLabel: "Strong",
      stroke: "#34d399",
      dotClass: "bg-emerald-400",
      textClass: "text-emerald-300",
      badgeClass: "border-emerald-400/25 bg-emerald-500/10 text-emerald-300",
      barClass: "bg-gradient-to-r from-emerald-500/90 to-teal-300/90",
      stripeClass: "bg-emerald-400/80",
    };
  }
  if (pct >= 60) {
    return {
      label: "On Track",
      shortLabel: "Moderate",
      stroke: "#C8A85C",
      dotClass: "bg-[#D8BD7A]",
      textClass: "text-[#E5CF95]",
      badgeClass: "border-[#C8A85C]/30 bg-[#C8A85C]/10 text-[#E5CF95]",
      barClass: "bg-gradient-to-r from-[#B89444] to-[#E5CF95]",
      stripeClass: "bg-[#C8A85C]/85",
    };
  }
  return {
    label: "Needs Attention",
    shortLabel: "Low turnout",
    stroke: "#fb7185",
    dotClass: "bg-rose-400",
    textClass: "text-rose-300",
    badgeClass: "border-rose-400/25 bg-rose-500/10 text-rose-300",
    barClass: "bg-gradient-to-r from-rose-500/90 to-rose-400/80",
    stripeClass: "bg-rose-400/80",
  };
}

/**
 * Smoothly animates a numeric value whenever target changes.
 */
export function useAnimatedNumber(target: number, duration = 420): number {
  const [display, setDisplay] = useState(target);
  const currentRef = useRef(target);

  useEffect(() => {
    const startValue = currentRef.current;
    if (startValue === target) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }

    let frameId = 0;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + (target - startValue) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [duration, target]);

  return display;
}

/**
 * Animates a progress bar width from 0% to target% on mount and smoothly on updates.
 */
export function useAnimatedWidth(target: number, delayMs = 60): number {
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const clamped = Math.max(0, Math.min(100, target));
    const timer = window.setTimeout(() => setWidth(clamped), delayMs);
    return () => window.clearTimeout(timer);
  }, [delayMs, target]);

  return width;
}

export function sameIdSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const setA = new Set(a);
  return b.every((id) => setA.has(id));
}
