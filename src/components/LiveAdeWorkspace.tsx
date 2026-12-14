"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight, Play, RotateCw } from "lucide-react";

type AgentKey = "auth" | "cache" | "refactor";

interface AgentPreset {
  label: string;
  branch: string;
  task: string;
  diff: string;
  logs: string[];
  status: string;
}

const AGENTS: Record<AgentKey, AgentPreset> = {
  auth: {
    label: "Agent-01 · Auth PKCE",
    branch: "wt/auth-pkce",
    task: "Implement OAuth2 PKCE verifier & session rotation",
    status: "14/14 tests passed",
    diff: `  // src/auth/provider.ts (isolated worktree: wt/auth-pkce)
- export function verify(userId: string) {
+ export function verifyPkce(clientId: string, verifier: string) {
+   const challenge = sha256Base64Url(verifier);
+   return oauth.validate(clientId, challenge);
  }`,
    logs: [
      "[agent-01] Checked out isolated git worktree: wt/auth-pkce",
      "[agent-01] Patched src/auth/provider.ts (+18 -2)",
      "[agent-01] Running unit tests: test_auth_pkce ... PASS (14/14)",
      "[agent-01] Ready to review & merge into main",
    ],
  },
  cache: {
    label: "Agent-02 · Pool Lock",
    branch: "wt/cache-mutex",
    task: "Fix concurrency race condition in connection pool",
    status: "500/500 stress passed",
    diff: `  // src/cache/pool.ts (isolated worktree: wt/cache-mutex)
- this.pool = ConnectionPool.fromUrl(url);
+ await this.lock.acquire(async () => {
+   this.pool ??= ConnectionPool.fromUrl(url, { max: 50 });
+ });`,
    logs: [
      "[agent-02] Checked out isolated git worktree: wt/cache-mutex",
      "[agent-02] Reproduced issue #402 under 1,000 concurrent calls",
      "[agent-02] Applied mutex guard & ran stress suite ... PASS (500/500)",
      "[agent-02] Zero conflicts with wt/auth-pkce or wt/api-v2",
    ],
  },
  refactor: {
    label: "Agent-03 · Desktop Sync",
    branch: "wt/desktop-sync",
    task: "Stream local model state to Forge Desktop AI workspace",
    status: "Build green · 0 errors",
    diff: `  // src/desktop/bridge.rs (isolated worktree: wt/desktop-sync)
+ pub async fn stream_tokens(tx: Sender<Chunk>, model: &str) -> Result<()> {
+   let mut stream = local_runtime::invoke(model).await?;
+   while let Some(chunk) = stream.next().await { tx.send(chunk?).await?; }
+   Ok(())
+ }`,
    logs: [
      "[agent-03] Checked out isolated git worktree: wt/desktop-sync",
      "[agent-03] Synthesized Rust async bridge (+42 -4)",
      "[agent-03] cargo check & cargo test ... OK (0 warnings)",
      "[agent-03] Persistent terminal session active (24MB RAM)",
    ],
  },
};

export function LiveAdeWorkspace() {
  const [agent, setAgent] = useState<AgentKey>("auth");
  const [running, setRunning] = useState(false);
  const [visibleLines, setVisibleLines] = useState(4);

  const active = AGENTS[agent];

  function runAgent(next: AgentKey = agent) {
    setAgent(next);
    setRunning(true);
    setVisibleLines(1);
    setTimeout(() => setVisibleLines(2), 140);
    setTimeout(() => setVisibleLines(3), 290);
    setTimeout(() => {
      setVisibleLines(4);
      setRunning(false);
    }, 450);
  }

  return (
    <div className="playground-shell">
      <div className="playground-bar">
        <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
          {(Object.keys(AGENTS) as AgentKey[]).map((key) => {
            const isActive = agent === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => runAgent(key)}
                className="showcase-tab"
                style={{
                  position: "relative",
                  color: isActive ? "#000000" : "var(--text-secondary)",
                }}
              >
                {isActive && (
                  <motion.span
                    layoutId="ade-sim-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: 9999,
                      background: "#f5f5f7",
                      zIndex: 0,
                    }}
                  />
                )}
                <span style={{ position: "relative", zIndex: 1 }}>{AGENTS[key].label}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => runAgent(agent)}
            disabled={running}
          >
            {running ? <RotateCw size={13} /> : <Play size={13} />}
            {running ? "Running..." : "Re-run Agent"}
          </button>
          <Link href="/projects/forge-ade" className="btn btn-secondary btn-sm">
            Forge ADE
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
            <span>Isolated Worktree · {active.branch}</span>
            <span>Diff Preview</span>
          </div>
          <pre className="code-block">
            <code>{active.diff}</code>
          </pre>
        </div>

        <div className="playground-pane" style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div
            className="mono"
            style={{
              fontSize: 11,
              color: "var(--text-muted)",
              textTransform: "uppercase",
              letterSpacing: "0.1em",
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <span>Persistent PTY Terminal</span>
            <span style={{ color: "#86efac" }}>{active.status}</span>
          </div>

          <div
            className="code-block"
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              minHeight: 150,
              fontSize: 12,
              flex: 1,
            }}
          >
            {active.logs.slice(0, visibleLines).map((line, i) => (
              <div
                key={`${agent}-${i}`}
                className="page-enter"
                style={{ color: i === 3 ? "#86efac" : "#d4d7df" }}
              >
                {line}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
