/* Builds docs/*.html from site/*.html. Equations are made here, so the pages load nothing from other servers.
   npm install katex && node site/build.js */
const fs = require("fs"), katex = require("katex"), path = require("path"), D = path.join(__dirname, "..", "docs"), un = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const math = s => s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => katex.renderToString(un(t), {displayMode: true})).replace(/\$([^$\n]+?)\$/g, (_, t) => katex.renderToString(un(t)));
const page = (src, out, title, up, js) => fs.writeFileSync(path.join(D, out), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<link rel="icon" href="data:,"><link rel="stylesheet" href="${up}assets/katex/katex.min.css"><link rel="stylesheet" href="${up}assets/style.css"></head><body>
<div class="top"><div class="in"><b><a href="${up || "./"}">Structures II</a></b></div></div>
<main class="in">${math(fs.readFileSync(path.join(__dirname, src), "utf8"))}</main>
<footer><div class="in">Halid Can Yıldırım, Aarhus University. Teaching material, not for design.</div></footer>
${js.map(f => `<script src="${f}"></script>`).join("")}</body></html>
`);
page("index.html", "index.html", "Structures II, interactive notes", "", []);
