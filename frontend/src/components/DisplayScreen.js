import { useEffect, useState } from "react";

export default function DisplayScreen() {
  const [queues, setQueues] = useState({});

  async function loadQueues() {
    try {
      const res = await fetch("http://localhost:4000/api/queue");
      const data = await res.json();
      setQueues(data);
    } catch (err) {
      console.log("Display fetch error:", err);
    }
  }

  useEffect(() => {
    loadQueues();
    const interval = setInterval(loadQueues, 5000); // auto-refresh every 5s
    return () => clearInterval(interval);
  }, []);

  return (
    <div style={styles.screen}>
      <h1 style={styles.title}>Clinic Token Display</h1>

      {Object.keys(queues).map((dept) => {
        const current = queues[dept][0];
        const next = queues[dept][1];

        return (
          <div key={dept} style={styles.card}>
            <h2 style={styles.dept}>{dept} Department</h2>

            <p style={styles.label}>Now Serving</p>
            <p style={styles.current}>
              {current ? current.token : "-"}
            </p>

            <p style={styles.labelSmall}>Next</p>
            <p style={styles.next}>
              {next ? next.token : "-"}
            </p>
          </div>
        );
      })}
    </div>
  );
}

const styles = {
  screen: {
    background: "#f9f9f9", // light subtle grey background for softness
    height: "100vh",
    padding: "30px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(350px, 1fr))",
    gap: "30px",
    fontFamily: "'Poppins', sans-serif", // clean font
  },
  title: {
    gridColumn: "1/-1",
    fontSize: "48px",
    textAlign: "center",
    marginBottom: "25px",
    fontWeight: "700",
    color: "#111", // strong black for title
  },
  card: {
    background: "#fff", // crisp white cards
    border: "1.5px solid #ccc", // subtle light grey border
    borderRadius: "12px",
    padding: "25px 20px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.06)", // soft shadow for depth
    textAlign: "center",
  },
  dept: {
    fontSize: "28px",
    marginBottom: "20px",
    textTransform: "uppercase",
    fontWeight: "600",
    color: "#222", // dark grey for dept name
  },
  label: {
    fontSize: "22px",
    color: "#444", // medium dark grey for labels
    marginBottom: "5px",
  },
  current: {
    fontSize: "80px",
    fontWeight: "700",
    margin: "10px 0",
    color: "#000", // pure black for numbers, very clear
    letterSpacing: "2px",
  },
  labelSmall: {
    fontSize: "18px",
    marginTop: "25px",
    color: "#666", // lighter grey for "Next"
  },
  next: {
    fontSize: "50px",
    fontWeight: "600",
    marginTop: "5px",
    color: "#000", // pure black for next number as well
    letterSpacing: "1.5px",
  },
};
