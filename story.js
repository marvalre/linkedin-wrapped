const navy = "#121036",
  blue = "#3434ee",
  pink = "#ffabde",
  lime = "#dfff60",
  paper = "#fffdf1",
  aqua = "#69f8e4";
const colors = [
  [blue, paper, lime],
  [lime, navy, blue],
  [navy, paper, aqua],
  [pink, navy, blue],
  [navy, paper, lime],
  [blue, paper, lime],
  [aqua, navy, blue],
  [navy, paper, pink],
  [lime, navy, blue],
  [blue, paper, lime],
];
const fmt = (n) => n.toLocaleString("en-US"),
  range = (n) => Array.from({ length: n }, (_, i) => i),
  sum = (a) => a.reduce((x, y) => x + y, 0);
const { rows, top: post, reach, followers } = data;
const monthly = (k) =>
  range(12).map((m) =>
    sum(rows.filter((r) => r[0] === m + 1).map((r) => r[k])),
  );
const total = (k) => fmt(sum(monthly(k)));
function sculpture(x, y, size, c1, c2, turn = 0) {
  const loops = range(108)
    .map((i) => {
      const t = (i * Math.PI) / 54,
        angle = (180 * t) / Math.PI + turn;
      const cx = 500 + 278 * Math.cos(t),
        cy = 500 + 212 * Math.sin(t);
      const ry = 95 + 78 * Math.sin(3 * t + 0.6);
      const blend = (1 + Math.cos(t * 2)) / 2;
      const color =
        "#" +
        [1, 3, 5]
          .map((j) =>
            Math.round(
              parseInt(c1.slice(j, j + 2), 16) * blend +
                parseInt(c2.slice(j, j + 2), 16) * (1 - blend),
            )
              .toString(16)
              .padStart(2, "0"),
          )
          .join("");
      return (
        '<ellipse transform="translate(' +
        cx +
        " " +
        cy +
        ") rotate(" +
        (angle + 40 * Math.sin(t * 2)) +
        ')" rx="191" ry="' +
        ry +
        '" stroke="' +
        color +
        '" stroke-width="5" fill="' +
        navy +
        '"/>'
      );
    })
    .join("");
  return (
    '<svg aria-hidden="true" class="art" style="left:' +
    x +
    "px;top:" +
    y +
    "px;width:" +
    size +
    'px" viewBox="0 0 1000 1000"><g transform="rotate(-24 500 500)">' +
    loops +
    "</g></svg>"
  );
}
function chart(k) {
  const a = monthly(k),
    max = Math.max(...a);
  return (
    '<div class="chart">' +
    a
      .map(
        (v, i) =>
          `<div class="bar ${v === max ? "top" : ""}" tabindex="0" aria-label="${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[i]} · ${fmt(v)}"><span>${k === 2 ? Math.round(v / 1000) + "k" : fmt(v)}</span><div style="height:${(v / max) * 202}px"></div>${"JFMAMJJASOND"[i]}</div>`,
      )
      .join("") +
    "</div>"
  );
}
function table(entries) {
  return entries
    .map(
      ([name, value]) =>
        `<div class="row"><span>${name}</span><b>${value}</b></div>`,
    )
    .join("");
}
const pulse = (k) =>
  '<div class="pulse">' +
  rows
    .filter((r) => r[0] === 6)
    .map(
      (r) =>
        `<div style="height:${(r[k] / Math.max(...rows.map((d) => d[k]))) * 100}%;${[9, 10].includes(r[1]) ? "background:var(--accent)" : ""}" title="June ${r[1]} · ${fmt(r[k])}"></div>`,
    )
    .join("") +
  "</div>";
const slides = [
  [
    "Marcelo Valenzuela Reyes",
    `<h1>LinkedIn<br><em>Wrapped</em></h1>${sculpture(95, 388, 802, pink, aqua)}<h2 style="position:absolute;bottom:104px;font-size:137px">2026</h2>`,
  ],
  [
    "Publishing",
    `<h2>It started with<br>an AI selfie.</h2><p>On January 5, my AI avatar snuck onto the set of Stranger Things. That was post #1.</p>${chart(5)}<div class="label">Original posts per month</div><br>${table(
      [
        ["Posts across 130 days", total(5)],
        ["Reposts I shared", 12],
      ],
    )}`,
  ],
  [
    "Discovery",
    `<div class="big">${total(2)}</div><h2>Impressions</h2><p>${fmt(reach)} people saw my posts.</p>${chart(2)}<div class="label">Monthly impressions</div><p><strong>78%</strong> of impressions came from outside my network.</p>`,
  ],
  [
    "The top post",
    `<label>June 9</label><h2 style="font-size:84px;margin:26px 0">“Claude MCP for<br>LinkedIn outreach<br>is a cheat code”</h2><p>My most viewed post was a walkthrough anyone could follow without coding.</p>${table(
      [
        ["Impressions", "23,972"],
        ["Engagements", "1,463"],
      ],
    )}<p style="font-size:29px"><a href="${post}" target="_blank" rel="noopener">Read the post ↗</a></p>${sculpture(415, 685, 425, lime, pink, 60)}`,
  ],
  [
    "June 9 + 10",
    `<h2>Two days.<br><em style="font-size:85px">697 new follows.</em></h2><p>On June 10, I didn’t publish anything. It was still my biggest day.</p>${pulse(2)}<label>Daily impressions in June · 9–10 highlighted</label><br><br>${table(
      [
        ["June 10 impressions", "19,292"],
        ["Engagements", "610"],
        ["New follows", "429"],
      ],
    )}`,
  ],
  [
    "Audience",
    `<div class="big">${fmt(followers)}</div><h2>Followers</h2><p>I joined LinkedIn in December 2023.<br>Three years in, I have 3,924 connections.</p>${chart(4)}<div class="label">New follows per month</div><p><strong>${total(4)}</strong> follows this year, including 1,082 in June alone.</p><p class="note">New follows count additions before unfollows.</p>`,
  ],
  [
    "Geography",
    `<h2>From Monterrey<br>to São Paulo.</h2><p>São Paulo led my follower list by metro area.</p>${table(
      [
        ["Greater São Paulo", "4%"],
        ["Greater Paris", "3%"],
        ["London area", "3%"],
        ["Mumbai metro", "3%"],
        ["Monterrey", "2%"],
      ],
    )}<p class="note">Top metro areas by share of followers · rounded</p>`,
  ],
  [
    "Conversation",
    `<h2>More comments<br>than reactions.</h2><p><strong>${total(3)} engagements</strong> on my content.</p>${table(
      [
        ["Comments", "6,225"],
        ["Reactions", "3,342"],
        ["Saves", "844"],
        ["Private sends", "86"],
        ["Link visits", "19"],
        ["Reposts", "15"],
      ],
    )}<p class="note">3.80 engagements per 100 impressions</p>`,
  ],
  [
    "My year in AI",
    `<h2>From AI avatars<br>to AI agents.</h2><p>I mentioned Claude in <strong>32 of 148 posts.</strong> My busiest month and my biggest month were five months apart.</p>${sculpture(353, 433, 610, blue, aqua, 28)}<p style="width:315px;margin-top:67px">I posted more in January (27) than in June (18).<br><br>June had <strong>3× the impressions.</strong><br><span style="font-size:27px">62,909 vs. 20,857</span></p>`,
  ],
  [
    "2026 in numbers",
    `<h2 style="font-size:90px">Thanks for<br><em>showing up.</em></h2>${sculpture(465, 56, 356, pink, lime, 25)}<div style="margin-top:76px">${table(
      [
        ["Posts", total(5)],
        ["Impressions", total(2)],
        ["People reached", fmt(reach)],
        ["Engagements", total(3)],
        ["Followers", fmt(followers)],
      ],
    )}</div><p style="font-size:29px">What was your biggest day on LinkedIn?</p>`,
  ],
];
const deck = document.querySelector("#deck"),
  frameEl = document.querySelector("#frame"),
  dots = document.querySelector("#dots");
slides.forEach(([title, html], i) => {
  const [bg, fg, accent] = colors[i];
  deck.insertAdjacentHTML(
    "beforeend",
    `<section style="--bg:${bg};--fg:${fg};--accent:${accent}"><div class="meta"><span>${title}</span><span>${String(i + 1).padStart(2, "0")} / ${slides.length}</span></div>${html}<div class="foot"><span>@marvalre</span><span>Jan 1 – Dec 16, 2026</span></div></section>`,
  );
  const dot = document.createElement("button");
  dot.ariaLabel = title;
  dot.onclick = () => show(i);
  dots.append(dot);
});
let at = 0;
function show(i) {
  at = (i + slides.length) % slides.length;
  [...deck.children].forEach((el, j) => {
    el.classList.toggle("active", j === at);
    dots.children[j].setAttribute("aria-current", j === at);
  });
  document.querySelector("output").textContent = at + 1 + " / " + slides.length;
}
function fit() {
  let w = Math.min(
    innerWidth - (innerWidth > 670 ? 220 : 18),
    Math.max(260, (innerHeight - 154) * 0.8),
    800,
  );
  frameEl.style.width = w + "px";
  frameEl.style.height = w * 1.25 + "px";
  deck.style.transform = "scale(" + w / 800 + ")";
}
onresize = fit;
fit();
show(0);
for (const id of ["left", "prev", "right", "next"])
  document.getElementById(id).onclick = () =>
    show(at + (["left", "prev"].includes(id) ? -1 : 1));
onkeydown = (e) => {
  if (document.querySelector("dialog").open) return;
  if (e.key === "ArrowRight") show(at + 1);
  if (e.key === "ArrowLeft") show(at - 1);
};
let start;
frameEl.ontouchstart = (e) => (start = e.touches[0].clientX);
frameEl.ontouchend = (e) => {
  const delta = e.changedTouches[0].clientX - start;
  if (Math.abs(delta) > 45) show(at - Math.sign(delta));
};
for (const bar of document.querySelectorAll(".bar")) {
  const span = bar.querySelector("span"),
    initial = span.textContent;
  bar.onmouseenter = bar.onfocus = () =>
    (span.textContent = bar.ariaLabel.split(" · ")[1]);
  bar.onmouseleave = bar.onblur = () => (span.textContent = initial);
}
const dialog = document.querySelector("dialog"),
  select = dialog.querySelector("select"),
  grid = document.querySelector("#grid");
const months = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ");
document.querySelector("#explore").onclick = () => dialog.showModal();
document.querySelector("#close").onclick = () => dialog.close();
function paint() {
  const k = select.selectedIndex + 2,
    max = Math.max(...rows.map((r) => r[k]));
  grid.replaceChildren();
  for (const r of rows) {
    const cell = document.createElement("button");
    cell.style.gridColumn = r[1];
    cell.style.gridRow = r[0];
    cell.style.opacity = 0.1 + 0.9 * Math.sqrt(r[k] / max);
    cell.ariaLabel =
      months[r[0] - 1] +
      " " +
      r[1] +
      " · " +
      fmt(r[k]) +
      " " +
      select.value.toLowerCase();
    cell.onclick =
      cell.onfocus =
      cell.onmouseenter =
        () => (document.querySelector("#readout").textContent = cell.ariaLabel);
    if (r[k] === max) cell.onclick();
    grid.append(cell);
  }
  const totals = [2, 3, 4, 5].map(monthly);
  dialog.querySelector("table").innerHTML =
    "<tr><th>Month</th><th>Impr.</th><th>Eng.</th><th>Follows</th><th>Posts</th></tr>" +
    [...months, "Total"]
      .map(
        (m, i) =>
          "<tr><th>" +
          m +
          "</th>" +
          totals
            .map((col) => "<td>" + fmt(i === 12 ? sum(col) : col[i]) + "</td>")
            .join("") +
          "</tr>",
      )
      .join("");
}
select.onchange = paint;
paint();
