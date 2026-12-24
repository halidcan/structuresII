/* ui.js: small helpers for the figures (drawing, sliders, answer fields) */
window.UI = (function () {
  "use strict";
  const C = {ink: "#14283c", grey: "#9fb0bf", soft: "#e4eaf0", text: "#5b6b7a", mag: "#c4006a", green: "#4d6b14", navy: "#003d73", amber: "#a86a00", light: "#d5dde5"};
  const $ = id => document.getElementById(id), f = (v, d) => (Math.abs(v) < .5*10**-d ? 0 : v).toFixed(d);
  const line = (p, c, w, x) => `<polyline points="${p.map(q => f(q[0], 1)+","+f(q[1], 1)).join(" ")}" fill="none" stroke="${c || C.ink}" stroke-width="${w || 1.5}" stroke-linejoin="round" stroke-linecap="round" ${x || ""}/>`;
  const text = (x, y, t, a, c, s) => `<text x="${f(x, 1)}" y="${f(y, 1)}" text-anchor="${a || "start"}" style="fill:${c || C.ink};${s || ""}">${t}</text>`;
  const rect = (x, y, w, h, c, s) => `<rect x="${f(x, 1)}" y="${f(y, 1)}" width="${f(w, 1)}" height="${f(h, 1)}" fill="${c}" ${s ? `stroke="${s}"` : ""}/>`;
  const dot = (x, y, r, c, s) => `<circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="${r}" fill="${c}" ${s ? `stroke="${s}" stroke-width="1.5"` : ""}/>`;
  const arrow = (x1, y1, x2, y2, c, w) => { const a = Math.atan2(y2-y1, x2-x1), h = 9, p = s => [x2-h*Math.cos(a+s), y2-h*Math.sin(a+s)]; return line([[x1, y1], [x2, y2]], c, w || 2)+line([p(.45), [x2, y2], p(-.45)], c, w || 2); };
  const dash = 'stroke-dasharray="6 4"';
  /* axes: returns {x, y, s, plot}. o: X Y w h (frame), xm ym (largest values), xt yt (ticks), xl yl (names) */
  function axes(o) {
    const x = v => o.X+o.w*v/o.xm, y = v => o.Y-o.h*v/o.ym, xd = o.xd || 0, yd = o.yd || 0; let s = "";
    for (const t of o.yt) s += line([[o.X, y(t)], [o.X+o.w, y(t)]], C.soft, 1)+text(o.X-7, y(t)+4, f(t, yd), "end"); for (const t of o.xt) s += line([[x(t), o.Y], [x(t), o.Y+4]], C.grey, 1)+text(x(t), o.Y+18, f(t, xd), "middle");
    s += line([[o.X, o.Y], [o.X+o.w, o.Y]], C.grey, 1.2)+text(o.X+o.w, o.Y+35, o.xl, "end", C.text)+text(o.X-34, o.Y-o.h-10, o.yl, "start", C.text);
    const plot = (p, c, w, e) => { const q = []; for (let i = 0; i < p.length; i++) { const [a, b] = p[i]; if (a <= o.xm*1.0001 && b <= o.ym*1.0001) q.push([x(a), y(b)]); else { if (i) { const [c0, d0] = p[i-1], t = Math.min(a > o.xm ? (o.xm-c0)/(a-c0) : 1, b > o.ym ? (o.ym-d0)/(b-d0) : 1); if (t >= 0) q.push([x(c0+t*(a-c0)), y(d0+t*(b-d0))]); } break; } } return q.length > 1 ? line(q, c, w, e) : ""; };
    return {x, y, s, plot};
  }
  const verdict = (id, k, t) => { const e = $(id); e.className = "verdict "+k; e.textContent = t; };
  const on = (ids, fn) => { ids.forEach(i => $(i).addEventListener("input", fn)); fn(); };
  const sets = (key, fn) => document.querySelectorAll(`button[data-${key}]`).forEach(b => b.addEventListener("click", () => fn(b.dataset[key])));
  const num = s => parseFloat(String(s).trim().replace(",", "."));
  /* answer fields: {name: {value, tol, unit, right, wrong: [[value, text], ...], hint}} */
  function ask(list) {
    document.querySelectorAll("[data-ask]").forEach(e => { const q = list[e.dataset.ask], b = document.createElement("button"), i = document.createElement("input"), r = document.createElement("p");
      i.type = "text"; i.inputMode = "decimal"; i.setAttribute("aria-label", "Your answer"); b.type = "button"; b.className = "btn"; b.textContent = "Check"; r.className = "reply"; r.setAttribute("aria-live", "polite"); e.append(i, b); e.after(r);
      const go = () => { const v = num(i.value), near = (a, t) => Math.abs(v-a) <= t; let w; r.textContent = isNaN(v) ? "Write a number first." : near(q.value, q.tol) ? "Right. "+q.right : (w = q.wrong.find(z => near(z[0], Math.max(q.tol, Math.abs(z[0])*.01)))) ? w[1] : "Not yet. "+q.hint; };
      b.addEventListener("click", go); i.addEventListener("keydown", k => { if (k.key === "Enter") go(); }); });
  }
  return {C, $, f, line, text, rect, dot, arrow, dash, axes, verdict, on, sets, num, ask};
})();
