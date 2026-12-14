"use client";

import { useState } from "react";
import { Bot, CheckCircle2, Play, Send, Sparkles, Workflow } from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const SAMPLES = [
  {
    label: "Enterprise Lead",
    sender: "marcus@veloxlogistics.io",
    text: "Hi team, we process 40,000 shipping invoices a month manually in Excel. Looking for an AI extraction pipeline connected to our Postgres DB and Slack alerts. Budget around $3,500 and hoping to launch in 3 weeks.",
  },
  {
    label: "Urgent Support Ticket",
    sender: "elena@brightpay.co",
    text: "Our Stripe webhook started returning 502 errors after our deploy 10 minutes ago. Checkout confirmations are delayed for customers—can someone check ASAP?",
  },
  {
    label: "Partnership Pitch",
    sender: "devrel@cloudscale.dev",
    text: "Love what you're building! We'd like to sponsor your developer directory for Q1 and co-author a technical guide with our engineering team.",
  },
];

function analyzeMessage(text: string, sender: string) {
  const lower = text.toLowerCase();
  const isUrgent = /asap|urgent|502|error|down|broken|delayed/.test(lower);
  const isLead = /budget|launch|build|pipeline|website|app|\$\d/.test(lower);
  const isPartner = /sponsor|partner|co-author/.test(lower);

  const intent = isUrgent
    ? "incident_support"
    : isLead
      ? "qualified_sales_lead"
      : isPartner
        ? "partnership_inquiry"
        : "general_inquiry";

  const priority = isUrgent ? "P1 · CRITICAL" : isLead ? "HIGH · REVENUE" : "NORMAL";
  const route = isUrgent
    ? "#ops-incidents + PagerDuty"
    : isLead
      ? "HubSpot Deal + #sales-alerts"
      : "#partnerships-inbox";

  const budgetMatch = text.match(/\$[\d,]+/);
  const extracted = {
    sender,
    intent,
    priority,
    confidence: 0.97,
    detected_budget: budgetMatch ? budgetMatch[0] : isLead ? "Not specified" : "N/A",
    auto_route: route,
  };

  const draft = isUrgent
    ? `Hi,\n\nWe received your P1 alert regarding the webhook 502 errors and immediately paged our on-call engineer. We're inspecting the edge logs now and will send a root-cause update within 15 minutes.`
    : isLead
      ? `Hi,\n\nThanks for reaching out! Automating invoice extraction into Postgres + Slack fits our AI Integration stack directly. Let's schedule a 15-minute architecture call to lock in the schema and 3-week sprint plan.`
      : `Hi,\n\nThanks for getting in touch about partnering with us! I've routed your note to our partnerships lead and we'll follow up today with open Q1 slots.`;

  return { extracted, draft, route, priority };
}

export default function VektorAiDemoPage() {
  const [sender, setSender] = useState(SAMPLES[0].sender);
  const [inputText, setInputText] = useState(SAMPLES[0].text);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(() => analyzeMessage(SAMPLES[0].text, SAMPLES[0].sender));

  function runPipeline(nextText = inputText, nextSender = sender) {
    setRunning(true);
    setTimeout(() => {
      setResult(analyzeMessage(nextText, nextSender));
      setRunning(false);
    }, 320);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#050908",
        color: "#F2F7F5",
        fontFamily: "var(--font-sans), -apple-system, sans-serif",
        padding: "32px 20px 104px",
      }}
    >
      <div style={{ maxWidth: 1080, margin: "0 auto", display: "flex", flexDirection: "column", gap: 22 }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
            paddingBottom: 18,
            borderBottom: "1px solid rgba(52, 211, 153, 0.14)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: "rgba(16, 185, 129, 0.16)",
                border: "1px solid rgba(52, 211, 153, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#34D399",
              }}
            >
              <Workflow size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 16.5 }}>Vektor AI Ops — Live Triage Pipeline</div>
              <div className="mono" style={{ fontSize: 11.5, color: "#6EE7B7" }}>
                CLASSIFY → EXTRACT JSON → ROUTE TO CRM/SLACK → DRAFT REPLY
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SAMPLES.map((s) => (
              <button
                key={s.label}
                type="button"
                onClick={() => {
                  setSender(s.sender);
                  setInputText(s.text);
                  runPipeline(s.text, s.sender);
                }}
                style={{
                  padding: "7px 13px",
                  borderRadius: 999,
                  background: "rgba(52, 211, 153, 0.08)",
                  border: "1px solid rgba(52, 211, 153, 0.25)",
                  color: "#D1FAE5",
                  fontSize: 12.5,
                  cursor: "pointer",
                }}
              >
                Try: {s.label}
              </button>
            ))}
          </div>
        </div>

        {/* Two Column Interactive Workbench */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 18,
            alignItems: "start",
          }}
        >
          {/* Input Pane */}
          <div
            style={{
              padding: 22,
              borderRadius: 16,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.09)",
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
              <Send size={15} color="#34D399" /> Incoming Customer Email / Ticket
            </div>
            <input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#F2F7F5",
                fontSize: 13.5,
              }}
            />
            <textarea
              rows={7}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{
                padding: "12px 14px",
                borderRadius: 10,
                background: "rgba(0,0,0,0.4)",
                border: "1px solid rgba(255,255,255,0.1)",
                color: "#F2F7F5",
                fontSize: 14,
                lineHeight: 1.6,
                resize: "vertical",
                fontFamily: "inherit",
              }}
            />
            <button
              type="button"
              onClick={() => runPipeline()}
              disabled={running}
              style={{
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 18px",
                borderRadius: 10,
                background: "#34D399",
                color: "#052E1F",
                fontWeight: 600,
                fontSize: 14,
                border: "none",
                cursor: "pointer",
              }}
            >
              <Play size={14} />
              {running ? "Running AI Pipeline..." : "Run AI Extraction & Routing"}
            </button>
          </div>

          {/* Output Pane */}
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                padding: 20,
                borderRadius: 16,
                background: "rgba(16, 185, 129, 0.06)",
                border: "1px solid rgba(52, 211, 153, 0.25)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 600, fontSize: 14 }}>
                  <Sparkles size={15} color="#34D399" /> Structured JSON Output
                </span>
                <span className="mono" style={{ fontSize: 11.5, color: "#34D399" }}>
                  <CheckCircle2 size={12} style={{ verticalAlign: "middle", marginRight: 4 }} />
                  {result.priority}
                </span>
              </div>
              <pre
                className="mono"
                style={{
                  margin: 0,
                  padding: 14,
                  borderRadius: 10,
                  background: "rgba(0,0,0,0.5)",
                  fontSize: 12.5,
                  lineHeight: 1.6,
                  color: "#A7F3D0",
                  overflowX: "auto",
                }}
              >
                {JSON.stringify(result.extracted, null, 2)}
              </pre>
            </div>

            <div
              style={{
                padding: 20,
                borderRadius: 16,
                background: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.09)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, fontSize: 14, marginBottom: 10 }}>
                <Bot size={15} color="#34D399" /> Auto-Drafted Reply (Routed to {result.route})
              </div>
              <pre
                style={{
                  margin: 0,
                  whiteSpace: "pre-wrap",
                  fontFamily: "inherit",
                  fontSize: 13.5,
                  lineHeight: 1.65,
                  color: "#D1D5DB",
                }}
              >
                {result.draft}
              </pre>
            </div>
          </div>
        </div>
      </div>

      <DemoForgeBadge
        demoName="Vektor AI Ops Pipeline"
        projectType="AI Integrations"
        budgetHint="$499 – $2,500"
      />
    </div>
  );
}
