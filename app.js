"use strict";
const $ = selector => document.querySelector(selector);
const chapters = ["Call", "Details", "Help", "Contacts", "Police", "Dark screen", "Dispatch", "Arrival", "Review"];
const contacts = [["Asha", "Sister", "0.4"], ["Neha", "Friend", "0.9"], ["Ravi", "Brother", "1.3"], ["Isha", "Friend", "1.8"], ["Dev", "Cousin", "2.5"]];
const zones = [
  ["Market", 42, "8–10 pm", "Review extra evening patrols near the market."],
  ["Riverside", 23, "6–8 pm", "Check coverage along the river during the evening commute."],
  ["Gardens", 11, "4–6 pm", "Review afternoon staffing with the local team."]
];
let scene = 0, hasCall = true, playing = false, timer, zone = 0, trigger = 0;
const triggers = ["Voice", "Silent SOS", "Text"];
const names = ["Mira’s phone", "Mira’s call", "Mira", "Trusted contacts", "Police desk", "Mira & the station", "Response team", "Mira’s circle", "Station review"];
const phone = body => `<div class="handset"><div class="notch"></div>${body}</div>`;
const tag = title => `<span class="screenlabel">${title}</span>`;
const wave = () => `<div class="signal" aria-hidden="true">${Array.from({length:51}, (_,i) =>
  `<i style="height:${5 + (27 + 59 * Math.abs(Math.sin(i*2.6))) * (Math.exp(-(((i-19)/8)**2)) + .55*Math.exp(-(((i-35)/6)**2)))}%;animation-delay:${-(i%11)*.1}s"></i>`).join("")}</div>`;
const cabLine = "I’m in a blue cab, number 4821. We just passed the river bridge.";
const alertKey = "SA–042";
function journeyMap(phase) {
  const movement = ["firstFix", "laterFix", "meeting"][phase];
  return `<div class="ride-map ${movement}" role="img" aria-label="${["Mira’s cab moves from the bridge toward Market Road","The cab continues past Market Road to Garden Square","Patrol and ambulance markers meet Mira at Garden Square"][phase]}">
   <svg viewBox="0 0 400 194" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="blocks" width="68" height="51" patternUnits="userSpaceOnUse" patternTransform="rotate(-19)">
     <path d="M0 0H68V51H0Z M23 0V51 M0 30H68" fill="none" stroke="#365555" stroke-width="1.6"/>
    </pattern></defs>
    <rect width="400" height="194" fill="url(#blocks)"/>
    <g fill="none" stroke-linecap="round">
     <path d="M-20 68Q85 126 139 59T410 18" stroke="#1f6b72" stroke-width="22"/>
     <path d="M-25 187L420 32M46 -20L136 225M290 -10L370 210M0 0L390 218M3 143L392 8" stroke="#567773" stroke-width="5"/>
     <path d="M55 159L204 107L191 78L319 33" stroke="#ffbc95" stroke-width="4" stroke-dasharray="5 7"/>
    </g>
   </svg>
   <span class="startSpot">Bridge</span><span class="endSpot">Garden Sq.</span>
   <i class="cab-marker"></i>
   ${phase===2?'<b class="unit patrol">P</b><b class="unit medic">+</b>':''}
  </div>`;
}
function switcher(labels,selected,action){
  return `<div class="switcher">${labels.map((label,i)=>`<button type="button" data-${action}="${i}" aria-pressed="${i===selected}">${label}</button>`).join("")}</div>`;
}
function board(title, right, body) {
  return `<div class="desk"><div class="desk-head">${tag(title)}<strong>${right}</strong></div>${body}</div>`;
}
function reportCard() {
  const [area, count, time, recommendation] = zones[zone];
  return board("Monthly briefing", "Sample data", `<div class="totalrow"><b>76 alerts</b><span>72 closed · 4 open</span></div>
   <div class="zones">${zones.map(([label,n],i)=>`<button type="button" aria-pressed="${zone===i}" data-zone="${i}">
   <span>${label}</span><span class="meter"><i style="width:${100*n/42}%"></i></span><b>${n}</b></button>`).join("")}</div>
   <small>Alert volume · red high / amber medium / green low</small>
   <div class="brief">${tag("AI outlook · illustrative")}<b>${area} · ${time}</b>${recommendation}</div>
   <div class="report-end">Monthly report sent to district office ✓</div>`);
}
function storyFrame(index) {
  switch(index) {
    case 0: return ["A late ride home.", "Mira feels uneasy in her cab. She taps Fake Call. Her phone rings as if her sister were calling.", "Answer fake call →", "Skip the call, use voice only",
      phone(`${tag("Incoming call")}<div class="portrait">A</div><div class="caller">Asha</div><small>Mobile · Sister</small><div class="ringing"><span>☎</span></div><small>Simulated call</small>`)];
    case 1: return ["“I’m in a blue cab.”", "Mira speaks as if she’s talking to Asha. The proposed app keeps a recording of the ride details. Nothing has gone to police.", "She says “Help” →", "End call safely",
      phone(`${tag("Asha · Fake call")}<div class="red-label">● &nbsp; Recording preview</div>${wave()}<div class="call-quote">“${cabLine}”</div><small>Private · No alert sent</small>`)];
    case 2: return [trigger===0?"Her voice is enough.":trigger===1?"A quieter signal.":"A written request.",
      [ "Her phone is in her bag. Mira calls out for help. An emergency alert starts without a tap.",
        "If speaking feels unsafe and her phone is within reach, Mira can use silent SOS instead.",
        "Mira can also send a written request for help when she can reach her phone."][trigger],
      "Follow the alert →", hasCall?"Try without a fake call":"Try with a fake call",
      `<div class="trigger-screen">${tag("Emergency alert · "+alertKey)}${wave()}<div class="spoken">${["“Help!”","Silent SOS","“I need help.”"][trigger]}</div>
      <div class="red-label">${trigger===1?"Silent alert active":"Alarm active"} · GPS shared</div>
      <small>Try another signal</small>${switcher(triggers,trigger,"trigger")}</div>`];
    case 3: return ["Who’s closest?", "Saheli calls and alerts her five nearest trusted contacts, starting with Asha. All five receive a link to Mira’s moving location.", "See police alert →", "",
      board("Call & location alerts", "Nearest first", `<div class="people-list">${contacts.map(([n,r,d],i)=>`<div style="--delay:${i*.32}s"><span class="initial">${n[0]}</span><div><b>${n}</b><small>${r}</small></div><span>${d} km</span><b>${i?"Sent ✓":"Answered"}</b></div>`).join("")}</div><div class="sister-note">Asha &nbsp; · &nbsp; “I can see you moving. I’m here.”</div>`)];
    case 4: return ["Straight to the station.", "The alert goes directly to the nearest police station’s dashboard. The nearest ambulance team sees the same moving location."+(hasCall?" The officer can review the recorded call.":""),
      "Acknowledge alert →", "",
      board("River station", "● Incoming alarm", `<div class="ticket">${alertKey} · ${triggers[trigger]} <span>Ambulance notified ✓</span></div>
      ${journeyMap(0)}<div class="mapfooter">Mira · GPS updating <span>Bridge → Market Rd</span></div>
      ${hasCall?`<details class="attachment"><summary>Call recording attached · View transcript</summary><div>“${cabLine}”</div></details>`:'<div class="attachment">No prior call · No recording attached</div>'}`)];
    case 5: return ["The screen goes dark.", "Someone tries to switch off Mira’s phone. The simulated shutdown leaves the device powered on. Her circle and responders still see the cab move.", "Dispatch units →", "",
      `<div class="dark-demo"><div class="blank-wrap"><div class="blank-phone"></div><small>Mira’s screen</small></div>
      <div class="tracking">${tag("Police dashboard")}${journeyMap(1)}<b>GPS still updating</b><small>Market Rd → Garden Sq.</small></div></div>
      <div class="continuity">${alertKey} · Acknowledged · ${trigger===1?"Silent alert":"Alarm"} still active</div>`];
    case 6: return ["Help is on the way.", "The officer sends a patrol to Mira’s latest location. The ambulance crew follows the same update as the cab stops at Garden Square.", "Confirm arrival →", "",
      board("Joint response", alertKey, `${journeyMap(2)}<div class="responder"><b>P</b>Patrol 04 <span>Dispatched ✓</span></div><div class="responder"><b>+</b>Ambulance 02 <span>Dispatched ✓</span></div>`)];
    case 7: return ["“I’m with them now.”", "The patrol and medical team reach Mira. She checks in with Asha. The officer confirms assistance, closes the alert and ends location sharing.", "See monthly review →", "Replay the ride",
      board("Garden Square", "Closed ✓", `<div class="bubble">Mira, are you there?<small>Asha</small></div><div class="bubble mine">I’m with them now. Can you stay on the phone?<small>Mira</small></div><div class="bubble">I’m right here.<small>Asha</small></div><div class="report-end">${alertKey} · Responders on scene · Sharing ended</div>`)];
    case 8: return ["The month in view.", "At month’s end, the station automatically sends a summary to district officers. Explore each zone’s alert volume and suggested patrol window. These figures are fictional.", "Replay the ride ↻", "Print sample report",
      reportCard()];
    case 9: return ["Home without an alert.", "Mira ends the simulated call without asking for help. Her ride details stay private. No recording or location is sent to police.", "Try the emergency path →", "Start again",
      phone(`${tag("Call ended")}<div class="portrait">✓</div><div class="caller">Home</div><div class="call-quote">No emergency alert</div><small>No details shared</small>`)];
  }
}

const sceneArt = $("#sceneArt");
const rail = $("#frames");
const other = $("#otherPath");
rail.innerHTML = chapters.map((name,i)=>`<button type="button" aria-label="Scene ${i+1}, ${name}" data-index="${i}"><span>${name}</span></button>`).join("");

function setPlayback(on) {
  clearTimeout(timer);
  playing = on;
  $("#watch").setAttribute("aria-pressed", String(on));
  $("#watch").textContent = on ? "Ⅱ  Pause" : "▶  Play story";
  if(on) timer = setTimeout(() => draw(scene + 1), scene === 4 || scene === 5 ? 8500 : 6800);
}
function draw(index) {
  if (index < 0 || index > 9) return;
  scene = index;
  if (scene < 2) { hasCall = true; trigger = 0; }
  if (scene !== 8) zone = 0;
  const [title, text, action, alt, art] = storyFrame(scene);
  const current = scene === 9 ? 1 : scene;
  [...rail.children].forEach((b,i) => {
    b.setAttribute("aria-pressed", String(i === current));
    b.classList.toggle("past",i < current);
  });
  $("#roleName").textContent = scene === 9 ? "Mira · Alternate ending" : "0"+(scene+1)+" / 09   ·   "+names[scene];
  $("#sceneTitle").textContent = title;
  $("#storyText").textContent = text;
  $("#storyNext").textContent = action;
  $("#storyBack").disabled = scene === 0;
  other.hidden = !alt;
  other.textContent = alt;
  sceneArt.innerHTML = `<div class="screen-inner">${art}</div>`;
  setPlayback(playing && scene < 8);
}
function frameStory() {
  const stage = $(".theatre");
  const box = stage.getBoundingClientRect();
  if (box.top < 0 || box.bottom > window.innerHeight) {
    stage.scrollIntoView({block:"center",behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});
  }
}
function manual(index){setPlayback(false);draw(index);frameStory();}
function advance(){manual(scene===9?2:scene===8?0:scene+1);}
function alternate(){
  if(scene===0){hasCall=false;manual(2);}
  else if(scene===1) manual(9);
  else if(scene===2){hasCall=!hasCall;manual(hasCall?1:2);}
  else if(scene===8){setPlayback(false);window.print();}
  else manual(0);
}
function previous(){
  manual(scene === 9 ? 1 : scene === 2 && !hasCall ? 0 : scene-1);
}
rail.addEventListener("click", e=>{
  const b=e.target.closest("[data-index]");
  if(b) manual(Number(b.dataset.index));
});
sceneArt.addEventListener("click", e=>{
  const b=e.target.closest("button");
  setPlayback(false);
  if(!b)return;
  if(b.dataset.zone!==undefined) zone=Number(b.dataset.zone);
  if(b.dataset.trigger!==undefined) trigger=Number(b.dataset.trigger);
  const attr = scene===8?"zone":"trigger";
  draw(scene);
  sceneArt.querySelector(`[data-${attr}][aria-pressed="true"]`)?.focus({preventScroll:true});
});
$("#storyNext").addEventListener("click",advance);
$("#storyBack").addEventListener("click",previous);
other.addEventListener("click",()=>{alternate();if(other.hidden)$("#storyNext").focus({preventScroll:true});});
$("#watch").addEventListener("click",()=>{
  if(scene>=8)draw(0);
  setPlayback(!playing);
  if(playing)frameStory();
});
document.addEventListener("visibilitychange",()=>{if(document.hidden)setPlayback(false);});
draw(0);

const chart = $("#graph");
const slider = $("#week");
const x = i => 1000 * i / (weeks.length - 1);
const y = error => (3.5 - error) * 200;
const line = (col, color, dash) => {
  const points = weeks.map((row, i) => x(i) + "," + y(row[col])).join(" ");
  return `<polyline points="${points}" stroke="${color}" stroke-width="3" stroke-dasharray="${dash}"
           fill="none" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
};
const grid = [0, 100, 200, 300].map(h =>
  `<path d="M0 ${h}H1000" stroke="#dce2dc" vector-effect="non-scaling-stroke"/>`
).join("");
const curves = grid + line(2, "#bf583a", "7 5") + line(1, "#00796e", "none");

function inspectWeek(position) {
  const i = (position + weeks.length) % weeks.length;
  const [date, model, baseline] = weeks[i];
  const label = new Date(date + "T12:00:00Z").toLocaleDateString("en-US",
    {month: "short", day: "numeric", year: "numeric", timeZone: "UTC"});
  const winner = model < baseline ? "Poisson" : "Average";
  slider.value = i;
  slider.setAttribute("aria-valuetext", "Week of " + label);
  const width = 1000 / Math.max(1, chart.getBoundingClientRect().width);
  const height = 300 / Math.max(1, chart.getBoundingClientRect().height);
  const dot = (value, color) => `<ellipse cx="${x(i)}" cy="${y(value)}" rx="${5*width}" ry="${5*height}"
    fill="${color}" stroke="#fffefa" stroke-width="1.5" vector-effect="non-scaling-stroke"/>`;
  chart.innerHTML = curves + `<path d="M${x(i)} 0V300" stroke="#63807a" vector-effect="non-scaling-stroke"/>`
    + dot(baseline, "#bf583a") + dot(model, "#00796e");
  $("#detail").innerHTML = `<b>${label} · ${winner} closer</b>Poisson ${model.toFixed(2)} · Average ${baseline.toFixed(2)}`;
}
slider.addEventListener("input", () => inspectWeek(+slider.value));
$("#prev").addEventListener("click", () => inspectWeek(+slider.value - 1));
$("#forward").addEventListener("click", () => inspectWeek(+slider.value + 1));
window.addEventListener("resize", () => inspectWeek(+slider.value));
inspectWeek(+slider.value);
