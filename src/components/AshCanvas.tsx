"use client";

import { useEffect, useRef } from "react";

interface AshParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  baseAlpha: number;
  phase: number;
  layer: 0 | 1 | 2; // 0 = far dust, 1 = mid ash, 2 = near glowing ash flake
  rot: number;
  vrot: number;
  warm: boolean;
}

export function AshCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let targetMouseX = 0;
    let targetMouseY = 0;
    let mouseX = 0;
    let mouseY = 0;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      if (!canvas || !ctx) return;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();

    const count = Math.min(110, Math.max(55, Math.floor(width / 13)));
    const particles: AshParticle[] = Array.from({ length: count }, (_, i) => {
      const layer = (i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0) as 0 | 1 | 2;
      const speedScale = layer === 2 ? 1.55 : layer === 1 ? 1.0 : 0.55;
      const size =
        layer === 2
          ? 2.2 + Math.random() * 2.4
          : layer === 1
          ? 1.3 + Math.random() * 1.6
          : 0.7 + Math.random() * 1.1;
      const baseAlpha =
        layer === 2
          ? 0.22 + Math.random() * 0.26
          : layer === 1
          ? 0.14 + Math.random() * 0.22
          : 0.08 + Math.random() * 0.14;

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.34 * speedScale,
        vy: -(0.22 + Math.random() * 0.48) * speedScale,
        size,
        baseAlpha,
        phase: Math.random() * Math.PI * 2,
        layer,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.025,
        warm: Math.random() < 0.12,
      };
    });

    function onMouseMove(e: MouseEvent) {
      targetMouseX = (e.clientX / width - 0.5) * 1.1;
      targetMouseY = (e.clientY / height - 0.5) * 0.7;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let t = 0;
    function frame() {
      if (!ctx) return;
      t += 0.015;
      mouseX += (targetMouseX - mouseX) * 0.05;
      mouseY += (targetMouseY - mouseY) * 0.05;

      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        const parallax = p.layer === 2 ? 1.4 : p.layer === 1 ? 0.75 : 0.3;
        const swirl = Math.sin(t * 0.9 + p.phase + p.y * 0.004) * 0.32 * parallax;

        p.x += p.vx + swirl + mouseX * parallax;
        p.y += p.vy + mouseY * 0.35 * parallax;
        p.rot += p.vrot;

        if (p.y < -18) {
          p.y = height + 18;
          p.x = Math.random() * width;
        }
        if (p.x < -18) p.x = width + 18;
        if (p.x > width + 18) p.x = -18;

        const flicker = 0.65 + 0.35 * Math.sin(t * 1.9 + p.phase);
        const a = p.baseAlpha * flicker;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);

        if (p.layer === 2) {
          // Organic ash flake silhouette
          ctx.fillStyle = p.warm
            ? `rgba(235, 195, 165, ${a})`
            : `rgba(232, 236, 246, ${a})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.58, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = p.warm
            ? `rgba(228, 185, 155, ${a})`
            : `rgba(220, 226, 238, ${a})`;
          ctx.beginPath();
          ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(frame);
    }

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, []);

  return <canvas ref={canvasRef} className="ash-canvas" aria-hidden="true" />;
}
