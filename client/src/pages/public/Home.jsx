import { useEffect, useState } from "react";

import {
  ArrowRight,
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Mail,
  Star,
  Menu,
  X,
  Users,
  Clock,
  RefreshCw
} from "lucide-react";

import { Link } from "react-router-dom";

import Brand from "../../components/Brand";
import api from "../../services/api";

import "./Home.css";

// ==========================================
// PUBLIC PROGRAMS
// ==========================================

const pathways = [
  {
    id: "early-years",
    tag: "EARLY YEARS",
    title: "Nursery – UKG",
    detail: "Playful foundations in language, numbers and discovery.",
    tone: "mint",
    icon: Sparkles,
    classes: ["Nursery", "LKG", "UKG"]
  },
  {
    id: "primary",
    tag: "PRIMARY",
    title: "Class 1 – 5",
    detail: "Strong basics, curiosity and confident learning habits.",
    tone: "yellow",
    icon: BookOpen,
    classes: [
      "Class 1",
      "Class 2",
      "Class 3",
      "Class 4",
      "Class 5"
    ]
  },
  {
    id: "middle-school",
    tag: "MIDDLE SCHOOL",
    title: "Class 6 – 8",
    detail: "Concept clarity, practice and subject-wise guidance.",
    tone: "purple",
    icon: GraduationCap,
    classes: [
      "Class 6",
      "Class 7",
      "Class 8"
    ]
  },
  {
    id: "board-preparation",
    tag: "BOARD PREPARATION",
    title: "Class 9 – 10",
    detail: "Structured subject learning, revision and regular tests.",
    tone: "blue",
    icon: Award,
    classes: [
      "Class 9",
      "Class 10"
    ]
  },
  {
    id: "senior-secondary",
    tag: "SENIOR SECONDARY",
    title: "Class 11 – 12",
    detail: "Focused support across the chosen academic stream.",
    tone: "red",
    icon: Star,
    classes: [
      "Class 11",
      "Class 12"
    ]
  },
  {
    id: "entrance-preparation",
    tag: "ENTRANCE PREPARATION",
    title: "CUET",
    detail: "Preparation support for CUET subjects and exam practice.",
    tone: "mint",
    icon: CheckCircle2,
    classes: ["CUET"]
  }
];

const institutePhone = (import.meta.env.VITE_PUBLIC_PHONE || "").trim();
const instituteEmail = (import.meta.env.VITE_PUBLIC_EMAIL || "").trim();
const phoneHref = institutePhone ? `tel:${institutePhone.replace(/[^+\d]/g, "")}` : "";
const emailHref = instituteEmail ? `mailto:${instituteEmail}` : "";

const features = [
  "Concept-focused teaching",
  "Regular practice and assessments",
  "Guidance from foundation to senior classes",
  "Learning support and progress tracking"
];

// ==========================================
// MAIN HOME COMPONENT
// ==========================================

export default function Home() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  useEffect(() => {
    if (!mobileNavOpen) return undefined;

    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMobileNavOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [mobileNavOpen]);

  // Dynamic batches from MongoDB
  const [batches, setBatches] = useState([]);

  const [batchesLoading, setBatchesLoading] = useState(true);
  const [batchesError, setBatchesError] = useState("");

  // ========================================
  // FETCH PUBLIC BATCHES
  // ========================================

  const fetchPublicBatches = async () => {
    try {
      setBatchesLoading(true);
      setBatchesError("");

      const response = await api.get("/class-batches/public");

      const receivedBatches = response.data?.batches;

      setBatches(
        Array.isArray(receivedBatches)
          ? receivedBatches
          : []
      );
    } catch (error) {
      console.error("Failed to fetch public batches:", error);

      setBatchesError(
        error.response?.data?.message ||
        "Unable to load available batches right now."
      );
    } finally {
      setBatchesLoading(false);
    }
  };

  useEffect(() => {
    fetchPublicBatches();
  }, []);

  // ========================================
  // GET BATCHES FOR EACH PROGRAM
  // ========================================

  const getProgramBatches = (program) => {
    return batches.filter((batch) =>
      program.classes.includes(batch.className)
    );
  };

  // ========================================
  // FORMAT DATE
  // ========================================

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // ========================================
  // RENDER
  // ========================================

  return (
    <div className="dts-home">

      {/* ================================== */}
      {/* NAVIGATION */}
      {/* ================================== */}

      <header className="home-nav-wrap">

        <div className="home-nav container">

          <Brand />

          <button
            type="button"
            className="home-mobile-toggle"
            aria-label={
              mobileNavOpen ? "Close menu" : "Open menu"
            }
            aria-expanded={mobileNavOpen}
            aria-controls="dts-mobile-navigation"
            onClick={() => setMobileNavOpen((value) => !value)}
          >
            {mobileNavOpen
              ? <X size={21} />
              : <Menu size={21} />
            }
          </button>

          <nav id="dts-mobile-navigation" className={mobileNavOpen ? "is-open" : ""}>

            <a
              href="#programs"
              onClick={() => setMobileNavOpen(false)}
            >
              Programs
            </a>

            <a
              href="#approach"
              onClick={() => setMobileNavOpen(false)}
            >
              Our approach
            </a>

            <a
              href="#achievers"
              onClick={() => setMobileNavOpen(false)}
            >
              Achievers
            </a>

            <a
              href="#contact"
              onClick={() => setMobileNavOpen(false)}
            >
              Contact
            </a>

            <a
              className="mobile-nav-enquire"
              href="#admission"
              onClick={() => setMobileNavOpen(false)}
            >
              Enquire now <ArrowRight size={15} />
            </a>

          </nav>

          <div className="home-nav-actions">

            <Link to="/login" className="nav-login">
              Portal login
            </Link>

            <a
              className="dts-button dts-button-red"
              href="#admission"
            >
              Enquire now
              <ArrowRight size={16} />
            </a>

          </div>

        </div>

      </header>

      <main>

        {/* ================================== */}
        {/* HERO SECTION */}
        {/* ================================== */}

        <section className="dts-hero">

          <div className="hero-glow hero-glow-one" />
          <div className="hero-glow hero-glow-two" />

          <div className="container hero-inner">

            <div className="hero-text">

              <span className="dts-kicker">
                <span />
                ADMISSIONS & LEARNING AT D.T.S CLASSES
              </span>

              <h1>
                Build your child's <em>bright</em> future
                <span className="hero-highlight">
                  with confidence.
                </span>
              </h1>

              <p>
                Building strong foundations, inspiring confidence
                and helping students achieve academic excellence
                — from Nursery to Class 12, plus CUET preparation.
              </p>

              <div className="hero-ctas">

                <a
                  href="#programs"
                  className="dts-button dts-button-red"
                >
                  Explore programs
                  <ArrowRight size={17} />
                </a>

                <a
                  href="#admission"
                  className="dts-button dts-button-glass"
                >
                  Admission enquiry
                </a>

              </div>

              <div className="hero-proof">

                <span>
                  <CheckCircle2 size={16} />
                  Foundation to Class 12
                </span>

                <span>
                  <CheckCircle2 size={16} />
                  CUET preparation
                </span>

              </div>

            </div>

            {/* HERO BOARD */}

            <div className="hero-board">

              <div className="board-top">

                <span className="board-dot red-dot" />
                <span className="board-dot yellow-dot" />
                <span className="board-dot blue-dot" />

                <small>D.T.S LEARNING PATHWAYS</small>

              </div>

              <div className="board-title">
                A place to learn.
                <br />
                <b>A future to lead.</b>
              </div>

              <div className="board-grid">

                <div className="board-tile tile-purple">
                  <span>01 / FOUNDATION</span>
                  <b>Start strong</b>
                  <small>Nursery – Class 5</small>
                </div>

                <div className="board-tile tile-yellow">
                  <span>02 / ACADEMICS</span>
                  <b>Grow further</b>
                  <small>Class 6 – 10</small>
                </div>

                <div className="board-tile tile-mint">
                  <span>03 / SENIOR</span>
                  <b>Aim higher</b>
                  <small>Class 11 – 12</small>
                </div>

                <div className="board-tile tile-blue">
                  <span>04 / ENTRANCE</span>
                  <b>Move forward</b>
                  <small>CUET preparation</small>
                </div>

              </div>

              <div className="board-foot">
                <span>LEARN · PRACTICE · PROGRESS</span>
                <span>✳</span>
              </div>

            </div>

          </div>

        </section>

        {/* ================================== */}
        {/* HIGHLIGHT STRIP */}
        {/* ================================== */}

        <section className="home-strip">

          <div className="container strip-inner">

            <span>LEARNING FOR EVERY STAGE</span>

            <b>Nursery to Class 12</b>

            <i />

            <b>CUET preparation</b>

            <i />

            <b>Personal academic support</b>

          </div>

        </section>

        {/* ================================== */}
        {/* PROGRAMS AND DYNAMIC BATCHES */}
        {/* ================================== */}

        <section
          className="program-section dts-section"
          id="programs"
        >

          <div className="container">

            <div className="section-intro">

              <div>

                <span className="dts-kicker dark-kicker">
                  FIND YOUR LEARNING PATH
                </span>

                <h2>
                  Programs designed for <em>every stage.</em>
                </h2>

              </div>

              <p>
                Explore learning support from early foundations
                through senior secondary, along with CUET preparation.
              </p>

            </div>

            {/* BATCH LOADING */}

            {batchesLoading && (

              <div className="program-loading">

                <RefreshCw size={22} className="loading-icon" />

                <span>
                  Loading available programs and batches...
                </span>

              </div>

            )}

            {/* BATCH ERROR */}

            {!batchesLoading && batchesError && (

              <div className="program-error">

                <p>{batchesError}</p>

                <button
                  type="button"
                  className="dts-button dts-button-dark"
                  onClick={fetchPublicBatches}
                >
                  Try again
                  <RefreshCw size={16} />
                </button>

              </div>

            )}

            {/* SIX PROGRAM CARDS */}

            <div className="program-grid">

              {pathways.map((program, index) => {

                const Icon = program.icon;

                const programBatches = getProgramBatches(program);

                return (

                  <article
                    className={`program-card program-${program.tone}`}
                    key={program.id}
                  >

                    {/* CARD HEADER */}

                    <div className="program-card-top">

                      <span>{program.tag}</span>

                      <Icon size={22} />

                    </div>

                    <div className="program-number">
                      0{index + 1}
                    </div>

                    <h3>{program.title}</h3>

                    <p>{program.detail}</p>

                    {/* DYNAMIC BATCH LIST */}

                    <div className="program-batch-area">

                      <div className="program-batch-heading">

                        <Users size={16} />

                        <span>Available batches</span>

                        {!batchesLoading && !batchesError && (

                          <small>
                            {programBatches.length}
                          </small>

                        )}

                      </div>

                      {batchesLoading ? (

                        <div className="program-batch-empty">
                          Loading batches...
                        </div>

                      ) : batchesError ? (

                        <div className="program-batch-empty">
                          Batch information unavailable.
                        </div>

                      ) : programBatches.length > 0 ? (

                        <div className="program-batch-list">

                          {programBatches.map((batch) => (

                            <div
                              className="program-batch-item"
                              key={batch._id}
                            >

                              <div className="program-batch-name">

                                <CheckCircle2 size={15} />

                                <b>{batch.batchName}</b>

                              </div>

                              {batch.section && (

                                <span className="program-batch-detail">
                                  Section: {batch.section}
                                </span>

                              )}

                              {batch.academicYear && (

                                <span className="program-batch-detail">
                                  <CalendarDays size={13} />
                                  {batch.academicYear}
                                </span>

                              )}

                              {Array.isArray(batch.subjects) &&
                                batch.subjects.length > 0 && (

                                  <div className="program-subjects">

                                    {batch.subjects.map((subject, i) => (

                                      <span key={`${batch._id}-${i}`}>
                                        {subject}
                                      </span>

                                    ))}

                                  </div>

                                )}

                              {batch.description && (

                                <p className="program-batch-description">
                                  {batch.description}
                                </p>

                              )}

                              {batch.startDate && (

                                <span className="program-batch-detail">
                                  <Clock size={13} />
                                  Starts: {formatDate(batch.startDate)}
                                </span>

                              )}

                            </div>

                          ))}

                        </div>

                      ) : (

                        <div className="program-batch-empty">
                          No active batches available currently.
                        </div>

                      )}

                    </div>

                    {/* ENQUIRY LINK */}

                    <a href="#admission">
                      Ask about this program
                      <ArrowRight size={15} />
                    </a>

                  </article>

                );

              })}

            </div>

            {!batchesLoading && !batchesError && (

              <div className="program-total">

                <CheckCircle2 size={17} />

                Showing {batches.length} active batches across
                all programs.

              </div>

            )}

          </div>

        </section>

        {/* ================================== */}
        {/* OUR APPROACH */}
        {/* ================================== */}

        <section
          className="approach-section dts-section"
          id="approach"
        >

          <div className="container approach-grid">

            <div className="approach-art">

              <div className="approach-ring ring-a" />
              <div className="approach-ring ring-b" />

              <div className="approach-center">

                <img
                  src="/assets/dts-saraswati-logo.webp"
                  alt="Goddess Saraswati, D.T.S Classes logo"
                />

                <span>
                  KNOWLEDGE · WISDOM · LEARNING
                </span>

              </div>

              <div className="approach-chip chip-one">
                Concept clarity
              </div>

              <div className="approach-chip chip-two">
                Steady progress
              </div>

            </div>

            <div className="approach-copy">

              <span className="dts-kicker dark-kicker">
                THE D.T.S APPROACH
              </span>

              <h2>
                Strong foundations.
                <br />
                <em>Confident learners.</em>
              </h2>

              <p>
                Every student learns differently. Our aim is to
                create a structured, encouraging environment where
                students can understand concepts, practise
                consistently and track their progress.
              </p>

              <ul>

                {features.map((feature) => (

                  <li key={feature}>
                    <CheckCircle2 size={18} />
                    {feature}
                  </li>

                ))}

              </ul>

              <a
                href="#admission"
                className="dts-button dts-button-dark"
              >
                Know more
                <ArrowRight size={16} />
              </a>

            </div>

          </div>

        </section>

        {/* ================================== */}
        {/* ACHIEVERS */}
        {/* ================================== */}

        <section
          className="achievers-section dts-section"
          id="achievers"
        >

          <div className="container achievers-panel">

            <div>

              <span className="dts-kicker">
                CELEBRATING EXCELLENCE
              </span>

              <h2>
                D.T.S <em>Achievers</em>
              </h2>

              <p>
                We look forward to celebrating the hard work
                and achievements of our students here.
              </p>

              <span className="coming-badge">
                <Award size={15} />
                Student achievements showcase
              </span>

            </div>

            <div className="achiever-placeholder">

              <div className="achiever-star">
                ✳
              </div>

              <b>
                No achievements published yet
              </b>

              <small>
                Verified student names and results will be shown here when the institute provides them.
              </small>

            </div>

          </div>

        </section>

        {/* ================================== */}
        {/* ADMISSION ENQUIRY */}
        {/* ================================== */}

        <section
          className="admission-section dts-section"
          id="admission"
        >

          <div className="container admission-grid">

            <div>

              <span className="dts-kicker dark-kicker">
                TAKE THE FIRST STEP
              </span>

              <h2>
                Let's plan the next step in
                <em> your learning journey.</em>
              </h2>

              <p>
                Want to know about batches, subjects, timings
                or fees? Send an admission enquiry and the
                institute team can get in touch.
              </p>

              <div className="admission-points">
                {phoneHref && (
                  <a href={phoneHref} aria-label={`Call D.T.S Classes at ${institutePhone}`}>
                    <Phone size={17} /> Call {institutePhone}
                  </a>
                )}
                {emailHref && (
                  <a href={emailHref} aria-label={`Email D.T.S Classes at ${instituteEmail}`}>
                    <Mail size={17} /> {instituteEmail}
                  </a>
                )}
                {!phoneHref && !emailHref && (
                  <span className="contact-pending">Verified phone and email details will appear here.</span>
                )}
              </div>

            </div>

            <div className="admission-card">

              <span className="card-label">
                ADMISSION ENQUIRY
              </span>

              <h3>
                Connect with D.T.S Classes
              </h3>

              <p>
                For admission and course information, contact the institute using the verified details below when available.
                {!phoneHref && !emailHref ? " Official phone and email details have not yet been configured." : ""}
              </p>

              <a
                className="dts-button dts-button-red"
                href="#contact"
              >
                View contact information
                <ArrowRight size={16} />
              </a>

              <small>
                Please check back for verified institute contact details.
              </small>

            </div>

          </div>

        </section>

        {/* ================================== */}
        {/* LOCATION */}
        {/* ================================== */}

        <section
          className="location-section dts-section"
          id="contact"
        >

          <div className="container location-card">

            <div>

              <span className="dts-kicker dark-kicker">
                VISIT OR CONTACT US
              </span>

              <h2>
                Find your way to
                <em> D.T.S Classes.</em>
              </h2>

              <p>
                {phoneHref || emailHref ? "Contact the institute using the details below." : "Verified address and contact information are not currently available on this website."}
              </p>
              <div className="location-contact-links">
                {phoneHref && <a href={phoneHref}><Phone size={16} /> {institutePhone}</a>}
                {emailHref && <a href={emailHref}><Mail size={16} /> {instituteEmail}</a>}
              </div>

            </div>

            <div className="map-placeholder">

              <MapPin size={34} />

              <b>Location map</b>

              <span>
                A map cannot be displayed until the institute's verified address is available.
              </span>

            </div>

          </div>

        </section>

      </main>

      {/* ================================== */}
      {/* FOOTER */}
      {/* ================================== */}

      <footer className="dts-footer">

        <div className="container footer-top">

          <Brand light />

          <div>

            <b>Explore</b>

            <a href="/#programs">Programs</a>

            <a href="/#approach">Our approach</a>

            <a href="/#achievers">Achievers</a>

            <Link to="/about">About us</Link>

            <Link to="/courses">All courses</Link>

          </div>

          <div>

            <b>Get in touch</b>

            <a href="/#admission">Admission enquiry</a>

            <Link to="/login">Portal login</Link>

            <a href="/#contact">Contact details</a>
            {phoneHref && <a href={phoneHref}>Call {institutePhone}</a>}
            {emailHref && <a href={emailHref}>Email us</a>}

          </div>

        </div>

        <div className="container footer-bottom">

          <span>
            © {new Date().getFullYear()} D.T.S Classes.
            All rights reserved.
          </span>

          <span>
            Learn · Grow · Succeed
          </span>

        </div>

      </footer>

    </div>
  );
}