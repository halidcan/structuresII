/* Table for the students' own results in A.5. Nothing is stored or sent. */
(function () {
  "use strict";
  const {$, f, verdict, num} = UI, rows = ["Rigid frame", "Core", "End bays", "Outriggers"];
  $("own").innerHTML = `<tr><th>Structure</th><th>η intact</th><th>η mid-side</th><th>η corner</th><th>RIF mid-side</th><th>RIF corner</th></tr>`+rows.map((r, i) => `<tr><td>${r}</td>${["intact", "mid-side", "corner"].map((c, k) => `<td><input type="text" inputmode="decimal" id="c${i}${k}" aria-label="${r}, utilisation ${c}"></td>`).join("")}<td id="m${i}">–</td><td id="n${i}">–</td></tr>`).join("");
  function go() {
    const v = rows.map((_, i) => [0, 1, 2].map(k => num($(`c${i}${k}`).value))), bad = [], ok = z => z > 0; let any = 0;
    v.forEach((r, i) => [1, 2].forEach(k => { const c = $((k === 1 ? "m" : "n")+i); if (ok(r[0]) && ok(r[k])) { any++; c.textContent = f(r[0]/r[k], 2); if (r[0] > r[k]) bad.push(rows[i]); } else c.textContent = "–"; }));
    const base = v.map(r => r[0]).filter(ok); if (rows.some((_, i) => [0, 1, 2].some(k => $(`c${i}${k}`).value.trim() && !ok(v[i][k])))) verdict("v1", "bad", "One of the values is not a positive number.");
    else if (bad.length) verdict("v1", "bad", `RIF is above 1 for: ${[...new Set(bad)].join(", ")}. Check that the intact and the damaged frame have the same accidental combination.`);
    else if (base.length > 1 && Math.max(...base)/Math.min(...base) > 1.25) verdict("v1", "mid", "The intact frames have different utilisation. Change the profiles first, otherwise the comparison is not fair.");
    else if (v.some(r => r[1] > 1 || r[2] > 1)) verdict("v1", "mid", "Some values are above 1. In a linear analysis this means first yield, and not collapse."); else verdict("v1", any ? "ok" : "mid", any ? "The values look consistent. Remember to give the steel weight as well." : "Write your values in the table.");
  }
  $("own").addEventListener("input", go); go();
  document.querySelectorAll(".check li").forEach((l, i) => { l.innerHTML = `<label><input type="checkbox" id="k${i}"><span>${l.innerHTML}</span></label>`; });
})();
