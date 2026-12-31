// Builds assets/css/site.css from src/css/site.css: drops rules no page uses, then minifies.
// Run from the repo root:  npm i --no-save purgecss csso && node src/build-css.js
const { PurgeCSS } = require("purgecss");
const csso = require("csso");
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const pages = ["index.html", "404.html", "law-of-attraction/index.html", "how-to-manifest/index.html", "affirmations/index.html", "manifest-online/index.html", "privacy-policy/index.html", "terms-conditions/index.html", "about/index.html", "contact/index.html", "assets/js/site.js", "assets/js/manifest-online.js", "assets/js/analytics.js"];
(async () => {
  const res = await new PurgeCSS().purge({
    content: pages.map((f) => path.join(root, f)),
    css: [path.join(root, "src/css/site.css")],
    safelist: { standard: ["no-js", "typed", "hidden"], deep: [/^is-/, /^has-/, /^video-ctl/, /^lenis/, /^mo-/, /^install-bar/, /^board/, /^polaroid/, /^slide/, /^label/, /^typed/, /^aff-/], greedy: [/^install-bar/] },
    fontFace: false, keyframes: true, variables: true,
  });
  const min = csso.minify(res[0].css, { restructure: false }).css;
  fs.writeFileSync(path.join(root, "assets/css/site.css"), min);
  console.log("assets/css/site.css", min.length, "bytes");
})();
