"use client";

import { useEffect, useRef } from "react";
import type { ShaderVariant } from "@/types/theme";
import { cn } from "@/lib/utils";

interface ShaderBackdropProps {
  variant: ShaderVariant;
  base: string;
  colors: string[];
  className?: string;
  /** 0 disables motion entirely; 1 is the design default. */
  intensity?: number;
  grain?: boolean;
}

interface Blob {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  phase: number;
}

function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace("#", "").trim();
  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  const parsed = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(parsed)) return [180, 180, 180];
  return [(parsed >> 16) & 255, (parsed >> 8) & 255, parsed & 255];
}

function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** Cheap deterministic pseudo-noise for contour lines without a library. */
function wave(x: number, y: number, t: number): number {
  return (
    Math.sin(x * 0.011 + t * 0.22) * 0.55 +
    Math.sin(y * 0.014 - t * 0.18) * 0.3 +
    Math.sin((x + y) * 0.006 + t * 0.11) * 0.15
  );
}

export function ShaderBackdrop({
  variant,
  base,
  colors,
  className,
  intensity = 1,
  grain = true,
}: ShaderBackdropProps) {
  const shellRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const shell = shellRef.current;
    if (!canvas || !shell) return;

    const context = canvas.getContext("2d");
    if (!context) return;

    const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceQuery.matches) {
      canvas.dataset.ready = "false";
      return;
    }

    const palette = colors.length > 0 ? colors : ["#e8e0d2", "#dce5f5"];
    const blobs: Blob[] = palette.slice(0, 4).map((color, index) => ({
      x: 0.18 + ((index * 0.29 + 0.12) % 0.8),
      y: 0.22 + ((index * 0.37 + 0.08) % 0.7),
      vx: (index % 2 === 0 ? 1 : -1) * (0.00006 + index * 0.000018),
      vy: (index % 3 === 0 ? -1 : 1) * (0.00005 + index * 0.000014),
      radius: 0.42 + index * 0.1,
      color,
      phase: index * 1.7,
    }));

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frame = 0;
    let running = true;
    let visible = true;
    let start = performance.now();

    const resize = () => {
      const rect = shell.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      // Render at a capped device ratio: soft mesh gradients do not need 3x.
      dpr = Math.min(window.devicePixelRatio || 1, 1.6);
      const scale = Math.min(0.55, 900 / Math.max(width, 1));
      canvas.width = Math.max(1, Math.round(width * dpr * Math.max(scale, 0.3)));
      canvas.height = Math.max(1, Math.round(height * dpr * Math.max(scale, 0.3)));
      context.setTransform(
        canvas.width / width,
        0,
        0,
        canvas.height / height,
        0,
        0,
      );
    };

    const drawMesh = (time: number) => {
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";
      for (const blob of blobs) {
        const wobbleX = Math.sin(time * 0.00018 + blob.phase) * 0.06;
        const wobbleY = Math.cos(time * 0.00016 + blob.phase) * 0.05;
        const cx = (blob.x + wobbleX) * width;
        const cy = (blob.y + wobbleY) * height;
        const radius = Math.max(width, height) * blob.radius;
        const gradient = context.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, rgba(blob.color, variant === "cobalt" ? 0.5 : 0.34));
        gradient.addColorStop(0.55, rgba(blob.color, 0.1));
        gradient.addColorStop(1, rgba(blob.color, 0));
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(cx, cy, radius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = "source-over";
    };

    const drawGrid = (time: number) => {
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);
      const glow = context.createLinearGradient(0, 0, width, height);
      glow.addColorStop(0, rgba(colors[0] ?? "#12395c", 0.55));
      glow.addColorStop(0.55, rgba(colors[2] ?? "#2563eb", 0.18));
      glow.addColorStop(1, rgba(colors[3] ?? "#38bdf8", 0.36));
      context.fillStyle = glow;
      context.fillRect(0, 0, width, height);
      context.strokeStyle = rgba("#ffffff", 0.07);
      context.lineWidth = 1;
      const step = 34;
      const offset = (time * 0.004) % step;
      for (let x = -step; x < width + step; x += step) {
        context.beginPath();
        context.moveTo(x + offset, 0);
        context.lineTo(x + offset, height);
        context.stroke();
      }
      for (let y = -step; y < height + step; y += step) {
        context.beginPath();
        context.moveTo(0, y + offset * 0.5);
        context.lineTo(width, y + offset * 0.5);
        context.stroke();
      }
      const beam = context.createLinearGradient(0, 0, width, 0);
      const beamX = ((time * 0.00006) % 1) * width;
      beam.addColorStop(0, rgba(colors[3] ?? "#38bdf8", 0));
      beam.addColorStop(Math.max(0, Math.min(1, beamX / width)), rgba(colors[3] ?? "#38bdf8", 0.16));
      beam.addColorStop(1, rgba(colors[3] ?? "#38bdf8", 0));
      context.fillStyle = beam;
      context.fillRect(0, 0, width, height);
    };

    const drawContour = (time: number) => {
      context.fillStyle = base;
      context.fillRect(0, 0, width, height);
      const wash = context.createLinearGradient(0, 0, width, height);
      wash.addColorStop(0, rgba(colors[2] ?? "#343b42", 0.34));
      wash.addColorStop(1, rgba(colors[0] ?? "#ff4d1a", 0.14));
      context.fillStyle = wash;
      context.fillRect(0, 0, width, height);

      context.lineWidth = 1.2;
      const spacing = 26;
      for (let line = 0; line < Math.ceil(height / spacing) + 8; line += 1) {
        context.beginPath();
        const baseline = line * spacing;
        for (let x = 0; x <= width; x += 14) {
          const y =
            baseline +
            wave(x, baseline, time * 0.001) * 18 +
            Math.sin(line * 0.7 + time * 0.0005) * 4;
          if (x === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        context.strokeStyle =
          line % 7 === 0
            ? rgba(colors[0] ?? "#ff4d1a", 0.34)
            : rgba("#ffffff", line % 3 === 0 ? 0.1 : 0.05);
        context.stroke();
      }
      context.fillStyle = rgba(colors[3] ?? "#b6f500", 0.05);
      context.fillRect(0, 0, width, height);
    };

    const render = (timestamp: number) => {
      if (!running) return;
      const elapsed = timestamp - start;
      if (visible && !reduceQuery.matches) {
        if (width === 0 || height === 0) resize();
        if (variant === "cobalt") drawGrid(elapsed * intensity);
        else if (variant === "contour") drawContour(elapsed * intensity);
        else drawMesh(elapsed * intensity);
      }
      frame = window.requestAnimationFrame(render);
    };

    resize();
    frame = window.requestAnimationFrame(render);
    const readyTimer = window.setTimeout(() => {
      canvas.dataset.ready = "true";
    }, 60);

    const observer = new IntersectionObserver(
      (entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      },
      { rootMargin: "120px", threshold: 0.01 },
    );
    observer.observe(shell);

    const onResize = () => {
      resize();
    };
    const onVisibility = () => {
      if (document.hidden) {
        running = false;
        window.cancelAnimationFrame(frame);
      } else if (!running) {
        running = true;
        start = performance.now();
        frame = window.requestAnimationFrame(render);
      }
    };
    const onReduceChange = () => {
      if (reduceQuery.matches) {
        canvas.dataset.ready = "false";
        window.cancelAnimationFrame(frame);
      } else {
        running = true;
        frame = window.requestAnimationFrame(render);
      }
    };

    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    if (typeof reduceQuery.addEventListener === "function") {
      reduceQuery.addEventListener("change", onReduceChange);
    }

    return () => {
      running = false;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(readyTimer);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      if (typeof reduceQuery.removeEventListener === "function") {
        reduceQuery.removeEventListener("change", onReduceChange);
      }
    };
  }, [variant, base, colors, intensity]);

  return (
    <div ref={shellRef} className={cn("shader-shell", className)} aria-hidden="true">
      <div className="shader-fallback" />
      <canvas ref={canvasRef} className="shader-canvas" />
      {grain ? <div className="shader-grain" /> : null}
    </div>
  );
}
