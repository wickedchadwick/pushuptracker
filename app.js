const KEY = "pushup-tracker-v1";
const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
};
const defaultData = () => ({version:1, entries:[], targets:{[todayKey()]:20}, defaultTarget:20});
let data = loadData();
function loadData(){
  try { const saved=JSON.parse(localStorage.getItem(KEY)); if(saved && Array.isArray(saved.entries)) return {...defaultData(),...saved}; }
  catch(e) {}
  return defaultData();
}
function save(){ localStorage.setItem(KEY,JSON.stringify(data)); render(); }
function targetFor(day=todayKey()){
  const dated=Object.keys(data.targets||{}).filter(k=>k<=day).sort();
  return dated.length ? data.targets[dated[dated.length-1]] : (data.defaultTarget||20);
}
function totalFor(day){return data.entries.filter(e=>e.day===day).reduce((s,e)=>s+e.reps,0)}
function fmtTime(iso){return new Date(iso).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}
function fmtDate(day){return new Date(day+"T12:00:00").toLocaleDateString([], {weekday:"short",month:"short",day:"numeric",year:"numeric"})}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

const TRACKING_START = "2026-11-07";
function dateShift(day,offset){
  const d=new Date(day+"T12:00:00");
  d.setDate(d.getDate()+offset);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function starsFor(day){
  if(day<TRACKING_START)return 0;
  const total=totalFor(day),goal=targetFor(day);
  if(total<goal)return 0;
  if(total>=goal*2)return 3;
  if(total>=goal*1.5)return 2;
  return 1;
}
function streakStats(){
  const today=todayKey();
  let cursor;
  if(totalFor(today)>=targetFor(today)) cursor=today;
  else if(totalFor(today)===0) cursor=dateShift(today,-1);
  else return {current:0,best:bestStreak()};
  let current=0;
  while(cursor>=TRACKING_START && totalFor(cursor)>=targetFor(cursor)){
    current++;
    cursor=dateShift(cursor,-1);
  }
  return {current,best:bestStreak()};
}
function bestStreak(){
  const today=todayKey();
  const days=[...new Set(data.entries.map(e=>e.day).filter(d=>d>=TRACKING_START && d<=today))].sort();
  let best=0,run=0,previous=null;
  for(const day of days){
    if(totalFor(day)>=targetFor(day)){
      run=previous===dateShift(day,-1)?run+1:1;
      best=Math.max(best,run);
      previous=day;
    }else{
      run=0;previous=null;
    }
  }
  return best;
}
function renderDashboard(){
  const today=todayKey();
  const eligible=data.entries.filter(e=>e.day>=TRACKING_START && e.day<=today);
  const total=eligible.reduce((sum,e)=>sum+Number(e.reps||0),0);
  const elapsedDays=Math.max(1,Math.floor((new Date(today+"T12:00:00")-new Date(TRACKING_START+"T12:00:00"))/86400000)+1);
  const goals=[...new Set(eligible.map(e=>e.day))].filter(day=>totalFor(day)>=targetFor(day)).length;
  const streak=streakStats();
  document.getElementById("lifetimeTotal").textContent=total.toLocaleString();
  document.getElementById("dailyAverage").textContent=(total/elapsedDays).toFixed(1);
  document.getElementById("currentStreak").textContent=streak.current;
  document.getElementById("bestStreak").textContent=streak.best;
  document.getElementById("goalDays").textContent=goals;
  const stars=starsFor(today);
  document.getElementById("todayStars").textContent="★".repeat(stars)+"☆".repeat(3-stars);
  document.getElementById("todayBadgeText").textContent=
    stars===3?"Double your goal — outstanding!":
    stars===2?"150% of your goal — great effort!":
    stars===1?"Daily goal achieved. Nice work!":
    "Reach your daily goal to earn your first star.";
  const milestones=[3,7,14,30,60,100];
  document.getElementById("streakMilestones").innerHTML=milestones.map(n=>
    `<span class="milestone ${streak.best>=n?"earned":""}">${streak.best>=n?"★ ":""}${n} days</span>`
  ).join("");
  const chart=document.getElementById("progressChart");
  const dates=Array.from({length:30},(_,i)=>dateShift(today,i-29));
  const values=dates.map(day=>day<TRACKING_START?0:totalFor(day));
  const goalsForDates=dates.map(day=>day<TRACKING_START?0:targetFor(day));
  const max=Math.max(1,...values,...goalsForDates);
  chart.innerHTML=dates.map((day,i)=>{
    const value=values[i],goal=goalsForDates[i];
    const height=value?Math.max(3,value/max*100):0;
    const title=`${fmtDate(day)}: ${value} push-ups${goal?` · Goal ${goal}`:" · Before tracking began"}`;
    return `<div class="bar-wrap" title="${escapeHtml(title)}"><div class="bar ${goal&&value>=goal?"goal-met":""}" style="height:${height}%"></div><span class="bar-label">${i%5===0?new Date(day+"T12:00:00").getDate():""}</span></div>`;
  }).join("");
}

function render(){
  const day=todayKey(), total=totalFor(day), goal=targetFor(day), entries=data.entries.filter(e=>e.day===day).sort((a,b)=>b.timestamp.localeCompare(a.timestamp));
  document.getElementById("todayTotal").innerHTML=`${total} <small>push-ups</small>`;
  document.getElementById("targetLabel").textContent=goal;
  document.getElementById("targetValue").textContent=goal;
  document.getElementById("targetInput").value=goal;
  document.getElementById("progressFill").style.width=Math.min(100,goal?total/goal*100:0)+"%";
  const msg=document.getElementById("progressMessage");
  msg.textContent=total>=goal?`Target reached! ${total-goal} above your goal.`:`${goal-total} more to reach today's target.`;
  msg.className=total>=goal?"muted done":"muted";
  document.getElementById("setCount").textContent=`${entries.length} ${entries.length===1?"set":"sets"}`;
  const list=document.getElementById("entries");
  list.innerHTML=entries.length?entries.map(e=>`<div class="entry"><div class="entry-main"><div class="entry-count">${e.reps} push-ups</div><div class="entry-time">${fmtTime(e.timestamp)}</div></div><div class="entry-actions"><button class="secondary" data-edit="${escapeHtml(e.id)}">Edit</button><button class="delete" data-delete="${escapeHtml(e.id)}">Delete</button></div></div>`).join(""):`<p class="empty">No push-ups logged yet today.</p>`;
  attachEntryActions();
  renderHistory();
  renderDashboard();
}
function attachEntryActions(){
  document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{
    if(confirm("Delete this entry?")){data.entries=data.entries.filter(e=>e.id!==b.dataset.delete);save()}
  }));
  document.querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>showEditForm(b.dataset.edit)));
}
function showEditForm(id){
  const e=data.entries.find(x=>x.id===id); if(!e)return;
  const container=document.getElementById("history");
  if(container.hidden){
    container.hidden=false;
    document.getElementById("showHistory").textContent="Hide history";
  }
  let form=document.getElementById("edit-"+CSS.escape(id));
  if(form){form.remove();return}
  form=document.createElement("div");form.className="edit-form";form.id="edit-"+id;
  const dt=new Date(e.timestamp);
  const dateVal=`${dt.getFullYear()}-${String(dt.getMonth()+1).padStart(2,"0")}-${String(dt.getDate()).padStart(2,"0")}`;
  const timeVal=`${String(dt.getHours()).padStart(2,"0")}:${String(dt.getMinutes()).padStart(2,"0")}`;
  form.innerHTML=`<label>Date<input type="date" class="edit-date" value="${dateVal}"></label><label>Time<input type="time" class="edit-time" value="${timeVal}"></label><label>Reps<input type="number" class="edit-reps" min="1" max="500" value="${e.reps}"></label><div class="edit-actions"><button class="secondary cancel-edit">Cancel</button><button class="primary save-edit">Save changes</button></div>`;
  const entryRow=container.querySelector(`[data-history-entry="${CSS.escape(id)}"]`);
  if(entryRow) entryRow.after(form);
  else container.appendChild(form);
  form.querySelector(".cancel-edit").addEventListener("click",()=>form.remove());
  form.querySelector(".save-edit").addEventListener("click",()=>{
    const date=form.querySelector(".edit-date").value, time=form.querySelector(".edit-time").value, reps=Math.floor(Number(form.querySelector(".edit-reps").value));
    if(!date||!time||!Number.isInteger(reps)||reps<1||reps>500){alert("Please enter a valid date, time and rep count (1–500).");return}
    const [y,m,d]=date.split("-").map(Number),[hh,mm]=time.split(":").map(Number);
    const corrected=new Date(y,m-1,d,hh,mm,0,0);
    e.timestamp=corrected.toISOString();e.day=date;e.reps=reps;
    save();
  });
}
function renderHistory(){
  const days=[...new Set(data.entries.map(e=>e.day))].sort().reverse();
  const target=document.getElementById("history");
  target.innerHTML=days.length?days.map(d=>{
    const dayEntries=data.entries.filter(e=>e.day===d).sort((a,b)=>b.timestamp.localeCompare(a.timestamp));
    const dayStars=starsFor(d);
    return `<div class="history-day"><strong>${fmtDate(d)} <span class="history-stars">${"★".repeat(dayStars)}${"☆".repeat(3-dayStars)}</span></strong><span>${totalFor(d)} push-ups · Goal ${targetFor(d)} · ${dayEntries.length} sets</span>${dayEntries.map(e=>`<div class="entry" data-history-entry="${escapeHtml(e.id)}"><div class="entry-main"><div class="entry-count">${e.reps} push-ups</div><div class="entry-time">${fmtTime(e.timestamp)}</div></div><div class="entry-actions"><button class="secondary" data-edit="${escapeHtml(e.id)}">Edit</button><button class="delete" data-delete="${escapeHtml(e.id)}">Delete</button></div></div>`).join("")}</div>`;
  }).join(""):`<p class="empty">Your completed days will appear here.</p>`;
  attachEntryActions();
}
function toast(message){const el=document.getElementById("toast");el.textContent=message;setTimeout(()=>{if(el.textContent===message)el.textContent=""},2500)}
document.getElementById("logButton").addEventListener("click",()=>{
  const reps=Math.floor(Number(document.getElementById("repsInput").value));
  if(!Number.isFinite(reps)||reps<1||reps>500){toast("Enter a number between 1 and 500.");return}
  const now=new Date();
  data.entries.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random(),reps,day:todayKey(),timestamp:now.toISOString()});
  save();toast(`Logged ${reps} push-ups at ${fmtTime(now.toISOString())}.`);
});
function changeTarget(delta){const next=Math.max(1,Math.min(10000,targetFor()+delta));document.getElementById("targetInput").value=next;applyTarget(next)}
function applyTarget(n){
  if(!Number.isInteger(n)||n<1||n>10000){toast("Enter a target between 1 and 10,000.");return}
  data.targets[todayKey()]=n;data.defaultTarget=n;save();toast("Today's target updated.");
}
document.getElementById("minusTarget").addEventListener("click",()=>changeTarget(-1));
document.getElementById("plusTarget").addEventListener("click",()=>changeTarget(1));
document.getElementById("saveTarget").addEventListener("click",()=>applyTarget(Math.floor(Number(document.getElementById("targetInput").value))));
document.getElementById("showHistory").addEventListener("click",()=>{const h=document.getElementById("history"),b=document.getElementById("showHistory");h.hidden=!h.hidden;b.textContent=h.hidden?"Show history":"Hide history"});
document.getElementById("exportButton").addEventListener("click",()=>{
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");
  a.href=url;a.download=`pushup-backup-${todayKey()}.json`;a.click();URL.revokeObjectURL(url);
  document.getElementById("backupStatus").textContent="Backup downloaded. Keep it somewhere safe.";
});
document.getElementById("importInput").addEventListener("change",async ev=>{
  const file=ev.target.files[0];if(!file)return;
  try{
    const imported=JSON.parse(await file.text());
    if(imported.version!==1||!Array.isArray(imported.entries)||!imported.targets)throw new Error("This doesn't look like a valid tracker backup.");
    if(!confirm("Restore this backup? It will replace the records currently on this device."))return;
    data=imported;save();document.getElementById("backupStatus").textContent="Backup restored successfully.";
  }catch(err){document.getElementById("backupStatus").textContent=err.message||"Could not read that backup file."}
  ev.target.value="";
});
// Default the manual-entry date to yesterday so the backfill form is ready to use.
const pastDateInput=document.getElementById("pastDate");
const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);
pastDateInput.value=`${yesterday.getFullYear()}-${String(yesterday.getMonth()+1).padStart(2,"0")}-${String(yesterday.getDate()).padStart(2,"0")}`;
document.getElementById("addPastEntry").addEventListener("click",()=>{
  const date=pastDateInput.value,time=document.getElementById("pastTime").value,reps=Math.floor(Number(document.getElementById("pastReps").value));
  const status=document.getElementById("manualStatus");
  if(!date||!time||!Number.isInteger(reps)||reps<1||reps>500){status.textContent="Enter a valid date, time and rep count (1–500).";return}
  const [y,m,d]=date.split("-").map(Number),[hh,mm]=time.split(":").map(Number);
  const entered=new Date(y,m-1,d,hh,mm,0,0);
  if(Number.isNaN(entered.getTime())||entered.getTime()>Date.now()){status.textContent="Please choose a valid date and time that is not in the future.";return}
  data.entries.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now())+Math.random(),reps,day:date,timestamp:entered.toISOString()});
  save();status.textContent=`Added ${reps} push-ups for ${fmtDate(date)} at ${fmtTime(entered.toISOString())}.`;
});

if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
render();