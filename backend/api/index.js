const express = require("express");
const cors = require("cors");
const { Pool } = require("pg");

const app = express();
app.use(cors({ origin: ["https://collectly-eight.vercel.app", "https://collectly-waitlist.vercel.app"] }));
app.use(express.json());

let pool = null;
let dbError = null;
function initDb() {
  const url = process.env.DATABASE_URL;
  if (!url) { dbError = "DATABASE_URL missing"; return; }
  try {
    pool = new Pool({ connectionString: url, ssl: { rejectUnauthorized: false }, connectionTimeoutMillis: 5000 });
  } catch (e) {
    dbError = e.message;
    pool = null;
  }
}
initDb();

async function addEntry(entry) {
  if (!pool) throw new Error(dbError || "Database not configured");
  const { rows } = await pool.query(
    `INSERT INTO waitlist (name, email, company, role, monthly_invoices, time_to_pay, would_pay)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [entry.name, entry.email, entry.company || null, entry.role || null, entry.monthlyInvoices || null, entry.timeToPay || null, entry.wouldPay || null]
  );
  return rows[0];
}

async function listEntries() {
  if (!pool) return [];
  const { rows } = await pool.query("SELECT * FROM waitlist ORDER BY created_at DESC");
  return rows;
}

app.get("/api/health", async (req, res) => {
  if (!pool) {
    return res.status(503).json({ ok: false, connected: false, error: dbError || "not configured" });
  }
  try {
    await pool.query("SELECT 1");
    return res.json({ ok: true, connected: true, storage: "neon" });
  } catch (e) {
    return res.status(503).json({ ok: false, connected: false, error: e.message });
  }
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
    return res.status(500).json({ error: e.message || "failed to save" });
  }
});

app.get("/api/admin/waitlist", async (req, res) => {
  try {
    const rows = await listEntries();
    return res.json({ count: rows.length, entries: rows });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message || "failed to load" });
  }
});

app.get("/api/admin/export", async (req, res) => {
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

app.get("/admin", (req, res) => {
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
  .bar { display: flex; gap: 12px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
  button { padding: 8px 14px; border: 0; border-radius: 6px; background: #4f7cff; color: #fff; cursor: pointer; }
  button:hover { background: #3a63e0; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { padding: 8px 10px; border-bottom: 1px solid #222633; text-align: left; vertical-align: top; }
  th { background: #151923; position: sticky; top: 0; }
  .count { color: #9aa3b2; }
  .empty { color: #9aa3b2; padding: 24px 0; }
  .status { font-size: 13px; color: #9aa3b2; }
</style>
</head>
<body>
<h1>Collectly Waitlist</h1>
<div class="bar">
  <span class="count" id="count"></span>
  <span class="status" id="status"></span>
  <button onclick="load()">Refresh</button>
  <a href="/api/admin/export"><button>Export CSV</button></a>
</div>
<div id="tableWrap"></div>
<script>
async function load() {
  const r = await fetch('/api/admin/waitlist');
  if (!r.ok) { document.getElementById('tableWrap').innerHTML = '<p class="empty">Failed to load.</p>'; return; }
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
fetch('/api/health').then(r=>r.json()).then(d=>{
  document.getElementById('status').textContent = d.connected ? 'DB connected' : ('DB: ' + (d.error||'not connected'));
}).catch(()=>{});
load();
</script>
</body>
</html>`;

module.exports = app;