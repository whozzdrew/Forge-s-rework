"use client";

const ITEMS = [
  "OpenAI-Compatible Gateway",
  "Automatic Provider Failover",
  "Git Worktree Isolation",
  "Parallel Coding Agents",
  "Persistent PTY Sessions",
  "Local + Cloud Inference",
  "Zero SDK Lock-In",
  "Type-Safe Full-Stack Architecture",
  "Dynamic llms.txt & Schema.org",
  "Cross-Platform Native Tooling",
];

export function TechMarquee() {
  const doubled = [...ITEMS, ...ITEMS];
  return (
    <div className="marquee-wrap" aria-label="Forge engineering capabilities">
      <div className="marquee-track">
        {doubled.map((item, idx) => (
          <span key={idx} className="marquee-chip mono">
            <span className="marquee-dot" aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}
