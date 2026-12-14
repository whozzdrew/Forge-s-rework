"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Command,
  Cpu,
  GitBranch,
  Globe,
  Layers,
  Play,
  RotateCcw,
  Search,
  Server,
  Terminal,
} from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

type Tab = "overview" | "deployments" | "logs";
type Range = "24H" | "7D" | "30D";

const CHART_DATA: Record<Range, { rev: string; delta: string; req: string; p99: string; pts: number[] }> = {
  "24H": {
    rev: "$6,840",
    delta: "+11.4%",
    req: "2.94M",
    p99: "28ms",
    pts: [38, 44, 41, 52, 49, 63, 71, 68, 79, 86],
  },
  "7D": {
    rev: "$48,920",
    delta: "+18.2%",
    req: "19.8M",
    p99: "31ms",
    pts: [28, 36, 42, 39, 54, 62, 58, 74, 81, 91],
  },
  "30D": {
    rev: "$214,600",
    delta: "+34.9%",
    req: "89.4M",
    p99: "34ms",
    pts: [20, 27, 33, 38, 46, 53, 61, 69, 82, 95],
  },
};

const INITIAL_DEPLOYS = [
  { id: "dpl_9f2a1", branch: "main", commit: "feat: zero-copy edge cache", region: "iad1 · fra1 · hnd1", status: "Ready", duration: "18s", age: "4m ago" },
  { id: "dpl_8c4e0", branch: "main", commit: "perf: postgres connection pooler", region: "iad1 · fra1 · hnd1", status: "Ready", duration: "21s", age: "2h ago" },
  { id: "dpl_7a1b9", branch: "feat/billing", commit: "stripe metered webhooks v2", region: "iad1 (preview)", status: "Ready", duration: "19s", age: "5h ago" },
  { id: "dpl_6d90c", branch: "main", commit: "fix: websocket reconnect backoff", region: "iad1 · fra1 · hnd1", status: "Ready", duration: "16s", age: "1d ago" },
];

const INITIAL_LOGS = [
  { ts: "10:24:01.114", level: "INFO", region: "iad1", msg: "POST /v2/events/ingest 200 OK (19ms) · workspace=linear-labs" },
  { ts: "10:24:02.408", level: "INFO", region: "fra1", msg: "EDGE_CACHE HIT /v2/telemetry/rollup (4ms)" },
  { ts: "10:24:04.882", level: "OK", region: "hnd1", msg: "STRIPE_WEBHOOK invoice.paid verified · $4,200.00 settled" },
  { ts: "10:24:06.019", level: "INFO", region: "iad1", msg: "AUTOSCALE worker-pool-us-east -> 6 replicas (cpu=42%)" },
];

function buildSmoothPath(pts: number[], w: number, h: number) {
  const padX = 12;
  const padY = 16;
  const coords = pts.map((v, i) => ({
    x: padX + (i / (pts.length - 1)) * (w - padX * 2),
    y: h - padY - (v / 100) * (h - padY * 2),
  }));
  let d = `M ${coords[0].x} ${coords[0].y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const curr = coords[i];
    const next = coords[i + 1];
    const cx = (curr.x + next.x) / 2;
    d += ` C ${cx} ${curr.y}, ${cx} ${next.y}, ${next.x} ${next.y}`;
  }
  const area = `${d} L ${coords[coords.length - 1].x} ${h} L ${coords[0].x} ${h} Z`;
  return { line: d, area, last: coords[coords.length - 1], coords };
}

export default function KestrelSaasDemoPage() {
  const [tab, setTab] = useState<Tab>("overview");
  const [range, setRange] = useState<Range>("30D");
  const [deploys, setDeploys] = useState(INITIAL_DEPLOYS);
  const [logs, setLogs] = useState(INITIAL_LOGS);
  const [deploying, setDeploying] = useState(false);
  const [query, setQuery] = useState("");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const metrics = CHART_DATA[range];
  const { line, area, last, coords } = buildSmoothPath(metrics.pts, 640, 190);

  function triggerDeploy() {
    if (deploying) return;
    setDeploying(true);
    const id = `dpl_${Math.random().toString(16).slice(2, 7)}`;
    const now = new Date().toTimeString().slice(0, 8) + ".204";
    setLogs((prev) => [
      { ts: now, level: "INFO", region: "iad1", msg: `BUILD ${id} compiling Next.js edge bundle...` },
      ...prev,
    ]);
    setTimeout(() => {
      setDeploys((prev) => [
        {
          id,
          branch: "main",
          commit: "release: live edge promotion",
          region: "iad1 · fra1 · hnd1",
          status: "Ready",
          duration: "14s",
          age: "just now",
        },
        ...prev,
      ]);
      setLogs((prev) => [
        { ts: new Date().toTimeString().slice(0, 8) + ".891", level: "OK", region: "global", msg: `PROMOTED ${id} to 38 edge PoPs (0ms downtime)` },
        ...prev,
      ]);
      setDeploying(false);
    }, 850);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050608",
        color: "#F4F5F8",
        fontFamily: "var(--font-sans), -apple-system, sans-serif",
        display: "grid",
        gridTemplateColumns: "230px minmax(0, 1fr)",
      }}
    >
      {/* Left Linear-Grade App Sidebar */}
      <aside
        style={{
          borderRight: "1px solid rgba(255,255,255,0.07)",
          background: "#08090C",
          padding: "20px 14px",
          display: "flex",
          flexDirection: "column",
          gap: 20,
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "2px 8px" }}>
          <div
            style={{
              width: 26,
              height: 26,
              borderRadius: 7,
              background: "linear-gradient(135deg, #F4F5F8 0%, #8E95A8 100%)",
              color: "#050608",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 13,
            }}
          >
            K
          </div>
          <div>
            <div style={{ fontSize: 13.5, fontWeight: 600, letterSpacing: "-0.02em" }}>Kestrel Cloud</div>
            <div className="mono" style={{ fontSize: 10, color: "#6E7382" }}>PRO · US-EAST</div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "7px 10px",
            borderRadius: 8,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            color: "#7E8494",
            fontSize: 12,
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Search size={13} /> Quick jump
          </span>
          <span className="mono" style={{ fontSize: 10, display: "inline-flex", alignItems: "center", gap: 2 }}>
            <Command size={10} />K
          </span>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: 3 }}>
          {[
            { id: "overview" as Tab, label: "Telemetry", icon: Activity },
            { id: "deployments" as Tab, label: "Deployments", icon: GitBranch },
            { id: "logs" as Tab, label: "Live Edge Logs", icon: Terminal },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 9,
                  padding: "8px 10px",
                  borderRadius: 8,
                  border: "none",
                  background: active ? "rgba(255,255,255,0.08)" : "transparent",
                  color: active ? "#FFFFFF" : "#8E94A4",
                  fontSize: 13,
                  fontWeight: active ? 500 : 400,
                  cursor: "pointer",
                  textAlign: "left",
                }}
              >
                <Icon size={15} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div
          style={{
            marginTop: "auto",
            padding: 12,
            borderRadius: 10,
            background: "rgba(48, 209, 88, 0.06)",
            border: "1px solid rgba(48, 209, 88, 0.2)",
          }}
        >
          <div className="mono" style={{ fontSize: 10.5, color: "#30D158", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 6, height: 6, borderRadius: 99, background: "#30D158" }} />
            ALL 38 POPS HEALTHY
          </div>
          <div style={{ fontSize: 11.5, color: "#8E94A4", marginTop: 4 }}>99.99% uptime · 30d SLA</div>
        </div>
      </aside>

      {/* Main App Viewport */}
      <main style={{ padding: "24px 32px 110px", maxWidth: 1160, width: "100%" }}>
        {/* Top Command Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            marginBottom: 26,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "#6E7382", letterSpacing: "0.08em" }}>
              PRODUCTION / KESTREL-CORE
            </div>
            <h1 style={{ fontSize: 22, fontWeight: 600, letterSpacing: "-0.025em", margin: "4px 0 0" }}>
              {tab === "overview"
                ? "Realtime Telemetry & Revenue"
                : tab === "deployments"
                  ? "Edge Deployments"
                  : "Streaming Edge Logs"}
            </h1>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {(["24H", "7D", "30D"] as Range[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className="mono"
                style={{
                  padding: "6px 12px",
                  borderRadius: 7,
                  border: range === r ? "1px solid rgba(255,255,255,0.28)" : "1px solid rgba(255,255,255,0.08)",
                  background: range === r ? "rgba(255,255,255,0.09)" : "transparent",
                  color: range === r ? "#FFF" : "#7E8494",
                  fontSize: 11.5,
                  cursor: "pointer",
                }}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              onClick={triggerDeploy}
              disabled={deploying}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "7px 14px",
                borderRadius: 8,
                background: "#F4F5F8",
                color: "#050608",
                border: "none",
                fontWeight: 600,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              <Play size={12} fill="#050608" />
              {deploying ? "Promoting..." : "Trigger Deploy"}
            </button>
          </div>
        </div>

        {/* Specular Metric Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[
            { label: `Net Volume (${range})`, val: metrics.rev, sub: metrics.delta, icon: Layers },
            { label: "Edge Requests", val: metrics.req, sub: "Zero cold starts", icon: Globe },
            { label: "Global P99 Latency", val: metrics.p99, sub: "-6ms vs last wk", icon: Cpu },
            { label: "Active Clusters", val: "14 / 14", sub: "Auto-healing on", icon: Server },
          ].map((c) => {
            const Icon = c.icon;
            return (
              <div
                key={c.label}
                style={{
                  padding: 18,
                  borderRadius: 12,
                  background: "linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.015) 100%)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", color: "#8E94A4", fontSize: 12 }}>
                  <span>{c.label}</span>
                  <Icon size={14} />
                </div>
                <div style={{ fontSize: 26, fontWeight: 600, letterSpacing: "-0.03em", margin: "10px 0 4px" }}>
                  {c.val}
                </div>
                <div className="mono" style={{ fontSize: 11, color: "#30D158", display: "inline-flex", alignItems: "center", gap: 3 }}>
                  <ArrowUpRight size={11} /> {c.sub}
                </div>
              </div>
            );
          })}
        </div>

        {/* Smooth Bezier Chart */}
        {tab === "overview" && (
          <div
            style={{
              padding: 22,
              borderRadius: 14,
              background: "#0A0C10",
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>Request Throughput &amp; Settlement Velocity</div>
                <div style={{ fontSize: 12, color: "#7E8494" }}>
                  Hover any point to inspect cluster telemetry
                </div>
              </div>
              {hoverIdx !== null && (
                <span className="mono" style={{ fontSize: 12, color: "#93C5FD" }}>
                  Point #{hoverIdx + 1}: {metrics.pts[hoverIdx]}k req/s
                </span>
              )}
            </div>
            <svg viewBox="0 0 640 190" style={{ width: "100%", height: 210, overflow: "visible" }}>
              <defs>
                <linearGradient id="kestrelCurve" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                </linearGradient>
              </defs>
              {[40, 95, 150].map((y) => (
                <line key={y} x1="0" y1={y} x2="640" y2={y} stroke="rgba(255,255,255,0.05)" strokeDasharray="3 4" />
              ))}
              <motion.path
                key={`area-${range}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4 }}
                d={area}
                fill="url(#kestrelCurve)"
              />
              <motion.path
                key={`line-${range}`}
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                d={line}
                fill="none"
                stroke="#93C5FD"
                strokeWidth="2.2"
              />
              {coords.map((pt, i) => (
                <circle
                  key={i}
                  cx={pt.x}
                  cy={pt.y}
                  r={hoverIdx === i ? 5 : 3}
                  fill={hoverIdx === i ? "#FFFFFF" : "#60A5FA"}
                  style={{ cursor: "pointer" }}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                />
              ))}
              <circle cx={last.x} cy={last.y} r="7" fill="#60A5FA" opacity="0.25" />
            </svg>
          </div>
        )}

        {/* Deployments Table or Live Logs */}
        {tab !== "logs" ? (
          <div
            style={{
              borderRadius: 14,
              background: "#0A0C10",
              border: "1px solid rgba(255,255,255,0.08)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                padding: "14px 18px",
                borderBottom: "1px solid rgba(255,255,255,0.07)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: 13.5, fontWeight: 600 }}>Recent Deployments</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter by commit or branch..."
                style={{
                  padding: "6px 12px",
                  borderRadius: 7,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  color: "#F4F5F8",
                  fontSize: 12.5,
                  outline: "none",
                }}
              />
            </div>
            <div>
              {deploys
                .filter(
                  (d) =>
                    d.commit.toLowerCase().includes(query.toLowerCase()) ||
                    d.branch.toLowerCase().includes(query.toLowerCase())
                )
                .map((d) => (
                  <div
                    key={d.id}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "110px 1fr 160px 80px 70px",
                      alignItems: "center",
                      gap: 12,
                      padding: "12px 18px",
                      borderBottom: "1px solid rgba(255,255,255,0.05)",
                      fontSize: 13,
                    }}
                  >
                    <span className="mono" style={{ fontSize: 11.5, color: "#93C5FD" }}>{d.id}</span>
                    <div>
                      <div style={{ fontWeight: 500 }}>{d.commit}</div>
                      <div className="mono" style={{ fontSize: 11, color: "#6E7382" }}>{d.branch}</div>
                    </div>
                    <span className="mono" style={{ fontSize: 11, color: "#8E94A4" }}>{d.region}</span>
                    <span className="mono" style={{ fontSize: 11, color: "#30D158" }}>● {d.status}</span>
                    <span className="mono" style={{ fontSize: 11, color: "#6E7382", textAlign: "right" }}>{d.age}</span>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              borderRadius: 14,
              background: "#07090D",
              border: "1px solid rgba(255,255,255,0.08)",
              padding: 18,
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
              <span className="mono" style={{ fontSize: 11.5, color: "#8E94A4" }}>
                TAIL -F /EDGE/CLUSTER-GLOBAL
              </span>
              <button
                type="button"
                onClick={triggerDeploy}
                className="mono"
                style={{
                  background: "none",
                  border: "none",
                  color: "#93C5FD",
                  fontSize: 11.5,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <RotateCcw size={11} /> Emit Live Event
              </button>
            </div>
            {logs.map((l, i) => (
              <div
                key={i}
                className="mono"
                style={{
                  fontSize: 12,
                  display: "grid",
                  gridTemplateColumns: "96px 50px 56px 1fr",
                  gap: 10,
                  padding: "7px 10px",
                  borderRadius: 6,
                  background: "rgba(255,255,255,0.02)",
                }}
              >
                <span style={{ color: "#6E7382" }}>{l.ts}</span>
                <span style={{ color: l.level === "OK" ? "#30D158" : "#93C5FD" }}>{l.level}</span>
                <span style={{ color: "#A1A1AA" }}>{l.region}</span>
                <span style={{ color: "#E4E4E7" }}>{l.msg}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      <DemoForgeBadge
        demoName="Kestrel Cloud SaaS"
        projectType="Custom Web Applications"
        budgetHint="$899 – $3,000"
      />
    </div>
  );
}
