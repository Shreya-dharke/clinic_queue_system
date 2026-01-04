// src/pages/TrackStatus.js
import React, { useState } from 'react';

export default function TrackStatus() {
  const [department, setDepartment] = useState('');
  const [token, setToken] = useState('');
  const [status, setStatus] = useState(null);
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const checkStatus = async () => {
    setLoading(true);
    setError(null);
    setStatus(null);
    setPosition(null);

    try {
      const res = await fetch(
        `${process.env.REACT_APP_API_URL || 'http://localhost:4000'}/api/queue/${department}`
      );

      const data = await res.json();

      const patientIndex = data.findIndex(
        (p) => p.token.toString() === token
      );

      if (patientIndex === -1) {
        setError("No such token found in this department.");
      } else {
        const patient = data[patientIndex];
        setStatus(patient.status);

        // Queue position
        setPosition(patientIndex + 1);
      }
    } catch (err) {
      setError("Server error. Try again.");
    }

    setLoading(false);
  };

  const departmentList = [
    "General",
    "Dental",
    "Eye"
  ];

  return (
    <div style={{
      maxWidth: 420,
      margin: "2rem auto",
      padding: "1.5rem",
      border: "1px solid #ccc",
      borderRadius: 10
    }}>
      <h2 style={{ textAlign: "center" }}>Track Your Status</h2>

      <label>Department:</label>
      <select
        value={department}
        onChange={(e) => setDepartment(e.target.value)}
        style={{
          width: "100%",
          padding: 10,
          margin: "6px 0 14px",
          fontSize: 16
        }}
      >
        <option value="">Select Department</option>
        {departmentList.map((dept) => (
          <option key={dept} value={dept}>{dept}</option>
        ))}
      </select>

      <label>Token Number:</label>
      <input
        type="number"
        value={token}
        onChange={(e) => setToken(e.target.value)}
        placeholder="Enter your token"
        style={{
          width: "100%",
          padding: 10,
          margin: "6px 0 14px",
          fontSize: 16
        }}
      />

      <button
        onClick={checkStatus}
        disabled={!department || !token || loading}
        style={{
          width: "100%",
          padding: 12,
          background: "#007bff",
          color: "white",
          border: "none",
          borderRadius: 6,
          fontSize: 17,
          cursor: "pointer"
        }}
      >
        {loading ? "Checking..." : "Check Status"}
      </button>

      {error && (
        <p style={{ color: "red", marginTop: 15 }}>{error}</p>
      )}

      {status && (
        <div style={{ marginTop: 15 }}>
          <p>Your Status: <strong>{status.toUpperCase()}</strong></p>
          <p>Your Queue Position: <strong>{position}</strong></p>
        </div>
      )}
    </div>
  );
}
