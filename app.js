"use strict";

const $ = selector => document.querySelector(selector);
const steps = [...document.querySelectorAll("#steps button")];
const captions = [
  "Her voice starts the alert. She can leave her phone in her bag.",
  "Five trusted contacts receive her GPS location. The design also connects police and ambulance teams.",
  "Her sister replies. A responder dashboard lets an operator see the alert on a map and acknowledge it."
];
let stage = 0;

function showScene(index) {
  stage = index;
  $(".stage").dataset.step = String(index);
  steps.forEach((step, i) => step.setAttribute("aria-pressed", String(index === i)));
  $("#count").textContent = "0" + (index + 1) + " / 03";
  $("#caption").textContent = captions[index];
  $("#next").textContent = index === 2 ? "Replay  ↻" : "Next step  →";
}

steps.forEach((step, i) => step.addEventListener("click", () => showScene(i)));
$("#next").addEventListener("click", () => showScene((stage + 1) % steps.length));
for (let i = 0; i < 61; i++) {
  const bar = document.createElement("i");
  const envelope = Math.exp(-(((i - 23) / 9) ** 2)) + 0.57 * Math.exp(-(((i - 41) / 7) ** 2));
  bar.style.height = 5 + (37 + 50 * Math.abs(Math.sin(i * 2.6))) * envelope + "px";
  bar.style.animationDelay = -(i % 11) * 0.12 + "s";
  $("#wave").append(bar);
}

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
