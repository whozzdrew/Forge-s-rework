"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

const DEFAULT_PROJECT_TYPES = [
  "Website Development",
  "Custom Web Applications",
  "Software Development",
  "AI Integrations",
  "Automation Systems",
  "Business Websites",
  "Custom Digital Solutions",
  "Product Inquiry / Early Access",
];

const BUDGET_OPTIONS = [
  { value: "", label: "Flexible / TBD" },
  { value: "Under $500", label: "< $500" },
  { value: "$500 – $1,500", label: "$500 – $1.5K" },
  { value: "$1,500 – $3,000", label: "$1.5K – $3K" },
  { value: "$3,000 – $5,000", label: "$3K – $5K" },
];

export function ContactForm({
  defaultType = "",
  defaultNote = "",
  serviceNames = [],
}: {
  defaultType?: string;
  defaultNote?: string;
  serviceNames?: string[];
}) {
  const projectTypes =
    serviceNames.length > 0
      ? [...serviceNames, "Product Inquiry / Early Access"]
      : DEFAULT_PROJECT_TYPES;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(
    defaultType && projectTypes.includes(defaultType) ? defaultType : projectTypes[0]
  );
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState(defaultNote);
  const [website, setWebsite] = useState("");
  const [startedAt, setStartedAt] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

  useEffect(() => {
    if (defaultType && projectTypes.includes(defaultType)) {
      setProjectType(defaultType);
    }
  }, [defaultType]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          company,
          project_type: projectType,
          budget,
          description,
          website,
          form_started_at: startedAt,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not submit your inquiry. Please try again.");
      } else {
        setSubmitted(true);
        setName("");
        setEmail("");
        setCompany("");
        setBudget("");
        setDescription("");
      }
    } catch {
      setError("Network error while sending your inquiry. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="contact-studio-card"
        style={{ padding: 44, textAlign: "center" }}
      >
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 9999,
            background: "rgba(48, 209, 88, 0.14)",
            border: "1px solid rgba(48, 209, 88, 0.35)",
            color: "#30d158",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: 18,
          }}
        >
          <CheckCircle2 size={24} />
        </div>
        <h3 className="h2 pro-titanium-text" style={{ fontSize: "1.75rem", marginBottom: 10 }}>
          Brief Received.
        </h3>
        <p style={{ color: "var(--text-secondary)", margin: "0 auto 26px", maxWidth: 420 }}>
          Your inquiry has been routed directly to the Forge engineering team. Expect a direct technical response within one business day.
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSubmitted(false);
            setStartedAt(Date.now());
          }}
        >
          Submit another brief
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="contact-studio-card" noValidate>
      {/* Honeypot */}
      <div style={{ position: "absolute", left: "-9999px", opacity: 0 }} aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      {/* Step 1: Project Type Chips */}
      <div style={{ marginBottom: 24 }}>
        <div className="field-label" style={{ marginBottom: 10 }}>
          01 · What are we building? *
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {projectTypes.map((t) => {
            const active = projectType === t;
            return (
              <motion.button
                key={t}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setProjectType(t)}
                className={`studio-chip ${active ? "active" : ""}`}
              >
                {t}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Step 2: Budget Chips */}
      <div style={{ marginBottom: 26 }}>
        <div className="field-label" style={{ marginBottom: 10 }}>
          02 · Estimated Budget <span style={{ color: "var(--text-muted)" }}>(optional)</span>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {BUDGET_OPTIONS.map((b) => {
            const active = budget === b.value;
            return (
              <motion.button
                key={b.label}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setBudget(b.value)}
                className={`studio-chip mono ${active ? "active" : ""}`}
                style={{ fontSize: 12.5 }}
              >
                {b.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Step 3: Contact Details */}
      <div className="field-label" style={{ marginBottom: 10 }}>
        03 · Your Details
      </div>
      <div className="grid-2" style={{ gap: 14 }}>
        <div className="field-group">
          <input
            id="contact-name"
            className="input studio-input"
            type="text"
            required
            placeholder="Your Name *"
            aria-label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field-group">
          <input
            id="contact-email"
            className="input studio-input"
            type="email"
            required
            placeholder="Work Email *"
            aria-label="Work Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="field-group" style={{ marginTop: 14 }}>
        <input
          id="contact-company"
          className="input studio-input"
          type="text"
          placeholder="Company or Organization (optional)"
          aria-label="Company"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
        />
      </div>

      <div className="field-group" style={{ marginTop: 14 }}>
        <textarea
          id="contact-description"
          className="textarea studio-input"
          required
          rows={5}
          placeholder="Describe your product goals, technical stack, constraints, and target timeline... *"
          aria-label="Project Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginTop: 16 }} role="alert">
          {error}
        </div>
      )}

      <div
        style={{
          marginTop: 22,
          paddingTop: 18,
          borderTop: "1px solid rgba(255,255,255,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: 12.5, color: "var(--text-muted)", display: "inline-flex", alignItems: "center", gap: 6 }}>
          <Sparkles size={13} />
          Reviewed directly by a Forge engineer.
        </span>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Sending brief..." : "Send Project Brief"}
          <ArrowRight size={15} className="arrow-right" />
        </button>
      </div>
    </form>
  );
}
