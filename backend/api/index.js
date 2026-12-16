const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

const ADMIN_USER = process.env.ADMIN_USER || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "1234";

// --- Storage layer ---
let pool = null;
let useDb = false;
let memStore = [];
let memId = 1;

async function initDb() {
  if (!process.env.DATABASE_URL) return;
  try {
    const { Pool } = require("pg");
    pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });
    await pool.query(`CREATE TABLE IF NOT EXISTS waitlist (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      company TEXT,
      role TEXT,
      monthly_invoices TEXT,
      time_to_pay TEXT,
      would_pay TEXT,
      created_at TIMESTAMPTZ DEFAULT NOW()
    )`);
    useDb = true;
    console.log("Postgres connected, waitlist table ready");
  } catch (e) {
    console.error("DB init failed, falling back to in-memory:", e.message);
    useDb = false;
    pool = null;
  }
}
const dbReady = initDb();

async function addEntry(entry) {
  await dbReady;
  if (useDb && pool) {
    const r = await pool.query(
      `INSERT INTO waitlist (name, email, company, role, monthly_invoices, time_to_pay, would_pay)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [entry.name, entry.email, entry.company, entry.role, entry.monthlyInvoices, entry.timeToPay, entry.wouldPay]
    );
    return r.rows[0];
  }
  const row = { id: memId++, ...entry, monthly_invoices: entry.monthlyInvoices, time_to_pay: entry.timeToPay, would_pay: entry.wouldPay, created_at: new Date().toISOString() };
  memStore.push(row);
  return row;
}

async function listEntries() {
  await dbReady;
  if (useDb && pool) {
    const r = await pool.query("SELECT * FROM waitlist ORDER BY created_at DESC");
    return r.rows;
  }
  return [...memStore].reverse();
}

// --- Auth middleware ---
function basicAuth(req, res, next) {
  const header = req.headers.authorization || "";
  if (!header.startsWith("Basic ")) {
    res.set("WWW-Authenticate", 'Basic realm="Collectly Admin"');
    return res.status(401).send("Authentication required");
  }
  let decoded;
  try {
    decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
  } catch (e) {
    return res.status(401).send("Bad auth");
  }
  const idx = decoded.indexOf(":");
  const user = decoded.slice(0, idx);
  const pass = decoded.slice(idx + 1);
  if (user === ADMIN_USER && pass === ADMIN_PASSWORD) return next();
  res.set("WWW-Authenticate", 'Basic realm="Collectly Admin"');
  return res.status(401).send("Invalid credentials");
}

// --- Routes ---
app.get("/api/health", (req, res) => {
  res.json({ ok: true, storage: useDb ? "postgres" : "memory" });
});

app.post("/api/waitlist", async (req, res) => {
  const { name, email, company, role, monthlyInvoices, timeToPay, wouldPay } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "invalid email" });
  }
  try {
    const row = await addEntry({ name, email, company, role, monthlyInvoices, timeToPay, wouldPay });
    return res.status(201).json({ ok: true, id: row.id });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "failed to save" });
  }
});

app.get("/api/admin/waitlist", basicAuth, async (req, res) => {
  try {
    const rows = await listEntries();
    return res.json({ count: rows.length, entries: rows });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "failed to load" });
  }
});

app.get("/api/admin/export", basicAuth, async (req, res) => {
  try {
    const rows = await listEntries();
    const cols = ["id", "name", "email", "company", "role", "monthly_invoices", "time_to_pay", "would_pay", "created_at"];
    const esc = (v) => {
      const s = v == null ? "" : String(v);
      if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };
    const lines = [cols.join(",")];
    for (const r of rows) {
      lines.push(cols.map((c) => esc(r[c])).join(","));
    }
    res.set("Content-Type", "text/csv");
    res.set("Content-Disposition", 'attachment; filename="waitlist.csv"');
    return res.send(lines.join("\n"));
  } catch (e) {
    console.error(e);
    return res.status(500).send("failed to export");
  }
});

app.get("/admin", basicAuth, (req, res) => {
  res.set("Content-Type", "text/html");
  res.send(ADMIN_HTML);
});

const ADMIN_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>Collectly Waitlist Admin</title>
<style>
  body { font-family: system-ui, sans-serif; margin: 0; padding: 24px; background: #0b0d12; color: #e8eaf0; }
  h1 { margin: 0 0 16px; }
  .bar { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; }
  button { padding: 8px 14px; border: 0; border-radius: 6px; background: #4f7cff; color: #fff; cursor: pointer; }
  button:hover { background: #3a63e0; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #222633; text-align: left; vertical-align: top; }
  th { background: #151923; position: sticky; top: 0; }
  .count { color: #9aa3b2; }
  .empty { color: #9aa3b2; padding: 24px 0; }
</style>
</head>
<body>
<h1>Collectly Waitlist</h1>
<div class="bar">
  <span class="count" id="count"></span>
  <button onclick="load()">Refresh</button>
  <a href="/api/admin/export"><button>Export CSV</button></a>
</div>
<div id="tableWrap"></div>
<script>
async function load() {
  const r = await fetch('/api/admin/waitlist');
  if (!r.ok) { document.getElementById('tableWrap').innerHTML = '<p class="empty">Auth failed. Reload page.</p>'; return; }
  const data = await r.json();
  document.getElementById('count').textContent = data.count + ' submissions';
  if (!data.count) { document.getElementById('tableWrap').innerHTML = '<p class="empty">No submissions yet.</p>'; return; }
  const cols = ['id','name','email','company','role','monthly_invoices','time_to_pay','would_pay','created_at'];
  let html = '<table><thead><tr>' + cols.map(c=>'<th>'+c+'</th>').join('') + '</tr></thead><tbody>';
  for (const e of data.entries) {
    html += '<tr>' + cols.map(c=>'<td>'+ (e[c]==null?'':String(e[c]).replace(/</g,'&lt;')) + '</td>').join('') + '</tr>';
  }
  html += '</tbody></table>';
  document.getElementById('tableWrap').innerHTML = html;
}
load();
</script>
</body>
</html>`;

module.exports = app;