(function(){
"use strict";
var API="https://collectly-waitlist-backend.vercel.app";
var entries=[];
var $=function(id){return document.getElementById(id);};
var esc=function(v){return String(v==null?"":v).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});};
var dateOf=function(v){var d=new Date(v);return Number.isNaN(d.getTime())?null:d;};
var keyOf=function(d){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");};
var shortDate=function(d){return d.toLocaleDateString(undefined,{month:"short",day:"numeric"});};
function renderChart(rows){
 var today=new Date(),days=[];
 for(var i=13;i>=0;i--){var d=new Date(today);d.setHours(0,0,0,0);d.setDate(d.getDate()-i);days.push({date:d,count:0});}
 var index={};days.forEach(function(d,i){index[keyOf(d.date)]=i;});
 rows.forEach(function(r){var d=dateOf(r.created_at);if(d&&index[keyOf(d)]!==undefined)days[index[keyOf(d)]].count++;});
 var max=Math.max(4,...days.map(function(d){return d.count;})),W=720,H=220,L=34,R=12,T=14,B=30,iw=W-L-R,ih=H-T-B;
 var x=function(i){return L+i*iw/13;},y=function(n){return T+ih-n/max*ih;},grid="";
 for(var j=0;j<=4;j++){var yy=T+j*ih/4,val=max-j;grid+='<line class="gridline" x1="'+L+'" y1="'+yy+'" x2="'+(W-R)+'" y2="'+yy+'"/><text class="axis" x="3" y="'+(yy+3)+'">'+val+'</text>';}
 var pts=days.map(function(d,i){return x(i)+","+y(d.count);}).join(" "),area="M"+x(0)+","+y(0)+" L"+pts.replace(/ /g," L")+" L"+x(13)+","+(T+ih)+" L"+x(0)+","+(T+ih)+" Z",marks="",labels="";
 days.forEach(function(d,i){marks+='<circle class="point" cx="'+x(i)+'" cy="'+y(d.count)+'" r="3.5"><title>'+esc(shortDate(d.date)+": "+d.count)+'</title></circle>';if(i%3===0||i===13)labels+='<text class="axis" text-anchor="middle" x="'+x(i)+'" y="'+(H-5)+'">'+esc(shortDate(d.date))+'</text>';});
 $("chart").innerHTML='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Daily signups for the last 14 days"><defs><linearGradient id="fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#00e676" stop-opacity=".2"/><stop offset="100%" stop-color="#00e676" stop-opacity="0"/></linearGradient></defs>'+grid+'<path class="chart-area" d="'+area+'"/><polyline class="chart-line" points="'+pts+'"/>'+marks+labels+'</svg>';
}
function renderRoles(rows){
 var counts={};rows.forEach(function(r){var role=(r.role||"Not specified").trim()||"Not specified";counts[role]=(counts[role]||0)+1;});
 var sorted=Object.entries(counts).sort(function(a,b){return b[1]-a[1];});
 $("roles").innerHTML=sorted.length?sorted.map(function(pair){var name=pair[0],count=pair[1];return '<div class="role"><span class="role-name">'+esc(name)+'</span><span class="role-count">'+count+'</span><div class="track"><div class="fill" style="width:'+Math.max(3,count/rows.length*100)+'%"></div></div></div>';}).join(""):'<div class="empty">No audience data yet.</div>';
}
function renderTable(){
 var q=$("search").value.trim().toLowerCase(),filtered=entries.filter(function(r){return [r.name,r.email,r.company,r.role].some(function(v){return String(v||"").toLowerCase().includes(q);});});
 $("caption").textContent=filtered.length+" of "+entries.length+" registrations";
 if(!filtered.length){$("tableWrap").innerHTML='<div class="empty">'+(q?"No signups match that search.":"No signups yet. Your first registrations will appear here.")+'</div>';return;}
 var out="<table><thead><tr><th>Person</th><th>Company</th><th>Role</th><th>Monthly invoices</th><th>Joined</th><th>Status</th></tr></thead><tbody>";
 filtered.forEach(function(r){var d=dateOf(r.created_at),initials=String(r.name||"?").trim().split(/\s+/).slice(0,2).map(function(x){return x[0]||"";}).join("").toUpperCase();
 out+='<tr><td><div class="person"><span class="avatar">'+esc(initials)+'</span><div><div class="person-name">'+esc(r.name||"Unnamed")+'</div><div class="email">'+esc(r.email||"")+'</div></div></div></td><td>'+esc(r.company||"—")+'</td><td>'+esc(r.role||"—")+'</td><td class="mono">'+esc(r.monthly_invoices||"—")+'</td><td class="mono">'+(d?esc(d.toLocaleDateString()):"—")+'</td><td><span class="pill">Joined</span></td></tr>';});
 $("tableWrap").innerHTML=out+"</tbody></table>";
}
function render(rows){
 entries=Array.isArray(rows)?rows:[];var now=new Date(),today=new Date(now);today.setHours(0,0,0,0);
 var week=new Date(now);week.setDate(week.getDate()-7);var month=new Date(now);month.setDate(month.getDate()-30);
 var dates=entries.map(function(r){return dateOf(r.created_at);}).filter(Boolean);
 $("total").textContent=entries.length;$("today").textContent=dates.filter(function(d){return d>=today;}).length;$("week").textContent=dates.filter(function(d){return d>=week;}).length;$("month").textContent=dates.filter(function(d){return d>=month;}).length;
 $("updated").textContent="Updated "+now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});renderChart(entries);renderRoles(entries);renderTable();
}
async function load(){
 var b=$("refreshBtn");b.disabled=true;b.textContent="Loading…";
 try{
  var health=await fetch(API+"/api/health").then(function(r){return r.json();}).catch(function(){return {connected:false};});
  $("dbStatus").innerHTML=health.connected?'<i class="status-dot"></i>Database connected':'<i class="status-dot" style="background:#fb7185"></i>Database unavailable';
  var response=await fetch(API+"/api/admin/waitlist",{cache:"no-store"});if(!response.ok)throw new Error("Could not load signups ("+response.status+")");
  var data=await response.json();render(data.entries||[]);
 }catch(e){$("tableWrap").innerHTML='<div class="empty error">'+esc(e.message||"Unable to load signups.")+'</div>';$("caption").textContent="Could not load registrations";$("chart").innerHTML='<div class="empty error">Signup activity unavailable.</div>';$("roles").innerHTML='<div class="empty">Audience data unavailable.</div>';}
 finally{b.disabled=false;b.textContent="↻ Refresh";}
}
$("refreshBtn").addEventListener("click",load);$("search").addEventListener("input",renderTable);load();
})();