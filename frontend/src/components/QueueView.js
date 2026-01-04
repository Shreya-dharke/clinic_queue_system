// src/components/QueueView.js
import React, { useCallback, useEffect, useMemo, useState } from "react";
import io from "socket.io-client";

const SOCKET_URL = "http://localhost:4000";
const socket = io(SOCKET_URL, { autoConnect: true });

const AVG_SERVICE = { General: 10, Dental: 20, Eye: 12, Skin: 15};
const DEPARTMENTS = ["General", "Dental", "Eye", "Skin"];

export default function QueueView({ initialDepartment = "General" }) {
  const [selectedDept, setSelectedDept] = useState(initialDepartment);
  const [queues, setQueues] = useState({});
  const [loading, setLoading] = useState(false);

  // Fetch Queue
  const loadQueue = useCallback(async (dept) => {
    try {
      setLoading(true);
      const res = await fetch(`${SOCKET_URL}/api/queue/${dept}`);
      const data = Array.isArray(res.json) ? [] : await res.json();

      let waiting = data.filter((p) => p.status === "waiting");
      let called = data.filter((p) => p.status === "called");
      let completed = data.filter((p) => p.status === "completed");

      waiting.sort((a, b) => a.token - b.token);
      called.sort((a, b) => a.token - b.token);
      completed.sort((a, b) => a.token - b.token);

      setQueues((q) => ({
        ...q,
        [dept]: { waiting, called, completed },
      }));
    } catch (err) {
      console.error("Queue error", err.message);
      setQueues((q) => ({
        ...q,
        [dept]: { waiting: [], called: [], completed: [] },
      }));
    } finally {
      setLoading(false);
    }
  }, []);

  // Auto load all departments
  useEffect(() => {
    DEPARTMENTS.forEach((d) => loadQueue(d));
  }, [loadQueue]);

  // Socket updates
  useEffect(() => {
    const refresh = () => loadQueue(selectedDept);

    socket.on("appointment_created", refresh);
    socket.on("patient_called", refresh);
    socket.on("patient_completed", refresh);

    return () => {
      socket.off("appointment_created", refresh);
      socket.off("patient_called", refresh);
      socket.off("patient_completed", refresh);
    };
  }, [selectedDept, loadQueue]);

  const avg = (d) => AVG_SERVICE[d] || 12;
  const waitTime = (d, pos) => pos * avg(d);

  const current = queues[selectedDept] || {
    waiting: [],
    called: [],
    completed: [],
  };

  // -------------------------------------------------
  // UI STYLES
  // -------------------------------------------------
  const s = {
    page: {
      padding: 20,
      fontFamily: "Inter,sans-serif",
      background: "#F8FAF9 url('https://img.freepik.com/free-photo/clean-medical-background_23-2149331173.jpg')",
      backgroundSize: "cover",
      minHeight: "100vh",
    },

    title: { fontSize: 32, fontWeight: 900, color: "#23423E" },
    subtitle: { fontSize: 14, color: "#426E69", marginBottom: 15 },

    tabs: { display: "flex", gap: 10, marginBottom: 20 },
    tab: (on) => ({
      padding: "10px 16px",
      borderRadius: 10,
      cursor: "pointer",
      fontWeight: 700,
      color: on ? "#0B463E" : "#3A6E67",
      background: on ? "#E0F7F3" : "rgba(255,255,255,0.8)",
      border: on ? "2px solid #0C8E75" : "2px solid transparent",
      backdropFilter: "blur(6px)",
    }),

    card: {
      background: "rgba(255,255,255,0.9)",
      padding: 20,
      borderRadius: 15,
      marginBottom: 20,
      boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
    },

    nowNum: {
      fontSize: 60,
      fontWeight: 900,
      color: "#0D4F49",
      marginBottom: -10,
    },

    fadedCompleted: {
      opacity: 0.6,
      background: "#F3F7F6",
      border: "1px solid #DDE8E6",
    },

    listItem: {
      padding: "14px 16px",
      borderRadius: 12,
      background: "#EFFFFA",
      border: "1px solid #CFEDE7",
      marginBottom: 12,
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },

    listName: { fontWeight: 700, fontSize: 16, color: "#094B44" },
    listToken: { fontSize: 14, color: "#0F7469" },
    time: { color: "#055C52", fontWeight: 700 },
  };

  // -------------------------------------------------
  // RENDER UI
  // -------------------------------------------------
  return (
    <div style={s.page}>
      <div style={s.title}>AllCare Clinic — Live Queue</div>
      <div style={s.subtitle}>Real-time patient updates</div>

      {/* Tabs */}
      <div style={s.tabs}>
        {DEPARTMENTS.map((d) => (
          <div
            key={d}
            style={s.tab(d === selectedDept)}
            onClick={() => {
              setSelectedDept(d);
              loadQueue(d);
            }}
          >
            {d}
          </div>
        ))}
      </div>

      {/* NOW SERVING */}
      <div style={s.card}>
        <div style={{ fontWeight: 700, color: "#0B463E" }}>Now Serving</div>

        <div style={s.nowNum}>
          {current.called?.[0]?.token ||
            current.waiting?.[0]?.token ||
            "-"}
        </div>

        <div style={{ color: "#0C5E54", fontSize: 20, fontWeight: 700 }}>
          {current.called?.[0]?.name ||
            current.waiting?.[0]?.name ||
            "No patients"}
        </div>
      </div>

      {/* WAITING LIST */}
      <div style={s.card}>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
          Waiting Queue
        </div>

        {loading && <div>Loading...</div>}

        {current.waiting.map((p, i) => (
          <div key={p.id} style={s.listItem}>
            <div>
              <div style={s.listName}>{p.name}</div>
              <div style={s.listToken}>Token #{p.token}</div>
            </div>
            <div style={s.time}>{waitTime(selectedDept, i)} min</div>
          </div>
        ))}

        {current.waiting.length === 0 && <div>No waiting patients.</div>}
      </div>

      {/* COMPLETED LIST */}
      <div style={s.card}>
        <div style={{ fontSize: 20, fontWeight: 800, marginBottom: 10 }}>
          Completed Patients
        </div>

        {current.completed.map((p) => (
          <div key={p.id} style={{ ...s.listItem, ...s.fadedCompleted }}>
            <div>
              <div style={s.listName}>{p.name}</div>
              <div style={s.listToken}>Token #{p.token}</div>
            </div>
            <div style={{ opacity: 0.6 }}>✔ Done</div>
          </div>
        ))}

        {current.completed.length === 0 && (
          <div style={{ opacity: 0.6 }}>No completed patients yet.</div>
        )}
      </div>
    </div>
  );
}
