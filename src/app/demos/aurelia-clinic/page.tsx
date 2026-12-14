"use client";

import { useState } from "react";
import { Calendar, CheckCircle2, Clock, MapPin, Phone, ShieldCheck, Star } from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const TREATMENTS = [
  {
    id: "whitening",
    name: "Laser Enamel Brightening",
    duration: "45 min",
    price: "$240",
    desc: "Zero-sensitivity clinical whitening achieving up to 6 shades brighter in a single visit.",
  },
  {
    id: "aligners",
    name: "3D Clear Aligner Scan",
    duration: "30 min",
    price: "$95",
    desc: "Digital intraoral scan with instant before/after simulation and custom alignment roadmap.",
  },
  {
    id: "veneers",
    name: "Porcelain Veneer Consult",
    duration: "60 min",
    price: "$150",
    desc: "Bespoke smile architecture crafted with ultra-thin Swiss ceramic veneers.",
  },
  {
    id: "wellness",
    name: "Comprehensive Preventive Exam",
    duration: "50 min",
    price: "$180",
    desc: "Ultrasonic cleaning, low-dose 3D imaging, and personalized long-term enamel plan.",
  },
];

const DAYS = ["Mon 15", "Tue 16", "Wed 17", "Thu 18", "Fri 19"];
const SLOTS = ["09:30 AM", "11:00 AM", "01:30 PM", "03:00 PM", "04:45 PM"];

export default function AureliaClinicDemoPage() {
  const [selectedTreatment, setSelectedTreatment] = useState(TREATMENTS[0]);
  const [selectedDay, setSelectedDay] = useState(DAYS[1]);
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[1]);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [booked, setBooked] = useState(false);

  function handleBook(e: React.FormEvent) {
    e.preventDefault();
    setBooked(true);
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#F9F7F4",
        color: "#141413",
        fontFamily: "var(--font-sans), -apple-system, BlinkMacSystemFont, sans-serif",
        paddingBottom: 96,
      }}
    >
      {/* Top Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(249, 247, 244, 0.88)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(20, 20, 19, 0.08)",
        }}
      >
        <div
          style={{
            maxWidth: 1120,
            margin: "0 auto",
            padding: "16px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 16,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 28,
                height: 28,
                borderRadius: 999,
                background: "#141413",
                color: "#F9F7F4",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: 13,
              }}
            >
              A
            </div>
            <span style={{ fontWeight: 600, fontSize: 16, letterSpacing: "-0.02em" }}>
              Aurelia Studio
            </span>
          </div>

          <nav style={{ display: "flex", alignItems: "center", gap: 24, fontSize: 13.5 }}>
            <a href="#treatments" style={{ color: "#4A4945", textDecoration: "none" }}>
              Treatments
            </a>
            <a href="#book" style={{ color: "#4A4945", textDecoration: "none" }}>
              Book Visit
            </a>
            <a
              href="#book"
              style={{
                padding: "9px 18px",
                borderRadius: 999,
                background: "#141413",
                color: "#F9F7F4",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              Reserve Appointment
            </a>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section style={{ maxWidth: 1120, margin: "0 auto", padding: "76px 24px 60px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 48,
            alignItems: "center",
          }}
        >
          <div>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "5px 12px",
                borderRadius: 999,
                background: "#EFECE6",
                fontSize: 12,
                fontWeight: 500,
                color: "#4A4945",
                marginBottom: 20,
              }}
            >
              <Star size={12} fill="#B8863B" color="#B8863B" />
              4.98 Patient Rating · Polanco &amp; Austin
            </div>
            <h1
              style={{
                fontSize: "clamp(2.3rem, 5vw, 3.6rem)",
                lineHeight: 1.06,
                letterSpacing: "-0.035em",
                fontWeight: 600,
                margin: "0 0 18px",
              }}
            >
              Calm, architectural dentistry designed around your schedule.
            </h1>
            <p style={{ fontSize: 16.5, lineHeight: 1.65, color: "#57554F", margin: "0 0 28px" }}>
              Zero waiting-room friction. Book online in 30 seconds, see transparent upfront
              pricing, and experience modern 3D restorative care.
            </p>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <a
                href="#book"
                style={{
                  padding: "13px 24px",
                  borderRadius: 999,
                  background: "#141413",
                  color: "#F9F7F4",
                  fontWeight: 500,
                  fontSize: 14.5,
                  textDecoration: "none",
                }}
              >
                Book Online Now
              </a>
              <a
                href="#treatments"
                style={{
                  padding: "13px 24px",
                  borderRadius: 999,
                  background: "transparent",
                  color: "#141413",
                  border: "1px solid rgba(20,20,19,0.2)",
                  fontWeight: 500,
                  fontSize: 14.5,
                  textDecoration: "none",
                }}
              >
                View Pricing
              </a>
            </div>
          </div>

          {/* Architectural Clinic Card */}
          <div
            style={{
              background: "#FFFFFF",
              borderRadius: 22,
              padding: 28,
              border: "1px solid rgba(20,20,19,0.08)",
              boxShadow: "0 24px 60px rgba(20,20,19,0.07)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                paddingBottom: 18,
                borderBottom: "1px solid rgba(20,20,19,0.08)",
                marginBottom: 18,
              }}
            >
              <div>
                <div style={{ fontSize: 12, color: "#78756E", textTransform: "uppercase", letterSpacing: "0.08em" }}>
                  Next Available Today
                </div>
                <div style={{ fontSize: 22, fontWeight: 600, marginTop: 4 }}>11:00 AM · Suite 02</div>
              </div>
              <span
                style={{
                  padding: "5px 11px",
                  borderRadius: 999,
                  background: "rgba(34, 154, 86, 0.12)",
                  color: "#1A7F45",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Open Now
              </span>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
              {[
                { label: "Avg. Wait Time", val: "< 3 min" },
                { label: "3D Digital Scans", val: "Included" },
                { label: "Insurance", val: "Direct Claim" },
                { label: "Evening Hours", val: "Until 7 PM" },
              ].map((m) => (
                <div
                  key={m.label}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: "#F9F7F4",
                    border: "1px solid rgba(20,20,19,0.06)",
                  }}
                >
                  <div style={{ fontSize: 11.5, color: "#78756E" }}>{m.label}</div>
                  <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4 }}>{m.val}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 10, fontSize: 13, color: "#57554F" }}>
              <ShieldCheck size={16} color="#1A7F45" />
              Instant SMS &amp; calendar confirmation with free rescheduling.
            </div>
          </div>
        </div>
      </section>

      {/* Treatments + Interactive Booking */}
      <section id="treatments" style={{ maxWidth: 1120, margin: "0 auto", padding: "36px 24px 60px" }}>
        <h2 style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.025em", marginBottom: 8 }}>
          Select a treatment to book
        </h2>
        <p style={{ color: "#57554F", marginBottom: 24, fontSize: 15 }}>
          Transparent pricing—click any service below to update the live booking widget.
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 14,
            marginBottom: 42,
          }}
        >
          {TREATMENTS.map((tr) => {
            const active = selectedTreatment.id === tr.id;
            return (
              <button
                key={tr.id}
                type="button"
                onClick={() => {
                  setSelectedTreatment(tr);
                  setBooked(false);
                }}
                style={{
                  textAlign: "left",
                  padding: 20,
                  borderRadius: 16,
                  background: active ? "#141413" : "#FFFFFF",
                  color: active ? "#F9F7F4" : "#141413",
                  border: active ? "1.5px solid #141413" : "1px solid rgba(20,20,19,0.1)",
                  cursor: "pointer",
                  transition: "all 0.16s ease",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8 }}>
                  <strong style={{ fontSize: 15 }}>{tr.name}</strong>
                  <span style={{ fontWeight: 600, fontSize: 15 }}>{tr.price}</span>
                </div>
                <div
                  style={{
                    fontSize: 12,
                    opacity: 0.72,
                    marginTop: 6,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 4,
                  }}
                >
                  <Clock size={12} /> {tr.duration}
                </div>
                <p style={{ fontSize: 13, opacity: 0.82, lineHeight: 1.55, margin: "10px 0 0" }}>
                  {tr.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Live Booking Widget */}
        <div
          id="book"
          style={{
            background: "#FFFFFF",
            borderRadius: 22,
            padding: 32,
            border: "1px solid rgba(20,20,19,0.1)",
            boxShadow: "0 20px 50px rgba(20,20,19,0.06)",
          }}
        >
          {booked ? (
            <div style={{ textAlign: "center", padding: "28px 16px" }}>
              <CheckCircle2 size={44} color="#1A7F45" style={{ margin: "0 auto 14px" }} />
              <h3 style={{ fontSize: 24, fontWeight: 600, margin: "0 0 8px" }}>
                Appointment Confirmed!
              </h3>
              <p style={{ color: "#57554F", fontSize: 15, maxWidth: 480, margin: "0 auto 22px" }}>
                <strong>{patientName || "Guest"}</strong>, your{" "}
                <strong>{selectedTreatment.name}</strong> ({selectedTreatment.price}) is reserved for{" "}
                <strong>
                  {selectedDay} at {selectedSlot}
                </strong>
                .
              </p>
              <button
                type="button"
                onClick={() => setBooked(false)}
                style={{
                  padding: "10px 20px",
                  borderRadius: 999,
                  background: "#141413",
                  color: "#fff",
                  border: "none",
                  cursor: "pointer",
                  fontSize: 13.5,
                }}
              >
                Book Another Time
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleBook}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 28,
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600, marginBottom: 14 }}>
                  <Calendar size={16} /> 1. Pick Date &amp; Time
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
                  {DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      style={{
                        padding: "8px 14px",
                        borderRadius: 10,
                        border: selectedDay === d ? "1.5px solid #141413" : "1px solid rgba(20,20,19,0.14)",
                        background: selectedDay === d ? "#141413" : "#F9F7F4",
                        color: selectedDay === d ? "#fff" : "#141413",
                        fontSize: 13,
                        fontWeight: 500,
                        cursor: "pointer",
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSlot(s)}
                      style={{
                        padding: "8px 13px",
                        borderRadius: 10,
                        border: selectedSlot === s ? "1.5px solid #141413" : "1px solid rgba(20,20,19,0.14)",
                        background: selectedSlot === s ? "#EFECE6" : "#fff",
                        color: "#141413",
                        fontSize: 12.5,
                        fontWeight: selectedSlot === s ? 600 : 400,
                        cursor: "pointer",
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <div style={{ marginTop: 18, fontSize: 13, color: "#57554F", display: "flex", gap: 16, flexWrap: "wrap" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <MapPin size={14} /> Masaryk 412, Studio 2
                  </span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                    <Phone size={14} /> +1 (512) 555-0194
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontWeight: 600 }}>
                  2. Confirm: {selectedTreatment.name} ({selectedTreatment.price})
                </div>
                <input
                  required
                  type="text"
                  placeholder="Your full name"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: "1px solid rgba(20,20,19,0.18)",
                    fontSize: 14,
                    background: "#F9F7F4",
                  }}
                />
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  value={patientEmail}
                  onChange={(e) => setPatientEmail(e.target.value)}
                  style={{
                    padding: "11px 14px",
                    borderRadius: 10,
                    border: "1px solid rgba(20,20,19,0.18)",
                    fontSize: 14,
                    background: "#F9F7F4",
                  }}
                />
                <button
                  type="submit"
                  style={{
                    marginTop: 4,
                    padding: "13px 20px",
                    borderRadius: 999,
                    background: "#141413",
                    color: "#F9F7F4",
                    fontWeight: 600,
                    fontSize: 14.5,
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Confirm {selectedDay} · {selectedSlot}
                </button>
              </div>
            </form>
          )}
        </div>
      </section>

      <DemoForgeBadge
        demoName="Aurelia Studio Clinic"
        projectType="Business Websites"
        budgetHint="$249 – $600"
      />
    </div>
  );
}
