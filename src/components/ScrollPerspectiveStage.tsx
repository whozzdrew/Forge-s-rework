"use client";

import { useEffect, useRef, useState } from "react";

export function ScrollPerspectiveStage({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState(5.5);
  const [scale, setScale] = useState(0.98);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setTilt(0);
      setScale(1);
      return;
    }

    function onScroll() {
      const y = window.scrollY;
      const progress = Math.min(1, Math.max(0, y / 340));
      setTilt(5.5 * (1 - progress));
      setScale(0.98 + 0.02 * progress);
    }

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div ref={ref} className="perspective-wrap">
      <div
        className="perspective-inner"
        style={{
          transform: `rotateX(${tilt.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
        }}
      >
        {children}
      </div>
    </div>
  );
}
