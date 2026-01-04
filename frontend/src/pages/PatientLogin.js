import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PatientLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleLogin() {
    const users = JSON.parse(localStorage.getItem("patients") || "[]");

    const found = users.find(
      (u) => u.email === email && u.password === password
    );

    if (!found) return setError("Incorrect email or password");

    localStorage.setItem("patient", JSON.stringify(found));
    navigate("/home");
  }

  return (
    <>
      <style>{`
        body {
          margin: 0;
          background: url('https://images.unsplash.com/photo-1584433144859-1fc3ab64a957')
            center/cover no-repeat fixed;
          font-family: 'Poppins', sans-serif;
        }

        .login-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
        }

        .login-card {
          width: 480px;
          padding: 40px 35px;
          background: rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(22px);
          border-radius: 28px;
          box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
          text-align: center;
          color: white;
        }

        .clinic-title {
          font-size: 38px;
          font-weight: 800;
          margin-bottom: 25px;
          color: #ffffff;
          text-shadow: 0 5px 18px rgba(0, 0, 0, 0.5);
        }

        .input-field {
          width: 100%;
          padding: 16px;
          margin-top: 18px;
          border-radius: 14px;
          border: none;
          font-size: 17px;
          background: rgba(255,255,255,0.9);
          color: #222;
        }

        .login-btn {
          width: 100%;
          padding: 16px;
          margin-top: 25px;
          font-size: 19px;
          font-weight: 700;
          border: none;
          border-radius: 14px;
          background: linear-gradient(135deg, #6f2ff5, #d66aff);
          color: white;
          cursor: pointer;
          transition: 0.3s;
        }

        .login-btn:hover {
          transform: scale(1.03);
          box-shadow: 0 6px 16px rgba(0,0,0,0.2);
        }

        .error-box {
          margin-top: 18px;
          padding: 12px;
          border-radius: 12px;
          background: rgba(255, 0, 0, 0.35);
          font-size: 15px;
        }

        .signup-link {
          margin-top: 18px;
          font-size: 16px;
          cursor: pointer;
          color: #ffe6ff;
          font-weight: 600;
          text-decoration: underline;
        }

        .signup-link:hover {
          opacity: 0.9;
        }
      `}</style>

      <div className="login-wrapper">
        <div className="login-card">
          <div className="clinic-title">✨ AllCare Clinic Login</div>

          <input
            className="input-field"
            placeholder="Enter Your Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="input-field"
            type="password"
            placeholder="Enter Your Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="login-btn" onClick={handleLogin}>
            Login
          </button>

          {error && <div className="error-box">{error}</div>}

          <div className="signup-link" onClick={() => navigate("/signup")}>
            New user? Create an Account
          </div>
        </div>
      </div>
    </>
  );
}
