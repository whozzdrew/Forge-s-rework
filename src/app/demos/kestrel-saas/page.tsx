"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Command,
  Cpu,
  Globe,
  Layers,
  Pause,
  Play,
  Rocket,
  Search,
  Server,
  Shield,
  Terminal,
  X,
  Zap,
} from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

type RangeKey = "24h" | "7d" | "30d";
type NavTab = "overview" | "deployments" | "regions" | "logs";

interface ChartPoint {
  label: string;
  rps: number;
  p99: number;
  errors: number;
}

const CHART_DATA: Record<RangeKey, ChartPoint[]> = {
  "24h": [
    { label: "00:00", rps: 18400, p99: 28, errors: 0.02 },
    { label: "03:00", rps: 15200, p99: 24, errors: 0.01 },
    { label: "06:00", rps: 21900, p99: 29, errors: 0.02 },
    { label: "09:00", rps: 34800, p99: 33, errors: 0.03 },
    { label: "12:00", rps: 42100, p99: 37, errors: 0.04 },
    { label: "15:00", rps: 48600, p99: 35, errors: 0.02 },
    { label: "18:00", rps: 44300, p99: 31, errors: 0.01 },
    { label: "21:00", rps: 36900, p99: 29, errors: 0.02 },
    { label: "Now", rps: 46200, p99: 30, errors: 0.01 },
  ],
  "7d": [
    { label: "Mon", rps: 31200, p99: 34, errors: 0.03 },
    { label: "Tue", rps: 36800, p99: 32, errors: 0.02 },
    { label: "Wed", rps: 41400, p99: 31, errors: 0.02 },
    { label: "Thu", rps: 39100, p99: 35, errors: 0.04 },
    { label: "Fri", rps: 46900, p99: 33, errors: 0.02 },
    { label: "Sat", rps: 33400, p99: 27, errors: 0.01 },
    { label: "Sun", rps: 38700, p99: 28, errors: 0.01 },
  ],
  "30d": [
    { label: "Wk 1", rps: 24500, p99: 39, errors: 0.05 },
    { label: "Wk 2", rps: 31800, p99: 35, errors: 0.03 },
    { label: "Wk 3", rps: 39600, p99: 32, errors: 0.02 },
    { label: "Wk 4", rps: 47200, p99: 29, errors: 0.01 },
  ],
};

const KPI_BY_RANGE: Record<
  RangeKey,
  Array<{ label: string; value: string; delta: string; positive: boolean; spark: number[] }>
> = {
  "24h": [
    { label: "Edge Requests", value: "38.4M", delta: "+14.2%", positive: true, spark: [20, 28, 25, 36, 42, 48, 46] },
    { label: "Global p99 Latency", value: "30.4 ms", delta: "-6.1 ms", positive: true, spark: [42, 38, 39, 34, 33, 31, 30] },
    { label: "Availability SLA", value: "99.994%", delta: "+0.004%", positive: true, spark: [92, 95, 94, 96, 98, 99, 99] },
    { label: "Active Tenants", value: "1,284", delta: "+48 today", positive: true, spark: [30, 34, 37, 41, 44, 49, 54] },
  ],
  "7d": [
    { label: "Edge Requests", value: "264.9M", delta: "+22.8%", positive: true, spark: [18, 26, 33, 31, 44, 38, 49] },
    { label: "Global p99 Latency", value: "31.8 ms", delta: "-4.3 ms", positive: true, spark: [45, 41, 38, 36, 35, 33, 32] },
    { label: "Availability SLA", value: "99.991%", delta: "+0.011%", positive: true, spark: [88, 91, 93, 95, 96, 98, 99] },
    { label: "Active Tenants", value: "1,284", delta: "+192 wk", positive: true, spark: [22, 27, 32, 38, 43, 47, 54] },
  ],
  "30d": [
    { label: "Edge Requests", value: "1.12B", delta: "+41.5%", positive: true, spark: [14, 20, 29, 34, 41, 47, 56] },
    { label: "Global p99 Latency", value: "33.1 ms", delta: "-9.4 ms", positive: true, spark: [52, 46, 42, 39, 36, 34, 33] },
    { label: "Availability SLA", value: "99.992%", delta: "+0.018%", positive: true, spark: [84, 88, 91, 94, 96, 98, 99] },
    { label: "Active Tenants", value: "1,284", delta: "+386 mo", positive: true, spark: [16, 23, 31, 37, 42, 48, 55] },
  ],
};

interface WorkspaceRow {
  id: string;
  name: string;
  plan: "Enterprise" | "Scale" | "Growth";
  region: string;
  rps: string;
  p99: string;
  mrr: string;
  status: "Healthy" | "Elevated";
}

const WORKSPACES: WorkspaceRow[] = [
  { id: "ws-1", name: "Meridian Fintech", plan: "Enterprise", region: "us-east-1", rps: "12,480/s", p99: "24 ms", mrr: "$4,200", status: "Healthy" },
  { id: "ws-2", name: "Solstice Commerce", plan: "Enterprise", region: "eu-central-1", rps: "9,810/s", p99: "29 ms", mrr: "$3,600", status: "Healthy" },
  { id: "ws-3", name: "Northstar Logistics", plan: "Scale", region: "us-west-2", rps: "6,340/s", p99: "41 ms", mrr: "$1,850", status: "Elevated" },
  { id: "ws-4", name: "Helios Health API", plan: "Enterprise", region: "us-east-1", rps: "8,920/s", p99: "26 ms", mrr: "$3,900", status: "Healthy" },
  { id: "ws-5", name: "Vanguard Media CDN", plan: "Scale", region: "ap-northeast-1", rps: "5,110/s", p99: "33 ms", mrr: "$1,450", status: "Healthy" },
  { id: "ws-6", name: "Atelier Payments", plan: "Growth", region: "eu-west-1", rps: "2,890/s", p99: "22 ms", mrr: "$680", status: "Healthy" },
];

const REGIONS = [
  { code: "iad1", city: "Washington, D.C.", load: 68, latency: "14 ms", nodes: 12, status: "Operational" },
  { code: "fra1", city: "Frankfurt, DE", load: 54, latency: "19 ms", nodes: 10, status: "Operational" },
  { code: "sfo1", city: "San Francisco, US", load: 72, latency: "16 ms", nodes: 9, status: "Operational" },
  { code: "hnd1", city: "Tokyo, JP", load: 49, latency: "24 ms", nodes: 8, status: "Operational" },
  { code: "gru1", city: "São Paulo, BR", load: 41, latency: "27 ms", nodes: 6, status: "Operational" },
  { code: "mex1", city: "Mexico City, MX", load: 58, latency: "18 ms", nodes: 6, status: "Operational" },
];

interface StreamEvent {
  id: string;
  time: string;
  method: "POST" | "GET" | "PUT";
  path: string;
  region: string;
  latency: string;
  code: 200 | 201 | 204;
}

const STREAM_TEMPLATES: Omit<StreamEvent, "id" | "time">[] = [
  { method: "POST", path: "/v2/events/ingest", region: "iad1", latency: "18ms", code: 201 },
  { method: "GET", path: "/v2/metrics/rollup?win=5m", region: "fra1", latency: "12ms", code: 200 },
  { method: "POST", path: "/v2/webhooks/dispatch", region: "mex1", latency: "22ms", code: 200 },
  { method: "PUT", path: "/v2/rules/rate-limit", region: "sfo1", latency: "15ms", code: 204 },
  { method: "GET", path: "/v2/tenants/meridian/sla", region: "hnd1", latency: "27ms", code: 200 },
  { method: "POST", path: "/v2/traces/batch", region: "iad1", latency: "19ms", code: 201 },
];

function buildSmoothPath(points: { x: number; y: number }[]) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

export default function KestrelSaasDemo() {
  const [navTab, setNavTab] = useState<NavTab>("overview");
  const [range, setRange] = useState<RangeKey>("24h");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [selectedWorkspace, setSelectedWorkspace] = useState<WorkspaceRow | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const [streamLive, setStreamLive] = useState(true);
  const [events, setEvents] = useState<StreamEvent[]>(() =>
    STREAM_TEMPLATES.slice(0, 5).map((t, i) => ({
      ...t,
      id: `init-${i}`,
      time: `10:3${8 - i}:1${4 + i}`,
    }))
  );

  // Simulated deployment state
  const [deployStage, setDeployStage] = useState<number>(-1); // -1 idle, 0..3 running, 4 done
  const DEPLOY_STEPS = [
    "Compiling Edge Workers (TypeScript 5.8)",
    "Running contract & latency regression suite",
    "Propagating bundle across 34 global PoPs",
    "Production traffic shifted · 0 dropped frames",
  ];

  // Cmd+K shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((v) => !v);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
        setSelectedWorkspace(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // Live event stream tick
  useEffect(() => {
    if (!streamLive) return;
    let counter = 0;
    const interval = setInterval(() => {
      counter += 1;
      const tpl = STREAM_TEMPLATES[counter % STREAM_TEMPLATES.length];
      const now = new Date();
      const timeStr = now.toTimeString().slice(0, 8);
      setEvents((prev) => [
        { ...tpl, id: `ev-${Date.now()}-${counter}`, time: timeStr },
        ...prev.slice(0, 7),
      ]);
    }, 2400);
    return () => clearInterval(interval);
  }, [streamLive]);

  function triggerDeploy() {
    if (deployStage >= 0 && deployStage < 4) return;
    setDeployStage(0);
    setTimeout(() => setDeployStage(1), 850);
    setTimeout(() => setDeployStage(2), 1750);
    setTimeout(() => setDeployStage(3), 2700);
    setTimeout(() => setDeployStage(4), 3400);
  }

  const chartPoints = CHART_DATA[range];
  const kpis = KPI_BY_RANGE[range];

  const chartGeometry = useMemo(() => {
    const w = 680;
    const h = 210;
    const padX = 24;
    const padY = 20;
    const maxVal = Math.max(...chartPoints.map((p) => p.rps)) * 1.12;
    const minVal = Math.min(...chartPoints.map((p) => p.rps)) * 0.72;
    const pts = chartPoints.map((pt, i) => {
      const x =
        padX +
        (chartPoints.length === 1
          ? (w - padX * 2) / 2
          : (i / (chartPoints.length - 1)) * (w - padX * 2));
      const norm = (pt.rps - minVal) / Math.max(1, maxVal - minVal);
      const y = h - padY - norm * (h - padY * 2);
      return { x, y, ...pt };
    });
    const linePath = buildSmoothPath(pts);
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h} L ${pts[0].x} ${h} Z`;
    return { w, h, pts, linePath, areaPath };
  }, [chartPoints]);

  const filteredWorkspaces = WORKSPACES.filter(
    (w) =>
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.region.toLowerCase().includes(search.toLowerCase()) ||
      w.plan.toLowerCase().includes(search.toLowerCase())
  );

  const cmdActions = [
    { label: "Deploy latest commit to Edge", hint: "Action", run: () => { setNavTab("deployments"); triggerDeploy(); } },
    { label: "Switch to Telemetry Overview", hint: "View", run: () => setNavTab("overview") },
    { label: "Inspect Global Edge Regions", hint: "View", run: () => setNavTab("regions") },
    { label: "Open Live Request Stream", hint: "View", run: () => setNavTab("logs") },
    { label: streamLive ? "Pause Live Stream" : "Resume Live Stream", hint: "Toggle", run: () => setStreamLive((v) => !v) },
  ].filter((a) => a.label.toLowerCase().includes(cmdQuery.toLowerCase()));

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#090A0D",
        color: "#F4F5F7",
        fontFamily: "var(--font-display), -apple-system, BlinkMacSystemFont, sans-serif",
        display: "flex",
        position: "relative",
        overflowX: "hidden",
      }}
    >
      {/* Left Sidebar */}
      <aside className="kestrel-sidebar">
        <div>
          {/* Brand */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "6px 8px 22px",
              borderBottom: "1px solid rgba(255,255,255,0.07)",
              marginBottom: 18,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "linear-gradient(135deg, #38BDF8 0%, #0284C7 100%)",
                  display: "grid",
                  placeItems: "center",
                  boxShadow: "0 4px 16px rgba(56, 189, 248, 0.35)",
                }}
              >
                <Zap size={15} color="#061019" fill="#061019" />
              </div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: "-0.01em" }}>Kestrel</div>
                <div style={{ fontSize: 11, color: "#717684" }}>prod-us-global</div>
              </div>
            </div>
            <span
              style={{
                fontSize: 10,
                fontFamily: "var(--font-mono), monospace",
                padding: "2px 6px",
                borderRadius: 5,
                background: "rgba(52, 211, 153, 0.12)",
                color: "#34D399",
              }}
            >
              v4.8
            </span>
          </div>

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "9px 11px",
              borderRadius: 9,
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.03)",
              color: "#8A909E",
              fontSize: 12.5,
              cursor: "pointer",
              marginBottom: 18,
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
              <Search size={13} />
              Quick command…
            </span>
            <kbd
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: 10.5,
                padding: "2px 5px",
                borderRadius: 4,
                background: "rgba(255,255,255,0.07)",
                color: "#C4C9D4",
              }}
            >
              ⌘K
            </kbd>
          </button>

          {/* Navigation */}
          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {(
              [
                { id: "overview", label: "Telemetry Overview", icon: Activity },
                { id: "deployments", label: "Edge Deployments", icon: Rocket },
                { id: "regions", label: "Global PoPs (34)", icon: Globe },
                { id: "logs", label: "Live Request Stream", icon: Terminal },
              ] as const
            ).map((item) => {
              const active = navTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setNavTab(item.id)}
                  style={{
                    position: "relative",
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "9px 12px",
                    borderRadius: 9,
                    border: "none",
                    background: "transparent",
                    color: active ? "#FFFFFF" : "#8A909E",
                    fontSize: 13.5,
                    fontWeight: active ? 600 : 500,
                    cursor: "pointer",
                    textAlign: "left",
                  }}
                >
                  {active && (
                    <motion.div
                      layoutId="kestrel-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 9,
                        background: "rgba(255,255,255,0.08)",
                        border: "1px solid rgba(255,255,255,0.08)",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <item.icon size={15} style={{ position: "relative", zIndex: 1 }} />
                  <span style={{ position: "relative", zIndex: 1 }}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Cluster Health */}
        <div
          style={{
            padding: 14,
            borderRadius: 12,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 11.5, color: "#A1A7B5", fontWeight: 500 }}>Cluster Health</span>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, color: "#34D399" }}>
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 999,
                  background: "#34D399",
                  boxShadow: "0 0 10px #34D399",
                }}
              />
              Nominal
            </span>
          </div>
          <div style={{ height: 5, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
            <motion.div
              initial={{ width: "0%" }}
              animate={{ width: "94%" }}
              transition={{ duration: 1.1, ease: EASE }}
              style={{
                height: "100%",
                background: "linear-gradient(90deg, #38BDF8, #34D399)",
                borderRadius: 999,
              }}
            />
          </div>
          <div style={{ fontSize: 11, color: "#717684", marginTop: 8 }}>
            51 / 51 workers online · 0.01% err
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="kestrel-main">
        {/* Top Bar */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
            paddingBottom: 22,
            borderBottom: "1px solid rgba(255,255,255,0.07)",
            marginBottom: 24,
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h1 style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em", margin: 0 }}>
                {navTab === "overview" && "Edge Telemetry"}
                {navTab === "deployments" && "Edge Deployments"}
                {navTab === "regions" && "Global Edge Network"}
                {navTab === "logs" && "Live Request Stream"}
              </h1>
              <span
                style={{
                  fontSize: 11,
                  fontFamily: "var(--font-mono), monospace",
                  color: "#38BDF8",
                  background: "rgba(56, 189, 248, 0.12)",
                  padding: "3px 8px",
                  borderRadius: 999,
                }}
              >
                LIVE
              </span>
            </div>
            <p style={{ fontSize: 13, color: "#8A909E", margin: "4px 0 0" }}>
              Real-time throughput, p99 latency, and tenant observability across 34 edge regions.
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            {/* Timeframe Segmented Control */}
            <div
              style={{
                display: "inline-flex",
                padding: 3,
                borderRadius: 10,
                background: "#111319",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              {(["24h", "7d", "30d"] as RangeKey[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRange(r)}
                  style={{
                    position: "relative",
                    padding: "6px 12px",
                    borderRadius: 7,
                    border: "none",
                    background: "transparent",
                    color: range === r ? "#FFFFFF" : "#8A909E",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {range === r && (
                    <motion.div
                      layoutId="kestrel-range-pill"
                      transition={{ type: "spring", stiffness: 450, damping: 32 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 7,
                        background: "rgba(255,255,255,0.11)",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1 }}>{r}</span>
                </button>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={triggerDeploy}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                padding: "9px 16px",
                borderRadius: 10,
                border: "none",
                background: "#F4F5F7",
                color: "#090A0D",
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Rocket size={14} />
              {deployStage >= 0 && deployStage < 4 ? "Deploying…" : "Deploy to Edge"}
            </motion.button>
          </div>
        </div>

        {/* Live Deploy Progress Banner (if triggered) */}
        <AnimatePresence>
          {deployStage >= 0 && (
            <motion.div
              initial={{ opacity: 0, y: -12, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{ overflow: "hidden", marginBottom: 22 }}
            >
              <div
                style={{
                  padding: "16px 20px",
                  borderRadius: 14,
                  background: "#10131A",
                  border: "1px solid rgba(56, 189, 248, 0.28)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13.5, fontWeight: 600 }}>
                    {deployStage < 4 ? (
                      <motion.span
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
                        style={{ display: "inline-flex", color: "#38BDF8" }}
                      >
                        <Cpu size={15} />
                      </motion.span>
                    ) : (
                      <CheckCircle2 size={16} color="#34D399" />
                    )}
                    {deployStage < 4 ? "Shipping commit a94f2c1 to production…" : "Deployment a94f2c1 live across 34 regions (3.4s)"}
                  </div>
                  {deployStage === 4 && (
                    <button
                      type="button"
                      onClick={() => setDeployStage(-1)}
                      style={{ background: "none", border: "none", color: "#8A909E", cursor: "pointer" }}
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 10 }}>
                  {DEPLOY_STEPS.map((step, idx) => {
                    const done = deployStage > idx || deployStage === 4;
                    const running = deployStage === idx && deployStage < 4;
                    return (
                      <div
                        key={step}
                        style={{
                          padding: "10px 12px",
                          borderRadius: 10,
                          background: done
                            ? "rgba(52, 211, 153, 0.09)"
                            : running
                            ? "rgba(56, 189, 248, 0.1)"
                            : "rgba(255,255,255,0.03)",
                          border: "1px solid rgba(255,255,255,0.06)",
                          fontSize: 12,
                          color: done ? "#A7F3D0" : running ? "#BAE6FD" : "#6E7483",
                          display: "flex",
                          alignItems: "center",
                          gap: 8,
                        }}
                      >
                        {done ? <Check size={13} color="#34D399" /> : <span style={{ width: 6, height: 6, borderRadius: 99, background: running ? "#38BDF8" : "#4B505E" }} />}
                        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{step}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated Tab Views */}
        <AnimatePresence mode="wait">
          {navTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{ display: "flex", flexDirection: "column", gap: 20 }}
            >
              {/* KPI Strip */}
              <div className="kestrel-kpi-grid">
                {kpis.map((kpi, idx) => (
                  <motion.div
                    key={`${range}-${kpi.label}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.05, ease: EASE }}
                    whileHover={{ y: -2 }}
                    style={{
                      background: "#101218",
                      border: "1px solid rgba(255,255,255,0.07)",
                      borderRadius: 14,
                      padding: "18px 20px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 12,
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: 12.5, color: "#8A909E", fontWeight: 500 }}>{kpi.label}</span>
                      <span
                        style={{
                          fontSize: 11.5,
                          fontFamily: "var(--font-mono), monospace",
                          color: "#34D399",
                          background: "rgba(52, 211, 153, 0.1)",
                          padding: "2px 7px",
                          borderRadius: 6,
                        }}
                      >
                        {kpi.delta}
                      </span>
                    </div>
                    <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 10 }}>
                      <div style={{ fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em", lineHeight: 1 }}>
                        {kpi.value}
                      </div>
                      <svg width="72" height="26" viewBox="0 0 72 26" fill="none">
                        <motion.path
                          d={buildSmoothPath(
                            kpi.spark.map((v, i) => ({
                              x: (i / (kpi.spark.length - 1)) * 70 + 1,
                              y: 24 - ((v - Math.min(...kpi.spark)) / Math.max(1, Math.max(...kpi.spark) - Math.min(...kpi.spark))) * 20,
                            }))
                          )}
                          stroke="#38BDF8"
                          strokeWidth="2"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.9, delay: 0.15 + idx * 0.06, ease: EASE }}
                        />
                      </svg>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Main Chart + Live Stream Grid */}
              <div className="kestrel-mid-grid">
                {/* Interactive Area Chart */}
                <div
                  style={{
                    background: "#101218",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 16,
                    padding: 22,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>Global Edge Throughput (req/s)</div>
                      <div style={{ fontSize: 12, color: "#717684", marginTop: 2 }}>
                        Hover any point to inspect p99 latency &amp; error rate
                      </div>
                    </div>
                    {hoveredIdx !== null && chartGeometry.pts[hoveredIdx] && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 12,
                          padding: "6px 11px",
                          borderRadius: 8,
                          background: "rgba(56, 189, 248, 0.12)",
                          color: "#E0F2FE",
                        }}
                      >
                        {chartGeometry.pts[hoveredIdx].label} ·{" "}
                        <strong>{chartGeometry.pts[hoveredIdx].rps.toLocaleString()}/s</strong> ·{" "}
                        {chartGeometry.pts[hoveredIdx].p99}ms p99
                      </motion.div>
                    )}
                  </div>

                  <svg
                    viewBox={`0 0 ${chartGeometry.w} ${chartGeometry.h + 24}`}
                    style={{ width: "100%", height: "auto", overflow: "visible", display: "block" }}
                    onMouseLeave={() => setHoveredIdx(null)}
                  >
                    <defs>
                      <linearGradient id="kestrelAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.28" />
                        <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75].map((ratio) => (
                      <line
                        key={ratio}
                        x1="0"
                        x2={chartGeometry.w}
                        y1={chartGeometry.h * ratio}
                        y2={chartGeometry.h * ratio}
                        stroke="rgba(255,255,255,0.05)"
                        strokeDasharray="3 4"
                      />
                    ))}

                    <motion.path
                      key={`area-${range}`}
                      d={chartGeometry.areaPath}
                      fill="url(#kestrelAreaGrad)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.7, ease: EASE }}
                    />

                    <motion.path
                      key={`line-${range}`}
                      d={chartGeometry.linePath}
                      fill="none"
                      stroke="#38BDF8"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1.0, ease: EASE }}
                    />

                    {chartGeometry.pts.map((pt, i) => {
                      const active = hoveredIdx === i;
                      return (
                        <g key={pt.label} onMouseEnter={() => setHoveredIdx(i)} style={{ cursor: "pointer" }}>
                          <rect
                            x={pt.x - 28}
                            y={0}
                            width={56}
                            height={chartGeometry.h}
                            fill="transparent"
                          />
                          {active && (
                            <line
                              x1={pt.x}
                              x2={pt.x}
                              y1={pt.y}
                              y2={chartGeometry.h}
                              stroke="rgba(56, 189, 248, 0.45)"
                              strokeDasharray="3 3"
                            />
                          )}
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={active ? 6 : 3.5}
                            fill={active ? "#FFFFFF" : "#38BDF8"}
                            stroke="#090A0D"
                            strokeWidth="2"
                          />
                          <text
                            x={pt.x}
                            y={chartGeometry.h + 18}
                            textAnchor="middle"
                            fill={active ? "#F4F5F7" : "#717684"}
                            fontSize="11"
                            fontFamily="var(--font-mono), monospace"
                          >
                            {pt.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Live Event Stream */}
                <div
                  style={{
                    background: "#101218",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 16,
                    padding: 20,
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: 99,
                          background: streamLive ? "#34D399" : "#717684",
                          boxShadow: streamLive ? "0 0 10px #34D399" : "none",
                        }}
                      />
                      <span style={{ fontSize: 14, fontWeight: 600 }}>Live Edge Stream</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStreamLive((v) => !v)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "5px 10px",
                        borderRadius: 7,
                        border: "1px solid rgba(255,255,255,0.09)",
                        background: "rgba(255,255,255,0.03)",
                        color: "#C4C9D4",
                        fontSize: 11.5,
                        cursor: "pointer",
                      }}
                    >
                      {streamLive ? <Pause size={11} /> : <Play size={11} />}
                      {streamLive ? "Pause" : "Resume"}
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 6, overflow: "hidden" }}>
                    <AnimatePresence initial={false}>
                      {events.slice(0, 6).map((ev) => (
                        <motion.div
                          key={ev.id}
                          layout
                          initial={{ opacity: 0, y: -14, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          transition={{ duration: 0.32, ease: EASE }}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                            padding: "8px 10px",
                            borderRadius: 9,
                            background: "rgba(255,255,255,0.025)",
                            fontFamily: "var(--font-mono), monospace",
                            fontSize: 11.5,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                            <span
                              style={{
                                color: ev.method === "POST" ? "#38BDF8" : ev.method === "PUT" ? "#F59E0B" : "#34D399",
                                fontWeight: 600,
                                flexShrink: 0,
                              }}
                            >
                              {ev.method}
                            </span>
                            <span
                              style={{
                                color: "#D1D5DB",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap",
                              }}
                            >
                              {ev.path}
                            </span>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, color: "#717684" }}>
                            <span>{ev.region}</span>
                            <span style={{ color: "#34D399" }}>{ev.latency}</span>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>
              </div>

              {/* Enterprise Workspaces Table */}
              <div
                style={{
                  background: "#101218",
                  border: "1px solid rgba(255,255,255,0.07)",
                  borderRadius: 16,
                  padding: 22,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>Active Tenant Workspaces</div>
                    <div style={{ fontSize: 12, color: "#717684", marginTop: 2 }}>
                      Click any tenant row to open live telemetry drawer
                    </div>
                  </div>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      padding: "7px 12px",
                      borderRadius: 9,
                      background: "#090A0D",
                      border: "1px solid rgba(255,255,255,0.09)",
                      minWidth: 220,
                    }}
                  >
                    <Search size={13} color="#717684" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Filter tenant, region, plan…"
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#F4F5F7",
                        fontSize: 12.5,
                        outline: "none",
                        width: "100%",
                      }}
                    />
                  </div>
                </div>

                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.07)", color: "#717684", textAlign: "left" }}>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>Tenant</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>Tier</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>Primary Region</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>Throughput</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>p99</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>MRR</th>
                        <th style={{ padding: "10px 12px", fontWeight: 500 }}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredWorkspaces.map((ws) => (
                        <motion.tr
                          key={ws.id}
                          whileHover={{ backgroundColor: "rgba(255,255,255,0.035)" }}
                          onClick={() => setSelectedWorkspace(ws)}
                          style={{
                            borderBottom: "1px solid rgba(255,255,255,0.04)",
                            cursor: "pointer",
                          }}
                        >
                          <td style={{ padding: "13px 12px", fontWeight: 600 }}>{ws.name}</td>
                          <td style={{ padding: "13px 12px", color: "#A1A7B5" }}>{ws.plan}</td>
                          <td style={{ padding: "13px 12px", fontFamily: "var(--font-mono), monospace", fontSize: 12, color: "#8A909E" }}>
                            {ws.region}
                          </td>
                          <td style={{ padding: "13px 12px", fontFamily: "var(--font-mono), monospace" }}>{ws.rps}</td>
                          <td style={{ padding: "13px 12px", fontFamily: "var(--font-mono), monospace", color: "#38BDF8" }}>
                            {ws.p99}
                          </td>
                          <td style={{ padding: "13px 12px", fontWeight: 600 }}>{ws.mrr}</td>
                          <td style={{ padding: "13px 12px" }}>
                            <span
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: 6,
                                fontSize: 11.5,
                                padding: "3px 9px",
                                borderRadius: 999,
                                background:
                                  ws.status === "Healthy"
                                    ? "rgba(52, 211, 153, 0.12)"
                                    : "rgba(245, 158, 11, 0.14)",
                                color: ws.status === "Healthy" ? "#34D399" : "#FBBF24",
                              }}
                            >
                              {ws.status}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {navTab === "regions" && (
            <motion.div
              key="regions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                gap: 16,
              }}
            >
              {REGIONS.map((reg, idx) => (
                <motion.div
                  key={reg.code}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05, ease: EASE }}
                  style={{
                    background: "#101218",
                    border: "1px solid rgba(255,255,255,0.07)",
                    borderRadius: 14,
                    padding: 20,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 13, color: "#38BDF8", fontWeight: 600 }}>
                      {reg.code}
                    </span>
                    <span style={{ fontSize: 11.5, color: "#34D399" }}>{reg.status}</span>
                  </div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginBottom: 4 }}>{reg.city}</div>
                  <div style={{ fontSize: 12.5, color: "#8A909E", marginBottom: 14 }}>
                    {reg.nodes} active nodes · {reg.latency} median
                  </div>
                  <div style={{ height: 6, borderRadius: 99, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${reg.load}%` }}
                      transition={{ duration: 0.85, delay: idx * 0.06, ease: EASE }}
                      style={{ height: "100%", background: "#38BDF8", borderRadius: 99 }}
                    />
                  </div>
                  <div style={{ fontSize: 11.5, color: "#717684", marginTop: 6 }}>CPU Load: {reg.load}%</div>
                </motion.div>
              ))}
            </motion.div>
          )}

          {(navTab === "deployments" || navTab === "logs") && (
            <motion.div
              key={navTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.35, ease: EASE }}
              style={{
                background: "#101218",
                border: "1px solid rgba(255,255,255,0.07)",
                borderRadius: 16,
                padding: 24,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <div style={{ fontSize: 16, fontWeight: 600 }}>
                  {navTab === "deployments" ? "Recent Production Releases" : "Full Edge Request Stream"}
                </div>
                {navTab === "deployments" && (
                  <button
                    type="button"
                    onClick={triggerDeploy}
                    style={{
                      padding: "8px 14px",
                      borderRadius: 8,
                      border: "1px solid rgba(56, 189, 248, 0.4)",
                      background: "rgba(56, 189, 248, 0.12)",
                      color: "#BAE6FD",
                      fontSize: 12.5,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Trigger Canary Deploy
                  </button>
                )}
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "11px 14px",
                      borderRadius: 10,
                      background: "rgba(255,255,255,0.025)",
                      fontFamily: "var(--font-mono), monospace",
                      fontSize: 12.5,
                    }}
                  >
                    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                      <span style={{ color: "#717684" }}>{ev.time}</span>
                      <span style={{ color: "#38BDF8", fontWeight: 600 }}>{ev.method}</span>
                      <span>{ev.path}</span>
                    </div>
                    <div style={{ display: "flex", gap: 14, color: "#34D399" }}>
                      <span style={{ color: "#8A909E" }}>{ev.region}</span>
                      <span>{ev.code}</span>
                      <span>{ev.latency}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Tenant Slide-Over Detail Drawer */}
      <AnimatePresence>
        {selectedWorkspace && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedWorkspace(null)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.6)",
                backdropFilter: "blur(6px)",
                zIndex: 95,
              }}
            />
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 34 }}
              style={{
                position: "fixed",
                top: 0,
                right: 0,
                bottom: 0,
                width: "min(420px, 92vw)",
                background: "#101218",
                borderLeft: "1px solid rgba(255,255,255,0.1)",
                padding: 28,
                zIndex: 100,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                  <span style={{ fontSize: 11.5, letterSpacing: "0.14em", textTransform: "uppercase", color: "#38BDF8" }}>
                    Tenant Inspector
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedWorkspace(null)}
                    style={{ background: "none", border: "none", color: "#8A909E", cursor: "pointer" }}
                  >
                    <X size={18} />
                  </button>
                </div>
                <h3 style={{ fontSize: 24, fontWeight: 700, margin: "0 0 6px" }}>{selectedWorkspace.name}</h3>
                <p style={{ fontSize: 13, color: "#8A909E", margin: "0 0 24px" }}>
                  {selectedWorkspace.plan} Plan · Primary region {selectedWorkspace.region}
                </p>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
                  <div style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div style={{ fontSize: 11.5, color: "#717684" }}>Live Throughput</div>
                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{selectedWorkspace.rps}</div>
                  </div>
                  <div style={{ padding: 14, borderRadius: 12, background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
                    <div style={{ fontSize: 11.5, color: "#717684" }}>p99 Latency</div>
                    <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4, color: "#38BDF8" }}>{selectedWorkspace.p99}</div>
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: 13, color: "#C4C9D4" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Shield size={14} color="#34D399" />
                    SOC 2 Type II isolated Postgres schema
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Server size={14} color="#38BDF8" />
                    Auto-scaling pool: 8 / 16 dedicated workers
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Layers size={14} color="#F59E0B" />
                    Monthly Recurring Revenue: {selectedWorkspace.mrr}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedWorkspace(null);
                  triggerDeploy();
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 10,
                  border: "none",
                  background: "#F4F5F7",
                  color: "#090A0D",
                  fontWeight: 600,
                  fontSize: 13.5,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                Flush Edge Cache for Tenant
                <ArrowUpRight size={15} />
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Command Palette (⌘K) */}
      <AnimatePresence>
        {cmdOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setCmdOpen(false)}
              style={{
                position: "fixed",
                inset: 0,
                background: "rgba(0,0,0,0.65)",
                backdropFilter: "blur(8px)",
                zIndex: 110,
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: -12 }}
              transition={{ duration: 0.2, ease: EASE }}
              style={{
                position: "fixed",
                top: "18%",
                left: "50%",
                transform: "translateX(-50%)",
                width: "min(520px, 92vw)",
                background: "#12151D",
                border: "1px solid rgba(255,255,255,0.12)",
                borderRadius: 16,
                overflow: "hidden",
                zIndex: 120,
                boxShadow: "0 30px 90px rgba(0,0,0,0.65)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "14px 16px",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <Command size={15} color="#38BDF8" />
                <input
                  autoFocus
                  value={cmdQuery}
                  onChange={(e) => setCmdQuery(e.target.value)}
                  placeholder="Type a command or jump to a view…"
                  style={{
                    flex: 1,
                    background: "transparent",
                    border: "none",
                    color: "#FFFFFF",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <kbd style={{ fontSize: 11, color: "#717684" }}>ESC</kbd>
              </div>
              <div style={{ padding: 8 }}>
                {cmdActions.map((act) => (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      act.run();
                      setCmdOpen(false);
                      setCmdQuery("");
                    }}
                    style={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "11px 12px",
                      borderRadius: 9,
                      border: "none",
                      background: "transparent",
                      color: "#E5E7EB",
                      fontSize: 13.5,
                      cursor: "pointer",
                      textAlign: "left",
                    }}
                  >
                    <span>{act.label}</span>
                    <span style={{ fontSize: 11, color: "#717684", fontFamily: "var(--font-mono), monospace" }}>
                      {act.hint}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <DemoForgeBadge
        demoName="Kestrel Cloud Telemetry"
        projectType="Custom Web Applications"
        budgetHint="$899 – $3,000"
      />

      <style jsx>{`
        .kestrel-sidebar {
          width: 248px;
          flex-shrink: 0;
          background: #0D0F14;
          border-right: 1px solid rgba(255, 255, 255, 0.07);
          padding: 20px 14px 86px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: sticky;
          top: 0;
          height: 100vh;
        }
        .kestrel-main {
          flex: 1;
          min-width: 0;
          padding: 28px 32px 110px;
          max-width: 1240px;
        }
        .kestrel-kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 14px;
        }
        .kestrel-mid-grid {
          display: grid;
          grid-template-columns: 1.45fr 1fr;
          gap: 16px;
        }
        @media (max-width: 1040px) {
          .kestrel-kpi-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
          .kestrel-mid-grid {
            grid-template-columns: 1fr;
          }
        }
        @media (max-width: 820px) {
          .kestrel-sidebar {
            display: none;
          }
          .kestrel-main {
            padding: 20px 18px 110px;
          }
        }
      `}</style>
    </div>
  );
}
