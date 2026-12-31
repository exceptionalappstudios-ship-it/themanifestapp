/* Adds ?v=<content hash> to the site's own CSS/JS links in every page so browsers fetch new builds despite long cache headers.
   Run after build-css.js: node src/stamp.js */
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "..");
const assets = ["assets/css/site.css", "assets/js/site.js", "assets/js/manifest-online.js", "assets/js/lenis.min.js"];
const hash = {};
for (const a of assets) hash[a] = crypto.createHash("md5").update(fs.readFileSync(path.join(root, a))).digest("hex").slice(0, 8);
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  if (e.name === ".git" || e.name === "dist" || e.name === "node_modules" || e.name === "src") return [];
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : e.name.endsWith(".html") ? [p] : [];
});
let changed = 0;
for (const file of walk(root)) {
  let html = fs.readFileSync(file, "utf8"), before = html;
  for (const a of assets) html = html.replace(new RegExp('(["\'])/' + a.replace(/[.]/g, "\\.") + "(\\?v=[0-9a-f]+)?\\1", "g"), "$1/" + a + "?v=" + hash[a] + "$1");
  if (html !== before) { fs.writeFileSync(file, html); changed++; }
}
console.log("stamped", changed, "pages", hash);
