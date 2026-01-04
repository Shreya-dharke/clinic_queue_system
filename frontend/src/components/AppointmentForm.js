// src/components/AppointmentForm.js
import React, { useState, useEffect } from "react";

export default function AppointmentForm({ onCreated, preset }) {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: ""
  });

  // IMPORTANT FIX — update name + email when preset arrives
  useEffect(() => {
    if (preset) {
      setForm(f => ({
        ...f,
        name: preset.name || "",
        email: preset.email || ""
      }));
    }
  }, [preset]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("http://localhost:4000/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to create");

      onCreated(data);

    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>

      {/* Phone */}
      <input
        className="input"
        name="phone"
        placeholder="Phone Number"
        value={form.phone}
        onChange={handleChange}
        required
      />

      {/* Department */}
      <select
        className="input"
        name="department"
        value={form.department}
        onChange={handleChange}
        required
      >
        <option value="">Select Department</option>
        <option value="General">General Medicine</option>
        <option value="Dental">Dental Care</option>
        <option value="Eye">Eye Care</option>
        <option value="Skin">Dermatology</option>
      </select>

      {/* Hidden inputs sent to backend */}
      <input type="hidden" name="name" value={form.name} />
      <input type="hidden" name="email" value={form.email} />

      <button className="queue-btn" type="submit" disabled={loading}>
        {loading ? "Booking..." : "Book Appointment"}
      </button>
    </form>
  );
}
