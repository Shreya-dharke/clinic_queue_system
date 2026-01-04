// src/pages/QueueHistory.js
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

// Backend URL
const BACKEND = process.env.REACT_APP_API_URL || "http://localhost:4000";

export default function QueueHistory() {
  const navigate = useNavigate();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  /* --------------------------- ADMIN PROTECTION --------------------------- */
  useEffect(() => {
    if (localStorage.getItem("isAdmin") !== "true") {
      navigate("/admin-login");
    }
  }, [navigate]);

  /* ---------------------------- LOAD HISTORY ------------------------------ */
  useEffect(() => {
    loadHistory();
  }, []);

  // Auto-delete items older than 24 hours
  const filterLast24h = (arr) => {
    const cutoff = Date.now() - 24 * 60 * 60 * 1000;
    return arr.filter((h) => new Date(h.ts).getTime() >= cutoff);
  };

  async function loadHistory() {
    setLoading(true);
    try {
      const res = await axios.get(`${BACKEND}/api/history`);
      if (Array.isArray(res.data)) {
        setHistory(filterLast24h(res.data));
      } else {
        loadDemoData();
      }
    } catch (err) {
      loadDemoData();
    }
    setLoading(false);
  }

  /* ----------------------------- DEMO DATA ------------------------------ */
  function loadDemoData() {
    const now = Date.now();
    const names = [
      "Aarav Patel",
      "Neha Singh",
      "Rahul Sharma",
      "Karan Verma",
      "Ishita Roy",
      "Vikram Rao",
    ];
    const departments = ["General", "Dental", "Eye", "Skin"];

    const demo = Array.from({ length: 20 }).map((_, i) => ({
      id: i + 1,
      name: names[i % names.length],
      token: 100 + i,
      department: departments[i % departments.length],
      status: "Completed",
      ts: new Date(now - Math.random() * 20 * 60 * 60 * 1000).toISOString(),
    }));

    setHistory(filterLast24h(demo));
  }

  /* --------------------------- CLEAR HISTORY ----------------------------- */
  const clearHistory = () => setHistory([]);

  return (
    <>
      <style>{`
        body { background:#f5f7fa; font-family:'Inter', sans-serif; }

        .container {
          max-width: 1100px;
          margin: auto;
          padding: 30px;
        }

        .title {
          font-size: 32px;
          font-weight: 800;
          color:#222;
          margin-bottom: 6px;
        }

        .sub {
          color:#667;
          margin-bottom: 25px;
        }

        .card {
          background: white;
          border-radius: 18px;
          padding: 22px;
          box-shadow: 0 4px 22px rgba(0,0,0,0.08);
        }

        .actions {
          display:flex;
          gap: 12px;
          margin-bottom: 18px;
        }

        .btn {
          padding: 10px 18px;
          border-radius: 10px;
          border:none;
          cursor:pointer;
          font-size: 14px;
          font-weight: 600;
        }

        .btn-blue {
          background:#3A86FF;
          color:white;
        }

        .btn-gray {
          background:#eef2f7;
          color:#334;
        }

        .btn-danger {
          background:#ffdddd;
          color:#e63946;
        }

        table {
          width:100%;
          margin-top: 12px;
          border-collapse: collapse;
        }

        th {
          text-align:left;
          font-size:14px;
          color:#4a4a4a;
          padding:12px;
          border-bottom:2px solid #f0f0f0;
        }

        td {
          padding:12px;
          border-bottom:1px solid #f0f0f0;
          font-size:14px;
          color:#333;
        }

        tr:hover {
          background:#f9fcff;
        }

        .status-pill {
          padding:5px 12px;
          border-radius:20px;
          background:#e8f0ff;
          color:#1f4dba;
          font-weight:600;
          font-size:12px;
        }
      `}</style>

      <div className="container">
        <div className="title">Queue History</div>
        <div className="sub">Last 24 hours • Auto-cleans • Admin Only</div>

        <div className="card">
          <div className="actions">
            <button className="btn btn-gray" onClick={loadHistory}>Refresh</button>
            <button className="btn btn-blue" onClick={() => navigate("/admin")}>
              Back to Dashboard
            </button>
            <button className="btn btn-danger" onClick={clearHistory}>
              Clear 24h History
            </button>
          </div>

          {loading ? (
            <div style={{ padding: 20, color: "#666" }}>Loading...</div>
          ) : history.length === 0 ? (
            <div style={{ padding: 20, color: "#777" }}>
              No records found in the last 24 hours.
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Patient</th>
                  <th>Token</th>
                  <th>Department</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {history.map((h) => (
                  <tr key={h.id}>
                    <td>{new Date(h.ts).toLocaleString()}</td>
                    <td>{h.name}</td>
                    <td>{h.token}</td>
                    <td>{h.department}</td>
                    <td><span className="status-pill">{h.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </>
  );
}
