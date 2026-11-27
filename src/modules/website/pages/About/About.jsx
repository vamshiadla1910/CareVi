import React from "react";
import { Link } from "react-router-dom";
import {
  HeartPulse, Eye, ShieldCheck, Award, Clock, Stethoscope,
  ArrowRight, CheckCircle2, Phone, BadgeCheck, Users, Home,
  ClipboardCheck, Heart, Activity, Bandage, Siren, Target, Sparkles
} from "lucide-react";
import "./About.css";

const PILLARS = [
  { img: "/assets/images/about-empathy.jpg", icon: <HeartPulse size={22} />, title: "Empathy & Dignity", desc: "We treat every patient with the profound respect, compassion, and dignity we would desire for our own parents and children." },
  { img: "/assets/images/about-clinical.jpg", icon: <ShieldCheck size={22} />, title: "Clinical Integrity", desc: "We follow stringent clinical guidelines, aseptic procedures, and complete doctor synchronization to ensure patient safety." },
  { img: "/assets/images/about-excellence.jpg", icon: <Award size={22} />, title: "Continuous Excellence", desc: "Our nursing teams participate in mandatory ongoing clinical simulations, infection control reviews, and BLS renewals." },
  { img: "/assets/images/about-reliability.jpg", icon: <Clock size={22} />, title: "Unfailing Reliability", desc: "Punctual shift adherence, rapid emergency dispatch, and dependable backup coverage provide total peace of mind for families." },
];

const STATS = [
  { icon: <Users size={22} />, value: "500+", label: "Certified Nurses" },
  { icon: <Home size={22} />, value: "12,000+", label: "Families Served" },
  { icon: <BadgeCheck size={22} />, value: "4.9 / 5", label: "Patient Rating" },
  { icon: <Clock size={22} />, value: "24 / 7", label: "Care Available" },
];

export default function About() {
  return (
    <div className="about-page">

      {/* ===== HERO - TABLET SHAPE ===== */}
      <section className="about-hero">
        <div className="container about-hero-grid">
          <div className="about-hero-left">
            <span className="about-badge"><Stethoscope size={15} /> ABOUT CAREPULSE</span>
            <h1>Pioneering Compassionate, Professional <span className="grad-text">Nursing Excellence</span></h1>
            <p>Founded by clinical healthcare veterans, CarePulse Nursing Consultancy delivers comprehensive in-home nursing care, ICU step-down interventions, and institutional nursing staffing across premier healthcare ecosystems.</p>
            <div className="about-hero-btns">
              <Link to="/services" className="btn-grad">Explore Our Services <ArrowRight size={17} /></Link>
              <Link to="/contact" className="btn-outline">Talk To Our Team</Link>
            </div>
            <div className="about-hero-mini">
              <span><CheckCircle2 size={17} /> Certified Nurses</span>
              <span><CheckCircle2 size={17} /> Doctor-Aligned Care</span>
              <span><CheckCircle2 size={17} /> 24/7 Support</span>
            </div>
          </div>

          <div className="about-hero-right">
            <div className="about-tablet-wrap">
              <div className="about-tablet-shape">
                <span className="about-tablet-line-v"></span>
                <span className="about-tablet-line-h"></span>
                <span className="about-tablet-midline"></span>
                <span className="about-med about-med-1"><i></i></span>
                <span className="about-med about-med-2 blue"><i></i></span>
                <span className="about-med about-med-3"><i></i></span>
                <span className="about-med about-med-4 blue"><i></i></span>
                <span className="about-med about-med-5"><i></i></span>
                <span className="about-med about-med-6 blue"><i></i></span>
                <div className="about-tablet-center">
                  <div className="about-tablet-logo"><HeartPulse size={38} /><span>CarePulse</span></div>
                </div>
              </div>
              <div className="about-orbit-item about-orbit-1"><span className="about-orbit-line"></span><span className="about-orbit-dot"><ClipboardCheck size={22} /></span><span className="about-orbit-label">Assessment</span></div>
              <div className="about-orbit-item about-orbit-2"><span className="about-orbit-line"></span><span className="about-orbit-dot"><Home size={22} /></span><span className="about-orbit-label">Home Care</span></div>
              <div className="about-orbit-item about-orbit-3"><span className="about-orbit-line"></span><span className="about-orbit-dot"><Activity size={22} /></span><span className="about-orbit-label">ICU Care</span></div>
              <div className="about-orbit-item about-orbit-4"><span className="about-orbit-line"></span><span className="about-orbit-dot"><Heart size={22} /></span><span className="about-orbit-label">Elderly Care</span></div>
              <div className="about-orbit-item about-orbit-5"><span className="about-orbit-line"></span><span className="about-orbit-dot"><Bandage size={22} /></span><span className="about-orbit-label">Wound Care</span></div>
              <div className="about-orbit-item about-orbit-6"><span className="about-orbit-line"></span><span className="about-orbit-dot"><Siren size={22} /></span><span className="about-orbit-label">24/7 Support</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== STATS ===== */}
      <section className="about-stats-wrap">
        <div className="container">
          <div className="about-stats">
            {STATS.map((s, i) => (
              <div className="about-stat" key={i}><div className="about-stat-icon">{s.icon}</div><div><strong>{s.value}</strong><span>{s.label}</span></div></div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== MISSION + VISION - NO IMAGES - ANIMATED CARDS ===== */}
      <section className="about-mv">
        <div className="container">
          <div className="about-head-center"><span className="about-badge">OUR PURPOSE</span><h2>Driven By <span className="grad-text">Purpose & Vision</span></h2><p>Every nurse, every visit, every decision starts from one promise — care like family.</p></div>
          <div className="about-mv-grid">

            {/* MISSION CARD */}
            <article className="about-mv-card mv-mission">
              <span className="mv-shine"></span>
              <span className="mv-glow"></span>
              <div className="mv-top">
                <div className="mv-icon mission"><Target size={30} /></div>
                <span className="mv-tag">OUR MISSION</span>
              </div>
              <h3>Our Mission</h3>
              <p>To provide certified, patient-centric, and medically rigorous nursing care within the safe comfort of home, empowering individuals to heal faster and live with dignity, comfort, and independence.</p>
              <ul>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> Certified & background-verified nurses</li>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> Personalised care plan for every patient</li>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> Doctor-aligned protocols, 24/7 monitoring</li>
              </ul>
              <div className="mv-bottom"><span><Sparkles size={16} /> Care Like Family</span><span className="mv-arrow">→</span></div>
            </article>

            {/* VISION CARD */}
            <article className="about-mv-card mv-vision">
              <span className="mv-shine"></span>
              <span className="mv-glow"></span>
              <div className="mv-top">
                <div className="mv-icon vision"><Eye size={30} /></div>
                <span className="mv-tag">OUR VISION</span>
              </div>
              <h3>Our Vision</h3>
              <p>To be the most trusted, dependable, and clinically benchmarked nursing consultancy in the country, recognized for elevating healthcare standards and nurturing a community of world-class nursing professionals.</p>
              <ul>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> Most trusted nursing brand in India</li>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> Clinical excellence in every home</li>
                <li><span className="mv-check"><CheckCircle2 size={18} /></span> World-class nurses, human-first care</li>
              </ul>
              <div className="mv-bottom"><span><Sparkles size={16} /> Excellence In Every Home</span><span className="mv-arrow">→</span></div>
            </article>

          </div>
        </div>
      </section>

      {/* ===== CORE PILLARS ===== */}
      <section className="about-pillars">
        <div className="container">
          <div className="about-head-center"><span className="about-badge">CORE PILLARS</span><h2>The Values That Guide <span className="grad-text">Our Hands & Hearts</span></h2><p>At CarePulse, clinical competence is inseparable from sincere human empathy.</p></div>
          <div className="about-pillars-grid">
            {PILLARS.map((p, i) => (
              <article className="pillar-card" key={i} style={{ "--d": `${i * 0.1}s` }}>
                <div className="pillar-img"><img src={p.img} alt={p.title} /><span className="pillar-float-icon">{p.icon}</span></div>
                <div className="pillar-body"><h3>{p.title}</h3><p>{p.desc}</p></div>
                <span className="pillar-line" />
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CLINICAL RIGOR ===== */}
      <section className="about-rigor">
        <div className="container about-rigor-grid">
          <div className="about-rigor-left">
            <span className="about-badge">CLINICAL RIGOR</span>
            <h2>The Vital Importance of <span className="grad-text">Skilled Nursing</span></h2>
            <p>In acute recovery and chronic ailment management, untrained domestic care often overlooks early clinical red flags such as silent hypoxemia, wound dehiscence, micro-aspiration, or drug interactions.</p>
            <div className="rigor-list">
              <div><CheckCircle2 size={20} /><div><strong>Doctor-Aligned Medical Protocols:</strong><span> Our nurses strictly execute primary physician treatment orders, vital logs, and intravenous medication schedules.</span></div></div>
              <div><CheckCircle2 size={20} /><div><strong>Proactive Early Intervention:</strong><span> Trained eyes detect subtle physiological changes before they escalate into emergencies requiring ICU re-admission.</span></div></div>
              <div><CheckCircle2 size={20} /><div><strong>Sterile Technique & Infection Defense:</strong><span> Strict aseptic protocols for wound management, Foley catheterization, and tracheostomy care protect fragile immune systems.</span></div></div>
            </div>
          </div>
          <div className="about-rigor-right">
            <div className="rigor-img-wrap">
              <img src="/assets/images/about-clinical.jpg" alt="Skilled Nursing Care" />
              <div className="rigor-quote"><p>“Our commitment is simple: Every patient entrusted to our care receives the same uncompromising clinical vigilance and heartfelt warmth as our own family.”</p><strong>— CLINICAL GOVERNING BOARD, CAREPULSE</strong></div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="about-cta-wrap">
        <div className="container">
          <div className="about-cta-box">
            <div><span className="cta-mini-tag">START CARE TODAY</span><h2>Experience Care That Feels Like Family</h2><p>Book a free nursing assessment. Our care manager will call you within 30 minutes and create a personalised care plan.</p></div>
            <div className="about-cta-right"><Link to="/contact" className="btn-grad">Book Free Assessment <ArrowRight size={17} /></Link><a href="tel:+9102228549900" className="about-cta-phone"><Phone size={17} /> +91 (022) 2854-9900</a></div>
          </div>
        </div>
      </section>

    </div>
  );
}