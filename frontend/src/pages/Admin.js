// src/pages/Admin.js
import React, { useEffect, useState, useCallback } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const BACKEND = process.env.REACT_APP_API_URL || "http://localhost:4000";

// Soft green medical theme
const COLORS = {
  bg: "#F4FBF4",
  card: "#FFFFFF",
  accent: "#2E8B57",
  accentSoft: "#A6D8A8",
  textDark: "#1F3B2C",
  textMuted: "#6A7F72",
  border: "#E3F1E4",
};

const DEPARTMENTS = ["General", "Dental", "Eye", "Skin"];

export default function Admin() {
  const navigate = useNavigate();

  const [queues, setQueues] = useState({}); // { dept: { waiting:[], called:[], completed:[] } }
  const [loadingDept, setLoadingDept] = useState({});
  const [actionLoading, setActionLoading] = useState({}); // per-dept action

  // Protect route
  useEffect(() => {
    if (localStorage.getItem("isAdmin") !== "true") {
      navigate("/admin-login");
    }
  }, [navigate]);

  // 🔐 Ask for admin key once and store it
  useEffect(() => {
    if (localStorage.getItem("isAdmin") !== "true") return;

    let adminKey = localStorage.getItem("adminKey");

    if (!adminKey) {
      adminKey = window.prompt("Enter Admin Access Key:");
      if (!adminKey) {
        alert("Admin key is required to access the admin panel.");
        navigate("/");
        return;
      }
      localStorage.setItem("adminKey", adminKey.trim());
    }
  }, [navigate]);

  const getAdminKey = () => (localStorage.getItem("adminKey") || "").trim();

  // Load queue for a single department
  const loadDeptQueue = useCallback(async (dept) => {
    try {
      setLoadingDept((prev) => ({ ...prev, [dept]: true }));
      const res = await axios.get(
        `${BACKEND}/api/queue/${encodeURIComponent(dept)}`
      );
      const rows = Array.isArray(res.data) ? res.data : [];

      const waiting = rows.filter((r) => r.status === "waiting");
      const called = rows.filter((r) => r.status === "called");
      const completed = rows.filter((r) => r.status === "completed");

      setQueues((prev) => ({
        ...prev,
        [dept]: { waiting, called, completed },
      }));
    } catch (err) {
      console.error("loadDeptQueue error", dept, err.message);
    } finally {
      setLoadingDept((prev) => ({ ...prev, [dept]: false }));
    }
  }, []);

  // Load all departments initially + periodic refresh
  useEffect(() => {
    DEPARTMENTS.forEach((d) => loadDeptQueue(d));
    const iv = setInterval(() => {
      DEPARTMENTS.forEach((d) => loadDeptQueue(d));
    }, 15000); // refresh every 15s
    return () => clearInterval(iv);
  }, [loadDeptQueue]);

  // Call next patient in a specific department
  const callNext = async (dept) => {
    try {
      setActionLoading((p) => ({ ...p, [dept]: true }));
      const adminKey = getAdminKey();

      const res = await axios.post(`${BACKEND}/api/call-next`, {
        department: dept,
        adminKey,
      });

      if (res.data?.message === "No patients waiting") {
        alert(`No patients waiting in ${dept}`);
      }

      // reload this department
      await loadDeptQueue(dept);
    } catch (err) {
      console.error("callNext error", err.message);
      alert("Failed to call next patient. Check admin key or server.");
    } finally {
      setActionLoading((p) => ({ ...p, [dept]: false }));
    }
  };

  // Mark currently called patient as completed (and backend will send email)
  const completeCalled = async (dept) => {
    const deptData = queues[dept] || {};
    const calledList = deptData.called || [];
    if (!calledList.length) {
      alert(`No called patient in ${dept} to complete.`);
      return;
    }

    const patient = calledList[0]; // take the first called patient

    try {
      setActionLoading((p) => ({ ...p, [dept]: true }));
      const adminKey = getAdminKey();

      await axios.post(`${BACKEND}/api/complete`, {
        id: patient.id,
        adminKey,
      });

      // reload this department
      await loadDeptQueue(dept);
      alert(`Marked ${patient.name} as completed.`);
    } catch (err) {
      console.error("completeCalled error", err.message);
      alert("Failed to mark completed. Check admin key or server.");
    } finally {
      setActionLoading((p) => ({ ...p, [dept]: false }));
    }
  };

  // ⭐ NEW: Skip currently called patient and send to end of waiting list
  const skipPatient = async (dept) => {
    const deptData = queues[dept] || {};
    const calledList = deptData.called || [];
    if (!calledList.length) {
      alert(`No called patient in ${dept} to skip.`);
      return;
    }

    const patient = calledList[0];

    try {
      setActionLoading((p) => ({ ...p, [dept]: true }));
      const adminKey = getAdminKey();

      await axios.post(`${BACKEND}/api/skip`, {
        id: patient.id,
        department: dept,
        adminKey,
      });

      await loadDeptQueue(dept);
      alert(`Skipped ${patient.name} in ${dept}.`);
    } catch (err) {
      console.error("skipPatient error", err.message);
      alert("Failed to skip patient.");
    } finally {
      setActionLoading((p) => ({ ...p, [dept]: false }));
    }
  };

  // Small helper to pretty-print a mini list
  const renderMiniList = (items, label) => {
    if (!items || !items.length) {
      return (
        <div style={{ fontSize: 13, color: COLORS.textMuted }}>No {label}</div>
      );
    }

    return (
      <div>
        {items.slice(0, 3).map((p) => (
          <div
            key={p.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontSize: 13,
              marginBottom: 4,
            }}
          >
            <span style={{ fontWeight: 600 }}>{p.name}</span>
            <span style={{ opacity: 0.8 }}>#{p.token}</span>
          </div>
        ))}
        {items.length > 3 && (
          <div style={{ fontSize: 12, color: COLORS.textMuted }}>
            +{items.length - 3} more
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <style>{`
        body {
          background: ${COLORS.bg};
        }
        .admin-wrap {
          min-height: 100vh;
          padding: 28px;
          font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial;
          color: ${COLORS.textDark};
        }
        .topbar {
          max-width: 1200px;
          margin: 0 auto 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .logo {
          width: 52px;
          height: 52px;
          border-radius: 14px;
          background: linear-gradient(135deg, ${COLORS.accent}, ${COLORS.accentSoft});
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 800;
          box-shadow: 0 10px 25px rgba(0,0,0,0.12);
          font-size: 20px;
        }
        .grid {
          max-width: 1200px;
          margin: 0 auto;
          display: grid;
          grid-template-columns: repeat(2, minmax(0,1fr));
          gap: 18px;
        }
        .card {
          background: ${COLORS.card};
          border-radius: 18px;
          padding: 18px 20px;
          box-shadow: 0 10px 26px rgba(0,0,0,0.08);
          border: 1px solid ${COLORS.border};
        }
        .dept-title {
          font-size: 18px;
          font-weight: 800;
          margin-bottom: 4px;
        }
        .dept-sub {
          font-size: 13px;
          color: ${COLORS.textMuted};
          margin-bottom: 14px;
        }
        .pill-row {
          display: flex;
          gap: 8px;
          margin-bottom: 10px;
        }
        .pill {
          flex: 1;
          background: #F8FFF9;
          border-radius: 999px;
          padding: 8px 10px;
          font-size: 12px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border: 1px solid #E3F2E4;
        }
        .pill-label {
          opacity: 0.8;
        }
        .pill-value {
          font-weight: 700;
          color: ${COLORS.accent};
        }
        .cols-3 {
          display: grid;
          grid-template-columns: repeat(3, minmax(0,1fr));
          gap: 10px;
          margin-top: 8px;
        }
        .col-block {
          background: #F8FFF9;
          border-radius: 12px;
          padding: 10px;
          border: 1px solid #E3F2E4;
          min-height: 80px;
        }
        .col-title {
          font-size: 12px;
          font-weight: 700;
          color: ${COLORS.textMuted};
          margin-bottom: 6px;
          text-transform: uppercase;
        }
        .btn-row {
          display: flex;
          gap: 10px;
          margin-top: 14px;
        }
        .btn {
          flex: 1;
          border-radius: 10px;
          padding: 9px 10px;
          border: none;
          cursor: pointer;
          font-weight: 700;
          font-size: 13px;
        }
        .btn-primary {
          background: ${COLORS.accent};
          color: white;
        }
        .btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .btn-ghost {
          background: #F4FBF4;
          color: ${COLORS.accent};
          border: 1px solid #D5E8D8;
        }
        @media (max-width: 900px) {
          .grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <div className="admin-wrap">
        {/* Top bar */}
        <div className="topbar">
          <div className="brand">
            <div className="logo">AC</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>AllCare Admin</div>
              <div style={{ fontSize: 13, color: COLORS.textMuted }}>
                Multi-department counters · Live queue control
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button
              className="btn btn-ghost"
              style={{ width: "auto" }}
              onClick={() => window.location.reload()}
            >
              Refresh
            </button>
            <button
              className="btn btn-primary"
              style={{ width: "auto" }}
              onClick={() => navigate("/")}
            >
              Open Site
            </button>
          </div>
        </div>

        {/* Department cards grid */}
        <div className="grid">
          {DEPARTMENTS.map((dept) => {
            const data = queues[dept] || {
              waiting: [],
              called: [],
              completed: [],
            };
            const waiting = data.waiting || [];
            const called = data.called || [];
            const completed = data.completed || [];

            return (
              <div key={dept} className="card">
                <div className="dept-title">{dept} Department</div>
                <div className="dept-sub">
                  Live counter · Queue overview for {dept.toLowerCase()}
                </div>

                {/* Pills row: counts */}
                <div className="pill-row">
                  <div className="pill">
                    <span className="pill-label">Waiting</span>
                    <span className="pill-value">{waiting.length}</span>
                  </div>
                  <div className="pill">
                    <span className="pill-label">Called</span>
                    <span className="pill-value">{called.length}</span>
                  </div>
                  <div className="pill">
                    <span className="pill-label">Completed</span>
                    <span className="pill-value">{completed.length}</span>
                  </div>
                </div>

                {/* Columns: three lists */}
                <div className="cols-3">
                  <div className="col-block">
                    <div className="col-title">Waiting</div>
                    {loadingDept[dept] ? (
                      <div style={{ fontSize: 12, color: COLORS.textMuted }}>
                        Loading...
                      </div>
                    ) : (
                      renderMiniList(waiting, "waiting")
                    )}
                  </div>

                  <div className="col-block">
                    <div className="col-title">Called</div>
                    {renderMiniList(called, "called")}
                  </div>

                  <div className="col-block">
                    <div className="col-title">Completed</div>
                    {renderMiniList(completed, "completed")}
                  </div>
                </div>

                {/* Actions */}
                <div className="btn-row">
                  <button
                    className="btn btn-primary"
                    onClick={() => callNext(dept)}
                    disabled={!!actionLoading[dept]}
                  >
                    {actionLoading[dept] ? "Working..." : "Call Next"}
                  </button>

                  {/* ⭐ NEW Skip button in the middle */}
                  <button
                    className="btn btn-ghost"
                    onClick={() => skipPatient(dept)}
                    disabled={!!actionLoading[dept]}
                  >
                    Skip
                  </button>

                  <button
                    className="btn btn-ghost"
                    onClick={() => completeCalled(dept)}
                    disabled={!!actionLoading[dept]}
                  >
                    Mark Completed
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
