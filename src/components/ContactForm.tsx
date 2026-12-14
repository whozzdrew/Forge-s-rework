"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";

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
  "",
  "Under $5,000",
  "$5,000 – $15,000",
  "$15,000 – $40,000",
  "$40,000+",
  "Not sure yet",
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
      ? [...serviceNames, "Product Inquiry / Early Access", "Other"]
      : DEFAULT_PROJECT_TYPES;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [projectType, setProjectType] = useState(
    defaultType && projectTypes.includes(defaultType) ? defaultType : projectTypes[0]
  );
  const [budget, setBudget] = useState("");
  const [description, setDescription] = useState(defaultNote);
  const [website, setWebsite] = useState(""); // honeypot
  const [startedAt, setStartedAt] = useState<number>(0);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setStartedAt(Date.now());
  }, []);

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
      <div className="surface-card page-enter" style={{ padding: 36 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, color: "var(--accent-secondary)", marginBottom: 12 }}>
          <CheckCircle2 size={20} />
          <span className="mono" style={{ fontSize: 12, textTransform: "uppercase", letterSpacing: "0.08em" }}>
            Inquiry Received
          </span>
        </div>
        <h3 className="h3" style={{ marginBottom: 10 }}>
          Thank you for reaching out to Forge.
        </h3>
        <p style={{ color: "var(--text-secondary)", margin: "0 0 22px" }}>
          Your project brief has been logged with our engineering team. We typically respond within one business day with clarifying questions or next steps.
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => {
            setSubmitted(false);
            setStartedAt(Date.now());
          }}
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="surface-card" noValidate>
      {/* Honeypot field hidden from human users */}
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

      <div className="grid-2" style={{ gap: 16 }}>
        <div className="field-group">
          <label htmlFor="contact-name" className="field-label">
            Name *
          </label>
          <input
            id="contact-name"
            className="input"
            type="text"
            required
            placeholder="Alex Rivera"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="contact-email" className="field-label">
            Work Email *
          </label>
          <input
            id="contact-email"
            className="input"
            type="email"
            required
            placeholder="alex@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="grid-2" style={{ gap: 16, marginTop: 16 }}>
        <div className="field-group">
          <label htmlFor="contact-company" className="field-label">
            Company <span style={{ color: "var(--text-muted)" }}>(optional)</span>
          </label>
          <input
            id="contact-company"
            className="input"
            type="text"
            placeholder="Acme Systems"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <div className="field-group">
          <label htmlFor="contact-type" className="field-label">
            Type of Project *
          </label>
          <select
            id="contact-type"
            className="select"
            value={projectType}
            onChange={(e) => setProjectType(e.target.value)}
          >
            {projectTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="field-group" style={{ marginTop: 16 }}>
        <label htmlFor="contact-budget" className="field-label">
          Estimated Budget <span style={{ color: "var(--text-muted)" }}>(optional)</span>
        </label>
        <select
          id="contact-budget"
          className="select"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        >
          {BUDGET_OPTIONS.map((b) => (
            <option key={b || "unspecified"} value={b}>
              {b || "Prefer not to specify"}
            </option>
          ))}
        </select>
      </div>

      <div className="field-group" style={{ marginTop: 16 }}>
        <label htmlFor="contact-description" className="field-label">
          Project Description *
        </label>
        <textarea
          id="contact-description"
          className="textarea"
          required
          rows={5}
          placeholder="Describe what you are building, technical constraints, target timeline, and goals."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginTop: 16 }} role="alert">
          {error}
        </div>
      )}

      <div style={{ marginTop: 22, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12.5, color: "var(--text-muted)" }}>
          Protected by server-side validation and spam filtering.
        </span>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Sending inquiry..." : "Submit Inquiry"}
          <ArrowRight size={15} className="arrow-right" />
        </button>
      </div>
    </form>
  );
}
