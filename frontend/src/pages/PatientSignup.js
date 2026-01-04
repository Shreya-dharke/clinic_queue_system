import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function PatientSignup() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSignup(e) {
    e.preventDefault();
    setError("");

    let users = JSON.parse(localStorage.getItem("patients") || "[]");

    // Check if email exists
    if (users.some((u) => u.email === email)) {
      return setError("Email already exists!");
    }

    users.push({ name, email, phone, password });
    localStorage.setItem("patients", JSON.stringify(users));

    navigate("/login");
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

        .signup-wrapper {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
          padding: 20px;
        }

        .signup-card {
          width: 480px;
          padding: 40px 35px;
          background: rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(22px);
          border-radius: 28px;
          box-shadow: 0 12px 40px rgba(0,0,0,0.35);
          color: white;
          text-align: center;
        }

        .clinic-title {
          font-size: 38px;
          font-weight: 800;
          margin-bottom: 10px;
          text-shadow: 0 5px 18px rgba(0,0,0,0.6);
        }

        .subtitle {
          font-size: 18px;
          margin-bottom: 25px;
          opacity: 0.9;
        }

        .input-field {
          width: 100%;
          padding: 16px;
          font-size: 17px;
          margin-top: 16px;
          border: none;
          border-radius: 14px;
          background: rgba(255,255,255,0.9);
          color: #333;
        }

        .signup-btn {
          width: 100%;
          padding: 16px;
          margin-top: 25px;
          border: none;
          border-radius: 14px;
          font-size: 19px;
          font-weight: 700;
          background: linear-gradient(135deg, #6f2ff5, #d66aff);
          color: white;
          cursor: pointer;
          transition: 0.3s;
        }

        .signup-btn:hover {
          transform: scale(1.03);
          box-shadow: 0 6px 16px rgba(0,0,0,0.25);
        }

        .error-box {
          background: rgba(255, 0, 0, 0.35);
          padding: 12px;
          border-radius: 14px;
          margin-bottom: 12px;
          font-size: 15px;
        }

        .login-link {
          margin-top: 18px;
          color: #ffe6ff;
          cursor: pointer;
          font-size: 16px;
          text-decoration: underline;
          font-weight: 600;
        }

        .login-link:hover {
          opacity: 0.9;
        }
      `}</style>

      <div className="signup-wrapper">
        <div className="signup-card">
          <div className="clinic-title">✨ AllCare Clinic</div>
          <div className="subtitle">Create Your Account</div>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleSignup}>
            <input
              className="input-field"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <input
              className="input-field"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              className="input-field"
              placeholder="Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <input
              className="input-field"
              type="password"
              placeholder="Create Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button className="signup-btn">Sign Up</button>
          </form>

          <div className="login-link" onClick={() => navigate("/login")}>
            Already have an account? Login
          </div>
        </div>
      </div>
    </>
  );
}
