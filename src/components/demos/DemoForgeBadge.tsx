"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";

export function DemoForgeBadge({
  demoName,
  projectType,
  budgetHint,
}: {
  demoName: string;
  projectType: string;
  budgetHint: string;
}) {
  const hireHref = `/contact?type=${encodeURIComponent(projectType)}&project=${encodeURIComponent(
    `Interested in a build similar to the ${demoName} demo (${budgetHint})`
  )}`;

  return (
    <>
      <Link
        href="/services#demos"
        style={{
          position: "fixed",
          bottom: 20,
          left: 20,
          zIndex: 90,
          display: "inline-flex",
          alignItems: "center",
          gap: 8,
          padding: "9px 15px",
          borderRadius: 999,
          background: "rgba(10, 11, 14, 0.88)",
          backdropFilter: "blur(14px)",
          color: "#F5F5F7",
          border: "1px solid rgba(255,255,255,0.16)",
          fontSize: 12.5,
          fontWeight: 500,
          textDecoration: "none",
          boxShadow: "0 12px 32px rgba(0,0,0,0.38)",
        }}
      >
        <ArrowLeft size={14} />
        Back to Forge
      </Link>

      <div
        style={{
          position: "fixed",
          bottom: 20,
          right: 20,
          zIndex: 90,
          display: "inline-flex",
          alignItems: "center",
          gap: 12,
          padding: "8px 10px 8px 16px",
          borderRadius: 999,
          background: "rgba(10, 11, 14, 0.92)",
          backdropFilter: "blur(14px)",
          color: "#F5F5F7",
          border: "1px solid rgba(255,255,255,0.18)",
          fontSize: 12.5,
          boxShadow: "0 14px 36px rgba(0,0,0,0.45)",
          flexWrap: "wrap",
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 6, color: "#D4D4D8" }}>
          <Sparkles size={13} color="#30D158" />
          Live Demo by <strong style={{ color: "#fff" }}>Forge</strong>
        </span>
        <Link
          href={hireHref}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 13px",
            borderRadius: 999,
            background: "#F5F5F7",
            color: "#090A0D",
            fontWeight: 600,
            fontSize: 12,
            textDecoration: "none",
          }}
        >
          Build something like this
          <ArrowRight size={13} />
        </Link>
      </div>
    </>
  );
}
