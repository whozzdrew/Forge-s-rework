"use client";

import { useState } from "react";
import { Activity, ArrowUpRight, CheckCircle2, Search, Zap } from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

type RangeKey = "7D" | "30D" | "90D";

const METRICS: Record<
  RangeKey,
  {
    mrr: string;
    mrrDelta: string;
    req: string;
    latency: string;
    uptime: string;
    points: number[];
  }
> = {
  "7D": {
    mrr: "$48,920",
    mrrDelta: "+14.2%",
    req: "18.4M",
    latency: "34 ms",
    uptime: "99.99%",
    points: [32, 41, 38, 55, 62, 59, 78],
  },
  "30D": {
    mrr: "$194,400",
    mrrDelta: "+28.6%",
    req: "82.1M",
    latency: "38 ms",
    uptime: "99.98%",
    points: [24, 30, 28, 39, 46, 51, 49, 64, 71, 68, 82, 91],
  },
  "90D": {
    mrr: "$542,800",
    mrrDelta: "+61.4%",
    req: "238.9M",
    latency: "41 ms",
    uptime: "99.97%",
    points: [18, 22, 29, 34, 42, 47, 56, 61, 70, 79, 88, 96],
  },
};

const WORKSPACES = [
  { name: "Linear Labs", plan: "Enterprise", mrr: "$4,200", requests: "14.2M", status: "Healthy" },
  { name: "Northstar AI", plan: "Scale", mrr: "$1,850", requests: "6.8M", status: "Healthy" },
  { name: "Meridian Pay", plan: "Enterprise", mrr: "$5,600", requests: "22.1M", status: "Healthy" },
  { name: "Canvas Ops", plan: "Growth", mrr: "$690", requests: "1.9M", status: "Degraded" },
  { name: "Solstice Bio", plan: "Scale", mrr: "$2,100", requests: "5.4M", status: "Healthy" },
];

export default function KestrelSaasDemoPage() {
  const [range, setRange] = useState<RangeKey>("30D");
  const [query, setQuery] = useState("");
  const [events, setEvents] = useState([
    { id: "evt_91a", type: "invoice.paid", workspace: "Meridian Pay", ms: "29ms", time: "2s ago" },
    { id: "evt_91b", type: "deploy.promoted", workspace: "Linear Labs", ms: "41ms", time: "18s ago" },
    { id: "evt_91c", type: "usage.threshold", workspace: "Northstar AI", ms: "33ms", time: "1m ago" },
  ]);

  const data = METRICS[range];
  const filtered = WORKSPACES.filter(
    (w) =>
      w.name.toLowerCase().includes(query.toLowerCase()) ||
      w.plan.toLowerCase().includes(query.toLowerCase())
  );

  // Build SVG polyline path
  const svgW = 680;
  const svgH = 180;
  const coords = data.points.map((v, i) => {
    const x = (i / (data.points.length - 1)) * (svgW - 20) + 10;
    const y = svgH - (v / 100) * (svgH - 28) - 14;
    return `${x},${y}`;
  });
  const areaPath = `M 10,${svgH} L ${coords.join(" L ")} L ${svgW - 10},${svgH} Z`;

  function simulateWebhook() {
    const types = ["subscription.upgraded", "api.key.rotated", "invoice.paid", "cluster.scaled"];
    const ws = WORKSPACES[Math.floor(Math.random() * WORKSPACES.length)].name;
    const next = {
      id: `evt_${Math.random().toString(16).slice(2, 6)}`,
      type: types[Math.floor(Math.random() * types.length)],
      workspace: ws,
      ms: `${24 + Math.floor(Math.random() * 25)}ms`,
      time: "just now",
    };
    setEvents((prev) => [next, ...prev.slice(0, 4)]);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#06070A",
        color: "#F5F5F7",
        fontFamily: "var(--font-sans), -apple-system, sans-serif",
        padding: "28px 20px 104px",
      }}
    >
      <div style={{ maxWidth: 1140, margin: "0 auto", display: "flex", flexDirection: "column", gap: 22 }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            paddingBottom: 18,
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "linear-gradient(135deg, #3B82F6, #6366F1)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
              }}
            >
              K
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16 }}>Kestrel Cloud Telemetry</div>
              <div className="mono" style={{ fontSize: 11.5, color: "#8E8E93" }}>
                PRODUCTION CLUSTER · US-EAST-1 · LIVE
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {(["7D", "30D", "90D"] as RangeKey[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className="mono"
                style={{
                  padding: "7px 14px",
                  borderRadius: 8,
                  border:
                    range === r
                      ? "1px solid rgba(96, 165, 250, 0.7)"
                      : "1px solid rgba(255,255,255,0.1)",
                  background: range === r ? "rgba(59, 130, 246, 0.18)" : "rgba(255,255,255,0.03)",
                  color: range === r ? "#93C5FD" : "#A1A1AA",
                  fontSize: 12,
                  cursor: "pointer",
                }}
              >
                {r}
              </button>
            ))}
            <button
              type="button"
              onClick={simulateWebhook}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 14px",
                borderRadius: 8,
                background: "#F5F5F7",
                color: "#090A0D",
                border: "none",
                fontWeight: 600,
                fontSize: 12.5,
                cursor: "pointer",
              }}
            >
              <Zap size={13} />
              Simulate Event
            </button>
          </div>
        </div>

        {/* KPI Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 14,
          }}
        >
          {[
            { label: "Net Revenue (" + range + ")", val: data.mrr, badge: data.mrrDelta, good: true },
            { label: "Edge Requests", val: data.req, badge: "Auto-scaled", good: true },
            { label: "P95 Latency", val: data.latency, badge: "Optimal", good: true },
            { label: "Global Uptime", val: data.uptime, badge: "SLA Met", good: true },
          ].map((k) => (
            <div
              key={k.label}
              style={{
                padding: 20,
                borderRadius: 16,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ fontSize: 12, color: "#8E8E93" }}>{k.label}</div>
              <div style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.03em", margin: "8px 0 6px" }}>
                {k.val}
              </div>
              <span
                className="mono"
                style={{
                  fontSize: 11.5,
                  color: "#30D158",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                }}
              >
                <ArrowUpRight size={12} /> {k.badge}
              </span>
            </div>
          ))}
        </div>

        {/* Chart + Live Event Stream */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 16,
          }}
        >
          <div
            style={{
              padding: 22,
              borderRadius: 16,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 15 }}>Throughput &amp; Revenue Velocity</div>
                <div style={{ fontSize: 12.5, color: "#8E8E93" }}>
                  Interactive {range} telemetry curve
                </div>
              </div>
              <Activity size={16} color="#60A5FA" />
            </div>
            <svg viewBox={`0 0 ${svgW} ${svgH}`} style={{ width: "100%", height: 190 }}>
              <defs>
                <linearGradient id="kestrelArea" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#60A5FA" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#kestrelArea)" />
              <polyline
                fill="none"
                stroke="#60A5FA"
                strokeWidth="2.6"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={coords.join(" ")}
              />
            </svg>
          </div>

          <div
            style={{
              padding: 22,
              borderRadius: 16,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 15 }}>Live Webhook Stream</div>
            {events.map((ev) => (
              <div
                key={ev.id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 12.5,
                }}
              >
                <div>
                  <span className="mono" style={{ color: "#93C5FD" }}>
                    {ev.type}
                  </span>
                  <div style={{ color: "#8E8E93", fontSize: 11.5 }}>{ev.workspace}</div>
                </div>
                <div className="mono" style={{ textAlign: "right", fontSize: 11.5 }}>
                  <div style={{ color: "#30D158" }}>{ev.ms}</div>
                  <div style={{ color: "#71717A" }}>{ev.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Workspace Table */}
        <div
          style={{
            padding: 22,
            borderRadius: 16,
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              marginBottom: 16,
              flexWrap: "wrap",
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 15 }}>Customer Workspaces</div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "7px 12px",
                borderRadius: 9,
                background: "rgba(255,255,255,0.04)",
                border: "1px solid rgba(255,255,255,0.1)",
              }}
            >
              <Search size={14} color="#8E8E93" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter workspace or plan..."
                style={{
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: "#F5F5F7",
                  fontSize: 13,
                }}
              />
            </div>
          </div>

          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
              <thead>
                <tr style={{ textAlign: "left", color: "#8E8E93", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                  <th style={{ padding: "10px 8px" }}>Workspace</th>
                  <th style={{ padding: "10px 8px" }}>Plan</th>
                  <th style={{ padding: "10px 8px" }}>MRR</th>
                  <th style={{ padding: "10px 8px" }}>30D Requests</th>
                  <th style={{ padding: "10px 8px" }}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((w) => (
                  <tr key={w.name} style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                    <td style={{ padding: "12px 8px", fontWeight: 500 }}>{w.name}</td>
                    <td style={{ padding: "12px 8px", color: "#A1A1AA" }}>{w.plan}</td>
                    <td className="mono" style={{ padding: "12px 8px" }}>{w.mrr}</td>
                    <td className="mono" style={{ padding: "12px 8px", color: "#A1A1AA" }}>{w.requests}</td>
                    <td style={{ padding: "12px 8px" }}>
                      <span
                        className="mono"
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          fontSize: 11.5,
                          color: w.status === "Healthy" ? "#30D158" : "#FFB43C",
                        }}
                      >
                        <CheckCircle2 size={12} /> {w.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <DemoForgeBadge
        demoName="Kestrel SaaS Dashboard"
        projectType="Custom Web Applications"
        budgetHint="$899 – $3,000"
      />
    </div>
  );
}
