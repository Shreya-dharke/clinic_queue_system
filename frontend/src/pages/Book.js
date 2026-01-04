import { useState } from "react";
import AppointmentForm from "../components/AppointmentForm";
import "../layout.css";

export default function Book() {
  const [appointment, setAppointment] = useState(null);

  return (
    <>
      <style>{`
        body {
          background: #fff7f3; /* soft white-peach */
        }

        .book-wrapper {
          max-width: 1080px;
          margin: 40px auto;
          padding: 20px;
          font-family: 'Poppins', sans-serif;
        }

        .book-title {
          font-size: 34px;
          font-weight: 800;
          text-align: center;
          color: #3b2e2f;
          margin-bottom: 30px;
        }

        /* CARD */
        .book-card {
          background: white;
          border-radius: 24px;
          padding: 30px;
          box-shadow: 0 12px 38px rgba(255, 175, 139, 0.22);
          border: 1px solid rgba(255, 203, 160, 0.45);
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 28px;
        }

        /* IMAGE SIDE */
        .hero-image-box {
          border-radius: 22px;
          overflow: hidden;
          border: 1px solid rgba(255, 170, 130, 0.35);
          box-shadow: 0 10px 22px rgba(255, 158, 112, 0.25);
        }

        .hero-image {
          width: 100%;
          height: 380px;
          object-fit: cover;
          object-position: center;
        }

        /* CONFIRMATION BOX */
        .confirmation-box {
          margin-top: 28px;
          background: linear-gradient(
            135deg,
            #ffefe6 0%,
            #ffe4d1 40%,
            #ffd1b0 100%
          );
          border-left: 8px solid #e69b64; /* gold-peach */
          border-radius: 14px;
          padding: 22px;
          color: #4a2e1f;
          text-align: center;
          font-weight: 600;
          box-shadow: 0 10px 26px rgba(255, 158, 112, 0.35);
          animation: fadeIn 0.45s ease;
        }

        .confirmation-title {
          font-size: 24px;
          font-weight: 800;
        }

        .confirmation-token {
          font-size: 58px;
          font-weight: 900;
          margin: 10px 0 6px;
          color: #e38d54;
          text-shadow: 0 0 10px rgba(255, 164, 112, 0.5);
        }

        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media(max-width: 900px) {
          .book-card {
            grid-template-columns: 1fr;
          }
          .hero-image {
            height: 260px;
          }
        }
      `}</style>

      <div className="book-wrapper">
        <div className="book-title">Book Your Appointment</div>

        <div className="book-card">
          {/* LEFT → FORM */}
          <div>
            <AppointmentForm onCreated={(a) => setAppointment(a)} />
          </div>

          {/* RIGHT → DOCTOR IMAGE */}
          <div className="hero-image-box">
            <img
              className="hero-image"
              src="https://img.freepik.com/free-photo/portrait-medical-team-standing-hospital-corridor_23-2149557099.jpg"
              alt="Doctors Team"
            />
          </div>
        </div>

        {/* TOKEN CONFIRMATION */}
        {appointment && (
          <div className="confirmation-box">
            <div className="confirmation-title">Appointment Confirmed!</div>
            <p>Your Token Number</p>
            <div className="confirmation-token">{appointment.token}</div>
            <p>You will receive updates & notifications shortly.</p>
          </div>
        )}
      </div>
    </>
  );
}
