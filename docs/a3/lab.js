/* Figures of lesson A.3 */
(function () {
  "use strict";
  const {C, $, f, line, text, rect, dot, verdict, on, ask} = UI, X = Example, names = {rigid: "Rigid frame", core: "Core", ends: "End bays", outrigger: "Core and outriggers"};
  let keep = {};
  function all(b, c) { const key = b+c; if (keep.key === key) return keep; const o = {key}; for (const v in names) { const run = g => { const m = X.make(v, g, b, c, 2, 1), r = Frame.run(m, "linear", X.ACC); return {m, r}; }; o[v] = {"-1": run(-1), 1: run(1), 0: run(0)}; o[v].uls = Frame.run(o[v]["-1"].m, "linear", X.ULS, X.H).max; } return keep = o; }
  function lab() {
    const v = $("va").value, g = $("ca").value, A = all($("bm").value, $("co").value), {m, r} = A[v][g], i = A[v]["-1"].r.max, rif = i/r.max;
    $("eta").textContent = f(r.max, 2); $("rif").textContent = g === "-1" ? "1.00" : f(rif, 2); $("dfl").textContent = g === "-1" ? "–" : f(r.top*1e3, 0)+" mm"; $("wt").textContent = f(A[v]["-1"].m.weight/1e3, 1)+" t";
    let s = X.draw(m, r, 12, {x: 60, y: 374}); const k = [["below 0.25", .1], ["0.25–0.5", .3], ["0.5–0.8", .6], ["0.8–1.0", .9], ["above 1", 2]]; s += text(520, 60, "Utilisation η"); k.forEach((z, n) => { s += rect(520, 74+24*n, 18, 12, X.heat(z[1]))+text(546, 85+24*n, z[0]); });
    s += text(60, 418, "Deflection enlarged 12 times. Load: G + 0.5 Q.", "start", C.text); $("fr").innerHTML = s;
    const w = r.crit, part = {beam: "a beam", col: "a column", brace: "a diagonal"}[w.kind], where = w.kind === "beam" ? "floor "+w.j : "storey "+(w.j+1);
    verdict("v1", r.max > 1 ? "bad" : r.max > .8 ? "mid" : "ok", (r.max > 1 ? "The steel yields. " : "The frame stays elastic. ")+`The governing member is ${part} at ${where}.`+(A[v].uls > 1 ? " Note that the intact frame fails in the design check (η above 1), so these profiles are too small." : ""));
    $("tab").innerHTML = `<tr><th>Structure</th><th>η design check</th><th>η intact</th><th>η mid-side</th><th>η corner</th><th>RIF mid-side</th><th>RIF corner</th><th>Steel [t]</th></tr>`+Object.keys(names).map(n => { const a = A[n], e = q => a[q].r.max; return `<tr${n === v ? ' class="sel"' : ""}><td>${names[n]}</td><td>${f(a.uls, 2)}</td><td>${f(e("-1"), 2)}</td><td>${f(e(1), 2)}</td><td>${f(e(0), 2)}</td><td>${f(e("-1")/e(1), 2)}</td><td>${f(e("-1")/e(0), 2)}</td><td>${f(a["-1"].m.weight/1e3, 1)}</td></tr>`; }).join("");
  }
  on(["va", "ca", "bm", "co"], lab);
  function crit() {
    const g = +$("r2").value, m = X.make("rigid", g, $("b2").value, $("c2").value, 2, 1), a = Frame.alpha(m, g < 0 ? X.ULS : X.ACC, X.H), x = v => 30+580*Math.min(1, Math.max(0, Math.log10(v)/Math.log10(20))), z = [[1, 3, "#fde8f2", "second-order analysis"], [3, 10, "#fff5dc", "amplify the sway"], [10, 20, "#eef4e2", "first order"]]; let s = "";
    for (const [p, q, c, t] of z) s += rect(x(p), 120, x(q)-x(p), 60, c)+text((x(p)+x(q))/2, 155, t, "middle"); for (const v of [1, 2, 3, 5, 10, 15, 20]) s += line([[x(v), 180], [x(v), 187]], C.grey, 1.2)+text(x(v), 204, v, "middle");
    s += `<path d="M${f(x(a), 1)} 118l-9 -16h18z" fill="${C.mag}"/>`+text(Math.max(90, Math.min(550, x(a))), 84, "αcr = "+f(a, 1), "middle", C.mag, "font-size:22px;font-weight:600")+text(610, 230, "critical load factor (logarithmic scale)", "end", C.text)+text(30, 270, "Smallest value of the four storeys, from the drift under the wind load.", "start", C.text); $("acr").innerHTML = s;
    verdict("v2", a >= 10 ? "ok" : a >= 3 ? "mid" : "bad", a >= 10 ? "First-order analysis is enough." : a >= 3 ? `Second-order effects count. The sway effects may be multiplied by ${f(1/(1-1/a), 2)}.` : a > 1 ? "αcr is below 3. A second-order analysis is needed." : "αcr is below 1. The elastic frame is unstable under this load.");
  }
  on(["b2", "c2", "r2"], crit);
  ask({rif: {value: .442, tol: .006, right: "The damaged frame has 44 % of the reserve of the intact frame, measured at first yield.", wrong: [[2.26, "You have the inverse. The value of the intact frame is in the numerator."]], hint: "Divide the utilisation of the intact frame by the one of the damaged frame."},
    acr: {value: 6.48, tol: .06, right: "It is between 3 and 10, and the sway effects may be multiplied by 1.18.", wrong: [[.00648, "The height and the drift need the same unit."], [6481, "The height and the drift need the same unit."], [23333, "H and V are exchanged, and the height and the drift need the same unit."]], hint: "Use H/V · h/δ with h = 3500 mm and δ = 9 mm."}});
})();
