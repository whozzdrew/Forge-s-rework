"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Cpu,
  Database,
  GitBranch,
  Mail,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  Webhook,
  Zap,
} from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface Scenario {
  id: string;
  label: string;
  channel: string;
  sender: string;
  subject: string;
  body: string;
  intent: string;
  priority: "P1 · Urgent" | "High Value" | "Qualified Lead";
  confidence: number;
  latencyMs: number;
  cost: string;
  routeTargets: string[];
  extractedJson: Record<string, unknown>;
  draftReply: string;
}

const SCENARIOS: Scenario[] = [
  {
    id: "renewal",
    label: "Enterprise Renewal",
    channel: "Inbound Email",
    sender: "claire.wu@meridianpay.io",
    subject: "Expanding to 140 seats + SOC 2 questionnaire",
    body: "Hi team — we're rolling out across our EU finance org next month and want to move from 45 to 140 seats on an annual contract. Can you send updated pricing and your latest SOC 2 Type II report before Thursday?",
    intent: "expansion_enterprise",
    priority: "High Value",
    confidence: 98.6,
    latencyMs: 584,
    cost: "$0.0014",
    routeTargets: ["HubSpot Deal Updated (+$34k ARR)", "Slack #enterprise-deals alerted", "SOC 2 PDF attached to draft"],
    extractedJson: {
      intent: "enterprise_expansion",
      account: "MeridianPay",
      current_seats: 45,
      requested_seats: 140,
      billing_cycle: "annual",
      compliance_docs: ["SOC2_Type_II"],
      deadline: "Thursday",
      estimated_arr_delta_usd: 34200,
    },
    draftReply:
      "Hi Claire,\n\nExcited to support MeridianPay's EU rollout! I've attached our current SOC 2 Type II report and prepared an annual expansion quote for 140 seats with your volume tier applied.\n\nWould tomorrow at 10:00 AM EST work for a quick 15-minute walkthrough so we stay well ahead of your Thursday deadline?\n\nBest,\nVektor Revenue Ops",
  },
  {
    id: "incident",
    label: "Webhook P1 Incident",
    channel: "Support Ticket",
    sender: "devops@solstice.shop",
    subject: "502 errors on /v2/webhooks/orders since 09:42 UTC",
    body: "Our production checkout webhook listener started receiving 502s from eu-central-1 about 8 minutes ago. Order IDs #88412–#88490 failed retries. Please escalate immediately.",
    intent: "production_outage",
    priority: "P1 · Urgent",
    confidence: 99.4,
    latencyMs: 492,
    cost: "$0.0011",
    routeTargets: ["Linear ENG-4102 created (P1)", "PagerDuty On-Call paged", "Replay queue paused safely"],
    extractedJson: {
      intent: "production_incident",
      severity: "P1",
      endpoint: "/v2/webhooks/orders",
      region: "eu-central-1",
      http_status: 502,
      affected_range: ["#88412", "#88490"],
      started_at_utc: "09:42",
      auto_action: "trigger_oncall_and_hold_dlq",
    },
    draftReply:
      "Hi Solstice DevOps team,\n\nWe've confirmed the 502 spike on eu-central-1 and paged our on-call infrastructure engineer (Ticket ENG-4102). Your failed deliveries (#88412–#88490) are safely preserved in our dead-letter queue for zero-loss replay as soon as the upstream pool stabilizes.\n\nNext status update in 10 minutes.\n— Vektor Reliability Team",
  },
  {
    id: "lead-es",
    label: "Bilingual Sales Lead",
    channel: "WhatsApp / Web",
    sender: "rodrigo@gruponorte.mx",
    subject: "Cotización plataforma web + automatización con IA",
    body: "Hola! Somos una firma de logística en Monterrey. Queremos rediseñar nuestro portal de clientes y conectar un agente de IA que lea facturas PDF y las suba a nuestro ERP. Presupuesto estimado $3,500 USD, queremos lanzar en 3 semanas.",
    intent: "qualified_inbound_es",
    priority: "Qualified Lead",
    confidence: 97.9,
    latencyMs: 628,
    cost: "$0.0016",
    routeTargets: ["CRM Lead Created (Score: 94/100)", "Slack #new-leads notified", "Spanish proposal draft ready"],
    extractedJson: {
      intent: "qualified_sales_lead",
      language: "es-MX",
      company: "Grupo Norte (Monterrey)",
      scope: ["client_portal_redesign", "ai_pdf_invoice_ocr", "erp_sync"],
      budget_usd: 3500,
      target_timeline_weeks: 3,
      lead_score: 94,
    },
    draftReply:
      "¡Hola Rodrigo! Qué gusto saludarte.\n\nJusto construimos este tipo de portales y pipelines de extracción de facturas PDF directo a ERP. Con un presupuesto de $3,500 USD y meta de 3 semanas podemos entregar fase 1 en producción sin problema.\n\n¿Te parece si agendamos una llamada breve de 15 min mañana para revisar el formato de tus facturas y darte el plan exacto?\n\nUn saludo,\nEquipo Vektor",
  },
];

const PIPELINE_NODES = [
  { id: "ingest", title: "Webhook Ingest", subtitle: "Normalize & scrub PII", icon: Mail, ms: "64ms" },
  { id: "classify", title: "LLM Semantic Router", subtitle: "Intent + urgency score", icon: Bot, ms: "248ms" },
  { id: "extract", title: "Schema Extractor", subtitle: "Strict Zod JSON output", icon: Database, ms: "186ms" },
  { id: "dispatch", title: "Multi-Tool Dispatch", subtitle: "CRM · Slack · Draft", icon: Webhook, ms: "86ms" },
];

export default function VektorAiDemo() {
  const [scenarioId, setScenarioId] = useState<string>(SCENARIOS[0].id);
  const [activeStage, setActiveStage] = useState<number>(4); // 0..3 running, 4 complete
  const [streamedReply, setStreamedReply] = useState<string>(SCENARIOS[0].draftReply);
  const [outputTab, setOutputTab] = useState<"json" | "reply">("json");
  const [copied, setCopied] = useState(false);
  const [dispatched, setDispatched] = useState(false);
  const [runsCount, setRunsCount] = useState(1428);

  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const scenario = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];

  function clearTimers() {
    timersRef.current.forEach((t) => clearTimeout(t));
    timersRef.current = [];
  }

  function runPipeline(targetScenario: Scenario = scenario) {
    clearTimers();
    setDispatched(false);
    setActiveStage(0);
    setStreamedReply("");

    timersRef.current.push(setTimeout(() => setActiveStage(1), 460));
    timersRef.current.push(setTimeout(() => setActiveStage(2), 980));
    timersRef.current.push(setTimeout(() => setActiveStage(3), 1520));
    timersRef.current.push(
      setTimeout(() => {
        setActiveStage(4);
        setRunsCount((c) => c + 1);

        // Stream reply text word by word
        const words = targetScenario.draftReply.split(" ");
        let idx = 0;
        const streamTick = () => {
          idx += 2;
          setStreamedReply(words.slice(0, idx).join(" "));
          if (idx < words.length) {
            timersRef.current.push(setTimeout(streamTick, 24));
          }
        };
        streamTick();
      }, 2050)
    );
  }

  useEffect(() => {
    runPipeline(SCENARIOS[0]);
    return () => clearTimers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectScenario(next: Scenario) {
    setScenarioId(next.id);
    runPipeline(next);
  }

  function handleCopy() {
    const content =
      outputTab === "json"
        ? JSON.stringify(scenario.extractedJson, null, 2)
        : scenario.draftReply;
    navigator.clipboard?.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  const isRunning = activeStage < 4;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F5F6F8",
        color: "#0D1117",
        fontFamily: "var(--font-display), -apple-system, BlinkMacSystemFont, sans-serif",
        paddingBottom: 120,
      }}
    >
      {/* Clean Swiss Precision Top Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          background: "rgba(245, 246, 248, 0.88)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(13, 17, 23, 0.08)",
        }}
      >
        <div
          style={{
            maxWidth: 1240,
            margin: "0 auto",
            padding: "14px 24px",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 9,
                background: "#0D1117",
                color: "#34D399",
                display: "grid",
                placeItems: "center",
              }}
            >
              <GitBranch size={16} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>
                  Vektor Studio
                </span>
                <span
                  style={{
                    fontFamily: "var(--font-mono), monospace",
                    fontSize: 10.5,
                    padding: "2px 7px",
                    borderRadius: 999,
                    background: "rgba(16, 185, 129, 0.12)",
                    color: "#047857",
                    fontWeight: 600,
                  }}
                >
                  AGENT PIPELINE
                </span>
              </div>
              <div style={{ fontSize: 12, color: "#57606A" }}>
                Autonomous triage · Structured JSON · CRM &amp; Slack dispatch
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                fontFamily: "var(--font-mono), monospace",
                fontSize: 12,
                color: "#57606A",
                padding: "7px 12px",
                borderRadius: 9,
                background: "#FFFFFF",
                border: "1px solid rgba(13, 17, 23, 0.08)",
              }}
            >
              {runsCount.toLocaleString()} runs today · {scenario.cost}/run
            </div>
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => runPipeline(scenario)}
              disabled={isRunning}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 7,
                padding: "9px 16px",
                borderRadius: 9,
                border: "none",
                background: isRunning ? "#374151" : "#0D1117",
                color: "#FFFFFF",
                fontSize: 13,
                fontWeight: 600,
                cursor: isRunning ? "default" : "pointer",
              }}
            >
              {isRunning ? (
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                  style={{ display: "inline-flex" }}
                >
                  <Cpu size={14} />
                </motion.span>
              ) : (
                <Play size={13} fill="#34D399" color="#34D399" />
              )}
              {isRunning ? "Executing…" : "Run Pipeline"}
            </motion.button>
          </div>
        </div>
      </header>

      <div style={{ maxWidth: 1240, margin: "0 auto", padding: "30px 24px 0" }}>
        {/* Scenario Switcher Strip */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 14,
            marginBottom: 22,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {SCENARIOS.map((sc) => {
              const active = sc.id === scenarioId;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => selectScenario(sc)}
                  style={{
                    position: "relative",
                    padding: "9px 16px",
                    borderRadius: 10,
                    border: active ? "1px solid #0D1117" : "1px solid rgba(13, 17, 23, 0.1)",
                    background: "transparent",
                    color: active ? "#FFFFFF" : "#374151",
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {active && (
                    <motion.div
                      layoutId="vektor-scenario-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      style={{
                        position: "absolute",
                        inset: 0,
                        borderRadius: 9,
                        background: "#0D1117",
                        zIndex: 0,
                      }}
                    />
                  )}
                  <span style={{ position: "relative", zIndex: 1 }}>{sc.label}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 14,
              fontSize: 12.5,
              color: "#57606A",
              fontFamily: "var(--font-mono), monospace",
            }}
          >
            <span>
              Confidence:{" "}
              <strong style={{ color: "#059669" }}>
                {activeStage >= 2 ? `${scenario.confidence}%` : "…"}
              </strong>
            </span>
            <span>·</span>
            <span>
              Total Latency:{" "}
              <strong style={{ color: "#0D1117" }}>
                {activeStage === 4 ? `${scenario.latencyMs}ms` : "running"}
              </strong>
            </span>
          </div>
        </div>

        {/* Animated Visual Node-Graph Canvas */}
        <div
          style={{
            background: "#FFFFFF",
            borderRadius: 18,
            border: "1px solid rgba(13, 17, 23, 0.08)",
            boxShadow: "0 18px 50px rgba(13, 17, 23, 0.05)",
            padding: "26px 24px",
            marginBottom: 22,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 20,
            }}
          >
            <span
              style={{
                fontSize: 11.5,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "#57606A",
                fontWeight: 600,
              }}
            >
              Live Execution Graph
            </span>
            <button
              type="button"
              onClick={() => runPipeline(scenario)}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "none",
                border: "none",
                color: "#059669",
                fontSize: 12.5,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <RotateCcw size={13} />
              Replay trace
            </button>
          </div>

          <div className="vektor-nodes-row">
            {PIPELINE_NODES.map((node, idx) => {
              const completed = activeStage > idx;
              const current = activeStage === idx;
              return (
                <div key={node.id} className="vektor-node-wrap">
                  <motion.div
                    animate={{
                      scale: current ? 1.03 : 1,
                      borderColor: completed
                        ? "#10B981"
                        : current
                        ? "#0D1117"
                        : "rgba(13, 17, 23, 0.1)",
                      boxShadow: current
                        ? "0 14px 30px rgba(13, 17, 23, 0.12)"
                        : completed
                        ? "0 8px 20px rgba(16, 185, 129, 0.09)"
                        : "none",
                    }}
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    style={{
                      flex: 1,
                      background: completed ? "#F0FDF7" : "#FFFFFF",
                      border: "1.5px solid rgba(13, 17, 23, 0.1)",
                      borderRadius: 14,
                      padding: "16px 16px",
                      position: "relative",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 10,
                      }}
                    >
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: 9,
                          background: completed
                            ? "#10B981"
                            : current
                            ? "#0D1117"
                            : "#F3F4F6",
                          color: completed || current ? "#FFFFFF" : "#6B7280",
                          display: "grid",
                          placeItems: "center",
                          transition: "background 0.3s, color 0.3s",
                        }}
                      >
                        {completed ? <Check size={15} /> : <node.icon size={15} />}
                      </div>

                      <span
                        style={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 11,
                          color: completed ? "#047857" : current ? "#0D1117" : "#9CA3AF",
                          fontWeight: 600,
                        }}
                      >
                        {completed ? node.ms : current ? "running…" : "queued"}
                      </span>
                    </div>

                    <div style={{ fontSize: 14, fontWeight: 700, color: "#0D1117" }}>
                      {node.title}
                    </div>
                    <div style={{ fontSize: 12, color: "#57606A", marginTop: 2 }}>
                      {node.subtitle}
                    </div>
                  </motion.div>

                  {/* Animated Connector Cable with Flowing Data Packet */}
                  {idx < PIPELINE_NODES.length - 1 && (
                    <div className="vektor-connector" aria-hidden="true">
                      <svg width="42" height="24" viewBox="0 0 42 24" fill="none">
                        <path
                          d="M0 12 H42"
                          stroke={activeStage > idx ? "#10B981" : "rgba(13,17,23,0.14)"}
                          strokeWidth="2"
                          strokeDasharray={activeStage > idx ? "none" : "4 4"}
                        />
                        {activeStage === idx + 1 && (
                          <motion.circle
                            r="4"
                            cy="12"
                            fill="#10B981"
                            initial={{ cx: 2 }}
                            animate={{ cx: 40 }}
                            transition={{ duration: 0.48, repeat: Infinity, ease: "easeInOut" }}
                          />
                        )}
                      </svg>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Lower Split: Raw Input + Automated Actions (Left) vs Streaming JSON / Draft Inspector (Right) */}
        <div className="vektor-split-grid">
          {/* Left Column */}
          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            {/* Incoming Payload Card */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 16,
                border: "1px solid rgba(13, 17, 23, 0.08)",
                padding: 22,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 14,
                }}
              >
                <span
                  style={{
                    fontSize: 11.5,
                    letterSpacing: "0.12em",
                    textTransform: "uppercase",
                    color: "#57606A",
                    fontWeight: 600,
                  }}
                >
                  Incoming Payload · {scenario.channel}
                </span>
                <span
                  style={{
                    fontSize: 11.5,
                    fontWeight: 600,
                    padding: "3px 9px",
                    borderRadius: 999,
                    background:
                      scenario.priority === "P1 · Urgent"
                        ? "rgba(239, 68, 68, 0.12)"
                        : "rgba(16, 185, 129, 0.12)",
                    color: scenario.priority === "P1 · Urgent" ? "#B91C1C" : "#047857",
                  }}
                >
                  {scenario.priority}
                </span>
              </div>

              <div style={{ fontSize: 12.5, color: "#57606A", marginBottom: 4 }}>
                From: <strong style={{ color: "#0D1117" }}>{scenario.sender}</strong>
              </div>
              <div style={{ fontSize: 15.5, fontWeight: 700, marginBottom: 12 }}>
                {scenario.subject}
              </div>
              <p
                style={{
                  fontSize: 14,
                  lineHeight: 1.68,
                  color: "#374151",
                  margin: 0,
                  padding: 14,
                  borderRadius: 11,
                  background: "#F8F9FB",
                  border: "1px solid rgba(13, 17, 23, 0.06)",
                }}
              >
                {scenario.body}
              </p>
            </div>

            {/* Downstream Automations Triggered */}
            <div
              style={{
                background: "#FFFFFF",
                borderRadius: 16,
                border: "1px solid rgba(13, 17, 23, 0.08)",
                padding: 22,
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  fontSize: 12,
                  letterSpacing: "0.12em",
                  textTransform: "uppercase",
                  color: "#57606A",
                  fontWeight: 600,
                  marginBottom: 14,
                }}
              >
                <Zap size={14} color="#059669" />
                Downstream Actions Dispatched
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
                {scenario.routeTargets.map((target, idx) => {
                  const ready = activeStage === 4;
                  return (
                    <motion.div
                      key={target}
                      initial={false}
                      animate={{
                        opacity: ready ? 1 : 0.42,
                        x: ready ? 0 : -6,
                      }}
                      transition={{ duration: 0.35, delay: idx * 0.08, ease: EASE }}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "11px 14px",
                        borderRadius: 10,
                        background: ready ? "#F0FDF7" : "#F8F9FB",
                        border: ready
                          ? "1px solid rgba(16, 185, 129, 0.25)"
                          : "1px solid rgba(13, 17, 23, 0.06)",
                        fontSize: 13.5,
                        fontWeight: 500,
                      }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                        <Check size={14} color={ready ? "#059669" : "#9CA3AF"} />
                        {target}
                      </span>
                      <span
                        style={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 11,
                          color: ready ? "#047857" : "#9CA3AF",
                        }}
                      >
                        {ready ? "200 OK" : "waiting"}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Dark Precision Code & Streaming Reply Inspector */}
          <div
            style={{
              background: "#0D1117",
              color: "#E6EDF3",
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.08)",
              boxShadow: "0 24px 60px rgba(13, 17, 23, 0.16)",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            <div>
              {/* Tabs Header */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "14px 18px",
                  borderBottom: "1px solid rgba(255,255,255,0.08)",
                }}
              >
                <div style={{ display: "inline-flex", gap: 6 }}>
                  {(
                    [
                      { id: "json", label: "Extracted JSON" },
                      { id: "reply", label: "Auto-Drafted Reply" },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOutputTab(tab.id)}
                      style={{
                        position: "relative",
                        padding: "7px 13px",
                        borderRadius: 8,
                        border: "none",
                        background: "transparent",
                        color: outputTab === tab.id ? "#FFFFFF" : "#8B949E",
                        fontSize: 12.5,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {outputTab === tab.id && (
                        <motion.div
                          layoutId="vektor-output-tab"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          style={{
                            position: "absolute",
                            inset: 0,
                            borderRadius: 8,
                            background: "rgba(255,255,255,0.1)",
                            zIndex: 0,
                          }}
                        />
                      )}
                      <span style={{ position: "relative", zIndex: 1 }}>{tab.label}</span>
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleCopy}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 11px",
                    borderRadius: 7,
                    border: "1px solid rgba(255,255,255,0.12)",
                    background: "rgba(255,255,255,0.04)",
                    color: "#C9D1D9",
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {copied ? <Check size={13} color="#34D399" /> : <Copy size={13} />}
                  {copied ? "Copied" : "Copy"}
                </button>
              </div>

              {/* Output Body */}
              <div style={{ padding: "22px 22px", minHeight: 290 }}>
                <AnimatePresence mode="wait">
                  {outputTab === "json" ? (
                    <motion.pre
                      key={`json-${scenario.id}-${activeStage >= 3}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      style={{
                        margin: 0,
                        fontFamily: "var(--font-mono), monospace",
                        fontSize: 12.5,
                        lineHeight: 1.72,
                        color: "#A7F3D0",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {activeStage >= 3
                        ? JSON.stringify(scenario.extractedJson, null, 2)
                        : "// Extracting strict typed JSON schema via LLM..."}
                    </motion.pre>
                  ) : (
                    <motion.div
                      key={`reply-${scenario.id}`}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      style={{
                        fontSize: 14,
                        lineHeight: 1.75,
                        color: "#E6EDF3",
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {streamedReply || "Waiting for schema extraction…"}
                      {activeStage === 4 && streamedReply.length < scenario.draftReply.length && (
                        <motion.span
                          animate={{ opacity: [1, 0] }}
                          transition={{ repeat: Infinity, duration: 0.6 }}
                          style={{
                            display: "inline-block",
                            width: 7,
                            height: 15,
                            background: "#34D399",
                            marginLeft: 3,
                            verticalAlign: "middle",
                          }}
                        />
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Bottom Action Bar */}
            <div
              style={{
                padding: "16px 20px",
                borderTop: "1px solid rgba(255,255,255,0.08)",
                background: "rgba(255,255,255,0.02)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                flexWrap: "wrap",
              }}
            >
              <div style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 12, color: "#8B949E" }}>
                <Sparkles size={13} color="#34D399" />
                Zero-hallucination schema validation passed
              </div>

              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                type="button"
                onClick={() => setDispatched(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "9px 16px",
                  borderRadius: 9,
                  border: "none",
                  background: dispatched ? "#10B981" : "#FFFFFF",
                  color: dispatched ? "#062016" : "#0D1117",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {dispatched ? <Check size={14} /> : <Send size={13} />}
                {dispatched ? "Approved & Sent" : "Approve & Send Reply"}
                {!dispatched && <ArrowRight size={13} />}
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      <DemoForgeBadge
        demoName="Vektor AI Ops Pipeline"
        projectType="AI Integrations"
        budgetHint="$499 – $2,500"
      />

      <style jsx>{`
        .vektor-nodes-row {
          display: flex;
          align-items: center;
          gap: 0;
        }
        .vektor-node-wrap {
          display: flex;
          align-items: center;
          flex: 1;
          min-width: 0;
        }
        .vektor-connector {
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .vektor-split-grid {
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          gap: 20px;
          align-items: stretch;
        }
        @media (max-width: 960px) {
          .vektor-nodes-row {
            flex-direction: column;
            align-items: stretch;
            gap: 10px;
          }
          .vektor-connector {
            display: none;
          }
          .vektor-split-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
