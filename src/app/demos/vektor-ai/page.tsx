"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Check, Cpu, Mail, Play, Send, Sparkles, Webhook } from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const PRESETS = [
  {
    id: "enterprise",
    tag: "Enterprise Lead",
    from: "marcus@veloxlogistics.io",
    subject: "Automating 40k monthly shipping invoices",
    body: "We manually enter 40,000 PDF shipping invoices a month into Postgres. Looking for an AI extraction pipeline with Slack anomaly alerts. Budget ~$3,500, target launch in 3 weeks.",
  },
  {
    id: "incident",
    tag: "P1 Incident",
    from: "elena@brightpay.co",
    subject: "URGENT: Stripe webhook 502s after deploy",
    body: "Checkout confirmation webhooks started returning 502 errors 8 minutes ago. Customers are seeing delayed receipts—can engineering check ASAP?",
  },
  {
    id: "partner",
    tag: "Sponsorship",
    from: "devrel@cloudscale.dev",
    subject: "Q1 Developer Ecosystem Sponsorship",
    body: "Love your engineering work. We want to book the Premier Sponsor placement for Q1 and co-publish a benchmark post with your team.",
  },
];

function evaluate(text: string, from: string) {
  const lower = text.toLowerCase();
  const urgent = /urgent|asap|502|error|down|broken|delayed/.test(lower);
  const lead = /budget|launch|pipeline|postgres|build|website|app|\$\d/.test(lower);
  const intent = urgent ? "incident_p1" : lead ? "high_intent_lead" : "partnership";
  const route = urgent
    ? "PagerDuty + #ops-incidents"
    : lead
      ? "HubSpot Deal + #sales-hq"
      : "#partnerships";
  const budget = text.match(/\$[\d,]+/)?.[0] || (lead ? "Unstated" : "N/A");

  const json = {
    intent,
    confidence: 0.98,
    priority: urgent ? "CRITICAL" : lead ? "HIGH" : "NORMAL",
    sender: from,
    budget_signal: budget,
    routed_to: route,
    latency_ms: 138,
  };

  const reply = urgent
    ? "Hi Elena — our automated triage flagged this as P1 and paged on-call immediately. We're inspecting the webhook edge logs right now and will send a root-cause update within 15 minutes."
    : lead
      ? "Hi Marcus — automating 40k PDF invoices into Postgres + Slack fits our AI pipeline stack cleanly. Let's lock in a 15-minute architecture call tomorrow to finalize the schema and 3-week sprint."
      : "Hi — thanks for reaching out about Q1 sponsorship! I've routed this to our partnerships lead with our open slot calendar and we'll follow up today.";

  return { json, reply, route };
}

const STAGES = [
  { id: 0, label: "Inbound Webhook", sub: "Resend / SMTP", icon: Mail },
  { id: 1, label: "Intent Classifier", sub: "Zero-shot LLM", icon: Cpu },
  { id: 2, label: "JSON Extractor", sub: "Strict Zod Schema", icon: Sparkles },
  { id: 3, label: "CRM / Slack Router", sub: "Signed Dispatch", icon: Webhook },
];

export default function VektorAiDemoPage() {
  const [from, setFrom] = useState(PRESETS[0].from);
  const [body, setBody] = useState(PRESETS[0].body);
  const [activeStep, setActiveStep] = useState<number>(3);
  const [running, setRunning] = useState(false);
  const [sentReply, setSentReply] = useState(false);
  const [out, setOut] = useState(() => evaluate(PRESETS[0].body, PRESETS[0].from));

  function executePipeline(nextBody = body, nextFrom = from) {
    setRunning(true);
    setSentReply(false);
    setActiveStep(0);
    setTimeout(() => setActiveStep(1), 180);
    setTimeout(() => setActiveStep(2), 380);
    setTimeout(() => {
      setOut(evaluate(nextBody, nextFrom));
      setActiveStep(3);
      setRunning(false);
    }, 620);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#060709",
        color: "#F4F4F6",
        fontFamily: "var(--font-sans), -apple-system, sans-serif",
        padding: "32px 24px 116px",
      }}
    >
      <div style={{ maxWidth: 1140, margin: "0 auto", display: "flex", flexDirection: "column", gap: 24 }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 16,
          }}
        >
          <div>
            <div className="mono" style={{ fontSize: 11, color: "#F59E0B", letterSpacing: "0.14em" }}>
              VEKTOR RUNTIME · AUTONOMOUS TRIAGE GRAPH
            </div>
            <h1 style={{ fontSize: 24, fontWeight: 600, letterSpacing: "-0.025em", margin: "4px 0 0" }}>
              Live AI Extraction &amp; Routing Pipeline
            </h1>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {PRESETS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setFrom(p.from);
                  setBody(p.body);
                  executePipeline(p.body, p.from);
                }}
                style={{
                  padding: "7px 14px",
                  borderRadius: 999,
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.12)",
                  color: "#E4E4E7",
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                {p.tag}
              </button>
            ))}
          </div>
        </div>

        {/* Visual Animated Node Graph */}
        <div
          style={{
            padding: "22px 20px",
            borderRadius: 16,
            background: "linear-gradient(180deg, rgba(255,255,255,0.035) 0%, rgba(255,255,255,0.01) 100%)",
            border: "1px solid rgba(255,255,255,0.08)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06)",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 12,
          }}
        >
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            const reached = activeStep >= stage.id;
            const current = running && activeStep === stage.id;
            return (
              <motion.div
                key={stage.id}
                animate={{
                  borderColor: current
                    ? "rgba(245, 158, 11, 0.85)"
                    : reached
                      ? "rgba(48, 209, 88, 0.35)"
                      : "rgba(255,255,255,0.08)",
                  backgroundColor: current
                    ? "rgba(245, 158, 11, 0.1)"
                    : reached
                      ? "rgba(48, 209, 88, 0.04)"
                      : "rgba(255,255,255,0.02)",
                }}
                style={{
                  padding: 16,
                  borderRadius: 12,
                  border: "1px solid rgba(255,255,255,0.08)",
                  display: "flex",
                  alignItems: "center",
                  gap: 12,
                }}
              >
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 9,
                    background: current
                      ? "rgba(245, 158, 11, 0.2)"
                      : reached
                        ? "rgba(48, 209, 88, 0.15)"
                        : "rgba(255,255,255,0.05)",
                    color: current ? "#FBBF24" : reached ? "#30D158" : "#71717A",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <Icon size={16} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, fontWeight: 600 }}>{stage.label}</div>
                  <div className="mono" style={{ fontSize: 11, color: "#8E94A4" }}>
                    {stage.sub}
                  </div>
                </div>
                {stage.id < 3 && <ArrowRight size={14} color="#52525B" />}
              </motion.div>
            );
          })}
        </div>

        {/* Split IDE-Style Inspector */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 18,
            alignItems: "stretch",
          }}
        >
          {/* Left: Trigger Input */}
          <div
            style={{
              padding: 22,
              borderRadius: 16,
              background: "#0A0B0F",
              border: "1px solid rgba(255,255,255,0.08)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div className="mono" style={{ fontSize: 11, color: "#8E94A4", letterSpacing: "0.08em" }}>
              01 · INBOUND PAYLOAD
            </div>
            <input
              type="text"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              style={{
                padding: "10px 13px",
                borderRadius: 9,
                background: "#050608",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#F4F4F6",
                fontSize: 13,
                outline: "none",
              }}
            />
            <textarea
              rows={7}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              style={{
                padding: "12px 14px",
                borderRadius: 9,
                background: "#050608",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#E4E4E7",
                fontSize: 14,
                lineHeight: 1.65,
                resize: "vertical",
                fontFamily: "inherit",
                outline: "none",
              }}
            />
            <button
              type="button"
              onClick={() => executePipeline()}
              disabled={running}
              style={{
                marginTop: "auto",
                padding: "12px 18px",
                borderRadius: 10,
                background: "#F4F4F6",
                color: "#060709",
                border: "none",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
              }}
            >
              <Play size={13} fill="#060709" />
              {running ? "Executing Pipeline..." : "Execute AI Graph"}
            </button>
          </div>

          {/* Right: Live JSON + Auto-Drafted Action */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                padding: 20,
                borderRadius: 16,
                background: "#0A0B0F",
                border: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span className="mono" style={{ fontSize: 11, color: "#8E94A4", letterSpacing: "0.08em" }}>
                  02 · STRUCTURED EXTRACTION
                </span>
                <span className="mono" style={{ fontSize: 11, color: "#30D158" }}>
                  138ms · 98% CONFIDENCE
                </span>
              </div>
              <pre
                className="mono"
                style={{
                  margin: 0,
                  padding: 14,
                  borderRadius: 10,
                  background: "#050608",
                  border: "1px solid rgba(255,255,255,0.06)",
                  fontSize: 12.5,
                  lineHeight: 1.65,
                  color: "#FDE68A",
                  overflowX: "auto",
                }}
              >
                {JSON.stringify(out.json, null, 2)}
              </pre>
            </div>

            <div
              style={{
                padding: 20,
                borderRadius: 16,
                background: "#0A0B0F",
                border: "1px solid rgba(255,255,255,0.08)",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span className="mono" style={{ fontSize: 11, color: "#8E94A4", letterSpacing: "0.08em" }}>
                  03 · DISPATCHED TO {out.route.toUpperCase()}
                </span>
              </div>
              <p style={{ margin: 0, fontSize: 13.5, lineHeight: 1.65, color: "#D4D4D8" }}>
                {out.reply}
              </p>
              <button
                type="button"
                onClick={() => setSentReply(true)}
                style={{
                  alignSelf: "flex-start",
                  padding: "8px 15px",
                  borderRadius: 8,
                  background: sentReply ? "rgba(48, 209, 88, 0.16)" : "rgba(255,255,255,0.07)",
                  border: sentReply ? "1px solid rgba(48, 209, 88, 0.5)" : "1px solid rgba(255,255,255,0.12)",
                  color: sentReply ? "#30D158" : "#F4F4F6",
                  fontSize: 12.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                {sentReply ? <Check size={13} /> : <Send size={13} />}
                {sentReply ? "Approved & Sent" : "Approve & Dispatch Reply"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <DemoForgeBadge
        demoName="Vektor AI Pipeline"
        projectType="AI Integrations"
        budgetHint="$499 – $2,500"
      />
    </div>
  );
}
