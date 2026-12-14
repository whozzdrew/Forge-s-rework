"use client";

import { useRef } from "react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const APPLE_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AnimatedHeadline({
  text,
  className = "h1 pro-titanium-text",
  as = "h1",
}: {
  text: string;
  className?: string;
  as?: "h1" | "h2";
}) {
  const words = text.split(" ");
  const Tag = as === "h1" ? motion.h1 : motion.h2;

  return (
    <Tag
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.045,
          },
        },
      }}
      style={{ display: "flex", flexWrap: "wrap", justifyContent: "inherit", columnGap: "0.26em" }}
    >
      {words.map((word, idx) => (
        <span key={`${word}-${idx}`} style={{ overflow: "hidden", display: "inline-block", paddingBottom: "0.06em" }}>
          <motion.span
            style={{ display: "inline-block" }}
            variants={{
              hidden: { y: "105%", opacity: 0, filter: "blur(6px)" },
              visible: {
                y: "0%",
                opacity: 1,
                filter: "blur(0px)",
                transition: { duration: 0.72, ease: APPLE_EASE },
              },
            }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

export function FloatingLogoMark({
  src,
  alt = "Forge",
  size = 56,
}: {
  src: string;
  alt?: string;
  size?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.85, ease: APPLE_EASE }}
      whileHover={{ scale: 1.08, rotateY: 12, rotateX: -8 }}
      style={{
        position: "relative",
        width: size + 24,
        height: size + 24,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 20,
        background: "radial-gradient(circle at 50% 30%, rgba(255,255,255,0.12), rgba(14,15,19,0.85))",
        border: "1px solid rgba(255,255,255,0.16)",
        boxShadow:
          "0 20px 50px -14px rgba(0,0,0,0.9), inset 0 1px 0 rgba(255,255,255,0.22)",
        marginBottom: 22,
      }}
    >
      <motion.img
        src={src}
        alt={alt}
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          filter: "drop-shadow(0 8px 18px rgba(255,255,255,0.18))",
        }}
      />
    </motion.div>
  );
}

export function MotionReveal({
  children,
  delay = 0,
  y = 26,
  className = "",
  style,
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y, filter: "blur(4px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.72, delay, ease: APPLE_EASE }}
    >
      {children}
    </motion.div>
  );
}

export function TiltStage({
  children,
  className = "",
  style,
  maxTilt = 5,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  maxTilt?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0.5);
  const rawY = useMotionValue(0.5);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);

  const smoothX = useSpring(rawX, { stiffness: 180, damping: 22 });
  const smoothY = useSpring(rawY, { stiffness: 180, damping: 22 });

  const rotateX = useTransform(smoothY, [0, 1], [maxTilt, -maxTilt]);
  const rotateY = useTransform(smoothX, [0, 1], [-maxTilt, maxTilt]);
  const sheen = useMotionTemplate`radial-gradient(520px circle at ${mx}px ${my}px, rgba(255,255,255,0.11), transparent 58%)`;

  function onMove(e: React.MouseEvent<HTMLDivElement>) {
    const rect = ref.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawX.set(px);
    rawY.set(py);
    mx.set(e.clientX - rect.left);
    my.set(e.clientY - rect.top);
  }

  function onLeave() {
    rawX.set(0.5);
    rawY.set(0.5);
  }

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
          position: "relative",
          ...style,
        }}
      >
        <motion.div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "inherit",
            background: sheen,
            pointerEvents: "none",
            zIndex: 5,
          }}
        />
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollParallaxFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [24, -24]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [0.97, 1, 0.985]);

  return (
    <div ref={ref} className={className}>
      <motion.div style={{ y, scale }}>{children}</motion.div>
    </div>
  );
}
