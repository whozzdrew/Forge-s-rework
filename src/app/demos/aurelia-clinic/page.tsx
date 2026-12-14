"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, Check, Clock, MapPin, Sparkles } from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const EXPERIENCES = [
  {
    id: "consultation",
    num: "01",
    name: "Architectural Smile Design",
    duration: "60 MIN",
    price: "$180",
    tagline: "3D facial harmony mapping & bespoke ceramic preview.",
    details:
      "Full intraoral 3D photogrammetry, digital smile simulation rendered before any clinical step, and a private consultation with our lead prosthodontist.",
  },
  {
    id: "brightening",
    num: "02",
    name: "Cold-Laser Enamel Brightening",
    duration: "45 MIN",
    price: "$290",
    tagline: "Zero-sensitivity clinical luminance in a single session.",
    details:
      "Controlled-wavelength cold-light activation paired with nano-hydroxyapatite remineralization for natural, glass-like brightness.",
  },
  {
    id: "aligners",
    num: "03",
    name: "Invisible Aligner Architecture",
    duration: "35 MIN",
    price: "$120",
    tagline: "Precision orthodontic movement planned down to 0.1mm.",
    details:
      "High-speed optical scan (zero putty impressions) with week-by-week 3D progression timeline and transparent all-inclusive pricing.",
  },
  {
    id: "ritual",
    num: "04",
    name: "Guided Biofilm Preventive Ritual",
    duration: "50 MIN",
    price: "$165",
    tagline: "Swiss warm-water erythritol therapy & ultrasonic care.",
    details:
      "Gentle, pain-free Swiss GBT protocol with warmed water, enamel polishing, and low-dose digital diagnostics in a calm private suite.",
  },
];

const DATES = [
  { day: "TUE", num: "16", full: "Tue, Dec 16" },
  { day: "WED", num: "17", full: "Wed, Dec 17" },
  { day: "THU", num: "18", full: "Thu, Dec 18" },
  { day: "FRI", num: "19", full: "Fri, Dec 19" },
  { day: "SAT", num: "20", full: "Sat, Dec 20" },
];

const TIMES = ["09:30", "11:00", "13:30", "15:15", "17:00"];

export default function AureliaClinicDemoPage() {
  const [selected, setSelected] = useState(EXPERIENCES[0]);
  const [dateIdx, setDateIdx] = useState(1);
  const [time, setTime] = useState("11:00");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F4F1EA",
        color: "#141311",
        fontFamily: "var(--font-sans), -apple-system, BlinkMacSystemFont, sans-serif",
        paddingBottom: 120,
      }}
    >
      {/* Editorial Hairline Navigation */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(244, 241, 234, 0.85)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(20, 19, 17, 0.1)",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            padding: "18px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: 22,
                letterSpacing: "-0.02em",
                fontWeight: 400,
              }}
            >
              Aurelia
            </span>
            <span
              className="mono"
              style={{ fontSize: 10, letterSpacing: "0.18em", color: "#6E6A61", textTransform: "uppercase" }}
            >
              POLANCO · AUSTIN
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 28, fontSize: 13 }}>
            <a href="#menu" style={{ color: "#4D4A43", textDecoration: "none" }}>
              Treatments
            </a>
            <a href="#reserve" style={{ color: "#4D4A43", textDecoration: "none" }}>
              Private Booking
            </a>
            <a
              href="#reserve"
              style={{
                padding: "9px 20px",
                background: "#141311",
                color: "#F4F1EA",
                textDecoration: "none",
                fontSize: 12.5,
                letterSpacing: "0.02em",
              }}
            >
              Reserve Suite
            </a>
          </div>
        </div>
      </header>

      {/* Editorial Full-Bleed Split Hero */}
      <section style={{ maxWidth: 1200, margin: "0 auto", padding: "72px 28px 64px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 56,
            alignItems: "end",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          >
            <div
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#7A7468",
                marginBottom: 20,
              }}
            >
              ARCHITECTURAL CLINICAL STUDIO · EST. 2024
            </div>
            <h1
              style={{
                fontFamily: "Georgia, 'Times New Roman', serif",
                fontSize: "clamp(2.8rem, 5.8vw, 4.7rem)",
                fontWeight: 400,
                lineHeight: 1.02,
                letterSpacing: "-0.03em",
                margin: "0 0 26px",
              }}
            >
              Quiet precision,{" "}
              <span style={{ fontStyle: "italic", color: "#5E584D" }}>reimagined</span> for modern
              care.
            </h1>
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.7,
                color: "#524E46",
                maxWidth: 480,
                margin: "0 0 32px",
              }}
            >
              Private acoustic suites, Swiss biofilm therapy, and 3D digital diagnostics—with
              transparent pricing and effortless 30-second booking.
            </p>
            <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
              <a
                href="#reserve"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "14px 26px",
                  background: "#141311",
                  color: "#F4F1EA",
                  textDecoration: "none",
                  fontSize: 13.5,
                  letterSpacing: "0.02em",
                }}
              >
                Book a Private Suite
                <ArrowUpRight size={15} />
              </a>
              <span className="mono" style={{ fontSize: 11.5, color: "#7A7468" }}>
                NEXT OPENING: TODAY 11:00 AM
              </span>
            </div>
          </motion.div>

          {/* Sculptural Architectural Light Composition */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            style={{
              position: "relative",
              background: "#191815",
              color: "#F4F1EA",
              padding: 36,
              minHeight: 380,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              overflow: "hidden",
            }}
          >
            {/* Architectural warm sunbeam SVG */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 400"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                opacity: 0.55,
                pointerEvents: "none",
              }}
            >
              <defs>
                <radialGradient id="aureliaSun" cx="75%" cy="22%" r="70%">
                  <stop offset="0%" stopColor="#E6C999" stopOpacity="0.45" />
                  <stop offset="55%" stopColor="#A68B60" stopOpacity="0.14" />
                  <stop offset="100%" stopColor="#191815" stopOpacity="0" />
                </radialGradient>
              </defs>
              <rect width="400" height="400" fill="url(#aureliaSun)" />
              <path
                d="M 110 400 L 110 175 A 90 90 0 0 1 290 175 L 290 400"
                fill="none"
                stroke="rgba(244,241,234,0.16)"
                strokeWidth="1"
              />
              <path
                d="M 150 400 L 150 185 A 50 50 0 0 1 250 185 L 250 400"
                fill="none"
                stroke="rgba(244,241,234,0.1)"
                strokeWidth="1"
              />
            </svg>

            <div style={{ position: "relative", display: "flex", justifyContent: "space-between" }}>
              <span className="mono" style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "#BFB8AA" }}>
                SUITE 02 · MASARYK
              </span>
              <span className="mono" style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "#E6C999" }}>
                4.98 ★ (420+ VISITS)
              </span>
            </div>

            <div style={{ position: "relative" }}>
              <div
                style={{
                  fontFamily: "Georgia, 'Times New Roman', serif",
                  fontSize: 28,
                  lineHeight: 1.25,
                  fontWeight: 400,
                  marginBottom: 20,
                }}
              >
                &ldquo;Feels more like a Kyoto design gallery than a clinic.&rdquo;
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(3, 1fr)",
                  gap: 16,
                  paddingTop: 18,
                  borderTop: "1px solid rgba(244,241,234,0.14)",
                }}
              >
                {[
                  { k: "WAIT TIME", v: "0 min" },
                  { k: "DIAGNOSTICS", v: "3D Optical" },
                  { k: "HOURS", v: "08:00–19:30" },
                ].map((s) => (
                  <div key={s.k}>
                    <div className="mono" style={{ fontSize: 9.5, color: "#9C9588", letterSpacing: "0.1em" }}>
                      {s.k}
                    </div>
                    <div style={{ fontSize: 14, marginTop: 4, fontWeight: 500 }}>{s.v}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Editorial Hairline Menu + Concierge Reservation */}
      <section
        id="menu"
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "40px 28px 64px",
          borderTop: "1px solid rgba(20,19,17,0.12)",
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 56,
            alignItems: "start",
          }}
        >
          {/* Left: Interactive Editorial Treatment List */}
          <div>
            <div className="mono" style={{ fontSize: 11, letterSpacing: "0.14em", color: "#7A7468", marginBottom: 14 }}>
              CURATED MENU · SELECT TO RESERVE
            </div>
            <div style={{ borderTop: "1px solid rgba(20,19,17,0.14)" }}>
              {EXPERIENCES.map((item) => {
                const active = selected.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSelected(item);
                      setConfirmed(false);
                    }}
                    style={{
                      width: "100%",
                      textAlign: "left",
                      padding: "22px 14px",
                      background: active ? "rgba(20,19,17,0.045)" : "transparent",
                      border: "none",
                      borderBottom: "1px solid rgba(20,19,17,0.14)",
                      cursor: "pointer",
                      transition: "background 0.2s ease",
                      color: "#141311",
                    }}
                  >
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12 }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
                        <span className="mono" style={{ fontSize: 11, color: "#8C8577" }}>
                          {item.num}
                        </span>
                        <span
                          style={{
                            fontFamily: "Georgia, 'Times New Roman', serif",
                            fontSize: 21,
                            fontWeight: 400,
                          }}
                        >
                          {item.name}
                        </span>
                      </div>
                      <span className="mono" style={{ fontSize: 14, fontWeight: 600 }}>
                        {item.price}
                      </span>
                    </div>
                    <div style={{ marginLeft: 28, marginTop: 6, fontSize: 13.5, color: "#5E5A51" }}>
                      {item.tagline}
                    </div>
                    <AnimatePresence initial={false}>
                      {active && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          style={{ overflow: "hidden", marginLeft: 28 }}
                        >
                          <p style={{ margin: "12px 0 6px", fontSize: 13.5, lineHeight: 1.65, color: "#3A3732" }}>
                            {item.details}
                          </p>
                          <span className="mono" style={{ fontSize: 11, color: "#7A7468", display: "inline-flex", alignItems: "center", gap: 5 }}>
                            <Clock size={11} /> {item.duration} · PRIVATE SUITE INCLUDED
                          </span>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Private Concierge Booking Panel */}
          <div
            id="reserve"
            style={{
              background: "#FFFFFF",
              padding: 36,
              border: "1px solid rgba(20,19,17,0.1)",
              position: "sticky",
              top: 86,
            }}
          >
            {confirmed ? (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ padding: "24px 0", textAlign: "center" }}
              >
                <div
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: 999,
                    background: "#141311",
                    color: "#F4F1EA",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 18px",
                  }}
                >
                  <Check size={22} />
                </div>
                <h3
                  style={{
                    fontFamily: "Georgia, 'Times New Roman', serif",
                    fontSize: 26,
                    fontWeight: 400,
                    margin: "0 0 10px",
                  }}
                >
                  Your suite is reserved.
                </h3>
                <p style={{ fontSize: 14.5, color: "#5E5A51", lineHeight: 1.6, margin: "0 0 24px" }}>
                  <strong>{name || "Guest"}</strong> · {selected.name} ({selected.price})
                  <br />
                  {DATES[dateIdx].full} at {time} · Confirmation sent to {email || "your inbox"}.
                </p>
                <button
                  type="button"
                  onClick={() => setConfirmed(false)}
                  style={{
                    padding: "11px 22px",
                    background: "transparent",
                    border: "1px solid #141311",
                    color: "#141311",
                    fontSize: 13,
                    cursor: "pointer",
                  }}
                >
                  Modify Reservation
                </button>
              </motion.div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmed(true);
                }}
                style={{ display: "flex", flexDirection: "column", gap: 22 }}
              >
                <div style={{ borderBottom: "1px solid rgba(20,19,17,0.1)", paddingBottom: 16 }}>
                  <div className="mono" style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "#7A7468" }}>
                    SELECTED EXPERIENCE
                  </div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      marginTop: 6,
                    }}
                  >
                    <span style={{ fontFamily: "Georgia, 'Times New Roman', serif", fontSize: 22 }}>
                      {selected.name}
                    </span>
                    <span className="mono" style={{ fontSize: 15, fontWeight: 600 }}>
                      {selected.price}
                    </span>
                  </div>
                </div>

                <div>
                  <div className="mono" style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "#7A7468", marginBottom: 10 }}>
                    DATE
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 6 }}>
                    {DATES.map((d, i) => {
                      const on = i === dateIdx;
                      return (
                        <button
                          key={d.num}
                          type="button"
                          onClick={() => setDateIdx(i)}
                          style={{
                            padding: "10px 4px",
                            background: on ? "#141311" : "#F4F1EA",
                            color: on ? "#F4F1EA" : "#141311",
                            border: "none",
                            cursor: "pointer",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 2,
                          }}
                        >
                          <span className="mono" style={{ fontSize: 9.5, opacity: 0.7 }}>{d.day}</span>
                          <span style={{ fontSize: 15, fontWeight: 600 }}>{d.num}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="mono" style={{ fontSize: 10.5, letterSpacing: "0.14em", color: "#7A7468", marginBottom: 10 }}>
                    TIME SLOT
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {TIMES.map((t) => {
                      const on = t === time;
                      return (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setTime(t)}
                          className="mono"
                          style={{
                            padding: "8px 14px",
                            background: on ? "#141311" : "transparent",
                            color: on ? "#F4F1EA" : "#141311",
                            border: "1px solid rgba(20,19,17,0.2)",
                            fontSize: 12,
                            cursor: "pointer",
                          }}
                        >
                          {t}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  <input
                    required
                    type="text"
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    style={{
                      padding: "12px 14px",
                      background: "#F4F1EA",
                      border: "1px solid rgba(20,19,17,0.14)",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{
                      padding: "12px 14px",
                      background: "#F4F1EA",
                      border: "1px solid rgba(20,19,17,0.14)",
                      fontSize: 14,
                      outline: "none",
                    }}
                  />
                </div>

                <button
                  type="submit"
                  style={{
                    padding: "14px 20px",
                    background: "#141311",
                    color: "#F4F1EA",
                    border: "none",
                    fontSize: 13.5,
                    letterSpacing: "0.03em",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                  }}
                >
                  <Sparkles size={14} />
                  Confirm {DATES[dateIdx].full} · {time}
                </button>

                <div
                  className="mono"
                  style={{
                    fontSize: 11,
                    color: "#7A7468",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <MapPin size={12} /> AV. PRESIDENTE MASARYK 412 · FREE RESCHEDULING
                </div>
              </form>
            )}
          </div>
        </div>
      </section>

      <DemoForgeBadge
        demoName="Aurelia Studio"
        projectType="Business Websites"
        budgetHint="$249 – $600"
      />
    </div>
  );
}
