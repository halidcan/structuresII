/* Figures of lesson A.2 */
(function () {
  "use strict";
  const {C, $, f, line, text, rect, dot, arrow, dash, axes, verdict, on, sets, ask} = UI;
  let lost = [2, 1];
  function plan() {
    const a = +$("sx").value, b = +$("sy").value, n = +$("nx").value, m = 3; $("sxO").textContent = f(a, 1)+" m"; $("syO").textContent = f(b, 1)+" m"; $("nxO").textContent = n;
    lost = [Math.min(lost[0], n), lost[1]]; const [i0, j0] = lost, floor = n*a*m*b, near = (i, j) => (i === i0 || i === i0-1) && (j === j0 || j === j0-1);
    let cells = 0; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (near(i, j)) cells++;
    const area = cells*a*b, lim = Math.min(.15*floor, 100), S = Math.min(560/(n*a), 270/(m*b)), ox = 320-n*a*S/2, oy = 24; let s = "";
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s += rect(ox+i*a*S, oy+j*b*S, a*S, b*S, near(i, j) ? "#f6cfe2" : "#f3f6f9", C.grey);
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const x = ox+i*a*S, y = oy+j*b*S, me = i === i0 && j === j0; s += `<g class="hit" data-i="${i}" data-j="${j}"><circle cx="${f(x, 1)}" cy="${f(y, 1)}" r="15" fill="transparent"/>${me ? line([[x-8, y-8], [x+8, y+8]], C.mag, 3.5)+line([[x-8, y+8], [x+8, y-8]], C.mag, 3.5) : rect(x-5, y-5, 10, 10, C.navy)}</g>`; }
    s += text(320, oy+m*b*S+30, `${f(n*a, 1)} × ${f(m*b, 1)} m, ${f(floor, 0)} m² per storey`, "middle", C.text); $("plan").innerHTML = s;
    $("aF").textContent = f(area, 0)+" m²"; $("a15").textContent = f(.15*floor, 0)+" m²"; $("aL").textContent = f(lim, 0)+" m²"; $("aR").textContent = f(area/lim, 2);
    verdict("v1", area <= lim ? "ok" : "bad", area <= lim ? "The area is within the limit, also when the floor above the column falls completely." : "The area is too large. The structure has to bridge the lost column, or the column is designed as a key element, or ties are used.");
  }
  $("plan").addEventListener("click", e => { const g = e.target.closest(".hit"); if (g) { lost = [+g.dataset.i, +g.dataset.j]; plan(); } });
  on(["sx", "sy", "nx"], plan); sets("c", v => { const n = +$("nx").value, h = Math.floor(n/2); lost = v === "corner" ? [0, 0] : v === "side" ? [h, 0] : [h, 1]; plan(); });

  function ties() {
    const g = +$("g").value, q = +$("q").value, p = +$("psi").value, s = +$("s").value, L = +$("L").value, w = (g+p*q)*s*L, Ti = Math.max(.8*w, 75), Tp = Math.max(.4*w, 75);
    $("gO").textContent = f(g, 2)+" kN/m²"; $("qO").textContent = f(q, 1)+" kN/m²"; $("psiO").textContent = f(p, 1); $("sO").textContent = f(s, 1)+" m"; $("LO").textContent = f(L, 1)+" m";
    $("Ti").textContent = f(Ti, 0)+" kN"; $("Tp").textContent = f(Tp, 0)+" kN"; $("As").textContent = f(Ti/35.5, 1)+" cm²";
    const S = Math.min(500/(3*L), 230/(3*s)), ox = 300-1.5*L*S, oy = 30, X = i => ox+i*L*S, Y = j => oy+j*s*S; let o = rect(X(1), Y(.5), L*S, s*S, "#e5eef7");
    for (let i = 1; i < 3; i++) o += line([[X(i), Y(0)], [X(i), Y(3)]], C.light, 2); for (let j = 1; j < 3; j++) o += line([[X(0), Y(j)], [X(3), Y(j)]], C.navy, 2+Ti/110);
    o += line([[X(0), Y(0)], [X(3), Y(0)]], C.mag, 2+Tp/110)+line([[X(0), Y(3)], [X(3), Y(3)]], C.mag, 2+Tp/110)+line([[X(0), Y(0)], [X(0), Y(3)]], C.light, 2)+line([[X(3), Y(0)], [X(3), Y(3)]], C.light, 2);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o += rect(X(i)-5, Y(j)-5, 10, 10, C.ink);
    o += arrow(X(3)+8, Y(1), X(3)+44, Y(1), C.navy)+text(X(3)+12, Y(1)-9, "Ti", "start", C.navy)+arrow(X(3)+8, Y(0), X(3)+44, Y(0), C.mag)+text(X(3)+12, Y(0)-9, "Tp", "start", C.mag)+text(X(1.5), Y(3)+24, "L = "+f(L, 1)+" m", "middle")+text(X(0)-12, Y(1.5)+4, "s = "+f(s, 1)+" m", "end")+text(300, 318, "Blue area: floor area s · L of one internal tie. The ties in the other direction are grey.", "middle", C.text);
    $("ties").innerHTML = o; verdict("v2", .4*w < 75 ? "mid" : "ok", .8*w < 75 ? "Both forces are below 75 kN, and the minimum governs." : .4*w < 75 ? "The minimum of 75 kN governs for the edge tie." : "The load governs for both ties.");
  }
  on(["g", "q", "psi", "s", "L"], ties);

  function sudden() {                                                      // m = 1, k = 1, P = 1: static elastic deflection is 1
    const r = +$("rp").value, z = +$("ze").value/100, dt = .004; $("rpO").textContent = f(r, 2); $("zeO").textContent = f(z*100, 1)+" %";
    let u = 0, v = 0, up = 0, um = 0, U = [[0, 0]], out = false; const T = 4*2*Math.PI, R = x => Math.max(-r, Math.min(r, x-up));
    for (let i = 1; i*dt <= T; i++) { const F = R(u); if (Math.abs(u-up) > r) up = u-Math.sign(u-up)*r; v += dt*(1-F-2*z*v); u += dt*v; um = Math.max(um, u); if (i%6 === 0) U.push([i*dt/2/Math.PI, u]); if (u > 30) { out = true; break; } }
    const a = axes({X: 44, Y: 232, w: 320, h: 196, xm: 4, ym: 5, xt: [0, 1, 2, 3, 4], yt: [0, 1, 2, 3, 4, 5], xl: "time / natural period", yl: "deflection / static deflection"});
    $("time").innerHTML = a.s+a.plot([[0, 1], [4, 1]], C.grey, 1.6, dash)+a.plot(U, C.mag, 2.6)+text(a.x(4), a.y(5)+14, "dashed: static", "end", C.text);
    const b = axes({X: 44, Y: 232, w: 320, h: 196, xm: 5, ym: 3.2, xt: [0, 1, 2, 3, 4, 5], yt: [0, 1, 2, 3], xl: "deflection / static deflection", yl: "force / P"}), e = Math.min(um, 5), poly = e <= r ? [[0, 0], [e, e], [e, 0]] : [[0, 0], [r, r], [e, r], [e, 0]];
    $("path").innerHTML = b.s+`<polygon points="${poly.map(p => f(b.x(p[0]), 1)+","+f(b.y(p[1]), 1)).join(" ")}" fill="#f6cfe2"/>`+b.plot([[0, 1], [5, 1]], C.navy, 1.6, dash)+b.plot([[0, 0], [r, r], [5, r]], C.grey, 2)+b.plot(e <= r ? [[0, 0], [e, e]] : [[0, 0], [r, r], [e, r]], C.mag, 3)+text(b.x(5), b.y(1)-6, "load P", "end", C.navy)+(um < 5 ? dot(b.x(um), b.y(Math.min(um, r)), 5, C.mag) : "");
    const mu = um/r; $("dyn").textContent = out ? "no limit" : f(um, 2); $("mu").textContent = out ? "no limit" : mu <= 1 ? "1, elastic" : f(mu, 2);
    if (r <= 1) verdict("v3", "bad", "The structure cannot carry the load even when it is applied slowly. It collapses."); else if (out) verdict("v3", "bad", "The structure needs a ductility that no joint has. It collapses."); else if (mu <= 1.001) verdict("v3", "ok", "The structure stays elastic, and the pink area is equal to P times the deflection."); else verdict("v3", mu < 4 ? "mid" : "bad", `The structure yields. It survives only if it can deform to ${f(mu, 1)} times the yield deflection.`);
  }
  on(["rp", "ze"], sudden);
  ask({tie: {value: 200, tol: 1, right: "Ti = 0.8 · 6.25 · 5 · 8 = 200 kN, which is above the minimum of 75 kN.", wrong: [[100, "This is the tie along the edge, with the factor 0.4."], [240, "You used the full live load. Multiply it by ψ."], [250, "The factor 0.8 is missing."], [160, "You forgot the live load."]], hint: "Use Ti = 0.8 (gk + ψ qk) s L."}});
})();
