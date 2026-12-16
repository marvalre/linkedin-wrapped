const fs = require("fs"),
  read = (file) => fs.readFileSync(file, "utf8");
const css = read("style.css").replace(
  /url\(([^)]+\.woff2)\)/g,
  (_, path) =>
    "url(data:font/woff2;base64," +
    fs.readFileSync(path).toString("base64") +
    ")",
);
let html = read("index.html")
  .replace(/<link[^>]*style.css[^>]*>/, "<style>" + css + "</style>")
  .replace(
    /<script src="(.*?)"><\/script>/g,
    (_, file) => "<script>" + read(file) + "</script>",
  );
fs.writeFileSync("Wrapped.html", html);
