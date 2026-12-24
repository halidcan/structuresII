/* Builds docs/*.html from site/*.html. Equations are made here, so the pages load nothing from other servers.
   npm install katex && node site/build.js */
const fs = require("fs"), katex = require("katex"), path = require("path"), figs = require("./figs.js"), D = path.join(__dirname, "..", "docs"), un = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const math = s => s.replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => katex.renderToString(un(t), {displayMode: true})).replace(/\$([^$\n]+?)\$/g, (_, t) => katex.renderToString(un(t)));
const lessons = {a1: "Robustness", a2: "Design rules", a3: "Structural form", a4: "Beyond linear", a5: "Workshop"}, label = k => "A."+k[1];
const page = (src, out, title, up, js) => fs.writeFileSync(path.join(D, out), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<link rel="icon" href="data:,"><link rel="stylesheet" href="${up}assets/katex/katex.min.css"><link rel="stylesheet" href="${up}assets/style.css"></head><body>
<div class="top"><div class="in"><b><a href="${up || "./"}">Structures II</a></b><nav aria-label="Lessons">${Object.keys(lessons).map(k => `<a href="${up}${k}/" title="${lessons[k]}"${src === k+".html" ? ' aria-current="page"' : ""}>${label(k)}</a>`).join("")}</nav></div></div>
<main class="in">${math(fs.readFileSync(path.join(__dirname, src), "utf8").replace(/\{\{(\w+)\}\}/g, (_, n) => figs[n]))}</main>
<footer><div class="in">Halid Can Yıldırım, Aarhus University. Teaching material, not for design.</div></footer>
${js.map(f => `<script src="${f}"></script>`).join("")}</body></html>
`);
page("index.html", "index.html", "Structures II, Module A", "", []);
const need = {a1: [], a2: [], a3: ["frame", "example"], a4: ["frame", "example"], a5: []};
for (const k in lessons) page(k+".html", k+"/index.html", `${label(k)} ${lessons[k]} | Structures II`, "../", ["ui", ...need[k]].map(f => `../assets/${f}.js`).concat("lab.js"));
