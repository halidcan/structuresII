/* Figures of lesson A.1 */
(function () {
  "use strict";
  const {C, $, f, line, text, rect, dot, dash, verdict, on, sets, ask} = UI;
  const sci = v => { if (v === 0) return "0"; const e = Math.floor(Math.log10(v)+1e-9), up = "⁰¹²³⁴⁵⁶⁷⁸⁹", m = v/10**e; return f(m, 1)+"·10"+(e < 0 ? "⁻" : "")+String(Math.abs(e)).split("").map(d => up[d]).join(""); };
  const low = t => `<tspan dy="3" style="font-size:9px">${t}</tspan>`, Cd = "C"+low("dir")+`<tspan dy="-3">​</tspan>`, Ci = "C"+low("ind");
  function risk() {
    const p = [+$("ex").value/1e3, +$("fi").value/1e3, +$("he").value/1e3], d = [.1, .01, .1], ps = 10**+$("ps").value, c = +$("ci").value, part = p.map((v, i) => v*d[i]), D = part.reduce((a, b) => a+b), S = D*ps, I = D ? 1/(1+c*ps) : NaN;
    ["ex", "fi", "he"].forEach((k, i) => $(k+"O").textContent = f(p[i]*1e3, i === 1 ? 0 : 1)+"·10⁻³"); $("psO").textContent = ps < .01 ? f(ps, 4) : ps < .1 ? f(ps, 3) : f(ps, 2); $("ciO").textContent = c;
    $("pd").textContent = sci(D); $("pc").textContent = sci(S); $("rk").textContent = sci(D+c*S); $("ir").textContent = D ? f(I, 2) : "–";
    const N = ["Explosion", "Fire", "Human error"], y = [50, 130, 210], w = v => v > 0 ? 2+14*v/8e-4 : 1; let s = "";
    N.forEach((n, i) => { s += text(8, y[i]-8, n)+text(8, y[i]+10, "P(EX) "+sci(p[i]), "start", C.text)+line([[130, y[i]], [262, 130]], part[i] ? C.navy : C.light, Math.min(16, w(part[i])))+text(138, y[i]+(i === 2 ? 22 : -8), "× "+d[i], "start", C.text); });
    s += dot(270, 130, 9, C.navy)+text(270, 164, "column lost", "middle")+text(270, 181, sci(D), "middle", C.text);
    s += line([[280, 126], [420, 62]], C.mag, 2+14*Math.min(1, ps*1.2))+line([[280, 134], [420, 198]], C.green, 2+14*(1-ps));
    s += text(432, 58, "collapse")+text(432, 76, sci(S)+", cost "+Cd+" + "+Ci, "start", C.text)+text(432, 196, "damage stays local")+text(432, 214, sci(D-S)+", cost "+Cd, "start", C.text);
    const W = 600, a = D ? 1/(1+c*ps) : 0; s += rect(20, 268, W*a, 24, C.green)+rect(20+W*a, 268, W*(1-a), 24, C.mag)+text(20, 260, "Share of the total risk")+text(20, 312, "direct "+f(a*100, 0)+" %", "start", C.green)+text(620, 312, "indirect "+f((1-a)*100, 0)+" %", "end", C.mag);
    $("tree").innerHTML = s;
    if (!D) verdict("v1", "mid", "Without any exposure there is no risk, and the index is not defined."); else verdict("v1", I >= .5 ? "ok" : I >= .2 ? "mid" : "bad", I >= .5 ? "Most of the risk comes from the lost column itself. The damage is proportionate to its cause." : "Most of the risk comes from the collapse. Compare: the exposures change the total risk, but not the index.");
  }
  on(["ex", "fi", "he", "ps", "ci"], risk); sets("ps", v => { $("ps").value = Math.log10(+v); risk(); });

  function cls() {
    const u = $("use").value, n = +$("st").value; $("stO").textContent = u === "gr" ? "–" : n; $("st").disabled = u === "gr";
    const T = {CC1: ["CC1", "Design for normal use according to EN 1990 to EN 1999. No further check of robustness."], CC2a: ["CC2a, lower risk group", "Horizontal ties, or effective anchorage of suspended floors to the walls."], CC2b: ["CC2b, upper risk group", "Horizontal and vertical ties, or notional removal of each supporting element, or key elements."], CC3: ["CC3", "Systematic risk assessment, which considers foreseeable and unforeseeable hazards."], no: ["Look in Table A.1", "This case is not in the short form of the table that is used in the lecture."]};
    const k = u === "gr" ? "CC3" : u === "of" ? (n <= 4 ? "CC2a" : n <= 15 ? "CC2b" : "CC3") : u === "ho" ? (n <= 3 ? "CC2b" : "CC3") : u === "si" ? (n <= 4 ? "CC1" : n === 5 ? "CC2a" : "no") : n <= 3 ? "CC2a" : "no";
    $("cc").textContent = T[k][0]; $("ccT").textContent = T[k][1]+(u === "of" && n > 15 ? " In Denmark the rules for high-rise buildings also apply." : "");
  }
  on(["use", "st"], cls);

  const erfc = x => { const z = Math.abs(x), t = 1/(1+.5*z), r = t*Math.exp(-z*z-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277))))))))); return x >= 0 ? r : 2-r; }, Pf = b => .5*erfc(b/Math.SQRT2);
  function beta() {
    const a = +$("b0").value; let b = +$("b1").value; if (b > a) { b = a; $("b1").value = a; } $("b0O").textContent = f(a, 1); $("b1O").textContent = f(b, 1);
    const p = Pf(a), q = Pf(b), same = a-b < .05, R = a/(a-b), I = (q-p)/p; $("p0").textContent = sci(p); $("p1").textContent = sci(q); $("bR").textContent = same ? "∞" : f(R, 2); $("RI").textContent = same ? "0" : I < 1e3 ? f(I, I < 10 ? 1 : 0) : sci(I);
    const x = v => 90+68*(v+1), Y = 200, bell = (m, c) => { const r = []; for (let v = -1; v <= 7.01; v += .05) r.push([x(v), Y-165*Math.exp(-.5*(v-m)**2)]); const t = r.filter(z => z[0] <= x(0)+.1); return `<polygon points="${[[x(-1), Y], ...t, [x(0), Y]].map(z => f(z[0], 1)+","+f(z[1], 1)).join(" ")}" fill="${c}" opacity=".45"/>`+line(r, c, 2.4); };
    let s = line([[x(-1), Y], [x(7), Y]], C.grey, 1.2)+line([[x(0), Y], [x(0), 14]], C.ink, 1.2, dash)+text(x(0)-6, 24, "failure", "end")+text(x(0)+6, 24, "safe"); for (let v = 0; v <= 6; v++) s += text(x(v), Y+18, v, "middle");
    s += bell(a, C.navy)+bell(b, C.mag)+text(x(7), Y+38, "distance of the mean margin from failure, in standard deviations (β)", "end", C.text)+text(x(a), 28, "intact", "middle", C.navy)+(same ? "" : text(x(b), a-b < .8 ? 14 : 28, "damaged", "middle", C.mag)); $("beta").innerHTML = s;
    verdict("v2", same ? "ok" : R > 3 ? "ok" : R > 1.5 ? "mid" : "bad", same ? "The damage does not change the reliability. βR goes to infinity and RI is 0." : b < .05 ? "The damaged structure fails in half of the cases, and βR is 1. Values below 1 mean a negative β, i.e. a failure probability above 50 %." : `The failure probability is ${q/p < 100 ? f(q/p, 1) : sci(q/p)} times higher after the damage. βR changes slowly, whereas RI follows the probability.`);
  }
  on(["b0", "b1"], beta);

  const types = ["Pancake", "Zipper", "Domino", "Section", "Instability", "Mixed"], cases = [
    ["Floors of a high-rise building separate, fall, and hit the floors below (WTC towers)", 0, "The falling mass turns potential energy into kinetic energy."],
    ["One cable of a cable-stayed bridge breaks, and the neighbouring cables are overloaded", 1, "The force is redistributed suddenly to similar elements, transverse to the direction of the force."],
    ["One element overturns and pushes the next one over", 2, "The action comes from the side, and it acts on separate elements."],
    ["A part of a bar in tension is cut, and the stress in the rest increases until it breaks", 3, "This is the same idea as crack growth in fracture mechanics."],
    ["A bracing member fails, and the compressed member that it held moves out", 4, "A small cause is enough. Stability is the subject of Module B."],
    ["Murrah Building: floors fall, and continuous reinforcement pulls other parts over", 5, "It has features of the pancake and the domino type."]];
  const order = [3, 0, 5, 2, 4, 1];
  $("quiz").innerHTML = order.map(i => `<div class="q"><label for="q${i}">${cases[i][0]}</label><select id="q${i}"><option value="">Choose</option>${types.map((t, k) => `<option value="${k}">${t}</option>`).join("")}</select><p class="reply" id="r${i}" aria-live="polite"></p></div>`).join("")+`<button class="btn" id="qb" type="button">Check</button><span id="qs" aria-live="polite"></span>`;
  $("qb").addEventListener("click", () => { let n = 0; cases.forEach((c, i) => { const v = $("q"+i).value; if (v !== "" && +v === c[1]) n++; $("r"+i).textContent = v === "" ? "" : +v === c[1] ? "Right. "+c[2] : "Not this one. Look at how the failure reaches the next element."; }); $("qs").textContent = n+" of 6"; });
  ask({irob: {value: .02, tol: .0005, right: "With P(S|D) = 0.02 the direct and the indirect risk are equal.", wrong: [[2, "The answer is a probability. You may have written it in per cent."], [.01, "Check the formula: the index is 0.5 when both parts of the risk are equal."]], hint: "Set Cdir = Cind · P(S|D)."}});
})();
