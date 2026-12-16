const navy = "#121036",
  blue = "#3434ee",
  pink = "#ffabde",
  lime = "#dfff60",
  paper = "#fffdf1",
  aqua = "#69f8e4";
export const fmt = (n) => n.toLocaleString("en-US");
const date = (s, opts) =>
  new Date(s + "T00:00:00Z").toLocaleDateString("en-US", {
    timeZone: "UTC",
    ...opts,
  });
const short = (s) =>
  date(s, { day: "numeric", month: "short", year: "numeric" });
export const span = (days) => short(days[0][0]) + " – " + short(days.at(-1)[0]);
const sum = (rows, k) => rows.reduce((s, r) => s + r[k], 0);
const max = (rows, k) => rows.reduce((a, b) => (a[k] >= b[k] ? a : b));
function ring(c, x, y, size, colors) {
  c.save();
  c.translate(x, y);
  c.scale(size / 1000, size / 1000);
  c.rotate(-0.43);
  for (let i = 0; i < 108; i++) {
    const t = (i * Math.PI) / 54;
    c.beginPath();
    c.ellipse(
      278 * Math.cos(t),
      212 * Math.sin(t),
      191,
      95 + 78 * Math.sin(3 * t + 0.6),
      t + 0.7 * Math.sin(2 * t),
      0,
      Math.PI * 2,
    );
    c.fillStyle = navy;
    c.fill();
    c.strokeStyle =
      "rgb(" +
      [1, 3, 5]
        .map((j) => {
          const [a, b] = colors.map((s) => parseInt(s.slice(j, j + 2), 16));
          return Math.round(b + (a - b) * (0.5 + 0.5 * Math.cos(t * 2)));
        })
        .join(",") +
      ")";
    c.lineWidth = 5;
    c.stroke();
  }
  c.restore();
}
export function story({ days, followers, reach, top }) {
  const start = days[0][0],
    end = days.at(-1)[0],
    year =
      start.slice(0, 4) === end.slice(0, 4)
        ? start.slice(0, 4)
        : start.slice(0, 4) + "–" + end.slice(0, 4);
  const views = sum(days, 1),
    hasEng = days.every((r) => r[2] != null),
    eng = sum(days, 2),
    hasAdds = days.every((r) => r[3] != null);
  const best = max(days, 1),
    months = new Map();
  for (const [d, n] of days) {
    const m = d.slice(0, 7);
    months.set(m, (months.get(m) || 0) + n);
  }
  const monthRows = [...months],
    peak = max(monthRows, 1);
  const rate =
    views && hasEng
      ? ((eng * 100) / views).toLocaleString("en-US", {
          maximumFractionDigits: 2,
        }) + "%"
      : null;
  const cards = [];
  function add(title, palette, draw) {
    cards.push({ title, palette, draw });
  }
  const sky = [blue, paper, lime],
    night = [navy, paper, aqua],
    sun = [lime, navy, blue],
    rose = [pink, navy, blue];
  add("My LinkedIn Wrapped", sky, ({ big, c }) => {
    big("LinkedIn", 140, 196);
    big("Wrapped", 329, 194, lime);
    ring(c, 710, 917, 975, [pink, aqua]);
    c.fillStyle = blue;
    c.fillRect(0, 1000, year.length > 4 ? 555 : 365, 204);
    big(year, 1030, 138, paper, year.length > 4 ? 470 : 275);
  });
  add("Discovery", night, ({ big, rows, chart }) => {
    big(fmt(views), 145, 205, aqua);
    big("Impressions", 397, 125);
    chart(
      days.map((r) => r[1]),
      "Daily impressions",
      630,
    );
    rows(
      [
        [
          days.length + " days",
          fmt(Math.round(views / days.length)) + " / day",
        ],
        ...(reach != null ? [["Members reached", fmt(reach)]] : []),
      ],
      936,
    );
  });
  if (views > 0 && days.length > 1)
    add("Biggest day", sun, ({ big, rows, note }) => {
      big("My biggest day", 148, 123);
      big(short(best[0]), 307, 144, blue);
      note("My posts earned", 540);
      big(fmt(best[1]), 616, 168);
      big("impressions", 823, 107);
      const list = [];
      if (hasEng) list.push(["Engagements", fmt(best[2])]);
      if (hasAdds) list.push(["New follows", fmt(best[3])]);
      rows(list, 988);
    });
  if (months.size > 1 && views > 0)
    add("Monthly impressions", rose, ({ big, note, chart }) => {
      big(date(peak[0] + "-01", { month: "long" }), 143, 166);
      big("led the way.", 343, 124);
      big(fmt(peak[1]), 565, 140, blue);
      note(
        "impressions in " +
          date(peak[0] + "-01", { month: "long", year: "numeric" }),
        740,
      );
      chart(
        monthRows.map((r) => r[1]),
        "Monthly totals · includes partial months",
        840,
        monthRows.map(([m]) => date(m + "-01", { month: "short" })),
      );
    });
  if (hasEng)
    add("Engagement", sky, ({ big, chart, rows }) => {
      big(fmt(eng), 137, 189, lime);
      big("Engagements", 382, 125);
      chart(
        days.map((r) => r[2]),
        "Daily engagements",
        612,
      );
      rows(
        [
          ...(rate ? [["Engagement rate", rate]] : []),
          ["Most in one day", fmt(max(days, 2)[2])],
        ],
        930,
      );
    });
  if (top && top.count <= views)
    add("Top post", night, ({ big, note, c }) => {
      big("My top post", 140, 128);
      note("Published " + short(top.date), 339);
      big(fmt(top.count), 465, 176, aqua);
      big("Impressions", 680, 111);
      ring(c, 780, 1160, 855, [aqua, pink]);
    });
  if (followers != null || hasAdds)
    add("Audience", [aqua, navy, blue], ({ big, chart, rows, c, note }) => {
      big(fmt(followers ?? sum(days, 3)), 134, 191, blue);
      big(followers != null ? "Followers" : "New follows", 373, 130);
      if (hasAdds) {
        chart(
          days.map((r) => r[3]),
          "Daily new follows",
          600,
        );
        rows(
          [
            ["New follows", fmt(sum(days, 3))],
            ["Most in one day", fmt(max(days, 3)[3])],
          ],
          910,
        );
        note("New follows exclude losses.", 1150, 30);
      } else {
        note("As of " + short(end), 555);
        ring(c, 640, 1020, 924, [pink, blue]);
      }
    });
  add("The recap", sky, ({ big, rows, c }) => {
    big("My LinkedIn", 148, 116);
    big("in numbers.", 298, 114, lime);
    ring(c, 938, 261, 380, [lime, pink]);
    rows(
      [
        ["Impressions", fmt(views)],
        ...(reach != null ? [["Members reached", fmt(reach)]] : []),
        ...(hasEng ? [["Engagements", fmt(eng)]] : []),
        ...(rate ? [["Engagement rate", rate]] : []),
        ...(followers != null ? [["Followers", fmt(followers)]] : []),
        ...(hasAdds ? [["New follows", fmt(sum(days, 3))]] : []),
      ],
      544,
    );
  });
  return {
    cards,
    period: span(days),
    views,
    summary:
      fmt(views) +
      " impressions across " +
      days.length +
      " days." +
      (views
        ? " Your peak was " + fmt(best[1]) + " on " + short(best[0]) + "."
        : ""),
  };
}
export function render(canvas, model, index, name) {
  const c = canvas.getContext("2d"),
    card = model.cards[index],
    [bg, fg, accent] = card.palette;
  c.fillStyle = bg;
  c.fillRect(0, 0, 1080, 1350);
  function text(
    str,
    x,
    y,
    size,
    color = fg,
    width = 940,
    display = false,
    right = false,
  ) {
    c.font = display
      ? size + "px Anton"
      : "650 " + size + "px Archivo, sans-serif";
    c.textBaseline = "top";
    c.textAlign = right ? "right" : "left";
    c.fillStyle = color;
    c.fillText(str, x, y, width);
  }
  const big = (s, y, n, color = fg, w = 940) =>
    text(s.toUpperCase(), 70, y, n, color, w, true);
  const note = (s, y, n = 45) => text(s, 70, y, n);
  function rows(items, y) {
    items.forEach(([label, value], i) => {
      const top = y + i * 105;
      c.fillStyle = fg;
      c.fillRect(70, top, 940, 2);
      text(label, 70, top + 29, 41, fg, 480);
      text(value, 1010, top + 16, 59, fg, 440, true, true);
    });
  }
  function chart(values, label, y, labels) {
    const n = Math.min(67, values.length),
      bars = Array.from({ length: n }, (_, i) =>
        Math.max(
          ...values.slice(
            Math.floor((i * values.length) / n),
            Math.floor(((i + 1) * values.length) / n),
          ),
        ),
      );
    const highest = Math.max(0, ...bars),
      lowest = Math.min(0, ...bars),
      w = 940 / n,
      scale = 186 / (highest - lowest || 1);
    bars.forEach((v, i) => {
      const h = v * scale;
      c.fillStyle = v && v === highest ? accent : fg;
      c.fillRect(
        70 + i * w,
        y + 4 + highest * scale,
        w * 0.84,
        h < 0 ? Math.max(-h, 2) : -Math.max(h, 2),
      );
      if (labels && n <= 12)
        text(labels[i], 70 + i * w, y + 205, 25, fg, w * 0.9);
    });
    text(
      label.toUpperCase() + (values.length > n ? " · PEAKS BY INTERVAL" : ""),
      70,
      y + (labels && n <= 12 ? 252 : 221),
      26,
    );
  }
  card.draw({ big, note, rows, chart, c });
  c.fillStyle = bg;
  c.fillRect(0, 1244, 1080, 106);
  text(
    index === 0 && name ? name : card.title.toUpperCase(),
    70,
    63,
    29,
    fg,
    755,
  );
  if (!model.preview)
    text(
      String(index + 1).padStart(2, "0") +
        " / " +
        String(model.cards.length).padStart(2, "0"),
      1010,
      63,
      29,
      fg,
      140,
      false,
      true,
    );
  text((index && name) || "LinkedIn Wrapped", 70, 1270, 26, fg, 412);
  text(model.period, 1010, 1270, 26, fg, 509, false, true);
  canvas.setAttribute("aria-label", card.title + " · " + model.summary);
}
