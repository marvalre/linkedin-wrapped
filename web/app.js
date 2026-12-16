import { PDFDocument } from "pdf-lib";
import { fromFile, FormatError } from "./parse";
import { story, render } from "./cards";
const $ = (s) => document.querySelector(s),
  canvas = $("#result canvas"),
  pdf = $("#pdf"),
  name = $("#name");
const sample = {
  days: [
    ["2026-01-01", 0],
    ["2026-12-16", 0],
  ],
};
const ready = Promise.all([
  document.fonts.load("100px Anton"),
  document.fonts.load("650 29px Archivo"),
]);
ready.then(() =>
  render(
    $("aside canvas"),
    { ...story(sample), preview: true },
    0,
    "Marcelo Valenzuela Reyes",
  ),
);
let model,
  at = 0,
  url,
  version = 0,
  timer,
  statusTimer;
function status(message = "", error = false) {
  clearTimeout(statusTimer);
  $("#status").textContent = message;
  $("#status").hidden = !message;
  if (error) statusTimer = setTimeout(() => status(), 10000);
}
function show(index) {
  if (!model) return;
  at = (index + model.cards.length) % model.cards.length;
  render(canvas, model, at, name.value.trim());
  $("output").textContent = at + 1 + " / " + model.cards.length;
}
function clear() {
  version++;
  clearTimeout(timer);
  if (url) URL.revokeObjectURL(url);
  url = null;
  pdf.removeAttribute("href");
  pdf.textContent = "Preparing PDF…";
}
async function generate(v) {
  try {
    const doc = await PDFDocument.create();
    const pageCanvas = document.createElement("canvas");
    pageCanvas.width = 1080;
    pageCanvas.height = 1350;
    for (let i = 0; i < model.cards.length; i++) {
      if (v !== version) return;
      render(pageCanvas, model, i, name.value.trim());
      const blob = await new Promise((resolve) =>
        pageCanvas.toBlob(resolve, "image/jpeg", 0.965),
      );
      if (v !== version) return;
      const image = await doc.embedJpg(await blob.arrayBuffer());
      doc.addPage([600, 750]).drawImage(image, { width: 600, height: 750 });
    }
    const bytes = await doc.save();
    if (v !== version) return;
    url = URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    pdf.href = url;
    pdf.download = "LinkedIn-Wrapped.pdf";
    pdf.textContent = "Download PDF ↓";
  } catch (e) {
    if (v === version) {
      pdf.textContent = "Retry PDF";
      status("Could not generate the PDF. Tap Retry PDF.", true);
    }
  }
}
pdf.onclick = () => {
  if (!url && pdf.textContent === "Retry PDF") {
    clear();
    generate(version);
  }
};
async function load(file) {
  if (!file) return;
  clear();
  const v = version;
  status("Reading your workbook…");
  try {
    const raw = await fromFile(file);
    await ready;
    if (v !== version) return;
    model = story(raw);
    name.value = "";
    $("#period").textContent = model.period;
    $("#summary").textContent = model.summary;
    $("#start").hidden = true;
    $("#result").hidden = false;
    status();
    show(0);
    window.scrollTo(0, 0);
    generate(v);
  } catch (e) {
    if (v === version)
      status(
        e instanceof FormatError
          ? e.message
          : "Could not read that file. Use the original LinkedIn analytics .xlsx export.",
        true,
      );
  }
}
$("#file").onchange = (e) => {
  load(e.target.files[0]);
  e.target.value = "";
};
const drop = $("#drop");
window.ondragover = (e) => e.preventDefault();
window.ondrop = (e) => {
  e.preventDefault();
  drop.classList.remove("over");
  if (!$("#start").hidden) load(e.dataTransfer.files[0]);
};
drop.ondragenter = () => drop.classList.add("over");
drop.ondragleave = () => drop.classList.remove("over");
$("#reset").onclick = () => {
  clear();
  status();
  model = null;
  name.value = "";
  canvas.getContext("2d").clearRect(0, 0, 1080, 1350);
  $("#summary").textContent = $("#period").textContent = "";
  $("#start").hidden = false;
  $("#result").hidden = true;
  window.scrollTo(0, 0);
};
name.oninput = () => {
  clear();
  show(at);
  timer = setTimeout(() => generate(version), 350);
};
$("#prev").onclick = () => show(at - 1);
$("#next").onclick = () => show(at + 1);
window.onkeydown = (e) => {
  if (e.target === name) return;
  if (e.key === "ArrowRight") show(at + 1);
  if (e.key === "ArrowLeft") show(at - 1);
};
let start;
canvas.ontouchstart = (e) => (start = e.touches[0].clientX);
canvas.ontouchend = (e) => {
  const dx = e.changedTouches[0].clientX - start;
  if (Math.abs(dx) > 40) show(at - Math.sign(dx));
};
$("#sample").onclick = () => (location.href = "example.html");
