"use client";

import { useEffect, useRef } from "react";
import type { BackgroundStyle, SiteTheme } from "@/lib/types";

export function BackgroundEngine({
  style = "ash",
  imageUrl = "",
  theme = "apple-pro",
}: {
  style?: BackgroundStyle;
  imageUrl?: string;
  theme?: SiteTheme;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const isLight = theme === "swiss-light";

  useEffect(() => {
    if (style === "minimal" || style === "aurora" || style === "radial-beams") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let targetMouseX = width * 0.5;
    let targetMouseY = height * 0.5;
    let mouseNormX = 0;
    let mouseNormY = 0;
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

    function onMouseMove(e: MouseEvent) {
      targetMouseX = e.clientX;
      targetMouseY = e.clientY;
    }
    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });

    let t = 0;

    if (style === "ash") {
      const count = Math.min(110, Math.max(55, Math.floor(width / 13)));
      const particles = Array.from({ length: count }, (_, i) => {
        const layer = (i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0) as 0 | 1 | 2;
        const speedScale = layer === 2 ? 1.55 : layer === 1 ? 1.0 : 0.55;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.34 * speedScale,
          vy: -(0.22 + Math.random() * 0.48) * speedScale,
          size:
            layer === 2
              ? 2.2 + Math.random() * 2.4
              : layer === 1
              ? 1.3 + Math.random() * 1.6
              : 0.7 + Math.random() * 1.1,
          baseAlpha:
            layer === 2
              ? 0.22 + Math.random() * 0.24
              : layer === 1
              ? 0.14 + Math.random() * 0.2
              : 0.08 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          layer,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.025,
          warm: Math.random() < 0.12,
        };
      });

      const frame = () => {
        t += 0.015;
        mouseNormX += ((targetMouseX / width - 0.5) * 1.1 - mouseNormX) * 0.05;
        mouseNormY += ((targetMouseY / height - 0.5) * 0.7 - mouseNormY) * 0.05;
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
          const par = p.layer === 2 ? 1.4 : p.layer === 1 ? 0.75 : 0.3;
          p.x += p.vx + Math.sin(t * 0.9 + p.phase + p.y * 0.004) * 0.32 * par + mouseNormX * par;
          p.y += p.vy + mouseNormY * 0.35 * par;
          p.rot += p.vrot;
          if (p.y < -18) {
            p.y = height + 18;
            p.x = Math.random() * width;
          }
          if (p.x < -18) p.x = width + 18;
          if (p.x > width + 18) p.x = -18;

          const a = p.baseAlpha * (0.65 + 0.35 * Math.sin(t * 1.9 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = isLight
            ? `rgba(25, 28, 38, ${a * 0.75})`
            : p.warm
            ? `rgba(235, 195, 165, ${a})`
            : `rgba(226, 232, 244, ${a})`;
          ctx.beginPath();
          if (p.layer === 2) {
            ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.58, 0, 0, Math.PI * 2);
          } else {
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.restore();
        }
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    } else if (style === "constellation") {
      const count = Math.min(64, Math.max(32, Math.floor(width / 24)));
      const nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        r: 1.2 + Math.random() * 1.4,
      }));

      const frame = () => {
        ctx.clearRect(0, 0, width, height);
        const rgb = isLight ? "20, 24, 34" : "220, 228, 245";

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Subtle cursor attraction
          const dxm = targetMouseX - n.x;
          const dym = targetMouseY - n.y;
          const dm = Math.hypot(dxm, dym);
          if (dm < 170 && dm > 1) {
            ctx.strokeStyle = `rgba(${rgb}, ${(1 - dm / 170) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(targetMouseX, targetMouseY);
            ctx.stroke();
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < 145) {
              ctx.strokeStyle = `rgba(${rgb}, ${(1 - dist / 145) * 0.14})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();
            }
          }

          ctx.fillStyle = `rgba(${rgb}, 0.35)`;
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
        }
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    } else if (style === "topography") {
      const frame = () => {
        t += 0.006;
        ctx.clearRect(0, 0, width, height);
        const rgb = isLight ? "20, 24, 34" : "220, 228, 245";
        const rows = 14;
        ctx.lineWidth = 1;

        for (let r = 0; r < rows; r++) {
          const baseY = (height / (rows - 1)) * r;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(${rgb}, ${0.045 + (r % 3) * 0.015})`;
          for (let x = 0; x <= width; x += 24) {
            const wave =
              Math.sin(x * 0.0032 + t + r * 0.55) * 28 +
              Math.cos(x * 0.0065 - t * 0.8 + r * 0.3) * 14;
            if (x === 0) ctx.moveTo(x, baseY + wave);
            else ctx.lineTo(x, baseY + wave);
          }
          ctx.stroke();
        }
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
    };
  }, [style, isLight]);

  return (
    <>
      {imageUrl && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: isLight ? 0.14 : 0.22,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      {style === "aurora" && (
        <div className="bg-aurora-layer" aria-hidden="true">
          <div className="bg-aurora-blob bg-aurora-a" />
          <div className="bg-aurora-blob bg-aurora-b" />
        </div>
      )}

      {style === "radial-beams" && <div className="bg-beams-layer" aria-hidden="true" />}

      {(style === "ash" || style === "constellation" || style === "topography") && (
        <canvas ref={canvasRef} className="ash-canvas" aria-hidden="true" />
      )}
    </>
  );
}
