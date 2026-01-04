import React from "react";
import { Link, useNavigate } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const patient = JSON.parse(localStorage.getItem("patient"));

  const logout = () => {
    localStorage.removeItem("patient");
    navigate("/login");
  };

  return (
    <>
      <style>{`
        .header {
          display:flex;
          justify-content:space-between;
          align-items:center;
          padding:18px 30px;
          background:#0D233A;
          color:white;
          box-shadow:0 4px 14px rgba(0,0,0,0.4);
          position:sticky;
          top:0;
          z-index:10;
        }
        .header-left {
          display:flex;
          align-items:center;
          gap:12px;
        }
        .logo {
          width:48px;
          filter:drop-shadow(0 3px 5px rgba(0,0,0,0.5));
        }
        .clinic-name {
          font-size:22px;
          font-weight:700;
        }
        .nav-links a {
          margin-left:20px;
          color:#94c9ff;
          font-weight:600;
          text-decoration:none;
          transition:0.2s;
        }
        .nav-links a:hover {
          color:white;
        }
        .logout-btn {
          background:#ff4d6d;
          padding:6px 14px;
          border-radius:8px;
          border:none;
          color:white;
          cursor:pointer;
          margin-left:20px;
          font-weight:600;
        }
      `}</style>

      <div className="header">
        <div className="header-left">
          <img
            className="logo"
            src="https://cdn-icons-png.flaticon.com/512/2966/2966481.png"
            alt=""
          />
          <div className="clinic-name">AllCare Clinic</div>
        </div>

        <div className="nav-links">
          <Link to="/home">Home</Link>
          <Link to="/appointment">Appointment</Link>
          <Link to="/track">Track Status</Link>

          {patient && (
            <button className="logout-btn" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </>
  );
}
