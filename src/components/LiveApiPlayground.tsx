"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Play, RotateCw } from "lucide-react";

type PolicyKey = "latency" | "failover" | "cost";

interface PolicyPreset {
  label: string;
  model: string;
  strategy: string;
  primary: string;
  fallback: string;
  latencyMs: number;
  failoverTriggered: boolean;
  dispatchedTo: string;
  trace: string[];
  output: string;
}

const PRESETS: Record<PolicyKey, PolicyPreset> = {
  latency: {
    label: "Latency-Optimized",
    model: "forge/auto",
    strategy: "latency_optimized",
    primary: "anthropic/claude-sonnet",
    fallback: "openai/gpt-4o",
    latencyMs: 318,
    failoverTriggered: false,
    dispatchedTo: "anthropic/claude-sonnet",
    trace: [
      "00ms  POST /v1/chat/completions  (key: fg_live_94a2)",
      "06ms  Evaluated 3 healthy routes · selected lowest p95",
      "11ms  Dispatched -> anthropic/claude-sonnet (us-east)",
      "318ms 200 OK · 142 tokens · 0 retries",
    ],
    output: `{
  "id": "fg_chatcmpl_92f8a1",
  "provider": "anthropic",
  "model": "claude-sonnet",
  "routing": {
    "policy": "latency_optimized",
    "proxy_overhead_ms": 11,
    "failover_triggered": false
  },
  "usage": { "prompt_tokens": 48, "completion_tokens": 94 }
}`,
  },
  failover: {
    label: "Simulate 429 Failover",
    model: "forge/auto",
    strategy: "automatic_failover",
    primary: "openai/gpt-4o",
    fallback: "google/gemini-pro",
    latencyMs: 462,
    failoverTriggered: true,
    dispatchedTo: "google/gemini-pro",
    trace: [
      "00ms  POST /v1/chat/completions  (key: fg_live_94a2)",
      "09ms  Primary openai/gpt-4o returned 429 Rate Limit",
      "14ms  Failover armed -> rerouting to google/gemini-pro",
      "462ms 200 OK · seamless recovery · client saw zero error",
    ],
    output: `{
  "id": "fg_chatcmpl_44c9e0",
  "provider": "google",
  "model": "gemini-pro",
  "routing": {
    "policy": "automatic_failover",
    "primary_status": 429,
    "failover_triggered": true,
    "recovery_ms": 5
  },
  "usage": { "prompt_tokens": 48, "completion_tokens": 112 }
}`,
  },
  cost: {
    label: "Cost-Aware Routing",
    model: "forge/fast",
    strategy: "cost_optimized",
    primary: "mistral/mistral-large",
    fallback: "openai/gpt-4o-mini",
    latencyMs: 244,
    failoverTriggered: false,
    dispatchedTo: "mistral/mistral-large",
    trace: [
      "00ms  POST /v1/chat/completions  (key: fg_live_94a2)",
      "07ms  Classified task complexity: structured extraction",
      "10ms  Dispatched -> mistral/mistral-large (eu-west)",
      "244ms 200 OK · estimated cost saved: 64%",
    ],
    output: `{
  "id": "fg_chatcmpl_18b3d7",
  "provider": "mistral",
  "model": "mistral-large",
  "routing": {
    "policy": "cost_optimized",
    "proxy_overhead_ms": 10,
    "failover_triggered": false
  },
  "usage": { "prompt_tokens": 48, "completion_tokens": 76 }
}`,
  },
};

export function LiveApiPlayground() {
  const [policy, setPolicy] = useState<PolicyKey>("latency");
  const [running, setRunning] = useState(false);
  const [visibleLines, setVisibleLines] = useState(4);

  const active = PRESETS[policy];

  function runSimulation(nextPolicy: PolicyKey = policy) {
    setPolicy(nextPolicy);
    setRunning(true);
    setVisibleLines(1);

    setTimeout(() => setVisibleLines(2), 140);
    setTimeout(() => setVisibleLines(3), 300);
    setTimeout(() => {
      setVisibleLines(4);
      setRunning(false);
    }, 480);
  }

  const requestSnippet = `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.forgeapi.org/v1",
  apiKey: process.env.FORGE_API_KEY,
});

const res = await client.chat.completions.create({
  model: "${active.model}",
  extra_body: {
    routing: {
      strategy: "${active.strategy}",
      fallback: ["${active.primary}", "${active.fallback}"]
    }
  },
  messages: [{ role: "user", content: "Summarize deployment diff." }]
});`;

  return (
    <div className="playground-shell">
      <div className="playground-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          {(Object.keys(PRESETS) as PolicyKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => runSimulation(key)}
              className={`showcase-tab ${policy === key ? "active" : ""}`}
            >
              {PRESETS[key].label}
            </button>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => runSimulation(policy)}
            disabled={running}
          >
            {running ? <RotateCw size={13} /> : <Play size={13} />}
            {running ? "Routing..." : "Run Request"}
          </button>
          <Link href="/projects/forge-api" className="btn btn-secondary btn-sm">
            Forge API
            <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>

      <div className="playground-grid">
        <div className="playground-pane">
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              marginBottom: 12,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>OpenAI-Compatible Client</span>
            <span>TypeScript SDK</span>
          </div>
          <pre className="code-block">
            <code>{requestSnippet}</code>
          </pre>
        </div>

        <div className="playground-pane" style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span>Live Gateway Trace</span>
            <span style={{ color: active.failoverTriggered ? "#fde68a" : "#86efac" }}>
              200 OK · {active.latencyMs}ms
            </span>
          </div>

          <div
            className="code-block"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 6,
              minHeight: 116,
              fontSize: 12,
            }}
          >
            {active.trace.slice(0, visibleLines).map((line, i) => (
              <div key={`${policy}-${i}`} className="page-enter" style={{ color: i === 3 ? "#86efac" : "#d4d7df" }}>
                {line}
              </div>
            ))}
          </div>

          <pre className="code-block" style={{ fontSize: 12, flex: 1 }}>
            <code>{active.output}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
