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
    "INSERT INTO waitlist (name, email, company, role, monthly_invoices, time_to_pay, would_pay) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *",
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
  if (!pool) return res.status(503).json({ ok: false, connected: false, error: dbError || "not configured" });
  try {
    await pool.query("SELECT 1");
    return res.json({ ok: true, connected: true, storage: "neon" });
  } catch (e) {
    return res.status(503).json({ ok: false, connected: false, error: e.message });
  }
});

app.post("/api/waitlist", async (req, res) => {
  const { name, email, company, role, monthlyInvoices, timeToPay, wouldPay } = req.body || {};
  if (!name || !email) return res.status(400).json({ error: "name and email are required" });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return res.status(400).json({ error: "invalid email" });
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
    const escCsv = (v) => {
      const s = v == null ? "" : String(v);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = [cols.join(",")];
    for (const r of rows) lines.push(cols.map((c) => escCsv(r[c])).join(","));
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

const ADMIN_HTML = "<!doctype html>\n<html lang=\"en\"><head>\n<meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#000000\">\n<title>Collectly · Waitlist</title>\n<link rel=\"preconnect\" href=\"https://fonts.googleapis.com\"><link rel=\"preconnect\" href=\"https://fonts.gstatic.com\" crossorigin>\n<link href=\"https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap\" rel=\"stylesheet\">\n<style>\n:root{color-scheme:dark;--bg:#000;--surface:#090909;--line:#222;--line2:#191919;--text:#f4f4f5;--muted:#85858d;--dim:#5d5d65;--mint:#00e676;--mintbg:rgba(0,230,118,.1);--red:#fb7185;--radius:15px}\n*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:14px Geist,Inter,system-ui,sans-serif;letter-spacing:-.015em;-webkit-font-smoothing:antialiased}a{color:inherit;text-decoration:none}button,input{font:inherit}\n.shell{width:min(1240px,calc(100% - 48px));margin:auto;padding:34px 0}.topbar{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:26px;border-bottom:1px solid var(--line2)}\n.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:15px;letter-spacing:-.04em}.mark{width:29px;height:29px;border-radius:9px;background:var(--mint);color:#000;display:grid;place-items:center;font-weight:800}.brand small{display:block;color:var(--muted);font-size:10px;font-weight:500;letter-spacing:.08em;margin-top:3px}\n.actions{display:flex;align-items:center;gap:9px}.connection{font-size:11px;color:var(--muted);margin-right:7px}.dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--mint);margin-right:7px;box-shadow:0 0 10px #00e67655}\n.btn{height:37px;padding:0 13px;border:1px solid var(--line);border-radius:8px;background:transparent;color:var(--text);font-size:11px;font-weight:600;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.btn:hover{background:#111;border-color:#555}.primary{background:var(--mint);border-color:var(--mint);color:#000}.primary:hover{background:#22f08a;border-color:#22f08a}\n.intro{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;padding:40px 0 23px}.eyebrow{margin:0 0 11px;color:var(--mint);font-size:10px;letter-spacing:.16em;text-transform:uppercase;font-weight:700}h1{margin:0;font-size:clamp(30px,4vw,42px);line-height:1.05;letter-spacing:-.065em;font-weight:600}.sub{margin:10px 0 0;color:var(--muted);font-size:13px}.updated{font-size:10px;color:var(--dim);white-space:nowrap;padding-bottom:3px}\n.metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:11px}.metric{position:relative;overflow:hidden;background:var(--surface);border:1px solid var(--line2);border-radius:var(--radius);padding:19px;min-height:119px}.metric:before{content:\"\";position:absolute;top:0;left:18px;right:18px;height:1px;background:linear-gradient(90deg,transparent,#00e67680,transparent)}.metric-label{font-size:11px;color:var(--muted)}.metric-value{margin-top:17px;font-size:34px;line-height:1.1;font-weight:600;letter-spacing:-.06em;font-variant-numeric:tabular-nums}.metric-note{margin-top:5px;font-size:10px;color:var(--dim)}\n.panels{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(250px,.85fr);gap:11px;margin-top:11px}.panel{min-width:0;background:var(--surface);border:1px solid var(--line2);border-radius:var(--radius)}.panel-head{display:flex;justify-content:space-between;align-items:flex-start;padding:19px 20px 0;gap:10px}.panel-title{margin:0;font-size:13px;font-weight:600}.desc{margin-top:5px;font-size:10px;color:var(--muted)}.range{padding:5px 8px;border:1px solid #00e67640;border-radius:6px;background:var(--mintbg);color:var(--mint);font-size:9px;letter-spacing:.12em;font-weight:700}\n.chart{height:245px;padding:18px 15px 10px}.chart svg{width:100%;height:100%;overflow:visible}.gridline{stroke:#222;stroke-width:1}.axis{fill:#666;font-size:10px}.line{fill:none;stroke:var(--mint);stroke-width:2.5;stroke-linecap:round;stroke-linejoin:round}.area{fill:url(#fade)}.point{fill:#000;stroke:var(--mint);stroke-width:2}\n.roles{padding:21px 20px 23px}.role{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin-bottom:18px}.role:last-child{margin:0}.role-name{font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.role-count{font-size:11px;color:var(--muted);font-variant-numeric:tabular-nums}.track{grid-column:1/-1;height:5px;background:#202020;border-radius:99px;overflow:hidden}.fill{height:100%;background:var(--mint);border-radius:99px}\n.table-panel{margin-top:11px;overflow:hidden}.table-head{display:flex;justify-content:space-between;align-items:center;gap:14px;padding:19px 20px;border-bottom:1px solid var(--line2)}.search{width:225px;max-width:45vw;height:35px;padding:0 11px;border:1px solid var(--line);border-radius:8px;background:#080808;color:var(--text);font-size:11px;outline:none}.search:focus{border-color:#00e67688;box-shadow:0 0 0 3px #00e67612}.search::placeholder{color:#666}.scroll{overflow-x:auto}table{width:100%;min-width:740px;border-collapse:collapse}th{padding:13px 17px;background:#080808;text-align:left;color:#73737b;font-size:9px;letter-spacing:.12em;text-transform:uppercase;font-weight:600;white-space:nowrap}td{padding:14px 17px;border-top:1px solid var(--line2);font-size:11px;color:#d4d4d8;white-space:nowrap}tbody tr:hover{background:#0e0e0e}.person{display:flex;align-items:center;gap:9px}.avatar{width:28px;height:28px;display:grid;place-items:center;border-radius:8px;background:#171717;border:1px solid #292929;color:var(--mint);font-size:10px;font-weight:700}.name{font-weight:600;color:#f4f4f5}.email{margin-top:3px;color:#777;font-size:10px}.mono{font-variant-numeric:tabular-nums;color:#aaa}.pill{display:inline-flex;align-items:center;gap:6px;padding:5px 8px;border-radius:99px;background:var(--mintbg);color:var(--mint);font-size:9px;font-weight:600}.pill:before{content:\"\";width:5px;height:5px;border-radius:50%;background:var(--mint)}.empty{padding:38px 16px;text-align:center;color:var(--muted);font-size:11px}.error{color:var(--red)}\n.footer{display:flex;justify-content:space-between;gap:10px;padding-top:23px;color:#505058;font-size:9px;letter-spacing:.13em}.footer strong{color:#777}\n@media(max-width:800px){.shell{width:calc(100% - 32px);padding-top:23px}.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.panels{grid-template-columns:1fr}.chart{height:225px}.updated{display:none}}\n@media(max-width:520px){.shell{width:calc(100% - 24px)}.topbar{align-items:flex-start}.connection{display:none}.actions{gap:6px}.btn{height:34px;padding:0 9px;font-size:10px}.intro{padding:29px 0 19px;align-items:flex-start}.metrics{gap:8px}.metric{padding:15px;min-height:105px;border-radius:12px}.metric-value{font-size:29px;margin-top:14px}.panel-head,.roles{padding-left:15px;padding-right:15px}.table-head{align-items:flex-start;flex-direction:column;padding:16px}.search{width:100%;max-width:none}.footer{font-size:8px}}\n</style></head><body>\n<div class=\"shell\">\n<header class=\"topbar\"><a class=\"brand\" href=\"https://collectly-eight.vercel.app\"><span class=\"mark\">C</span><span>collectly<small>WAITLIST WORKSPACE</small></span></a><div class=\"actions\"><span class=\"connection\" id=\"dbStatus\"><i class=\"dot\"></i>Checking database</span><button class=\"btn\" id=\"refresh\" type=\"button\">↻ Refresh</button><a class=\"btn primary\" href=\"/api/admin/export\">↓ Export CSV</a></div></header>\n<main>\n<section class=\"intro\"><div><p class=\"eyebrow\">Early access · Acquisition</p><h1>Signup overview</h1><p class=\"sub\">A clear view of who's interested in Collectly.</p></div><div class=\"updated\" id=\"updated\">Waiting for data…</div></section>\n<section class=\"metrics\" aria-label=\"Waitlist metrics\">\n<article class=\"metric\"><div class=\"metric-label\">Total signups</div><div class=\"metric-value\" id=\"total\">—</div><div class=\"metric-note\">All-time registrations</div></article>\n<article class=\"metric\"><div class=\"metric-label\">Today</div><div class=\"metric-value\" id=\"today\">—</div><div class=\"metric-note\">Registrations today</div></article>\n<article class=\"metric\"><div class=\"metric-label\">Last 7 days</div><div class=\"metric-value\" id=\"week\">—</div><div class=\"metric-note\">Recent activity</div></article>\n<article class=\"metric\"><div class=\"metric-label\">Last 30 days</div><div class=\"metric-value\" id=\"month\">—</div><div class=\"metric-note\">Monthly acquisition</div></article></section>\n<section class=\"panels\"><article class=\"panel\"><div class=\"panel-head\"><div><h2 class=\"panel-title\">Signup activity</h2><div class=\"desc\">Daily registrations · last 14 days</div></div><span class=\"range\">14 DAYS</span></div><div class=\"chart\" id=\"chart\"><div class=\"empty\">Loading activity…</div></div></article>\n<article class=\"panel\"><div class=\"panel-head\"><div><h2 class=\"panel-title\">Audience breakdown</h2><div class=\"desc\">Registrations by role</div></div></div><div class=\"roles\" id=\"roles\"><div class=\"empty\">Loading audience…</div></div></article></section>\n<section class=\"panel table-panel\"><div class=\"table-head\"><div><h2 class=\"panel-title\">Recent signups</h2><div class=\"desc\" id=\"caption\">Loading registrations…</div></div><input class=\"search\" id=\"search\" type=\"search\" placeholder=\"Search name, email or company…\" aria-label=\"Search signups\"></div><div class=\"scroll\" id=\"tableWrap\"><div class=\"empty\">Loading signups…</div></div></section>\n</main><footer class=\"footer\"><span><strong>COLLECTLY</strong> · STOP CHASING. START COLLECTING.</span><span>WAITLIST ANALYTICS</span></footer>\n</div>\n<script>\nlet entries=[];\nconst el=id=>document.getElementById(id);\nconst esc=v=>String(v==null?\"\":v).replace(/[&<>\"']/g,c=>({\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\",\"'\":\"&#39;\"}[c]));\nconst dateOf=v=>{const d=new Date(v);return Number.isNaN(d.getTime())?null:d};\nconst keyOf=d=>d.getFullYear()+\"-\"+String(d.getMonth()+1).padStart(2,\"0\")+\"-\"+String(d.getDate()).padStart(2,\"0\");\nconst shortDate=d=>d.toLocaleDateString(undefined,{month:\"short\",day:\"numeric\"});\nfunction chart(rows){\n const today=new Date();const days=[];\n for(let i=13;i>=0;i--){const d=new Date(today);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);days.push({date:d,count:0});}\n const index={};days.forEach((d,i)=>index[keyOf(d.date)]=i);\n rows.forEach(r=>{const d=dateOf(r.created_at);if(d&&index[keyOf(d)]!==undefined)days[index[keyOf(d)]].count++;});\n const max=Math.max(1,...days.map(d=>d.count)),W=720,H=220,L=34,R=12,T=14,B=30,iw=W-L-R,ih=H-T-B;\n const x=i=>L+i*iw/13,y=n=>T+ih-n/max*ih;let grid=\"\";\n for(let i=0;i<=3;i++){const yy=T+i*ih/3,val=Math.ceil(max*(3-i)/3);grid+='<line class=\"gridline\" x1=\"'+L+'\" y1=\"'+yy+'\" x2=\"'+(W-R)+'\" y2=\"'+yy+'\"/><text class=\"axis\" x=\"3\" y=\"'+(yy+3)+'\">'+val+'</text>';}\n const pts=days.map((d,i)=>x(i)+\",\"+y(d.count)).join(\" \"),area=\"M\"+x(0)+\",\"+y(0)+\" L\"+pts.replace(/ /g,\" L\")+\" L\"+x(13)+\",\"+(T+ih)+\" L\"+x(0)+\",\"+(T+ih)+\" Z\";\n let marks=\"\",labels=\"\";\n days.forEach((d,i)=>{marks+='<circle class=\"point\" cx=\"'+x(i)+'\" cy=\"'+y(d.count)+'\" r=\"3.5\"><title>'+esc(shortDate(d.date)+\": \"+d.count)+'</title></circle>';if(i%3===0||i===13)labels+='<text class=\"axis\" text-anchor=\"middle\" x=\"'+x(i)+'\" y=\"'+(H-5)+'\">'+esc(shortDate(d.date))+'</text>';});\n el(\"chart\").innerHTML='<svg viewBox=\"0 0 '+W+' '+H+'\" role=\"img\" aria-label=\"Daily signups for the last 14 days\"><defs><linearGradient id=\"fade\" x1=\"0\" x2=\"0\" y1=\"0\" y2=\"1\"><stop offset=\"0%\" stop-color=\"#00e676\" stop-opacity=\".2\"/><stop offset=\"100%\" stop-color=\"#00e676\" stop-opacity=\"0\"/></linearGradient></defs>'+grid+'<path class=\"area\" d=\"'+area+'\"/><polyline class=\"line\" points=\"'+pts+'\"/>'+marks+labels+'</svg>';\n}\nfunction roles(rows){\n const counts={};rows.forEach(r=>{const role=(r.role||\"Not specified\").trim()||\"Not specified\";counts[role]=(counts[role]||0)+1;});\n const sorted=Object.entries(counts).sort((a,b)=>b[1]-a[1]);\n el(\"roles\").innerHTML=sorted.length?sorted.map(([name,count])=>'<div class=\"role\"><span class=\"role-name\">'+esc(name)+'</span><span class=\"role-count\">'+count+'</span><div class=\"track\"><div class=\"fill\" style=\"width:'+Math.max(3,count/rows.length*100)+'%\"></div></div></div>').join(\"\"):'<div class=\"empty\">No audience data yet.</div>';\n}\nfunction table(){\n const q=el(\"search\").value.trim().toLowerCase(),filtered=entries.filter(r=>[r.name,r.email,r.company,r.role].some(v=>String(v||\"\").toLowerCase().includes(q)));\n el(\"caption\").textContent=filtered.length+\" of \"+entries.length+\" registrations\";\n if(!filtered.length){el(\"tableWrap\").innerHTML='<div class=\"empty\">'+(q?\"No signups match that search.\":\"No signups yet. Your first registrations will appear here.\")+'</div>';return;}\n let out=\"<table><thead><tr><th>Person</th><th>Company</th><th>Role</th><th>Monthly invoices</th><th>Joined</th><th>Status</th></tr></thead><tbody>\";\n filtered.forEach(r=>{const d=dateOf(r.created_at),initials=String(r.name||\"?\").trim().split(/\\s+/).slice(0,2).map(x=>x[0]||\"\").join(\"\").toUpperCase();\n out+='<tr><td><div class=\"person\"><span class=\"avatar\">'+esc(initials)+'</span><div><div class=\"name\">'+esc(r.name||\"Unnamed\")+'</div><div class=\"email\">'+esc(r.email||\"\")+'</div></div></div></td><td>'+esc(r.company||\"—\")+'</td><td>'+esc(r.role||\"—\")+'</td><td class=\"mono\">'+esc(r.monthly_invoices||\"—\")+'</td><td class=\"mono\">'+(d?esc(d.toLocaleDateString()):\"—\")+'</td><td><span class=\"pill\">Joined</span></td></tr>';});\n el(\"tableWrap\").innerHTML=out+\"</tbody></table>\";\n}\nfunction render(rows){\n entries=Array.isArray(rows)?rows:[];const now=new Date(),today=new Date(now);today.setHours(0,0,0,0);\n const week=new Date(now);week.setDate(week.getDate()-7);const month=new Date(now);month.setDate(month.getDate()-30);\n const dates=entries.map(r=>dateOf(r.created_at)).filter(Boolean);\n el(\"total\").textContent=entries.length;el(\"today\").textContent=dates.filter(d=>d>=today).length;el(\"week\").textContent=dates.filter(d=>d>=week).length;el(\"month\").textContent=dates.filter(d=>d>=month).length;\n el(\"updated\").textContent=\"Updated \"+now.toLocaleTimeString([],{hour:\"2-digit\",minute:\"2-digit\"});chart(entries);roles(entries);table();\n}\nasync function load(){\n const b=el(\"refresh\");b.disabled=true;b.textContent=\"Loading…\";\n try{\n  const health=await fetch(\"/api/health\").then(r=>r.json()).catch(()=>({connected:false}));\n  el(\"dbStatus\").innerHTML=health.connected?'<i class=\"dot\"></i>Database connected':'<i class=\"dot\" style=\"background:#fb7185\"></i>Database unavailable';\n  const response=await fetch(\"/api/admin/waitlist\",{cache:\"no-store\"});if(!response.ok)throw new Error(\"Could not load signups (\"+response.status+\")\");\n  const data=await response.json();render(data.entries||[]);\n }catch(e){el(\"tableWrap\").innerHTML='<div class=\"empty error\">'+esc(e.message||\"Unable to load signups.\")+'</div>';el(\"caption\").textContent=\"Could not load registrations\";el(\"chart\").innerHTML='<div class=\"empty error\">Signup activity unavailable.</div>';el(\"roles\").innerHTML='<div class=\"empty\">Audience data unavailable.</div>';}\n finally{b.disabled=false;b.textContent=\"↻ Refresh\";}\n}\nel(\"refresh\").addEventListener(\"click\",load);el(\"search\").addEventListener(\"input\",table);load();\n</script></body></html>";

module.exports = app;
