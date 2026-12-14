"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { DemoForgeBadge } from "@/components/demos/DemoForgeBadge";

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface Treatment {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  price: string;
  duration: string;
  recovery: string;
  description: string;
  highlights: string[];
}

const TREATMENTS: Treatment[] = [
  {
    id: "porcelain-veneers",
    number: "01",
    name: "Hand-Layered Porcelain Veneers",
    subtitle: "Ultra-thin Swiss E.max ceramics, individually sculpted",
    price: "$1,450",
    duration: "2 Private Visits",
    recovery: "Zero downtime",
    description:
      "Each 0.3mm veneer is hand-finished by our master ceramist under 20x magnification to mirror the natural translucency, surface micro-texture, and light reflection of virgin enamel.",
    highlights: [
      "3D facial-harmony smile preview before any prep",
      "Minimal-prep enamel preservation protocol",
      "10-year structural ceramic warranty",
    ],
  },
  {
    id: "invisalign-architect",
    number: "02",
    name: "Digital Aligner Architecture",
    subtitle: "Sub-millimeter orthodontic alignment with 3D iTero",
    price: "$3,800",
    duration: "6–12 Months",
    recovery: "Removable & invisible",
    description:
      "Precision orthodontic movement mapped with full-arch 3D tomography and remote AI check-ins, reducing in-studio visits by 60% while achieving balanced arch symmetry.",
    highlights: [
      "Full 3D CBCT root & airway mapping included",
      "Bi-weekly remote progress scans via mobile",
      "Custom post-treatment Vivera retainers",
    ],
  },
  {
    id: "laser-whitening",
    number: "03",
    name: "Photo-Activated Luminosity",
    subtitle: "Cold-light clinical brightening with nano-hydroxyapatite",
    price: "$480",
    duration: "60 Minutes",
    recovery: "Zero sensitivity",
    description:
      "A gentle, pH-balanced brightening ritual paired with remineralizing nano-hydroxyapatite serum that lifts up to 6 shades in a single sunlit suite session.",
    highlights: [
      "Desensitizing mineral bath pre- and post-session",
      "Noise-canceling audio & warm cashmere throw",
      "Bespoke maintenance serum kit included",
    ],
  },
  {
    id: "aesthetic-consult",
    number: "04",
    name: "Comprehensive Aesthetic Diagnostic",
    subtitle: "60-minute private consultation, 3D scan & studio portraits",
    price: "$190",
    duration: "60 Minutes",
    recovery: "Same-day plan",
    description:
      "Your introduction to Aurelia. Includes low-radiation 3D imaging, studio facial photography, periodontal wellness check, and a transparent, itemized treatment roadmap.",
    highlights: [
      "100% credited toward any treatment chosen",
      "Zero pressure — receive your digital dossier at home",
      "Direct 1-on-1 with Dr. Elena Vance or Dr. Marco Solis",
    ],
  },
];

const DOCTORS = [
  {
    id: "vance",
    name: "Dr. Elena Vance, DDS",
    role: "Founder & Master Ceramist",
    credentials: "NYU · Zurich Aesthetic Institute",
  },
  {
    id: "solis",
    name: "Dr. Marco Solis, DMD",
    role: "Digital Orthodontics & Implants",
    credentials: "Harvard Dental · 14 yrs experience",
  },
];

const DATES = [
  { id: "tue-16", day: "Tue", date: "16", month: "Dec", slots: ["09:30", "11:00", "14:30", "16:00"] },
  { id: "wed-17", day: "Wed", date: "17", month: "Dec", slots: ["10:00", "12:30", "15:00"] },
  { id: "thu-18", day: "Thu", date: "18", month: "Dec", slots: ["09:00", "11:30", "13:30", "16:30"] },
  { id: "fri-19", day: "Fri", date: "19", month: "Dec", slots: ["10:30", "14:00", "15:30"] },
];

const STORIES = [
  {
    quote:
      "Walking into Aurelia feels more like arriving at an Aman resort in Kyoto than a dental clinic. Every detail—the light, the silence, the honesty of Dr. Vance—completely dissolved my lifelong anxiety.",
    author: "Camila Mendoza",
    treatment: "8 Porcelain Veneers",
    location: "Polanco, CDMX",
  },
  {
    quote:
      "They showed me a 3D simulation of my smile before touching a single tooth, gave me an exact flat quote with zero hidden fees, and the result looks so natural even my closest friends just think I look well-rested.",
    author: "Julian Thornton",
    treatment: "Digital Aligner Architecture",
    location: "Austin, TX",
  },
  {
    quote:
      "I booked in thirty seconds on my phone, walked straight into a sunlit travertine suite with zero wait, and left an hour later four shades brighter with zero sensitivity.",
    author: "Sofia Lindqvist",
    treatment: "Photo-Activated Luminosity",
    location: "Stockholm / Remote",
  },
];

const MARQUEE_ITEMS = [
  "SWISS E.MAX CERAMICS",
  "3D CBCT TOMOGRAPHY",
  "PRIVATE SUNLIT SUITES",
  "MINIMAL-PREP PHILOSOPHY",
  "ZERO-WAIT CONCIERGE",
  "BIOCOMPATIBLE MATERIALS",
];

function AnimatedCounter({
  target,
  decimals = 0,
  suffix = "",
}: {
  target: number;
  decimals?: number;
  suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1200;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setValue(target * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      } else {
        setValue(target);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, target]);

  return (
    <span ref={ref}>
      {decimals > 0 ? value.toFixed(decimals) : Math.round(value).toLocaleString()}
      {suffix}
    </span>
  );
}

export default function AureliaClinicDemo() {
  const [activeTreatmentId, setActiveTreatmentId] = useState<string>(TREATMENTS[0].id);
  const [selectedDoctor, setSelectedDoctor] = useState<string>(DOCTORS[0].id);
  const [selectedDateId, setSelectedDateId] = useState<string>(DATES[0].id);
  const [selectedSlot, setSelectedSlot] = useState<string>(DATES[0].slots[1]);
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [storyIndex, setStoryIndex] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const suiteRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, { stiffness: 180, damping: 28 });

  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroImageScale = useTransform(heroScroll, [0, 1], [1.02, 1.14]);
  const heroImageY = useTransform(heroScroll, [0, 1], ["0%", "14%"]);
  const heroTextY = useTransform(heroScroll, [0, 1], ["0%", "22%"]);
  const heroOpacity = useTransform(heroScroll, [0, 0.85], [1, 0.25]);

  const { scrollYProgress: suiteScroll } = useScroll({
    target: suiteRef,
    offset: ["start end", "end start"],
  });
  const suiteY = useTransform(suiteScroll, [0, 1], ["-6%", "6%"]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const activeTreatment =
    TREATMENTS.find((t) => t.id === activeTreatmentId) ?? TREATMENTS[0];
  const activeDate = DATES.find((d) => d.id === selectedDateId) ?? DATES[0];
  const activeDoctor = DOCTORS.find((d) => d.id === selectedDoctor) ?? DOCTORS[0];

  function jumpToBooking(treatmentId?: string) {
    if (treatmentId) setActiveTreatmentId(treatmentId);
    setBookingConfirmed(false);
    const el = document.getElementById("aurelia-booking");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!patientName.trim() || !patientEmail.trim()) return;
    setBookingConfirmed(true);
  }

  return (
    <div
      className="aurelia-root"
      style={{
        minHeight: "100vh",
        background: "#F8F5F0",
        color: "#1A1613",
        fontFamily: "var(--font-display), -apple-system, BlinkMacSystemFont, sans-serif",
        overflowX: "hidden",
      }}
    >
      {/* Top Scroll Reading Progress */}
      <motion.div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          background: "#9A7B56",
          transformOrigin: "0% 50%",
          scaleX: smoothProgress,
          zIndex: 80,
        }}
      />

      {/* Floating Editorial Navigation */}
      <motion.header
        initial={{ y: -24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: EASE }}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 60,
          transition: "background 0.4s ease, border-color 0.4s ease, backdrop-filter 0.4s ease",
          background: scrolled ? "rgba(248, 245, 240, 0.86)" : "transparent",
          backdropFilter: scrolled ? "blur(18px)" : "none",
          borderBottom: scrolled ? "1px solid rgba(26, 22, 19, 0.08)" : "1px solid transparent",
        }}
      >
        <div
          style={{
            maxWidth: 1260,
            margin: "0 auto",
            padding: "18px 28px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <a
            href="#top"
            style={{
              display: "flex",
              alignItems: "baseline",
              gap: 10,
              textDecoration: "none",
              color: scrolled ? "#1A1613" : "#FAF8F5",
              transition: "color 0.35s ease",
            }}
          >
            <span
              style={{
                fontFamily: "var(--font-serif-editorial), Georgia, serif",
                fontSize: 24,
                fontWeight: 500,
                letterSpacing: "0.14em",
              }}
            >
              AURELIA
            </span>
            <span
              style={{
                fontSize: 10,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                opacity: 0.72,
              }}
            >
              Dental Studio
            </span>
          </a>

          <nav className="aurelia-nav-links" style={{ display: "flex", gap: 32, alignItems: "center" }}>
            {[
              { label: "Philosophy", href: "#philosophy" },
              { label: "Treatments", href: "#treatments" },
              { label: "The Sanctuary", href: "#sanctuary" },
              { label: "Stories", href: "#stories" },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                style={{
                  fontSize: 13,
                  letterSpacing: "0.06em",
                  textDecoration: "none",
                  color: scrolled ? "#3B342E" : "rgba(250, 248, 245, 0.88)",
                  transition: "opacity 0.2s, color 0.35s",
                }}
              >
                {item.label}
              </a>
            ))}
          </nav>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 28 }}
            onClick={() => jumpToBooking()}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 20px",
              borderRadius: 999,
              border: scrolled
                ? "1px solid #1A1613"
                : "1px solid rgba(250, 248, 245, 0.45)",
              background: scrolled ? "#1A1613" : "rgba(250, 248, 245, 0.14)",
              backdropFilter: "blur(10px)",
              color: "#FAF8F5",
              fontSize: 12.5,
              fontWeight: 500,
              letterSpacing: "0.05em",
              cursor: "pointer",
            }}
          >
            Reserve Visit
            <ArrowUpRight size={14} />
          </motion.button>
        </div>
      </motion.header>

      {/* Full-Bleed Architectural Hero */}
      <section
        id="top"
        ref={heroRef}
        style={{
          position: "relative",
          minHeight: "96vh",
          display: "flex",
          alignItems: "flex-end",
          overflow: "hidden",
          background: "#1A1613",
        }}
      >
        <motion.div
          style={{
            position: "absolute",
            inset: 0,
            scale: heroImageScale,
            y: heroImageY,
          }}
        >
          <img
            src="/demos/aurelia-hero.jpg"
            alt="Aurelia Dental Studio sunlit travertine lounge"
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              objectPosition: "center",
              filter: "brightness(0.76) contrast(1.04)",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(20,16,13,0.42) 0%, rgba(20,16,13,0.16) 42%, rgba(20,16,13,0.78) 100%)",
            }}
          />
        </motion.div>

        <motion.div
          style={{
            position: "relative",
            zIndex: 2,
            width: "100%",
            maxWidth: 1260,
            margin: "0 auto",
            padding: "140px 28px 72px",
            y: heroTextY,
            opacity: heroOpacity,
          }}
        >
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: EASE }}
            style={{
              fontSize: 11.5,
              letterSpacing: "0.26em",
              textTransform: "uppercase",
              color: "#E7D7C1",
              marginBottom: 20,
              fontWeight: 500,
            }}
          >
            Polanco · New York · Private Cosmetic &amp; Restorative Studio
          </motion.p>

          <h1
            style={{
              fontFamily: "var(--font-serif-editorial), Georgia, serif",
              fontSize: "clamp(3.1rem, 7.2vw, 6.4rem)",
              fontWeight: 300,
              lineHeight: 0.98,
              letterSpacing: "-0.025em",
              color: "#FAF8F5",
              maxWidth: 920,
              margin: 0,
            }}
          >
            <span style={{ display: "block", overflow: "hidden" }}>
              <motion.span
                style={{ display: "block" }}
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.95, delay: 0.16, ease: EASE }}
              >
                Dentistry, <em style={{ fontStyle: "italic", color: "#E9D6BD" }}>reimagined</em>
              </motion.span>
            </span>
            <span style={{ display: "block", overflow: "hidden" }}>
              <motion.span
                style={{ display: "block" }}
                initial={{ y: "105%" }}
                animate={{ y: "0%" }}
                transition={{ duration: 0.95, delay: 0.28, ease: EASE }}
              >
                as quiet architecture.
              </motion.span>
            </span>
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45, ease: EASE }}
            style={{
              marginTop: 36,
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 24,
              borderTop: "1px solid rgba(250, 248, 245, 0.2)",
              paddingTop: 28,
            }}
          >
            <p
              style={{
                maxWidth: 480,
                fontSize: 15.5,
                lineHeight: 1.65,
                color: "rgba(250, 248, 245, 0.84)",
                margin: 0,
              }}
            >
              Hand-layered Swiss porcelain, 3D digital alignment, and calm sunlit suites.
              Transparent pricing and instant 30-second booking—never a waiting room.
            </p>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <motion.button
                whileHover={{ scale: 1.03, backgroundColor: "#FFFFFF" }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                onClick={() => jumpToBooking()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  padding: "14px 26px",
                  borderRadius: 999,
                  background: "#FAF8F5",
                  color: "#1A1613",
                  border: "none",
                  fontSize: 13.5,
                  fontWeight: 600,
                  letterSpacing: "0.02em",
                  cursor: "pointer",
                }}
              >
                Book Private Consultation
                <ArrowRight size={15} />
              </motion.button>

              <motion.a
                whileHover={{ scale: 1.03, backgroundColor: "rgba(250,248,245,0.16)" }}
                whileTap={{ scale: 0.97 }}
                href="#treatments"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "14px 24px",
                  borderRadius: 999,
                  border: "1px solid rgba(250, 248, 245, 0.35)",
                  color: "#FAF8F5",
                  textDecoration: "none",
                  fontSize: 13.5,
                  fontWeight: 500,
                }}
              >
                Explore Menu
              </motion.a>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Infinite Smooth Marquee Ribbon */}
      <div
        style={{
          background: "#1A1613",
          color: "#E7D7C1",
          padding: "16px 0",
          overflow: "hidden",
          borderBottom: "1px solid rgba(231, 215, 193, 0.14)",
        }}
      >
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{ repeat: Infinity, duration: 28, ease: "linear" }}
          style={{
            display: "flex",
            width: "max-content",
            gap: 48,
            alignItems: "center",
          }}
        >
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 48,
                fontSize: 11,
                letterSpacing: "0.24em",
                fontWeight: 500,
                whiteSpace: "nowrap",
              }}
            >
              {item}
              <span style={{ opacity: 0.4 }}>·</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Philosophy & Editorial Portrait Section */}
      <section
        id="philosophy"
        style={{
          maxWidth: 1260,
          margin: "0 auto",
          padding: "110px 28px",
        }}
      >
        <div className="aurelia-split-grid">
          <motion.div
            initial={{ opacity: 0, clipPath: "inset(12% 0% 0% 0%)" }}
            whileInView={{ opacity: 1, clipPath: "inset(0% 0% 0% 0%)" }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 1.0, ease: EASE }}
            style={{
              position: "relative",
              borderRadius: 16,
              overflow: "hidden",
              aspectRatio: "4 / 3.4",
              background: "#E8E1D5",
            }}
          >
            <motion.img
              whileHover={{ scale: 1.04 }}
              transition={{ duration: 0.9, ease: EASE }}
              src="/demos/aurelia-portrait.jpg"
              alt="Natural radiant smile crafted at Aurelia"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
            <div
              style={{
                position: "absolute",
                bottom: 18,
                left: 18,
                padding: "10px 16px",
                borderRadius: 999,
                background: "rgba(248, 245, 240, 0.9)",
                backdropFilter: "blur(12px)",
                fontSize: 12,
                fontWeight: 500,
                color: "#1A1613",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Sparkles size={13} color="#9A7B56" />
              Natural enamel translucency · Zero opaque composites
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.85, ease: EASE }}
            style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}
          >
            <span
              style={{
                fontSize: 11.5,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#9A7B56",
                fontWeight: 600,
                marginBottom: 16,
              }}
            >
              The Aurelia Standard
            </span>
            <h2
              style={{
                fontFamily: "var(--font-serif-editorial), Georgia, serif",
                fontSize: "clamp(2.2rem, 4vw, 3.6rem)",
                fontWeight: 400,
                lineHeight: 1.08,
                letterSpacing: "-0.02em",
                margin: "0 0 22px",
              }}
            >
              Restraint is the highest form of{" "}
              <em style={{ fontStyle: "italic", color: "#7C5E3B" }}>craft.</em>
            </h2>
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.75,
                color: "#575049",
                margin: "0 0 36px",
              }}
            >
              Great cosmetic dentistry never announces itself. We study facial proportions,
              lip dynamics, and natural enamel light dispersion before proposing a single
              millimeter of ceramic. Every appointment is unhurried, private, and priced
              upfront.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
                gap: 20,
                borderTop: "1px solid rgba(26, 22, 19, 0.12)",
                paddingTop: 28,
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-serif-editorial), Georgia, serif",
                    fontSize: 38,
                    fontWeight: 500,
                    lineHeight: 1,
                    color: "#1A1613",
                  }}
                >
                  <AnimatedCounter target={4.98} decimals={2} suffix="★" />
                </div>
                <div style={{ fontSize: 12.5, color: "#78716C", marginTop: 6 }}>
                  Verified patient rating
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-serif-editorial), Georgia, serif",
                    fontSize: 38,
                    fontWeight: 500,
                    lineHeight: 1,
                    color: "#1A1613",
                  }}
                >
                  <AnimatedCounter target={2400} suffix="+" />
                </div>
                <div style={{ fontSize: 12.5, color: "#78716C", marginTop: 6 }}>
                  Smiles architected
                </div>
              </div>
              <div>
                <div
                  style={{
                    fontFamily: "var(--font-serif-editorial), Georgia, serif",
                    fontSize: 38,
                    fontWeight: 500,
                    lineHeight: 1,
                    color: "#1A1613",
                  }}
                >
                  <AnimatedCounter target={10} suffix=" yr" />
                </div>
                <div style={{ fontSize: 12.5, color: "#78716C", marginTop: 6 }}>
                  Ceramic guarantee
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Interactive Treatment Menu with Shared Layout & AnimatePresence Detail */}
      <section
        id="treatments"
        style={{
          background: "#F1ECE3",
          padding: "100px 28px",
          borderTop: "1px solid rgba(26, 22, 19, 0.08)",
          borderBottom: "1px solid rgba(26, 22, 19, 0.08)",
        }}
      >
        <div style={{ maxWidth: 1260, margin: "0 auto" }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.75, ease: EASE }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: 20,
              marginBottom: 48,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: 11.5,
                  letterSpacing: "0.22em",
                  textTransform: "uppercase",
                  color: "#9A7B56",
                  fontWeight: 600,
                }}
              >
                Transparent Menu
              </span>
              <h2
                style={{
                  fontFamily: "var(--font-serif-editorial), Georgia, serif",
                  fontSize: "clamp(2.2rem, 4.2vw, 3.6rem)",
                  fontWeight: 400,
                  margin: "10px 0 0",
                  lineHeight: 1.05,
                }}
              >
                Signature Treatments
              </h2>
            </div>
            <p style={{ maxWidth: 380, fontSize: 14.5, color: "#575049", margin: 0, lineHeight: 1.6 }}>
              Select any treatment to inspect the full clinical protocol, visit count, and
              exact flat investment.
            </p>
          </motion.div>

          <div className="aurelia-menu-grid">
            {/* Left List */}
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {TREATMENTS.map((item) => {
                const isActive = item.id === activeTreatmentId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTreatmentId(item.id)}
                    style={{
                      position: "relative",
                      textAlign: "left",
                      padding: "22px 24px",
                      borderRadius: 14,
                      border: "none",
                      background: "transparent",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 16,
                      color: "#1A1613",
                    }}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="aurelia-active-treatment"
                        transition={{ type: "spring", stiffness: 360, damping: 32 }}
                        style={{
                          position: "absolute",
                          inset: 0,
                          borderRadius: 14,
                          background: "#FAF8F5",
                          boxShadow: "0 12px 32px rgba(26, 22, 19, 0.06)",
                          border: "1px solid rgba(26, 22, 19, 0.08)",
                          zIndex: 0,
                        }}
                      />
                    )}
                    <div style={{ position: "relative", zIndex: 1, display: "flex", gap: 18, alignItems: "baseline" }}>
                      <span
                        style={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 12,
                          color: isActive ? "#9A7B56" : "#8A8178",
                        }}
                      >
                        {item.number}
                      </span>
                      <div>
                        <div
                          style={{
                            fontFamily: "var(--font-serif-editorial), Georgia, serif",
                            fontSize: 23,
                            fontWeight: 500,
                            lineHeight: 1.15,
                          }}
                        >
                          {item.name}
                        </div>
                        <div style={{ fontSize: 13, color: "#6E655D", marginTop: 4 }}>
                          {item.subtitle}
                        </div>
                      </div>
                    </div>
                    <div
                      style={{
                        position: "relative",
                        zIndex: 1,
                        textAlign: "right",
                        flexShrink: 0,
                      }}
                    >
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{item.price}</div>
                      <div style={{ fontSize: 11.5, color: "#8A8178" }}>{item.duration}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Right Animated Detail Card */}
            <div style={{ position: "relative", minHeight: 380 }}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTreatment.id}
                  initial={{ opacity: 0, y: 14, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.4, ease: EASE }}
                  style={{
                    background: "#1A1613",
                    color: "#FAF8F5",
                    borderRadius: 18,
                    padding: "36px 34px",
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    boxShadow: "0 24px 60px rgba(26, 22, 19, 0.16)",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 22,
                      }}
                    >
                      <span
                        style={{
                          fontFamily: "var(--font-mono), monospace",
                          fontSize: 12,
                          color: "#D9B991",
                          letterSpacing: "0.14em",
                        }}
                      >
                        PROTOCOL {activeTreatment.number}
                      </span>
                      <span
                        style={{
                          fontSize: 12,
                          color: "rgba(250, 248, 245, 0.68)",
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                        }}
                      >
                        <Clock size={13} />
                        {activeTreatment.duration} · {activeTreatment.recovery}
                      </span>
                    </div>

                    <h3
                      style={{
                        fontFamily: "var(--font-serif-editorial), Georgia, serif",
                        fontSize: 34,
                        fontWeight: 400,
                        margin: "0 0 14px",
                        lineHeight: 1.1,
                      }}
                    >
                      {activeTreatment.name}
                    </h3>

                    <p
                      style={{
                        fontSize: 14.5,
                        lineHeight: 1.72,
                        color: "rgba(250, 248, 245, 0.78)",
                        margin: "0 0 26px",
                      }}
                    >
                      {activeTreatment.description}
                    </p>

                    <ul
                      style={{
                        listStyle: "none",
                        padding: 0,
                        margin: "0 0 32px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 11,
                      }}
                    >
                      {activeTreatment.highlights.map((hl) => (
                        <li
                          key={hl}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                            fontSize: 13.5,
                            color: "#EDE7DC",
                          }}
                        >
                          <Check size={14} color="#D9B991" />
                          {hl}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      borderTop: "1px solid rgba(250, 248, 245, 0.14)",
                      paddingTop: 22,
                      gap: 16,
                      flexWrap: "wrap",
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, letterSpacing: "0.14em", textTransform: "uppercase", color: "rgba(250,248,245,0.55)" }}>
                        All-inclusive investment
                      </div>
                      <div
                        style={{
                          fontFamily: "var(--font-serif-editorial), Georgia, serif",
                          fontSize: 32,
                          color: "#E9D6BD",
                          lineHeight: 1.1,
                        }}
                      >
                        {activeTreatment.price}
                      </div>
                    </div>

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => jumpToBooking(activeTreatment.id)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 8,
                        padding: "13px 22px",
                        borderRadius: 999,
                        background: "#FAF8F5",
                        color: "#1A1613",
                        border: "none",
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Reserve This Protocol
                      <ArrowRight size={14} />
                    </motion.button>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* The Sanctuary Parallax Showcase */}
      <section
        id="sanctuary"
        style={{
          maxWidth: 1260,
          margin: "0 auto",
          padding: "110px 28px",
        }}
      >
        <div className="aurelia-sanctuary-grid">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: EASE }}
            style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}
          >
            <span
              style={{
                fontSize: 11.5,
                letterSpacing: "0.22em",
                textTransform: "uppercase",
                color: "#9A7B56",
                fontWeight: 600,
                marginBottom: 14,
              }}
            >
              The Sanctuary
            </span>
            <h2
              style={{
                fontFamily: "var(--font-serif-editorial), Georgia, serif",
                fontSize: "clamp(2.2rem, 4vw, 3.4rem)",
                fontWeight: 400,
                lineHeight: 1.08,
                margin: "0 0 20px",
              }}
            >
              Designed to lower your pulse the moment you arrive.
            </h2>
            <p
              style={{
                fontSize: 15.5,
                lineHeight: 1.75,
                color: "#575049",
                margin: "0 0 28px",
              }}
            >
              Every suite is flooded with natural skylight, sculpted from Roman travertine
              and walnut, and acoustically isolated. No fluorescent ceilings, no clinical
              scents, and zero overlap between guests.
            </p>
            <div style={{ display: "grid", gap: 14 }}>
              {[
                { icon: ShieldCheck, text: "Hospital-grade Swiss air filtration & silent handpieces" },
                { icon: MapPin, text: "Av. Presidente Masaryk 412, Polanco · Private Valet" },
                { icon: Phone, text: "Direct WhatsApp & Concierge line · Replies under 5 min" },
              ].map((row, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontSize: 14,
                    color: "#3B342E",
                  }}
                >
                  <row.icon size={16} color="#9A7B56" />
                  <span>{row.text}</span>
                </div>
              ))}
            </div>
          </motion.div>

          <div
            ref={suiteRef}
            style={{
              borderRadius: 18,
              overflow: "hidden",
              aspectRatio: "4 / 3",
              position: "relative",
              background: "#E8E1D5",
            }}
          >
            <motion.img
              src="/demos/aurelia-suite.jpg"
              alt="Aurelia private sunlit dental treatment suite"
              style={{
                width: "100%",
                height: "114%",
                objectFit: "cover",
                y: suiteY,
                display: "block",
              }}
            />
          </div>
        </div>
      </section>

      {/* Patient Stories Carousel */}
      <section
        id="stories"
        style={{
          background: "#1A1613",
          color: "#FAF8F5",
          padding: "96px 28px",
        }}
      >
        <div style={{ maxWidth: 940, margin: "0 auto", textAlign: "center" }}>
          <div style={{ display: "inline-flex", gap: 4, marginBottom: 24 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <Star key={i} size={15} fill="#D9B991" color="#D9B991" />
            ))}
          </div>

          <div style={{ minHeight: 210, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <AnimatePresence mode="wait">
              <motion.div
                key={storyIndex}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                <p
                  style={{
                    fontFamily: "var(--font-serif-editorial), Georgia, serif",
                    fontSize: "clamp(1.6rem, 3.2vw, 2.5rem)",
                    fontWeight: 300,
                    fontStyle: "italic",
                    lineHeight: 1.35,
                    color: "#FAF8F5",
                    margin: "0 0 28px",
                  }}
                >
                  &ldquo;{STORIES[storyIndex].quote}&rdquo;
                </p>
                <div style={{ fontSize: 14, fontWeight: 600, letterSpacing: "0.04em" }}>
                  {STORIES[storyIndex].author}
                </div>
                <div style={{ fontSize: 12.5, color: "#B8ADA2", marginTop: 4 }}>
                  {STORIES[storyIndex].treatment} · {STORIES[storyIndex].location}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          <div style={{ display: "inline-flex", alignItems: "center", gap: 14, marginTop: 32 }}>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setStoryIndex((prev) => (prev - 1 + STORIES.length) % STORIES.length)}
              aria-label="Previous patient story"
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                border: "1px solid rgba(250, 248, 245, 0.25)",
                background: "transparent",
                color: "#FAF8F5",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <ChevronLeft size={16} />
            </motion.button>
            <span style={{ fontFamily: "var(--font-mono), monospace", fontSize: 12, color: "#B8ADA2" }}>
              0{storyIndex + 1} / 0{STORIES.length}
            </span>
            <motion.button
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => setStoryIndex((prev) => (prev + 1) % STORIES.length)}
              aria-label="Next patient story"
              style={{
                width: 40,
                height: 40,
                borderRadius: 999,
                border: "1px solid rgba(250, 248, 245, 0.25)",
                background: "transparent",
                color: "#FAF8F5",
                display: "grid",
                placeItems: "center",
                cursor: "pointer",
              }}
            >
              <ChevronRight size={16} />
            </motion.button>
          </div>
        </div>
      </section>

      {/* Interactive 30-Second Concierge Booking Section */}
      <section
        id="aurelia-booking"
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "110px 28px 140px",
        }}
      >
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.8, ease: EASE }}
          style={{ textAlign: "center", marginBottom: 48 }}
        >
          <span
            style={{
              fontSize: 11.5,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: "#9A7B56",
              fontWeight: 600,
            }}
          >
            Instant Concierge Booking
          </span>
          <h2
            style={{
              fontFamily: "var(--font-serif-editorial), Georgia, serif",
              fontSize: "clamp(2.3rem, 4.4vw, 3.8rem)",
              fontWeight: 400,
              margin: "10px 0 12px",
              lineHeight: 1.05,
            }}
          >
            Reserve your private suite in 30 seconds.
          </h2>
          <p style={{ fontSize: 15, color: "#6E655D", margin: 0 }}>
            Live calendar sync · No deposit required to reserve a consultation.
          </p>
        </motion.div>

        <div
          style={{
            background: "#FAF8F5",
            borderRadius: 22,
            border: "1px solid rgba(26, 22, 19, 0.1)",
            boxShadow: "0 30px 80px rgba(26, 22, 19, 0.08)",
            padding: "clamp(24px, 4vw, 44px)",
          }}
        >
          <AnimatePresence mode="wait">
            {bookingConfirmed ? (
              <motion.div
                key="confirmed"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
                style={{ textAlign: "center", padding: "32px 16px" }}
              >
                <div
                  style={{
                    width: 68,
                    height: 68,
                    borderRadius: 999,
                    background: "#1A1613",
                    margin: "0 auto 22px",
                    display: "grid",
                    placeItems: "center",
                  }}
                >
                  <svg width="30" height="30" viewBox="0 0 24 24" fill="none">
                    <motion.path
                      d="M5 13l4 4L19 7"
                      stroke="#E9D6BD"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.65, delay: 0.15, ease: EASE }}
                    />
                  </svg>
                </div>
                <h3
                  style={{
                    fontFamily: "var(--font-serif-editorial), Georgia, serif",
                    fontSize: 36,
                    fontWeight: 400,
                    margin: "0 0 10px",
                  }}
                >
                  Your suite is reserved, {patientName}.
                </h3>
                <p style={{ fontSize: 15, color: "#575049", maxWidth: 480, margin: "0 auto 28px", lineHeight: 1.65 }}>
                  We&apos;ve sent a calendar invite and private valet pass to{" "}
                  <strong>{patientEmail}</strong> for{" "}
                  <strong>
                    {activeDate.day}, {activeDate.month} {activeDate.date} at {selectedSlot}
                  </strong>{" "}
                  with <strong>{activeDoctor.name}</strong>.
                </p>

                <div
                  style={{
                    display: "inline-flex",
                    flexWrap: "wrap",
                    gap: 18,
                    padding: "16px 24px",
                    borderRadius: 14,
                    background: "#F1ECE3",
                    fontSize: 13.5,
                    color: "#1A1613",
                    marginBottom: 28,
                  }}
                >
                  <span>
                    <strong>Protocol:</strong> {activeTreatment.name}
                  </span>
                  <span>·</span>
                  <span>
                    <strong>Estimate:</strong> {activeTreatment.price}
                  </span>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setBookingConfirmed(false)}
                    style={{
                      padding: "11px 22px",
                      borderRadius: 999,
                      border: "1px solid rgba(26, 22, 19, 0.2)",
                      background: "transparent",
                      color: "#1A1613",
                      fontSize: 13,
                      fontWeight: 500,
                      cursor: "pointer",
                    }}
                  >
                    Modify or book another visit
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.form
                key="form"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onSubmit={handleConfirm}
                className="aurelia-booking-grid"
              >
                {/* Left Column: Treatment, Specialist, Date & Time */}
                <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11.5,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#8A8178",
                        fontWeight: 600,
                        marginBottom: 10,
                      }}
                    >
                      1. Select Protocol
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                      {TREATMENTS.map((t) => {
                        const selected = t.id === activeTreatmentId;
                        return (
                          <motion.button
                            key={t.id}
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setActiveTreatmentId(t.id)}
                            style={{
                              textAlign: "left",
                              padding: "12px 14px",
                              borderRadius: 12,
                              border: selected
                                ? "1.5px solid #1A1613"
                                : "1px solid rgba(26, 22, 19, 0.12)",
                              background: selected ? "#1A1613" : "#FFFFFF",
                              color: selected ? "#FAF8F5" : "#1A1613",
                              cursor: "pointer",
                              transition: "background 0.25s, color 0.25s, border-color 0.25s",
                            }}
                          >
                            <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.25 }}>{t.name}</div>
                            <div
                              style={{
                                fontSize: 11.5,
                                opacity: 0.72,
                                marginTop: 4,
                              }}
                            >
                              {t.price} · {t.duration}
                            </div>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11.5,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#8A8178",
                        fontWeight: 600,
                        marginBottom: 10,
                      }}
                    >
                      2. Specialist
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 8 }}>
                      {DOCTORS.map((doc) => {
                        const selected = doc.id === selectedDoctor;
                        return (
                          <button
                            key={doc.id}
                            type="button"
                            onClick={() => setSelectedDoctor(doc.id)}
                            style={{
                              textAlign: "left",
                              padding: "12px 14px",
                              borderRadius: 12,
                              border: selected
                                ? "1.5px solid #9A7B56"
                                : "1px solid rgba(26, 22, 19, 0.12)",
                              background: selected ? "#F1ECE3" : "#FFFFFF",
                              color: "#1A1613",
                              cursor: "pointer",
                            }}
                          >
                            <div style={{ fontSize: 13.5, fontWeight: 600 }}>{doc.name}</div>
                            <div style={{ fontSize: 11.5, color: "#6E655D", marginTop: 2 }}>{doc.role}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label
                      style={{
                        display: "block",
                        fontSize: 11.5,
                        letterSpacing: "0.16em",
                        textTransform: "uppercase",
                        color: "#8A8178",
                        fontWeight: 600,
                        marginBottom: 10,
                      }}
                    >
                      3. Date &amp; Time
                    </label>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8, marginBottom: 12 }}>
                      {DATES.map((d) => {
                        const selected = d.id === selectedDateId;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setSelectedDateId(d.id);
                              setSelectedSlot(d.slots[0]);
                            }}
                            style={{
                              padding: "10px 8px",
                              borderRadius: 12,
                              border: selected
                                ? "1.5px solid #1A1613"
                                : "1px solid rgba(26, 22, 19, 0.12)",
                              background: selected ? "#1A1613" : "#FFFFFF",
                              color: selected ? "#FAF8F5" : "#1A1613",
                              cursor: "pointer",
                              textAlign: "center",
                            }}
                          >
                            <div style={{ fontSize: 11, opacity: 0.7 }}>{d.day}</div>
                            <div style={{ fontSize: 18, fontWeight: 600 }}>{d.date}</div>
                            <div style={{ fontSize: 10.5, opacity: 0.65 }}>{d.month}</div>
                          </button>
                        );
                      })}
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {activeDate.slots.map((slot) => {
                        const selected = slot === selectedSlot;
                        return (
                          <motion.button
                            key={slot}
                            type="button"
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelectedSlot(slot)}
                            style={{
                              padding: "8px 16px",
                              borderRadius: 999,
                              border: selected
                                ? "1.5px solid #9A7B56"
                                : "1px solid rgba(26, 22, 19, 0.14)",
                              background: selected ? "#9A7B56" : "#FFFFFF",
                              color: selected ? "#FAF8F5" : "#1A1613",
                              fontSize: 13,
                              fontWeight: 500,
                              cursor: "pointer",
                            }}
                          >
                            {slot}
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right Column: Guest Details & Summary */}
                <div
                  style={{
                    background: "#F1ECE3",
                    borderRadius: 16,
                    padding: 26,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: 18,
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontSize: 12,
                        fontWeight: 600,
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                        color: "#7C5E3B",
                        marginBottom: 16,
                      }}
                    >
                      <Calendar size={14} />
                      Your Reservation
                    </div>

                    <div style={{ display: "grid", gap: 12 }}>
                      <input
                        type="text"
                        required
                        placeholder="Full name"
                        value={patientName}
                        onChange={(e) => setPatientName(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "13px 15px",
                          borderRadius: 10,
                          border: "1px solid rgba(26, 22, 19, 0.14)",
                          background: "#FFFFFF",
                          fontSize: 14,
                          color: "#1A1613",
                          outline: "none",
                        }}
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email for calendar invite"
                        value={patientEmail}
                        onChange={(e) => setPatientEmail(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "13px 15px",
                          borderRadius: 10,
                          border: "1px solid rgba(26, 22, 19, 0.14)",
                          background: "#FFFFFF",
                          fontSize: 14,
                          color: "#1A1613",
                          outline: "none",
                        }}
                      />
                      <input
                        type="tel"
                        placeholder="WhatsApp / Mobile (optional)"
                        value={patientPhone}
                        onChange={(e) => setPatientPhone(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "13px 15px",
                          borderRadius: 10,
                          border: "1px solid rgba(26, 22, 19, 0.14)",
                          background: "#FFFFFF",
                          fontSize: 14,
                          color: "#1A1613",
                          outline: "none",
                        }}
                      />
                    </div>
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid rgba(26, 22, 19, 0.1)",
                      paddingTop: 18,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: 13.5,
                        marginBottom: 6,
                        color: "#575049",
                      }}
                    >
                      <span>{activeTreatment.name}</span>
                      <strong style={{ color: "#1A1613" }}>{activeTreatment.price}</strong>
                    </div>
                    <div style={{ fontSize: 12.5, color: "#78716C", marginBottom: 18 }}>
                      {activeDate.day}, {activeDate.month} {activeDate.date} at {selectedSlot} ·{" "}
                      {activeDoctor.name}
                    </div>

                    <motion.button
                      type="submit"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      style={{
                        width: "100%",
                        padding: "15px 22px",
                        borderRadius: 999,
                        background: "#1A1613",
                        color: "#FAF8F5",
                        border: "none",
                        fontSize: 14,
                        fontWeight: 600,
                        letterSpacing: "0.02em",
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 8,
                      }}
                    >
                      Confirm Private Appointment
                      <ArrowRight size={15} />
                    </motion.button>
                  </div>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </section>

      <DemoForgeBadge
        demoName="Aurelia Dental & Aesthetics"
        projectType="Website Development"
        budgetHint="$249 – $600"
      />

      <style jsx>{`
        .aurelia-split-grid {
          display: grid;
          grid-template-columns: 1.05fr 1fr;
          gap: 64px;
          align-items: center;
        }
        .aurelia-menu-grid {
          display: grid;
          grid-template-columns: 1.15fr 1fr;
          gap: 32px;
          align-items: stretch;
        }
        .aurelia-sanctuary-grid {
          display: grid;
          grid-template-columns: 0.92fr 1.18fr;
          gap: 56px;
          align-items: center;
        }
        .aurelia-booking-grid {
          display: grid;
          grid-template-columns: 1.25fr 0.95fr;
          gap: 32px;
          align-items: stretch;
        }
        @media (max-width: 920px) {
          .aurelia-nav-links {
            display: none !important;
          }
          .aurelia-split-grid,
          .aurelia-menu-grid,
          .aurelia-sanctuary-grid,
          .aurelia-booking-grid {
            grid-template-columns: 1fr;
            gap: 28px;
          }
        }
      `}</style>
    </div>
  );
}
