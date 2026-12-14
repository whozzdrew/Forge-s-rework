"use client";

import { useEffect, useRef } from "react";
import type { BackgroundStyle, SiteTheme } from "@/lib/types";

interface ThemePalette {
  primary: [number, number, number];
  secondary: [number, number, number];
  accent: [number, number, number];
  warm: [number, number, number];
  isLight: boolean;
}

function getThemePalette(theme: SiteTheme): ThemePalette {
  switch (theme) {
    case "swiss-light":
      return {
        primary: [24, 28, 40],
        secondary: [72, 86, 118],
        accent: [37, 99, 235],
        warm: [217, 119, 6],
        isLight: true,
      };
    case "midnight-cobalt":
      return {
        primary: [96, 165, 250],
        secondary: [129, 140, 248],
        accent: [56, 189, 248],
        warm: [192, 132, 252],
        isLight: false,
      };
    case "forged-ember":
      return {
        primary: [251, 146, 60],
        secondary: [239, 68, 68],
        accent: [253, 186, 116],
        warm: [245, 158, 11],
        isLight: false,
      };
    case "emerald-terminal":
      return {
        primary: [52, 211, 153],
        secondary: [16, 185, 129],
        accent: [110, 231, 183],
        warm: [45, 212, 191],
        isLight: false,
      };
    case "apple-pro":
    default:
      return {
        primary: [226, 232, 248],
        secondary: [130, 156, 210],
        accent: [175, 200, 255],
        warm: [245, 196, 152],
        isLight: false,
      };
  }
}

function rgba(rgb: [number, number, number], a: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;
}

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
  const palette = getThemePalette(theme);
  const isLight = palette.isLight;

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
    let targetMouseX = width * 0.5;
    let targetMouseY = height * 0.45;
    let mouseX = targetMouseX;
    let mouseY = targetMouseY;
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
    const pal = getThemePalette(theme);

    // =========================================================================
    // 1. ASH — 3D Parallax Ash Flakes & Glowing Micro-Embers
    // =========================================================================
    if (style === "ash") {
      const count = Math.min(130, Math.max(65, Math.floor(width / 11)));
      const particles = Array.from({ length: count }, (_, i) => {
        const layer = (i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0) as 0 | 1 | 2;
        const speedScale = layer === 2 ? 1.65 : layer === 1 ? 1.05 : 0.55;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.36 * speedScale,
          vy: -(0.26 + Math.random() * 0.52) * speedScale,
          size:
            layer === 2
              ? 2.4 + Math.random() * 2.5
              : layer === 1
                ? 1.4 + Math.random() * 1.7
                : 0.8 + Math.random() * 1.1,
          baseAlpha:
            layer === 2
              ? 0.32 + Math.random() * 0.28
              : layer === 1
                ? 0.2 + Math.random() * 0.22
                : 0.12 + Math.random() * 0.14,
          phase: Math.random() * Math.PI * 2,
          layer,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 0.028,
          warm: Math.random() < 0.22,
        };
      });

      const frame = () => {
        t += 0.015;
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;
        const normX = (mouseX / width - 0.5) * 1.2;
        const normY = (mouseY / height - 0.5) * 0.8;
        ctx.clearRect(0, 0, width, height);

        for (const p of particles) {
          const par = p.layer === 2 ? 1.45 : p.layer === 1 ? 0.78 : 0.32;
          p.x += p.vx + Math.sin(t * 0.9 + p.phase + p.y * 0.004) * 0.35 * par + normX * par;
          p.y += p.vy + normY * 0.35 * par;
          p.rot += p.vrot;
          if (p.y < -20) {
            p.y = height + 20;
            p.x = Math.random() * width;
          }
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;

          const a = p.baseAlpha * (0.65 + 0.35 * Math.sin(t * 1.9 + p.phase));
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.warm ? rgba(pal.warm, a) : rgba(pal.primary, a);
          if (p.warm && !pal.isLight && p.layer === 2) {
            ctx.shadowColor = rgba(pal.warm, 0.55);
            ctx.shadowBlur = 10;
          }
          ctx.beginPath();
          if (p.layer === 2) {
            ctx.ellipse(0, 0, p.size * 1.4, p.size * 0.58, 0, 0, Math.PI * 2);
          } else {
            ctx.arc(0, 0, p.size, 0, Math.PI * 2);
          }
          ctx.fill();
          ctx.restore();
        }
        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    // =========================================================================
    // 2. AURORA — Volumetric Flowing Silk Ribbons + Starlight Field
    // =========================================================================
    else if (style === "aurora") {
      const stars = Array.from({ length: 75 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.7 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
      }));

      const frame = () => {
        t += 0.008;
        mouseX += (targetMouseX - mouseX) * 0.04;
        mouseY += (targetMouseY - mouseY) * 0.04;
        const tiltX = (mouseX / width - 0.5) * 90;
        const tiltY = (mouseY / height - 0.5) * 60;

        ctx.clearRect(0, 0, width, height);

        // Volumetric ambient aurora glow orbs
        const orbs = [
          {
            x: width * 0.25 + Math.sin(t * 0.7) * 140 + tiltX * 0.6,
            y: height * 0.28 + Math.cos(t * 0.5) * 80 + tiltY * 0.5,
            r: Math.max(width, height) * 0.45,
            color: pal.secondary,
            alpha: pal.isLight ? 0.14 : 0.24,
          },
          {
            x: width * 0.75 + Math.cos(t * 0.6) * 160 - tiltX * 0.5,
            y: height * 0.42 + Math.sin(t * 0.8) * 90 + tiltY * 0.4,
            r: Math.max(width, height) * 0.48,
            color: pal.accent,
            alpha: pal.isLight ? 0.12 : 0.2,
          },
          {
            x: width * 0.5 + Math.sin(t * 0.45) * 120 + tiltX * 0.3,
            y: height * 0.72 + Math.cos(t * 0.65) * 70 - tiltY * 0.4,
            r: Math.max(width, height) * 0.42,
            color: pal.warm,
            alpha: pal.isLight ? 0.09 : 0.15,
          },
        ];

        for (const orb of orbs) {
          const g = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
          g.addColorStop(0, rgba(orb.color, orb.alpha));
          g.addColorStop(0.55, rgba(orb.color, orb.alpha * 0.35));
          g.addColorStop(1, rgba(orb.color, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, width, height);
        }

        // 4 Flowing luminous aurora silk ribbons
        const ribbons = [
          { yFrac: 0.26, amp: 58, freq: 0.0022, speed: 1.0, color: pal.accent, width: 120, alpha: pal.isLight ? 0.16 : 0.24 },
          { yFrac: 0.42, amp: 72, freq: 0.0018, speed: -0.8, color: pal.secondary, width: 150, alpha: pal.isLight ? 0.14 : 0.22 },
          { yFrac: 0.58, amp: 52, freq: 0.0026, speed: 1.25, color: pal.primary, width: 95, alpha: pal.isLight ? 0.12 : 0.18 },
          { yFrac: 0.72, amp: 64, freq: 0.002, speed: -0.65, color: pal.warm, width: 110, alpha: pal.isLight ? 0.1 : 0.16 },
        ];

        for (let r = 0; r < ribbons.length; r++) {
          const rb = ribbons[r];
          const baseY = height * rb.yFrac + tiltY * (0.25 + r * 0.12);
          ctx.beginPath();
          for (let x = -40; x <= width + 40; x += 28) {
            const y =
              baseY +
              Math.sin(x * rb.freq + t * rb.speed + r * 1.4) * rb.amp +
              Math.cos(x * rb.freq * 1.7 - t * rb.speed * 0.7 + r) * (rb.amp * 0.42);
            if (x === -40) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          // Bright crest stroke
          ctx.strokeStyle = rgba(rb.color, rb.alpha * 1.6);
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Soft ribbon body fill
          ctx.lineTo(width + 40, baseY + rb.width);
          ctx.lineTo(-40, baseY + rb.width);
          ctx.closePath();
          const grad = ctx.createLinearGradient(0, baseY - rb.amp, 0, baseY + rb.width);
          grad.addColorStop(0, rgba(rb.color, rb.alpha));
          grad.addColorStop(0.5, rgba(rb.color, rb.alpha * 0.35));
          grad.addColorStop(1, rgba(rb.color, 0));
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Twinkling micro starlight
        for (const s of stars) {
          const a = (pal.isLight ? 0.25 : 0.45) * (0.4 + 0.6 * Math.sin(t * 2.5 + s.phase));
          ctx.fillStyle = rgba(pal.primary, a);
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    // =========================================================================
    // 3. CONSTELLATION — Neural Mesh with Traveling Data Pulses & Cursor Core
    // =========================================================================
    else if (style === "constellation") {
      const count = Math.min(92, Math.max(48, Math.floor(width / 17)));
      const nodes = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.65,
        vy: (Math.random() - 0.5) * 0.65,
        r: idx % 6 === 0 ? 2.8 : 1.5 + Math.random() * 1.3,
        hub: idx % 6 === 0,
        phase: Math.random() * Math.PI * 2,
      }));

      // Traveling energy pulses between nearby nodes
      const pulses: { a: number; b: number; progress: number; speed: number }[] = [];

      const frame = () => {
        t += 0.02;
        mouseX += (targetMouseX - mouseX) * 0.08;
        mouseY += (targetMouseY - mouseY) * 0.08;
        ctx.clearRect(0, 0, width, height);

        // Ambient cursor halo
        const cg = ctx.createRadialGradient(mouseX, mouseY, 0, mouseX, mouseY, 240);
        cg.addColorStop(0, rgba(pal.accent, pal.isLight ? 0.1 : 0.16));
        cg.addColorStop(1, rgba(pal.accent, 0));
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, width, height);

        const linkDist = 175;

        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i];
          n.x += n.vx;
          n.y += n.vy;
          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;

          // Interactive cursor web
          const dxm = mouseX - n.x;
          const dym = mouseY - n.y;
          const dm = Math.hypot(dxm, dym);
          if (dm < 220 && dm > 1) {
            const strength = 1 - dm / 220;
            ctx.strokeStyle = rgba(pal.accent, strength * (pal.isLight ? 0.45 : 0.55));
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(mouseX, mouseY);
            ctx.stroke();
          }

          for (let j = i + 1; j < nodes.length; j++) {
            const m = nodes[j];
            const dist = Math.hypot(n.x - m.x, n.y - m.y);
            if (dist < linkDist) {
              const alpha = (1 - dist / linkDist) * (pal.isLight ? 0.28 : 0.34);
              ctx.strokeStyle = rgba(pal.primary, alpha);
              ctx.lineWidth = n.hub || m.hub ? 1.0 : 0.75;
              ctx.beginPath();
              ctx.moveTo(n.x, n.y);
              ctx.lineTo(m.x, m.y);
              ctx.stroke();

              // Randomly spawn traveling signal pulse
              if (pulses.length < 18 && Math.random() < 0.0025) {
                pulses.push({ a: i, b: j, progress: 0, speed: 0.02 + Math.random() * 0.025 });
              }
            }
          }
        }

        // Draw traveling pulses
        for (let p = pulses.length - 1; p >= 0; p--) {
          const pulse = pulses[p];
          pulse.progress += pulse.speed;
          const na = nodes[pulse.a];
          const nb = nodes[pulse.b];
          if (pulse.progress >= 1 || Math.hypot(na.x - nb.x, na.y - nb.y) > linkDist * 1.2) {
            pulses.splice(p, 1);
            continue;
          }
          const px = na.x + (nb.x - na.x) * pulse.progress;
          const py = na.y + (nb.y - na.y) * pulse.progress;
          ctx.save();
          ctx.fillStyle = rgba(pal.accent, pal.isLight ? 0.85 : 0.95);
          ctx.shadowColor = rgba(pal.accent, 0.85);
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(px, py, 2.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // Draw nodes on top
        for (const n of nodes) {
          const glow = 0.55 + 0.45 * Math.sin(t * 2 + n.phase);
          ctx.save();
          ctx.fillStyle = n.hub
            ? rgba(pal.accent, pal.isLight ? 0.75 : 0.88)
            : rgba(pal.primary, (pal.isLight ? 0.45 : 0.62) * glow);
          if (n.hub && !pal.isLight) {
            ctx.shadowColor = rgba(pal.accent, 0.7);
            ctx.shadowBlur = 12;
          }
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    // =========================================================================
    // 4. TOPOGRAPHY — 3D Flowing Elevation Terrain & Glowing Contour Ridges
    // =========================================================================
    else if (style === "topography") {
      const frame = () => {
        t += 0.012;
        mouseX += (targetMouseX - mouseX) * 0.06;
        mouseY += (targetMouseY - mouseY) * 0.06;
        ctx.clearRect(0, 0, width, height);

        const rows = 28;
        const stepX = 18;

        for (let r = 0; r < rows; r++) {
          const progress = r / (rows - 1);
          const baseY = height * 0.08 + progress * height * 0.88;
          const isMajor = r % 4 === 0;

          ctx.beginPath();
          for (let x = -20; x <= width + 20; x += stepX) {
            const dx = x - mouseX;
            const dy = baseY - mouseY;
            const dist = Math.hypot(dx, dy);
            const ripple = dist < 280 ? Math.cos((dist / 280) * Math.PI * 0.5) * -42 : 0;

            const wave =
              Math.sin(x * 0.0038 + t + r * 0.34) * 34 +
              Math.cos(x * 0.0072 - t * 0.85 + r * 0.22) * 18 +
              Math.sin(x * 0.0018 + t * 0.5 - r * 0.15) * 22 +
              ripple;

            const y = baseY + wave;
            if (x === -20) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }

          const depthAlpha = 0.14 + Math.sin(progress * Math.PI) * (pal.isLight ? 0.24 : 0.32);
          ctx.strokeStyle = isMajor
            ? rgba(pal.accent, depthAlpha * 1.35)
            : rgba(pal.primary, depthAlpha * 0.72);
          ctx.lineWidth = isMajor ? 1.55 : 0.9;
          ctx.stroke();
        }

        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    // =========================================================================
    // 5. RADIAL BEAMS — Sweeping Volumetric Light Shafts + Perspective Grid
    // =========================================================================
    else if (style === "radial-beams") {
      const motes = Array.from({ length: 55 }, () => ({
        x: Math.random() * width,
        y: Math.random() * height * 0.85,
        vy: -0.15 - Math.random() * 0.35,
        vx: (Math.random() - 0.5) * 0.25,
        r: 1 + Math.random() * 1.8,
        phase: Math.random() * Math.PI * 2,
      }));

      const frame = () => {
        t += 0.009;
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;
        ctx.clearRect(0, 0, width, height);

        const originX = width * 0.5 + (mouseX / width - 0.5) * 160;
        const originY = -height * 0.12;

        // 7 Sweeping volumetric light shafts
        const beamCount = 7;
        for (let i = 0; i < beamCount; i++) {
          const spread = (i / (beamCount - 1) - 0.5) * 1.55;
          const angle = Math.PI * 0.5 + spread + Math.sin(t * 0.7 + i * 1.1) * 0.09;
          const beamLen = Math.max(width, height) * 1.45;
          const halfWidth = 0.075 + (i % 2) * 0.035;

          const x1 = originX + Math.cos(angle - halfWidth) * beamLen;
          const y1 = originY + Math.sin(angle - halfWidth) * beamLen;
          const x2 = originX + Math.cos(angle + halfWidth) * beamLen;
          const y2 = originY + Math.sin(angle + halfWidth) * beamLen;

          const grad = ctx.createLinearGradient(originX, originY, (x1 + x2) * 0.5, (y1 + y2) * 0.5);
          const color = i % 2 === 0 ? pal.accent : pal.secondary;
          const alpha = (pal.isLight ? 0.11 : 0.16) * (0.75 + 0.25 * Math.sin(t * 1.4 + i));
          grad.addColorStop(0, rgba(color, alpha * 1.4));
          grad.addColorStop(0.55, rgba(color, alpha * 0.45));
          grad.addColorStop(1, rgba(color, 0));

          ctx.beginPath();
          ctx.moveTo(originX, originY);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x2, y2);
          ctx.closePath();
          ctx.fillStyle = grad;
          ctx.fill();
        }

        // Receding perspective floor grid in lower 42% of viewport
        const horizonY = height * 0.62;
        const vanishX = width * 0.5 + (mouseX / width - 0.5) * 120;
        const gridColor = pal.primary;

        // Horizontal perspective lines scrolling forward
        const hLines = 12;
        const scrollOffset = (t * 0.65) % 1;
        for (let i = 0; i < hLines; i++) {
          const p = (i + scrollOffset) / hLines;
          const eased = p * p;
          const y = horizonY + eased * (height - horizonY);
          const alpha = eased * (pal.isLight ? 0.2 : 0.22);
          ctx.strokeStyle = rgba(gridColor, alpha);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(width, y);
          ctx.stroke();
        }

        // Radiating perspective meridians
        const vLines = 16;
        for (let i = -vLines / 2; i <= vLines / 2; i++) {
          const bottomX = vanishX + i * (width / 7);
          const grad = ctx.createLinearGradient(vanishX, horizonY, bottomX, height);
          grad.addColorStop(0, rgba(gridColor, 0));
          grad.addColorStop(0.4, rgba(gridColor, pal.isLight ? 0.1 : 0.14));
          grad.addColorStop(1, rgba(gridColor, pal.isLight ? 0.22 : 0.24));
          ctx.strokeStyle = grad;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(vanishX, horizonY);
          ctx.lineTo(bottomX, height);
          ctx.stroke();
        }

        // Dust motes catching the light shafts
        for (const m of motes) {
          m.x += m.vx;
          m.y += m.vy;
          if (m.y < -10) {
            m.y = height * 0.85;
            m.x = Math.random() * width;
          }
          const a = (pal.isLight ? 0.35 : 0.55) * (0.4 + 0.6 * Math.sin(t * 2.2 + m.phase));
          ctx.fillStyle = rgba(pal.primary, a);
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fill();
        }

        rafId = requestAnimationFrame(frame);
      };
      rafId = requestAnimationFrame(frame);
    }

    // =========================================================================
    // 6. MINIMAL — Interactive Precision Architectural Dot Matrix
    // =========================================================================
    else {
      const spacing = 34;
      const frame = () => {
        t += 0.015;
        mouseX += (targetMouseX - mouseX) * 0.08;
        mouseY += (targetMouseY - mouseY) * 0.08;
        ctx.clearRect(0, 0, width, height);

        for (let y = spacing * 0.5; y < height; y += spacing) {
          for (let x = spacing * 0.5; x < width; x += spacing) {
            const dist = Math.hypot(x - mouseX, y - mouseY);
            const influence = dist < 210 ? 1 - dist / 210 : 0;
            const pulse = 0.5 + 0.5 * Math.sin(t + (x + y) * 0.008);
            const r = 1.0 + influence * 2.1;
            const alpha =
              (pal.isLight ? 0.13 : 0.14) +
              pulse * 0.04 +
              influence * (pal.isLight ? 0.5 : 0.65);

            ctx.fillStyle =
              influence > 0.25 ? rgba(pal.accent, alpha) : rgba(pal.primary, alpha);
            ctx.beginPath();
            ctx.arc(x, y, r, 0, Math.PI * 2);
            ctx.fill();
          }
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
  }, [style, theme]);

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
            opacity: isLight ? 0.16 : 0.24,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      <canvas ref={canvasRef} className="ash-canvas" aria-hidden="true" />
    </>
  );
}
