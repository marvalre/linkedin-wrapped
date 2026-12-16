import { build } from "esbuild";
import assert from "node:assert/strict";
const code = await build({
  entryPoints: ["web/parse.js"],
  bundle: true,
  format: "esm",
  write: false,
});
const { parse } = await import(
  "data:text/javascript;base64," +
    Buffer.from(code.outputFiles[0].contents).toString("base64")
);
const en = [
  ["Date", "Impressions", "Engagements"],
  ["12/31/2025", "1,200", "-3"],
  ["1/1/2026", "230", "6"],
];
const report = parse([
  en,
  [
    ["Total followers on 1/1/2026", "234"],
    ["Date", "New followers"],
    ["1/1/2026", 10],
    ["12/31/2025", 9],
  ],
  [["Members reached", "816"]],
  [
    ["Post URL", "Post Publish Date", "Impressions"],
    ["unused", "12/31/2025", "340"],
  ],
]);
assert.deepEqual(report.days, [
  ["2025-12-31", 1200, -3, 9],
  ["2026-01-01", 230, 6, 10],
]);
assert.equal(report.followers, 234);
assert.equal(report.reach, 816);
assert.equal(report.top.count, 340);
assert.deepEqual(
  parse([
    [
      ["Fecha", "Impresiones"],
      ["01/12/2026", 0],
      ["02/12/2026", 2],
    ],
  ]).days,
  [
    ["2026-12-01", 0, null],
    ["2026-12-02", 2, null],
  ],
);
assert.throws(() => parse([[...en, en[1]]]), /unique/);
assert.throws(() => parse([]), /analytics/);
