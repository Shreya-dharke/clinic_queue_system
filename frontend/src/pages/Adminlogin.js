import { useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminLogin() {
  const [key, setKey] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const SECRET_ADMIN_KEY = "CLINIC-ADMIN-123"; // Change this to your own key

  const checkKey = () => {
    if (key === SECRET_ADMIN_KEY) {
      localStorage.setItem("isAdmin", "true"); // Grant access
      navigate("/admin"); // Go to admin page
    } else {
      setError("Invalid Admin Key");
    }
  };

  return (
    <div className="admin-login-page">
      <h2>Admin Access</h2>

      <input
        type="password"
        className="admin-input"
        placeholder="Enter Admin Key"
        value={key}
        onChange={(e) => setKey(e.target.value)}
      />

      <button className="admin-btn" onClick={checkKey}>Login</button>

      {error && <p className="error-msg">{error}</p>}

      <style>{`
        .admin-login-page {
          background:#061a32; height:100vh; display:flex; flex-direction:column;
          justify-content:center; align-items:center; color:white; font-family:'Inter';
        }
        .admin-input {
          padding:12px; width:260px; border-radius:6px; border:1px solid #3A86FF;
          background:#07182B; color:white; margin-bottom:12px;
        }
        .admin-btn {
          background:#3A86FF; padding:10px 24px; border:none; border-radius:6px;
          color:white; font-weight:600; cursor:pointer;
        }
        .admin-btn:hover { opacity:0.85; }
        .error-msg { margin-top:10px; color:#ff6b6b; }
      `}</style>
    </div>
  );
}
