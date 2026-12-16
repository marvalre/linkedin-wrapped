import read, { readSheetNames } from "read-excel-file";
const clean = (s) =>
  String(s ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
const num = (v) => {
  if (typeof v === "number")
    return Number.isSafeInteger(v) && v >= 0 ? v : null;
  const s = String(v ?? "").trim();
  if (!/^\d+$|^\d{1,3}([ ,.\u00a0\u202f]\d{3})+$/.test(s)) return null;
  const n = Number(s.replace(/\D/g, ""));
  return Number.isSafeInteger(n) ? n : null;
};
function signed(v) {
  const s = String(v ?? "").trim();
  if (!s.startsWith("-")) return num(v);
  const amount = num(s.slice(1));
  return amount == null ? null : -amount;
}
export class FormatError extends Error {}
const fail = (s) => {
  throw new FormatError(s);
};
function date(v, eu) {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "number" && v >= 35000 && v <= 75000)
    return new Date((v - 25569) * 864e5).toISOString().slice(0, 10);
  const m = String(v)
    .trim()
    .match(/^(\d{1,4})[./-](\d{1,2})[./-](\d{1,4})$/);
  if (!m) return null;
  let [a, b, c] = m.slice(1).map(Number);
  let [y, mo, d] = a > 999 ? [a, b, c] : eu ? [c, b, a] : [c, a, b];
  if (y < 2000 || y > 2100 || mo > 12 || d > 31 || d < 1 || mo < 1) return null;
  const dt = new Date(Date.UTC(y, mo - 1, d));
  return dt.getUTCDate() === d ? dt.toISOString().slice(0, 10) : null;
}
const impression = /^(impressions?|impresiones|impressoes|impressioni)$/;
const engagement =
  /^(engagements?|interacciones|interactions?|interaktionen|interacoes|engajamentos|interazioni|interaccion|engagements totaux)$/;
const day = /^(date|fecha|data|datum|day|dia)$/;
const follow =
  /^(new followers|nuevos seguidores|seguidores nuevos|nouveaux abonnes|novos seguidores|neue follower|nuovi follower)/;
export function parse(tables) {
  let daily, followers, reach, top, added, lang;
  for (const rows of tables) {
    for (const [i, r] of rows.slice(0, 10).entries()) {
      const h = r.map(clean),
        idx = (re) => h.findIndex((x) => re.test(x)),
        di = idx(day),
        vi = idx(impression),
        ei = idx(engagement),
        fi = idx(follow);
      if (di >= 0 && vi >= 0) {
        daily = rows
          .slice(i + 1)
          .filter((row) => row.some((v) => v != null))
          .map((row) => [
            row[di],
            num(row[vi]),
            ei < 0 ? null : signed(row[ei]),
          ]);
        lang = h[di];
      }
      if (di >= 0 && fi >= 0)
        added = rows.slice(i + 1).map((row) => [row[di], num(row[fi])]);
      if (
        /^(total followers|total de seguidores|seguidores totales|nombre total d.abonnes|total des abonnes|follower insgesamt|follower totali)/.test(
          h[0],
        )
      )
        followers = num(r[1]);
      if (
        /^(members reached|miembros alcanzados|membres touches|membros alcancados|erreichte mitglieder|utenti raggiunti)/.test(
          h[0],
        )
      )
        reach = num(r[1]);
      if (di < 0 && vi >= 2 && h.some((x) => x.includes("url"))) {
        const hits = rows
          .slice(i + 1)
          .map((row) => [row[vi - 1], num(row[vi])])
          .filter((r) => r[1] > 0);
        top = hits.sort((a, b) => b[1] - a[1])[0];
      }
    }
  }
  if (!daily?.length)
    fail(
      "Choose your personal LinkedIn content analytics export. It needs a daily Date and Impressions table. Try exporting in English if your headers differ.",
    );
  if (daily.length > 1500 || daily.some((r) => r[1] == null))
    fail(
      "Some daily impressions are missing or invalid. Export the original workbook again.",
    );
  let attempts = [false, true]
    .map((eu) => {
      const days = daily
        .map((r) => [date(r[0], eu), ...r.slice(1)])
        .sort((a, b) => String(a[0]).localeCompare(String(b[0])));
      const good = days.every(
        ([d], i) =>
          d && (!i || Date.parse(d) - Date.parse(days[i - 1][0]) === 86400000),
      );
      return { days, eu, good };
    })
    .filter((t) => t.good);
  if (!attempts.length)
    fail(
      "Dates must be consecutive and unique. Use one original LinkedIn export without editing its rows.",
    );
  const { days, eu } =
    attempts.find((t) => t.eu === !["date", "day"].includes(lang)) ||
    attempts[0];
  if (added) {
    const map = new Map(added.map(([d, n]) => [date(d, eu), n]));
    if (days.every(([d]) => map.get(d) != null))
      days.forEach((r) => r.push(map.get(r[0])));
  }
  const topDate = top && date(top[0], eu);
  return {
    days,
    followers,
    reach,
    top:
      topDate && topDate >= days[0][0] && topDate <= days.at(-1)[0]
        ? { date: topDate, count: top[1] }
        : null,
  };
}
export async function fromFile(file) {
  if (!/\.xlsx$/i.test(file.name) || !file.size || file.size > 5e6)
    fail("Choose an original .xlsx workbook under 5 MB.");
  const bytes = await file.arrayBuffer();
  const names = await readSheetNames(bytes);
  if (names.length > 12)
    fail("This workbook has too many sheets. Use a single LinkedIn export.");
  const tables = [];
  for (const sheet of names) tables.push(await read(bytes, { sheet }));
  return parse(tables);
}
