"use client";

import { useEffect, useRef } from "react";

type Flake = {
  x: number;
  y: number;
  r: number;
  speed: number;
  drift: number;
  opacity: number;
  wobble: number;
  phase: number;
};

type SnowfallProps = {
  /** Relative flake count (1 = default density). */
  density?: number;
  /** Soften flakes so content stays readable. */
  opacity?: number;
  className?: string;
  /** Keep snow above hero media but below UI chrome. */
  zIndex?: number;
};

/**
 * Lightweight live snowfall — canvas flakes that drift and fall continuously.
 * Pauses when the tab is hidden or the user prefers reduced motion.
 */
export function Snowfall({
  density = 1,
  opacity = 0.9,
  className = "",
  zIndex = 5,
}: SnowfallProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let flakes: Flake[] = [];
    let running = true;
    let last = performance.now();

    const flakeCount = () =>
      Math.max(
        28,
        Math.min(110, Math.round((width / 14) * density)),
      );

    const spawn = (spreadY: boolean): Flake => ({
      x: Math.random() * width,
      y: spreadY ? Math.random() * height : -8 - Math.random() * 40,
      r: 1.1 + Math.random() * 2.8,
      speed: 22 + Math.random() * 48,
      drift: -18 + Math.random() * 36,
      opacity: 0.35 + Math.random() * 0.55,
      wobble: 0.4 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent?.clientWidth || window.innerWidth;
      height = parent?.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const target = flakeCount();
      if (flakes.length === 0) {
        flakes = Array.from({ length: target }, () => spawn(true));
      } else if (flakes.length < target) {
        while (flakes.length < target) flakes.push(spawn(true));
      } else if (flakes.length > target) {
        flakes.length = target;
      }
    };

    const draw = (now: number) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.phase += dt * f.wobble;
        f.y += f.speed * dt;
        f.x += (f.drift + Math.sin(f.phase) * 12) * dt;

        if (f.y - f.r > height) {
          Object.assign(f, spawn(false), { y: -6 - Math.random() * 24 });
        }
        if (f.x < -20) f.x = width + 10;
        if (f.x > width + 20) f.x = -10;

        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${f.opacity * opacity})`;
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();

        // Soft halo for larger flakes — reads more “live snow”
        if (f.r > 2.4) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(230,242,255,${f.opacity * opacity * 0.28})`;
          ctx.arc(f.x, f.y, f.r * 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      } else {
        running = true;
        last = performance.now();
        rafRef.current = requestAnimationFrame(draw);
      }
    };

    resize();
    rafRef.current = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      running = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, opacity]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      data-ocid="home.snowfall"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{ zIndex }}
    />
  );
}
