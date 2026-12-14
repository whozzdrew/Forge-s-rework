"use client";

import { useEffect, useRef } from "react";

interface AshParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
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

    const count = Math.min(58, Math.max(28, Math.floor(width / 26)));
    const particles: AshParticle[] = Array.from({ length: count }, () => {
      const baseAlpha = 0.08 + Math.random() * 0.24;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -(0.14 + Math.random() * 0.34),
        size: 0.9 + Math.random() * 1.9,
        alpha: baseAlpha,
        baseAlpha,
        phase: Math.random() * Math.PI * 2,
        warm: Math.random() < 0.14,
      };
    });

    function onMouseMove(e: MouseEvent) {
      mouseX = (e.clientX / width - 0.5) * 0.35;
      mouseY = (e.clientY / height - 0.5) * 0.25;
    }

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let t = 0;
    function frame() {
      if (!ctx) return;
      t += 0.012;
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        p.x += p.vx + Math.sin(t + p.phase) * 0.14 + mouseX;
        p.y += p.vy + mouseY * 0.4;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const flicker = 0.72 + 0.28 * Math.sin(t * 1.6 + p.phase);
        const a = p.baseAlpha * flicker;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        if (p.warm) {
          ctx.fillStyle = `rgba(235, 165, 120, ${a * 0.95})`;
        } else {
          ctx.fillStyle = `rgba(220, 224, 235, ${a})`;
        }
        ctx.fill();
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
