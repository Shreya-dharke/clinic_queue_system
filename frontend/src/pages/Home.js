// src/pages/Home.js
import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  function handleLogout() {
    localStorage.removeItem("patient");
    navigate("/login");
  }

  return (
    <>
      <style>{`
        body {
          margin: 0;
          font-family: 'Poppins', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          background: #FFF8EF;
        }

        /* COLORS (Peach & Gold theme) */
        :root {
          --bg: #FFF8EF;
          --card: #FFFFFF;
          --accent: #E9A63A;
          --accent-soft: #F8D9A0;
          --accent-soft-2: #FCE6C7;
          --text-main: #3B2A1F;
          --text-muted: #7A6A5C;
          --border: #F2E2CC;
        }

        /* HEADER */
        .header {
          background: #FFFFFF;
          padding: 16px 48px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid var(--border);
          box-shadow: 0 4px 20px rgba(0,0,0,0.04);
        }

        .header-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .header-badge {
          width: 52px;
          height: 52px;
          border-radius: 18px;
          background: radial-gradient(circle at 30% 20%, #FFEFD0, #F3B35E);
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 800;
          color: #4B3523;
          font-size: 20px;
          box-shadow: 0 8px 18px rgba(227, 158, 68, 0.45);
        }

        .header-text-main {
          font-size: 22px;
          font-weight: 800;
          color: var(--text-main);
          letter-spacing: 0.3px;
        }

        .header-text-sub {
          font-size: 12px;
          color: var(--text-muted);
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .nav-links a {
          text-decoration: none;
          color: var(--text-main);
          font-weight: 600;
          font-size: 14px;
        }

        .nav-links a:hover {
          text-decoration: underline;
        }

        .logout-btn {
          padding: 8px 16px;
          border-radius: 999px;
          border: none;
          background: #E15A4F;
          color: white;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }

        /* HERO */
        .hero {
          display: grid;
          grid-template-columns: minmax(0, 1.2fr) minmax(320px, 1fr);
          gap: 40px;
          padding: 32px 60px 10px;
        }

        .hero-left {
          display: flex;
          flex-direction: column;
          justify-content: center;
          gap: 16px;
        }

        .hero-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 999px;
          font-size: 12px;
          background: var(--accent-soft-2);
          color: var(--text-main);
          font-weight: 600;
        }

        .hero-title {
          font-size: 34px;
          line-height: 1.25;
          color: var(--text-main);
          font-weight: 800;
        }

        .hero-highlight {
          color: var(--accent);
        }

        .hero-sub {
          font-size: 15px;
          color: var(--text-muted);
          max-width: 520px;
        }

        .hero-cta-row {
          display: flex;
          gap: 12px;
          margin-top: 8px;
          flex-wrap: wrap;
        }

        .hero-btn-primary {
          border-radius: 999px;
          border: none;
          padding: 10px 20px;
          background: linear-gradient(135deg, #F0B45C, #E47C3E);
          color: white;
          font-weight: 700;
          font-size: 14px;
          cursor: pointer;
          box-shadow: 0 8px 20px rgba(222, 145, 60, 0.5);
        }

        .hero-btn-ghost {
          border-radius: 999px;
          padding: 9px 18px;
          border: 1px solid var(--border);
          background: rgba(255, 255, 255, 0.8);
          color: var(--text-main);
          font-weight: 600;
          font-size: 13px;
          cursor: pointer;
        }

        .hero-stats {
          display: flex;
          gap: 18px;
          margin-top: 14px;
          flex-wrap: wrap;
        }

        .hero-stat {
          min-width: 100px;
        }

        .hero-stat-num {
          font-size: 20px;
          font-weight: 800;
          color: var(--text-main);
        }

        .hero-stat-label {
          font-size: 11px;
          color: var(--text-muted);
        }

       .hero-right {
  background: #fff;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 14px 35px rgba(0,0,0,0.12);
  border: 1px solid rgba(255,255,255,0.7);
  height: 380px;    /* Increased height */
  display: flex;
  flex-direction: column;
}

.hero-image {
  width: 100%;
  height: 320px;    /* Much bigger hero image */
  object-fit: cover;
  object-position: center top;  /* Focus on the doctors' faces */
}


        .hero-card-bottom {
          padding: 14px 18px 16px;
          background: linear-gradient(180deg, #FFFFFF, #FFF2DE);
        }

        .hero-bottom-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 2px;
        }

        .hero-bottom-sub {
          font-size: 12px;
          color: var(--text-muted);
        }

        /* SECTIONS */
        .section {
          padding: 26px 60px;
        }

        .section-title {
          text-align: center;
          font-size: 24px;
          font-weight: 800;
          color: var(--text-main);
          margin-bottom: 8px;
        }

        .section-sub {
          text-align: center;
          font-size: 13px;
          color: var(--text-muted);
          margin-bottom: 22px;
        }

        .about-card {
          max-width: 900px;
          margin: 0 auto;
          background: #FFFFFF;
          border-radius: 18px;
          padding: 22px 24px;
          border: 1px solid var(--border);
          box-shadow: 0 10px 24px rgba(0,0,0,0.06);
          font-size: 14px;
          line-height: 1.7;
          color: var(--text-muted);
        }

        .about-card strong {
          color: var(--text-main);
        }

        /* WHY CHOOSE US */
        .why-grid {
          max-width: 1000px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 16px;
        }

        .why-card {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 16px 18px;
          border: 1px solid var(--border);
        }

        .why-icon {
          width: 36px;
          height: 36px;
          border-radius: 12px;
          background: #FFF1DD;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 18px;
          margin-bottom: 8px;
        }

        .why-title {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 4px;
        }

        .why-text {
          font-size: 12px;
          color: var(--text-muted);
        }

        /* SERVICES */
        .services-grid {
          max-width: 1000px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
        }

        .service-card {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 16px 18px;
          border: 1px solid var(--border);
        }

        .service-name {
          font-size: 14px;
          font-weight: 700;
          color: var(--text-main);
          margin-bottom: 6px;
        }

        .service-text {
          font-size: 12px;
          color: var(--text-muted);
        }

        /* DOCTORS */
        .doctors-grid {
          max-width: 1000px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
          gap: 18px;
        }

        .doctor-card {
          background: #FFFFFF;
          border-radius: 16px;
          border: 1px solid var(--border);
          overflow: hidden;
          box-shadow: 0 10px 24px rgba(0,0,0,0.07);
        }

        .doctor-photo {
          width: 100%;
          height: 190px;
          object-fit: cover;
        }

        .doctor-body {
          padding: 12px 14px 14px;
        }

        .doctor-name {
          font-size: 15px;
          font-weight: 700;
          color: var(--text-main);
        }

        .doctor-role {
          font-size: 12px;
          color: var(--text-muted);
          margin-bottom: 4px;
        }

        .doctor-cert {
          font-size: 11px;
          color: #8B6C3B;
        }

        /* ACCREDITATION */
        .accredit-strip {
          max-width: 1000px;
          margin: 0 auto;
          background: #FFF1DD;
          border-radius: 18px;
          padding: 14px 18px;
          border: 1px solid #F2D1A1;
          display: flex;
          flex-wrap: wrap;
          justify-content: space-between;
          gap: 10px;
          font-size: 12px;
          color: var(--text-main);
        }

        .accredit-left strong {
          font-size: 13px;
        }

        .accredit-tags {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }

        .accredit-tag {
          padding: 4px 10px;
          border-radius: 999px;
          background: #FFFFFF;
          border: 1px solid #F5D5A5;
          font-size: 11px;
        }

        /* CONTACT */
        .contact-grid {
          max-width: 1000px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: 1.4fr 1fr;
          gap: 18px;
        }

        .contact-card {
          background: #FFFFFF;
          border-radius: 16px;
          padding: 18px 20px;
          border: 1px solid var(--border);
        }

        .contact-label {
          font-size: 12px;
          color: var(--text-muted);
        }

        .contact-value {
          font-size: 14px;
          color: var(--text-main);
          font-weight: 600;
        }

        .contact-list {
          margin-top: 10px;
          font-size: 13px;
          color: var(--text-muted);
        }

        /* FOOTER */
        .footer {
          text-align: center;
          padding: 16px;
          font-size: 12px;
          color: var(--text-muted);
          border-top: 1px solid var(--border);
          background: #FFF4E3;
          margin-top: 28px;
        }

        @media (max-width: 900px) {
          .header {
            padding: 12px 18px;
          }
          .hero {
            grid-template-columns: 1fr;
            padding: 24px 18px 6px;
          }
          .section {
            padding: 22px 18px;
          }
        }
      `}</style>

      {/* HEADER */}
      <div className="header">
        <div className="header-left">
          <div className="header-badge">AC</div>
          <div>
            <div className="header-text-main">AllCare Multi-Specialty Clinic</div>
            <div className="header-text-sub">
              OPD · Diagnostics · Day-Care — Under One Roof
            </div>
          </div>
        </div>

        <div className="nav-links">
          <Link to="/home">Home</Link>
          <Link to="/appointment">Appointment</Link>
          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* HERO */}
      <div className="hero">
        <div className="hero-left">
          <div className="hero-pill">Trusted Neighborhood Clinic</div>
          <div className="hero-title">
            Personalized care with a{" "}
            <span className="hero-highlight">specialist team</span> you can trust.
          </div>
          <div className="hero-sub">
            AllCare brings together experienced consultants, compassionate nurses,
            and modern equipment to give your family safe, ethical, and timely
            treatment — without the chaos of a big hospital.
          </div>

          <div className="hero-cta-row">
            <button
              className="hero-btn-primary"
              onClick={() => navigate("/appointment")}
            >
              Book Appointment
            </button>
            <button
              className="hero-btn-ghost"
              onClick={() => {
                const about = document.getElementById("about-section");
                about && about.scrollIntoView({ behavior: "smooth" });
              }}
            >
              View Clinic Details
            </button>
          </div>

          <div className="hero-stats">
            <div className="hero-stat">
              <div className="hero-stat-num">10+</div>
              <div className="hero-stat-label">Years of Care</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-num">4</div>
              <div className="hero-stat-label">Specialty Departments</div>
            </div>
            <div className="hero-stat">
              <div className="hero-stat-num">25,000+</div>
              <div className="hero-stat-label">Patients Served</div>
            </div>
          </div>
        </div>

        <div className="hero-right">
          <img
            className="hero-image"
            alt="Doctor team in hospital"
            src="https://img.freepik.com/premium-photo/group-indian-doctors-standing-with-hands-folded_1029679-7456.jpg?w=2000"
          />
          <div className="hero-card-bottom">
            <div className="hero-bottom-title">
              A coordinated team — physicians, dentists, eye & skin specialists
            </div>
            <div className="hero-bottom-sub">
              All departments share records securely, so you don’t repeat tests
              or history at every visit.
            </div>
          </div>
        </div>
      </div>

      {/* ABOUT */}
      <div id="about-section" className="section">
        <div className="section-title">About AllCare Clinic</div>
        <div className="section-sub">
          A modern, neighborhood clinic designed around your comfort and time.
        </div>

        <div className="about-card">
          <strong>AllCare Multi-Specialty Clinic</strong> offers focused
          outpatient care and consultations in a calm, clean, and friendly
          environment. From general health issues to dental, eye, and skin
          concerns, our team works together to provide accurate diagnosis and
          clear treatment plans.  
          <br />
          <br />
          We follow strict infection-control protocols, transparent pricing,
          and appointment-based scheduling so you spend less time waiting and
          more time being heard.
        </div>
      </div>

      {/* WHY CHOOSE US */}
      <div className="section">
        <div className="section-title">Why Families Choose Us</div>
        <div className="section-sub">
          Thoughtfully designed like a small hospital — but with the warmth of a family clinic.
        </div>

        <div className="why-grid">
          <div className="why-card">
            <div className="why-icon">🩺</div>
            <div className="why-title">Experienced Consultants</div>
            <div className="why-text">
              Senior doctors with years of hospital and clinic experience,
              focused on evidence-based care and clear explanations.
            </div>
          </div>

          <div className="why-card">
            <div className="why-icon">⏱</div>
            <div className="why-title">Token-Based Queue</div>
            <div className="why-text">
              Digital token system with live queue updates helps you plan your
              visit and reduces waiting room crowding.
            </div>
          </div>

          <div className="why-card">
            <div className="why-icon">🧪</div>
            <div className="why-title">On-Site Diagnostics</div>
            <div className="why-text">
              Basic blood tests, ECG, and eye & skin assessments under one
              roof — minimizing back-and-forth between labs.
            </div>
          </div>

          <div className="why-card">
            <div className="why-icon">🤝</div>
            <div className="why-title">Follow-Up Support</div>
            <div className="why-text">
              Clear discharge advice, digital prescriptions, and reminders for
              follow-up visits where needed.
            </div>
          </div>
        </div>
      </div>

      {/* SERVICES */}
      <div className="section">
        <div className="section-title">Departments & Services</div>
        <div className="section-sub">
          Focused specialties with coordinated care.
        </div>

        <div className="services-grid">
          <div className="service-card">
            <div className="service-name">General Medicine</div>
            <div className="service-text">
              Fever, infections, lifestyle diseases, blood pressure, diabetes,
              routine check-ups, and preventive health counseling.
            </div>
          </div>
          <div className="service-card">
            <div className="service-name">Dental Care</div>
            <div className="service-text">
              Scaling, fillings, root canals, extractions, cosmetic dentistry,
              and routine dental hygiene for adults and children.
            </div>
          </div>
          <div className="service-card">
            <div className="service-name">Eye Care</div>
            <div className="service-text">
              Vision testing, prescription updates, red-eye, allergy, dry eye
              management, and post-surgery follow-ups.
            </div>
          </div>
          <div className="service-card">
            <div className="service-name">Skin & Hair</div>
            <div className="service-text">
              Acne, allergies, eczema, pigmentation, hair fall evaluation,
              and personalized skin-care regimens.
            </div>
          </div>
        </div>
      </div>

      {/* DOCTORS */}
      <div className="section">
        <div className="section-title">Our Consultant Team</div>
        <div className="section-sub">
          Qualified, approachable, and committed to ethical practice.
        </div>

        <div className="doctors-grid">
          <div className="doctor-card">
            <img
              className="doctor-photo"
              alt="General Physician"
              src="https://img.freepik.com/premium-photo/portrait-indian-doctor-indian-doctor-smiling_890100-1265.jpg"
            />
            <div className="doctor-body">
              <div className="doctor-name">Dr. Rohan Patel</div>
              <div className="doctor-role">MBBS, MD — General Physician</div>
              <div className="doctor-cert">
                Internal Medicine · Lifestyle disease management · Family medicine
              </div>
            </div>
          </div>

          <div className="doctor-card">
            <img
              className="doctor-photo"
              alt="Dental Surgeon"
              src="https://t4.ftcdn.net/jpg/03/20/74/45/360_F_320744517_TaGkT7aRlqqWdfGUuzRKDABtFEoN5CiO.jpg"
            />
            <div className="doctor-body">
              <div className="doctor-name">Dr. Neha Sharma</div>
              <div className="doctor-role">BDS, MDS — Dental Surgeon</div>
              <div className="doctor-cert">
                Restorative dentistry · Root canal therapy · Preventive dental care
              </div>
            </div>
          </div>

          <div className="doctor-card">
            <img
              className="doctor-photo"
              alt="Eye Specialist"
              src="https://img.freepik.com/premium-photo/mature-indian-male-doctor-white-background_856987-1143.jpg"
            />
            <div className="doctor-body">
              <div className="doctor-name">Dr. Vikram Rao</div>
              <div className="doctor-role">MS — Eye Specialist</div>
              <div className="doctor-cert">
                Comprehensive eye exams · Glaucoma screening · Post-surgery care
              </div>
            </div>
          </div>

          <div className="doctor-card">
            <img
              className="doctor-photo"
              alt="Dermatologist"
              src="https://thumbs.dreamstime.com/b/indian-male-doctor-25181027.jpg"
            />
            <div className="doctor-body">
              <div className="doctor-name">Dr. Ishita Roy</div>
              <div className="doctor-role">MD — Dermatologist</div>
              <div className="doctor-cert">
                Clinical dermatology · Acne & allergy care · Hair & scalp disorders
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ACCREDITATION / HIGHLIGHTS */}
      <div className="section">
        <div className="accredit-strip">
          <div className="accredit-left">
            <strong>Clinic Highlights</strong>
            <div>Digitized queue · Digital prescriptions · Sterile procedure rooms</div>
          </div>
          <div className="accredit-tags">
            <div className="accredit-tag">Standard Treatment Protocols</div>
            <div className="accredit-tag">Single-Use Disposables</div>
            <div className="accredit-tag">Family-Friendly Waiting Area</div>
          </div>
        </div>
      </div>

      {/* CONTACT */}
      <div className="section">
        <div className="section-title">Visit & Contact</div>
        <div className="section-sub">
          Plan your visit or reach out with any questions.
        </div>

        <div className="contact-grid">
          <div className="contact-card">
            <div className="contact-label">Clinic Address</div>
            <div className="contact-value">
              AllCare Multi-Specialty Clinic
            </div>
            <div className="contact-list">
              12, Harmony Avenue, Near City Park<br />
              Main Road, Your City — 000000<br />
              Landmark: Opposite Community Hall
            </div>

            <div style={{ marginTop: 14 }}>
              <div className="contact-label">Contact</div>
              <div className="contact-list">
                Phone: +91-98765-43210<br />
                Email: support@allcareclinic.com
              </div>
            </div>
          </div>

          <div className="contact-card">
            <div className="contact-label">Timings</div>
            <div className="contact-list">
              <strong>General OPD:</strong> 9:00 AM – 1:00 PM, 5:00 PM – 9:00 PM<br />
              <strong>Sunday:</strong> 10:00 AM – 1:00 PM (Limited Slots)<br />
              <br />
              <strong>Note:</strong> Emergency cases are given priority. Please
              use the token system for smooth flow.
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="footer">
        © 2025 AllCare Multi-Specialty Clinic — This brochure-style site is for
        demonstration and information purposes.
      </div>
    </>
  );
}
