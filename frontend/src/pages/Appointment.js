// src/pages/Appointment.js
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import AppointmentForm from "../components/AppointmentForm";

export default function Appointment() {
  const navigate = useNavigate();

  const [token, setToken] = useState(null);
  const [department, setDepartment] = useState(null);
  const [msg, setMsg] = useState("");
  const [loggedEmail, setLoggedEmail] = useState("");
  const [name, setName] = useState("");

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("patient"));
    if (!saved) navigate("/login");
    else {
      setLoggedEmail(saved.email);
      setName(saved.name);
    }
  }, [navigate]);

  function handleCreated(data) {
    setToken(data.token);
    setDepartment(data.department);
    setMsg(
      `Your appointment has been successfully booked.\nA confirmation email has been sent to ${data.email}.`
    );
  }

  return (
    <>
      <style>{`
        body {
          background:#fff9f4;
          font-family:'Poppins', sans-serif;
          margin:0;
        }
        .wrapper {
          max-width:1100px;
          margin:50px auto;
          padding:20px;
        }
        .title {
          text-align:center;
          font-size:38px;
          font-weight:800;
          color:#5a3b2e;
          margin-bottom:35px;
        }
        .left-title {
          font-size:22px;
          font-weight:700;
          margin-bottom:10px;
          color:#5a3b2e;
        }
        .divider {
          height:2px;
          background:rgba(255,180,130,0.45);
          margin:10px 0 22px;
          border-radius:4px;
        }
        /* GRID */
        .main-grid {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:30px;
          background:white;
          padding:40px;
          border-radius:26px;
          border:1px solid rgba(255,180,130,0.45);
          box-shadow:0 10px 40px rgba(255,170,120,0.25);
        }
        @media(max-width:900px) {
          .main-grid {
            grid-template-columns:1fr;
            padding:25px;
          }
        }

        .input {
          width:100%;
          padding:15px;
          border-radius:12px;
          border:1px solid #e7c8ad;
          background:#fff7ef;
          font-size:16px;
          color:#4a3124;
          margin-bottom:15px;
        }

        .queue-btn {
          width:100%;
          padding:14px;
          border-radius:12px;
          background:#e7a26a;
          color:white;
          border:none;
          font-size:18px;
          font-weight:700;
          cursor:pointer;
          margin-top:18px;
          box-shadow:0 8px 22px rgba(230,140,90,0.35);
        }
        .queue-btn:hover { background:#cf8954; }

        .info-box {
          background:#fff4ea;
          border-radius:18px;
          padding:24px;
          border:1px solid rgba(255,190,145,0.6);
        }
        .info-title {
          font-size:22px;
          font-weight:700;
          color:#593d2d;
          margin-bottom:15px;
        }
        .info-item {
          margin-bottom:14px;
          font-size:15px;
          color:#5e4a3c;
          line-height:1.5;
        }
        .info-item b { color:#d47a35; }

        .msg {
          margin-top:16px;
          background:#fff1e3;
          padding:14px;
          border-left:6px solid #d78c52;
          border-radius:12px;
          color:#5f4030;
          font-weight:600;
          white-space:pre-line;
        }

        .token-box {
          margin-top:22px;
          font-size:30px;
          font-weight:800;
          color:#c46c2e;
          text-align:center;
        }
      `}</style>

      <div className="wrapper">
        <div className="title">Book Your Appointment</div>

        <div className="main-grid">
          {/* LEFT SIDE */}
          <div>
            <div className="left-title">Your Details</div>
            <div className="divider" />

            <input className="input" value={name} disabled />
            <input className="input" value={loggedEmail} disabled />

            <AppointmentForm
              onCreated={handleCreated}
              preset={{ name, email: loggedEmail }}
            />

            <button className="queue-btn" onClick={() => navigate("/queueview")}>
              View Queue
            </button>

            {msg && <div className="msg">{msg}</div>}

            {token && (
              <>
                <div className="token-box">Your Token: {token}</div>
                <button
                  className="queue-btn"
                  onClick={() =>
                    navigate(`/queueview?department=${department}&token=${token}`)
                  }
                >
                  View My Turn
                </button>
              </>
            )}
          </div>

          {/* RIGHT SIDE */}
          <div className="info-box">
            <div className="info-title">Before You Visit</div>

            <div className="info-item">
              <b>⏱ Clinic Timings</b><br />
              Mon–Sat: 9 AM – 8 PM<br />
              Sunday: 10 AM – 2 PM
            </div>

            <div className="info-item">
              <b>🏥 Departments Available</b><br />
              • General Medicine<br />
              • Dental Care<br />
              • Eye Care<br />
              • Dermatology
            </div>

            <div className="info-item">
              <b>📄 Required Documents</b><br />
              • Aadhar Card / ID Proof<br />
              • Previous Medical Records<br />
              • Insurance (optional)
            </div>

            <div className="info-item">
              <b>📢 Important Notice</b><br />
              You will receive an email when your turn is near. 
            </div>

            <div className="info-item">
              <b>🔔 Token Rules</b><br />
              • Department-wise tokens<br />
              • Missed tokens may be delayed
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
