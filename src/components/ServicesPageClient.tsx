"use client";

import { useState } from "react";
import type { ServiceItem } from "@/lib/types";
import { ContactForm } from "./ContactForm";
import { MotionReveal } from "./MotionPrimitives";
import { ServicesExplorerClient } from "./ServicesExplorerClient";

export function ServicesPageClient({ services }: { services: ServiceItem[] }) {
  const [selectedService, setSelectedService] = useState<string>("");

  return (
    <>
      <ServicesExplorerClient
        services={services}
        onSelectService={(name) => setSelectedService(name)}
      />

      <div id="inquiry" style={{ marginTop: 110, paddingTop: 84, borderTop: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="grid-2" style={{ gap: 48, alignItems: "start" }}>
          <MotionReveal>
            <span className="eyebrow">Scope Your Project</span>
            <h2 className="h2 pro-titanium-text">Tell us what you&apos;re building.</h2>
            <p className="lead" style={{ marginTop: 16 }}>
              Select a domain, share your technical context, and we&apos;ll follow up directly with architecture thoughts, timeline, and a clear proposal.
            </p>
            <div
              style={{
                marginTop: 32,
                display: "flex",
                flexDirection: "column",
                gap: 14,
                paddingTop: 24,
                borderTop: "1px solid rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text)" }}>No account managers</strong> — you talk directly to the engineers designing and building your system.
              </div>
              <div style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                <strong style={{ color: "var(--text)" }}>Transparent milestones</strong> — fixed-scope deliverables or dedicated sprint velocity with full repository ownership.
              </div>
            </div>
          </MotionReveal>

          <MotionReveal delay={0.1}>
            <ContactForm
              defaultType={selectedService}
              serviceNames={services.map((s) => s.name)}
            />
          </MotionReveal>
        </div>
      </div>
    </>
  );
}
