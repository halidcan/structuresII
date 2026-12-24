/* Figures of lesson A.4 */
(function () {
  "use strict";
  const {C, $, f, line, text, rect, dot, arrow, dash, axes, verdict, on, sets, ask} = UI, X = Example;
  function cat() {
    const T = +$("T").value, P = +$("P").value, L = +$("Lc").value, b = $("Mp").value, M = b === "0" ? 0 : Frame.PROFILE[b][2]*1e-6*Frame.FY, Pf = 4*M/L, d = P*L/2/T, z = P/2/T, ex = z < 1 ? L*Math.tan(Math.asin(z)) : Infinity;
    $("TO").textContent = f(T, 0)+" kN"; $("PO").textContent = f(P, 0)+" kN"; $("LcO").textContent = f(L, 1)+" m"; $("Pf").textContent = f(Pf, 0)+" kN"; $("dq").textContent = f(d, 1)+" m"; $("dx").textContent = z < 1 ? f(ex, 1)+" m" : "none"; $("ro").textContent = z < 1 ? f(Math.asin(z)*180/Math.PI, 0)+"°" : "–";
    const s0 = 330/(2*L), y0 = 60, D = Math.min(z < 1 ? ex : 9e9, 190/s0), x = v => 25+v*s0, y = v => y0+v*s0, bad = D*s0 >= 189; let s = rect(15, y0-34, 10, 68, C.grey)+rect(355, y0-34, 10, 68, C.grey)+line([[25, y0], [355, y0]], C.grey, 1.5, dash)+line([[25, y0], [x(L), y(D)], [355, y0]], C.mag, 5);
    s += arrow(x(L), y0-40, x(L), y0-6, C.ink, 2.5)+text(x(L)+8, y0-26, "P")+text(x(L/2), y0-10, "L", "middle")+text(x(1.5*L), y0-10, "L", "middle")+line([[x(L)+12, y0], [x(L)+12, y(D)]], C.text, 1.2)+text(x(L)+18, (y0+y(D))/2+4, bad && z >= 1 ? "no equilibrium" : f(ex, 1)+" m"); if (3.5*s0 < 200) s += line([[25, y(3.5)], [355, y(3.5)]], C.navy, 1.5, dash)+text(28, y(3.5)+16, "floor below, 3.5 m", "start", C.navy); $("cat").innerHTML = s;
    const a = axes({X: 50, Y: 240, w: 312, h: 200, xm: 5, ym: 500, xt: [0, 1, 2, 3, 4, 5], yt: [0, 100, 200, 300, 400, 500], xl: "deflection [m]", yl: "load [kN]"});
    $("pd").innerHTML = a.s+a.plot([[0, P], [5, P]], C.ink, 1.6, dash)+(M ? a.plot([[0, 0], [.08, Pf], [5, Pf]], C.navy, 2.6)+text(a.x(4.95), a.y(Pf)+(Math.abs(Pf-P) < 40 && Pf < P ? 16 : -7), "bending", "end", C.navy) : "")+a.plot([[0, 0], [5, 2*T*5/L]], C.mag, 2.6)+text(a.x(1), a.y(P)+(Pf > P && Pf-P < 60 ? 16 : -6), "P = "+f(P, 0), "start")+(d <= 5 ? dot(a.x(d), a.y(P), 5.5, C.mag) : "")+text(a.x(4.95), a.y(20), "tie: 2Tδ/L", "end", C.mag);
    const fl = z >= 1 || ex > 3.5; verdict("v1", Pf >= P ? "ok" : fl ? "bad" : ex > 1 ? "mid" : "ok", (Pf >= P ? "Bending alone carries the load, if the joints have full strength and are ductile. " : "Bending alone does not carry the load. ")+(z >= 1 ? "The tie alone can never carry it, because 2T is smaller than P." : fl ? "With the tie alone, the beams would touch the floor below." : `The tie alone needs ${f(ex, 1)} m and joints that rotate ${f(Math.asin(z)*180/Math.PI, 0)}°.`));
  }
  on(["T", "P", "Lc", "Mp"], cat);

  function iter() {
    const a = +$("al").value, v = [1]; for (let i = 1; i < 12; i++) v.push(1+v[i-1]/a); $("alO").textContent = f(a, 2);
    const e = a > 1 ? 1/(1-1/a) : Infinity, ym = Math.max(2, Math.min(12, a > 1 ? Math.ceil(e*1.1) : 12)), step = ym <= 3 ? .5 : ym <= 6 ? 1 : 2, yt = []; for (let t = 0; t <= ym+1e-9; t += step) yt.push(t);
    const g = axes({X: 50, Y: 224, w: 565, h: 180, xm: 12, ym, xt: [], yt, yd: step < 1 ? 1 : 0, xl: "steps of the iteration, starting with linear analysis", yl: "drift / first-order drift"}); let s = g.s;
    v.forEach((q, i) => { const t = Math.min(q, ym); s += rect(g.x(i)+9, g.y(t), 28, g.y(0)-g.y(t), i ? C.mag : C.grey)+text(g.x(i)+23, g.y(0)+17, i, "middle"); }); if (e <= ym) s += g.plot([[0, e], [12, e]], C.navy, 2, dash)+text(g.x(12), g.y(e)-7, "1/(1 − 1/αcr) = "+f(e, 2), "end", C.navy); $("it").innerHTML = s;
    let n = v.findIndex(q => Math.abs(q-e) < .01*e); verdict("v2", a >= 10 ? "ok" : a >= 3 ? "mid" : "bad", a <= 1 ? "The steps do not become smaller, and the drift grows without limit. The frame is unstable." : a < 3 ? `The iteration ${n > 0 ? "needs "+n+" steps" : "is slow"}. The amplification factor is not allowed below 3, and a second-order analysis is needed.` : `After ${n} steps the drift is within 1 % of the final value, ${f((e-1)*100, 0)} % above linear analysis.`);
  }
  on(["al"], iter); sets("al", v => { $("al").value = v; iter(); });

  function held() {
    const v = +$("kh").value, k = v === 0 ? 1e-3 : v === 100 ? 1e9 : 10**(3+3*(v-1)/98), n = $("hb").value, M = Frame.PROFILE[n][2]*1e-6*Frame.FY, Pm = 4*M/6, top = 400, p = Frame.held(n, 6, top, k, 20); $("khO").textContent = v === 0 ? "free" : v === 100 ? "rigid" : (k < 1e4 ? f(k/1e3, 1) : f(k/1e3, 0))+" MN/m";
    const lin = p[p.length-1][3]*1e3, xm = lin > 200 ? 250 : lin > 120 ? 200 : lin > 80 ? 120 : 80, xt = xm === 250 ? [0, 50, 100, 150, 200, 250] : xm === 200 ? [0, 50, 100, 150, 200] : xm === 120 ? [0, 40, 80, 120] : [0, 20, 40, 60, 80], tick = [0, 100, 200, 300, 400];
    const a = axes({X: 48, Y: 230, w: 316, h: 190, xm: top, ym: xm, xt: tick, yt: xt, xl: "load P [kN]", yl: "deflection [mm]"}), b = axes({X: 48, Y: 230, w: 316, h: 190, xm: top, ym: 400, xt: tick, yt: [0, 100, 200, 300, 400], xl: "load P [kN]", yl: "tension [kN]"}), hinge = (g, y) => Pm < top ? line([[g.x(Pm), g.y(0)], [g.x(Pm), g.y(y)]], C.navy, 1.5, dash)+text(g.x(Pm)-5, g.y(y)+12, "mechanism", "end", C.navy) : "";
    $("h1").innerHTML = a.s+hinge(a, xm)+a.plot(p.map(q => [q[0], q[3]*1e3]), C.grey, 2.2, dash)+a.plot(p.map(q => [q[0], q[1]*1e3]), C.mag, 2.6)+text(a.x(14), a.y(xm)+30, "dashed: linear", "start", C.text)+text(a.x(14), a.y(xm)+46, "full: large displacements", "start", C.mag);
    $("h2").innerHTML = b.s+hinge(b, 400)+b.plot(p.map(q => [q[0], q[2]]), C.mag, 2.6)+b.plot([[0, 158], [top, 158]], C.green, 1.5, dash)+text(b.x(14), b.y(158)-6, "Ti = 158 kN", "start", C.green);
    const at = Math.min(198, Pm), i = p.findIndex(q => q[0] >= at), q0 = p[i-1], q1 = p[i], t = (at-q0[0])/(q1[0]-q0[0]), N = q0[2]+t*(q1[2]-q0[2]), d = q0[1]+t*(q1[1]-q0[1]), l = q0[3]+t*(q1[3]-q0[3]);
    verdict("v3", "mid", `At ${f(at, 0)} kN the beam has a tension of ${f(N, 0)} kN, and the deflection is ${f((1-d/l)*100, 1)} % smaller than in the linear analysis.`+(v < 40 ? " The ends move inwards, and there is almost no catenary action." : " The deflection is still too small for catenary action to help much."));
  }
  on(["kh", "hb"], held);

  const names = {linear: "Linear", pdelta: "P-Δ", large: "Large displacements"}, col = {linear: C.grey, pdelta: C.navy, large: C.mag}, store = {};
  function frame() {
    const v = $("va").value, g = +$("ca").value, k = +$("lf").value, key = v+g; $("lfO").textContent = f(k, 1); const m = X.make(v, g, "IPE360", "HEB260", 4, 2), q = g < 0 ? X.ULS : X.ACC;
    if (!store[key]) { store[key] = {}; for (const t in names) { const L = store[key][t] = [[0, 0]]; for (let z = .5; z <= 3; z += .5) { const r = Frame.run(m, t, q*z, g < 0 ? X.H.map(w => w*z) : null, Math.ceil(2*z)); L.push(r ? [value(r), z, r] : null); } } }
    function value(r) { return g < 0 ? Math.abs(r.u[m.dof[3*m.id[1][0]]]+r.u[m.dof[3*m.id[1][3]]])/2*1e3 : r.top*1e3; }
    if (!store[v+"i"]) { store[v+"i"] = {}; const n = X.make(v, -1, "IPE360", "HEB260", 4, 2); for (const t in names) store[v+"i"][t] = Frame.run(n, t, X.ACC, null, 2).max; }
    const D = store[key], big = Math.max(...Object.values(D).map(L => Math.max(...L.filter(z => z).map(z => z[0])))), nice = [1, 2, 5, 10, 20, 40, 50, 100, 200, 300, 400, 500].find(z => z >= big) || big, st = nice/5, xt = [0, 1, 2, 3, 4, 5].map(z => z*st), what = g < 0 ? "drift of the first floor" : "deflection at the lost column";
    const a = axes({X: 50, Y: 270, w: 570, h: 226, xm: nice, ym: 3, xt, xd: st < 1 ? 1 : 0, yt: [0, 1, 2, 3], xl: what+" [mm]", yl: "load factor"}); let s = a.s+a.plot([[0, k], [nice, k]], C.light, 1.5);
    for (const t in names) { s += a.plot(D[t].filter(z => z).map(z => [z[0], z[1]]), col[t], t === "large" ? 2 : t === "pdelta" ? 4 : 2.6, t === "linear" ? dash : ""); const z = D[t][Math.round(k*2)]; if (z) s += dot(a.x(z[0]), a.y(k), t === "large" ? 4 : 6, col[t]); }
    Object.keys(names).forEach((t, i) => { s += line([[430, 196+20*i], [462, 196+20*i]], col[t], 3, t === "linear" ? dash : "")+text(470, 200+20*i, names[t]); }); $("fc").innerHTML = s;
    const now = Object.keys(names).map(t => [t, D[t][Math.round(k*2)]]);
    $("tab").innerHTML = `<tr><th>Analysis</th><th>${g < 0 ? "Drift of the first floor" : "Deflection at the lost column"} [mm]</th><th>η max</th>${g < 0 ? "" : "<th>Tension in the beams [kN]</th><th>RIF, at load factor 1</th>"}</tr>`+now.map(([t, z]) => { if (!z) return `<tr><td>${names[t]}</td><td colspan="4">no stable result at this load</td></tr>`; const one = D[t][2]; return `<tr><td>${names[t]}</td><td>${f(z[0], 1)}</td><td>${f(z[2].max, 2)}</td>${g < 0 ? "" : `<td>${f(Math.max(0, z[2].N1), 0)}</td><td>${f(store[v+"i"][t]/one[2].max, 2)}</td>`}</tr>`; }).join("");
    const [l, p, b] = now.map(z => z[1]); if (!p || !b) return verdict("v4", "bad", "The frame is not stable at this load."); const r = p[0]/l[0], hot = b[2].max > 1 ? " The utilisation is above 1, so the real frame has plastic hinges at this load." : "";
    verdict("v4", hot ? "bad" : "ok", (r > 1.1 ? `P-Δ makes the displacement ${f((r-1)*100, 0)} % larger. The gravity load acts on the frame in its new position.` : `P-Δ changes the displacement by ${f(Math.abs(r-1)*100, 1)} %.`)+(g >= 0 ? ` Large displacements change it by ${f(Math.abs(b[0]/p[0]-1)*100, 1)} % more.` : "")+hot);
  }
  on(["va", "ca", "lf"], frame);
  ask({amp: {value: 25, tol: .1, right: "The factor is 1/(1 − 1/5) = 1.25.", wrong: [[24, "This is only the first step of the iteration. The additional drift gives more drift."], [100, "You multiplied by αcr."], [4, "This would be a smaller drift. The gravity load increases it."]], hint: "Multiply by 1/(1 − 1/αcr)."},
    cat: {value: 1.2, tol: .035, right: "The angle is about 10°, and thus the formula for small angles is acceptable.", wrong: [[2.4, "The load is carried by two beams, one on each side."], [.6, "Check the factor 2: P = 2Tδ/L."]], hint: "Use δ = PL/(2T)."}});
})();
