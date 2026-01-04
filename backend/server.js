// server.js
require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const nodemailer = require('nodemailer');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const PORT = process.env.PORT || 4000;
const DB_FILE = process.env.DB_FILE || 'clinic.db';
const NOTIFY_THRESHOLD = parseInt(process.env.NOTIFY_THRESHOLD || '2', 10);
const CHECK_INTERVAL_MS = parseInt(process.env.CHECK_INTERVAL_MS || '15000', 10);
const HISTORY_TTL_MS = 24 * 60 * 60 * 1000;
const JWT_SECRET = process.env.JWT_SECRET || 'replace_this_with_strong_secret';
const SECRET_ADMIN_KEY = process.env.SECRET_ADMIN_KEY || 'CLINIC-ADMIN-123';

// --- Express + static ---
const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use('/public', express.static(path.join(__dirname, 'public')));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

// --- Database (SQLite) ---
const db = new sqlite3.Database(DB_FILE, (err) => {
  if (err) {
    console.error('Failed to open DB', err);
    process.exit(1);
  }
});

// create tables
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      department TEXT NOT NULL,
      token INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'waiting', -- waiting | called | completed
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      notified INTEGER DEFAULT 0
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      appointment_id INTEGER,
      name TEXT,
      email TEXT,
      phone TEXT,
      department TEXT,
      token INTEGER,
      event TEXT,
      ts DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      email TEXT UNIQUE,
      phone TEXT,
      password TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS otp_codes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT,
      otp TEXT,
      expires_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// --- Email transporter ---
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// history helper
function insertHistory(appointment, event) {
  const { id, name, email, phone, department, token } = appointment || {};
  db.run(
    `INSERT INTO history (appointment_id, name, email, phone, department, token, event)
     VALUES (?,?,?,?,?,?,?)`,
    [id || null, name, email, phone, department, token, event],
    (err) => {
      if (err) console.error('history insert error', err.message);
    }
  );
}

// compute next token
function getNextToken(dept) {
  return new Promise((resolve, reject) => {
    db.get(
      `SELECT MAX(token) as maxToken FROM appointments WHERE department = ?`,
      [dept],
      (err, row) => {
        if (err) return reject(err);
        resolve(row && row.maxToken ? row.maxToken + 1 : 1);
      }
    );
  });
}

// cleanup history
function cleanupHistory() {
  const cutoff = new Date(Date.now() - HISTORY_TTL_MS).toISOString();
  db.run(`DELETE FROM history WHERE ts < ?`, [cutoff], function (err) {
    if (err) console.error('cleanupHistory error', err.message);
  });
}

// --- Middleware ---
function requireAdminKey(req, res, next) {
  const key = req.headers['x-admin-key'] || req.body?.adminKey || req.query?.adminKey;
  if (!key || key !== SECRET_ADMIN_KEY)
    return res.status(403).json({ error: 'admin key required' });
  next();
}

function verifyPatientJWT(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
  } catch (e) {
    req.user = null;
  }
  next();
}

// --- AUTH: signup ---
app.post('/api/patient/signup', async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ error: 'name, email, password required' });

    const hash = await bcrypt.hash(password, 10);
    db.run(
      `INSERT INTO patients (name,email,phone,password) VALUES (?,?,?,?)`,
      [name, email, phone || '', hash],
      function (err) {
        if (err) return res.status(400).json({ error: 'email already in use' });

        const user = { id: this.lastID, name, email };
        const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
        return res.json({ message: 'signup ok', token, user });
      }
    );
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
});

// --- AUTH: login ---
app.post('/api/patient/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ error: 'email + password required' });

  db.get(`SELECT * FROM patients WHERE email = ?`, [email], async (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'no account' });

    const ok = await bcrypt.compare(password, row.password || '');
    if (!ok) return res.status(401).json({ error: 'invalid credentials' });

    const user = { id: row.id, name: row.name, email: row.email };
    const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });

    return res.json({ message: 'login ok', token, user });
  });
});

// --- AUTH: send OTP ---
app.post('/api/patient/send-otp', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'email required' });

  db.get(`SELECT * FROM patients WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!user) return res.status(404).json({ error: 'email not registered' });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    db.run(
      `INSERT INTO otp_codes (email, otp, expires_at) VALUES (?,?,?)`,
      [email, otp, expires],
      () => {
        transporter.sendMail(
          {
            from: process.env.FROM_EMAIL,
            to: email,
            subject: `Your OTP — ${process.env.FROM_EMAIL?.split('<')[0] || 'Clinic'}`,
            text: `Your OTP is ${otp}. It is valid for 10 minutes.`
          },
          (err2) => {
            if (err2) return res.status(500).json({ error: 'failed to send OTP' });
            return res.json({ message: 'OTP sent' });
          }
        );
      }
    );
  });
});

// --- AUTH: verify OTP ---
app.post('/api/patient/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp)
    return res.status(400).json({ error: 'email + otp required' });

  db.get(
    `SELECT * FROM otp_codes WHERE email = ? ORDER BY id DESC LIMIT 1`,
    [email],
    (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!row) return res.status(400).json({ error: 'no OTP requested' });
      if (new Date(row.expires_at).getTime() < Date.now())
        return res.status(400).json({ error: 'OTP expired' });

      if (row.otp !== otp)
        return res.status(400).json({ error: 'Invalid OTP' });

      db.get(`SELECT * FROM patients WHERE email = ?`, [email], (err2, user) => {
        if (err2 || !user)
          return res.status(500).json({ error: 'user not found' });

        const payload = { id: user.id, name: user.name, email: user.email };
        const token = jwt.sign(payload, JWT_SECRET, { expiresIn: '7d' });

        return res.json({ message: 'OTP verified', token, user: payload });
      });
    }
  );
});

// --- APPOINTMENT CREATE ---
app.post('/api/appointments', verifyPatientJWT, async (req, res) => {
  try {
    let { name, email, phone, department } = req.body;

    if (req.user && (!name || !email)) {
      name = req.user.name;
      email = req.user.email;
    }

    if (!name || !email || !department)
      return res.status(400).json({ error: 'name, email, department required' });

    const token = await getNextToken(department);

    db.run(
      `INSERT INTO appointments (name,email,phone,department,token)
       VALUES (?,?,?,?,?)`,
      [name, email, phone || '', department, token],
      function (err) {
        if (err) return res.status(500).json({ error: err.message });

        db.get(
          `SELECT * FROM appointments WHERE id = ?`,
          [this.lastID],
          (err2, row) => {
            if (err2) return res.status(500).json({ error: err2.message });

            io.emit('appointment_created', row);
            insertHistory(row, 'created');

            transporter.sendMail(
              {
                from: process.env.FROM_EMAIL,
                to: row.email,
                subject: `Appointment Confirmed — ${process.env.FROM_EMAIL?.split('<')[0] || 'Clinic'}`,
                text: `Hello ${row.name},\n\nYour appointment is confirmed.\nDepartment: ${row.department}\nToken: ${row.token}\n\nThank you.`
              },
              () => {}
            );

            return res.json(row);
          }
        );
      }
    );
  } catch (e) {
    return res.status(500).json({ error: 'server error' });
  }
});

// --- QUEUE ---
app.get('/api/queue/:department', (req, res) => {
  db.all(
    `SELECT * FROM appointments WHERE department = ? ORDER BY token ASC`,
    [req.params.department],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      return res.json(rows);
    }
  );
});

// --- ALL WAITING ---
app.get('/api/queue', (req, res) => {
  db.all(
    `SELECT * FROM appointments WHERE status='waiting' ORDER BY department, token ASC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });

      const grouped = {};
      rows.forEach(r => {
        if (!grouped[r.department]) grouped[r.department] = [];
        grouped[r.department].push(r);
      });

      return res.json(grouped);
    }
  );
});

// --- MANUAL NOTIFY ---
app.post('/api/notify/email', (req, res) => {
  const { id, token, department, email } = req.body;

  function sendAndMark(row) {
    if (!row || !row.email)
      return res.status(404).json({ error: 'patient not found or has no email' });

    transporter.sendMail(
      {
        from: process.env.FROM_EMAIL,
        to: row.email,
        subject: `Your Turn is Near — ${process.env.FROM_EMAIL?.split('<')[0] || 'Clinic'}`,
        text: `Hello ${row.name},\n\nYour token ${row.token} in ${row.department} is approaching.\n\nThank you.`
      },
      (err) => {
        if (err) return res.status(500).json({ error: 'failed to send' });

        db.run(`UPDATE appointments SET notified = 1 WHERE id = ?`, [row.id]);
        return res.json({ message: 'Email sent' });
      }
    );
  }

  if (id) {
    db.get(`SELECT * FROM appointments WHERE id = ?`, [id], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      return sendAndMark(row);
    });
  } else if (token && department) {
    db.get(
      `SELECT * FROM appointments WHERE token = ? AND department = ?`,
      [token, department],
      (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        return sendAndMark(row);
      }
    );
  } else if (email) {
    db.get(
      `SELECT * FROM appointments WHERE email = ? AND status = 'waiting'
       ORDER BY created_at DESC LIMIT 1`,
      [email],
      (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        return sendAndMark(row);
      }
    );
  } else {
    return res.status(400).json({ error: 'provide id or token+department or email' });
  }
});

// --- STATUS (department + token) ---
app.get('/api/status/:department/:token', (req, res) => {
  const token = parseInt(req.params.token, 10);
  const department = req.params.department;

  if (Number.isNaN(token))
    return res.status(400).json({ error: 'invalid token' });

  db.get(
    `SELECT * FROM appointments 
     WHERE token = ? AND department = ?
     ORDER BY created_at DESC LIMIT 1`,
    [token, department],
    (err, patient) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!patient) return res.status(404).json({ error: 'Token not found' });

      db.all(
        `SELECT * FROM appointments
         WHERE department = ? AND status = 'waiting'
         ORDER BY token ASC`,
        [department],
        (err2, waitingList) => {
          if (err2) return res.status(500).json({ error: err2.message });

          const pos = waitingList.findIndex(p => p.token === token);
          const position = pos === -1 ? null : pos;
          const avgMinutes = 12;
          const eta = position === null ? null : position * avgMinutes;

          return res.json({
            name: patient.name,
            department: patient.department,
            token: patient.token,
            status: patient.status,
            position: position ?? 'N/A',
            eta
          });
        }
      );
    }
  );
});

// --- COMPLETE ---
app.post('/api/complete', requireAdminKey, (req, res) => {
  const { id } = req.body;
  if (!id) return res.status(400).json({ error: 'id required' });

  db.get(`SELECT * FROM appointments WHERE id = ?`, [id], (err, patient) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!patient) return res.status(404).json({ error: 'not found' });

    db.run(
      `UPDATE appointments SET status = 'completed' WHERE id = ?`,
      [id],
      () => {
        transporter.sendMail(
          {
            from: process.env.FROM_EMAIL,
            to: patient.email,
            subject: `Checkup Completed`,
            text: `Hello ${patient.name},\n\nThank you for visiting our clinic today. Your checkup has been marked completed.\n\nWe wish you a speedy recovery. Get well soon! 😊\n\nWarm regards,\nYour Clinic Team`
          },
          () => {}
        );

        insertHistory(patient, 'completed');
        io.emit('patient_completed', patient);

        return res.json({ message: 'completed' });
      }
    );
  });
});

// --- HISTORY ---
app.get('/api/history', requireAdminKey, (req, res) => {
  const cutoff = new Date(Date.now() - HISTORY_TTL_MS).toISOString();

  db.all(
    `SELECT * FROM history WHERE ts >= ? ORDER BY ts DESC`,
    [cutoff],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      return res.json(rows);
    }
  );
});

// --- ANALYTICS ---
app.get('/api/analytics/daily', requireAdminKey, (req, res) => {
  const now = new Date();
  const dates = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    dates.push(d.toISOString().slice(0, 10));
  }

  const promises = dates.map(dateStr => {
    return new Promise(resolve => {
      db.get(
        `SELECT COUNT(*) AS c FROM appointments WHERE DATE(created_at) = DATE(?, 'localtime')`,
        [dateStr],
        (err, row) => {
          resolve({ date: dateStr, count: row?.c || 0 });
        }
      );
    });
  });

  Promise.all(promises).then(rows => res.json(rows));
});

app.get('/api/analytics/departments', requireAdminKey, (req, res) => {
  db.all(
    `SELECT department AS name, COUNT(*) AS value
     FROM appointments
     WHERE DATE(created_at) = DATE('now','localtime')
     GROUP BY department`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(rows);
    }
  );
});

app.get('/api/analytics/stats', requireAdminKey, (req, res) => {
  db.get(
    `SELECT COUNT(*) AS today FROM appointments WHERE DATE(created_at) = DATE('now','localtime')`,
    [],
    (err, r1) => {
      db.get(
        `SELECT COUNT(*) AS waiting FROM appointments WHERE status = 'waiting'`,
        [],
        (err2, r2) => {
          db.get(
            `SELECT COUNT(*) AS completed FROM appointments
             WHERE DATE(created_at) = DATE('now','localtime')
             AND status = 'completed'`,
            [],
            (err3, r3) => {
              return res.json({
                today: r1?.today || 0,
                waiting: r2?.waiting || 0,
                completed: r3?.completed || 0
              });
            }
          );
        }
      );
    }
  );
});

// --- EMAIL TEMPLATE FOR AUTO NOTIFY ---
function sendApproachingTurnEmail(ap) {
  const msg = {
    from: process.env.FROM_EMAIL,
    to: ap.email,
    subject: `Your Turn is Near - Token ${ap.token}`,
    html: `
      <h3>Hello ${ap.name},</h3>
      <p>Your appointment for <b>${ap.department}</b> is coming soon!</p>
      <p><b>There are only a few patients ahead of you.</b></p>
      <p>Please stay nearby.</p>
      <p>Your Token Number: <b>${ap.token}</b></p>
      <br/>
      <p><i>- Clinic Notification System</i></p>
    `
  };

  transporter.sendMail(msg, (err) => {
    if (err) console.error("Email error:", err);
  });
}

// --- AUTOMATIC EMAIL NOTIFICATION WHEN POSITION < NOTIFY_THRESHOLD ---
function checkAndNotify() {
  console.log("🔍 Running auto-notify check...");

  db.all(`SELECT DISTINCT department FROM appointments`, [], (err, depts) => {
    if (err) {
      console.error("Error loading departments:", err.message);
      return;
    }

    depts.forEach(({ department }) => {
      db.all(
        `SELECT * FROM appointments 
         WHERE department = ? AND status = 'waiting'
         ORDER BY token ASC`,
        [department],
        (err2, waitingList = []) => {
          if (err2) {
            console.error("Error loading waitingList:", err2.message);
            return;
          }

          waitingList.forEach((row, index) => {
            if (index < NOTIFY_THRESHOLD && row.notified === 0) {
              console.log(
                `📧 Sending auto-email to ${row.email} (token ${row.token}) — patients ahead: ${index}`
              );

              sendApproachingTurnEmail(row);

              db.run(
                `UPDATE appointments SET notified = 1 WHERE id = ?`,
                [row.id],
                (updateErr) => {
                  if (updateErr) {
                    console.error("Failed to update notified:", updateErr.message);
                  } else {
                    console.log(`✔ Marked as notified: ${row.email}`);
                  }
                }
              );
            }
          });
        }
      );
    });
  });
}

// --- CALL NEXT PATIENT (ADMIN) ---
app.post("/api/call-next", requireAdminKey, (req, res) => {
  const { department } = req.body;

  if (!department) {
    return res.status(400).json({ error: "Department required" });
  }

  db.get(
    `SELECT * FROM appointments 
     WHERE department = ? AND status = 'waiting'
     ORDER BY token ASC 
     LIMIT 1`,
    [department],
    (err, patient) => {
      if (err) return res.status(500).json({ error: err.message });

      if (!patient) {
        return res.json({ message: "No patients waiting" });
      }

      db.run(
        `UPDATE appointments SET status = 'called' WHERE id = ?`,
        [patient.id],
        (err2) => {
          if (err2) return res.status(500).json({ error: err2.message });

          const called = { ...patient, status: 'called' };
          insertHistory(called, "called");
          io.emit("patient_called", called);

          return res.json(called);
        }
      );
    }
  );
});
// --- SKIP PATIENT (move called patient to end of queue) ---
app.post("/api/skip", requireAdminKey, (req, res) => {
  const { department } = req.body;

  if (!department) {
    return res.status(400).json({ error: "Department required" });
  }

  // 1) Get the currently called patient
  db.get(
    `SELECT * FROM appointments
     WHERE department = ? AND status = 'called'
     ORDER BY token ASC LIMIT 1`,
    [department],
    (err, called) => {
      if (err) return res.status(500).json({ error: err.message });

      if (!called) {
        return res.json({ message: "No called patient to skip" });
      }

      // 2) Get max token for department
      db.get(
        `SELECT MAX(token) AS maxToken FROM appointments WHERE department = ?`,
        [department],
        (err2, row) => {
          if (err2) return res.status(500).json({ error: err2.message });

          const newToken = (row?.maxToken || 0) + 1;

          // 3) Update patient → back to waiting with new token
          db.run(
            `UPDATE appointments SET status='waiting', token=? WHERE id=?`,
            [newToken, called.id],
            (err3) => {
              if (err3) return res.status(500).json({ error: err3.message });

              console.log(`⏭ Skipped patient ${called.name}, new token: ${newToken}`);

              // 4) Insert into history table
              insertHistory(
                { ...called, status: "waiting", token: newToken },
                "skipped"
              );

              // 5) Notify frontend via Socket.io
              io.emit("patient_skipped", {
                id: called.id,
                department,
                newToken,
              });

              return res.json({
                message: "Patient moved to end of queue",
                newToken,
              });
            }
          );
        }
      );
    }
  );
});

// --- RUN PERIODIC JOBS ---

checkAndNotify();
const notifyInterval = setInterval(checkAndNotify, CHECK_INTERVAL_MS);

cleanupHistory();
const historyCleanupInterval = setInterval(cleanupHistory, 60 * 60 * 1000);

// --- SOCKET.IO ---
io.on('connection', (socket) => {
  socket.on('join_dept', (dept) => {
    socket.join(`dept_${dept}`);
  });
  socket.on('leave_dept', (dept) => {
    socket.leave(`dept_${dept}`);
  });
});

// --- HEALTH ---
app.get('/api/health', (req, res) => res.json({ ok: true }));

// --- START SERVER ---
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
