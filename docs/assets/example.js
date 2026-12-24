/* example.js: the example frame of A.3 and A.4, 4 storeys and 3 bays, with loads and drawing */
window.Example = (function () {
  "use strict";
  const {C, f, line, text, rect, dot, arrow} = UI, S = 4, B = 3, h = 3.5, L = 6, ULS = (1.35*4+1.5*3)*6, ACC = (4+.5*3)*6, H = [0, 1, 2, 3].map(j => .9*.8*6*h*(j === S-1 ? .5 : 1));
  const make = (variant, removed, beam, column, nb, nc) => Frame.build({storeys: S, bays: B, h, L, beam, column, variant, outriggers: [3], removed, nb, nc});
  const heat = e => e > 1 ? "#c4006a" : e > .8 ? "#c26a00" : e > .5 ? "#a89000" : e > .25 ? "#4d6b14" : "#003d73";
  function draw(m, r, scale, o) {
    const s0 = 23.5, ox = o.x, oy = o.y, P = (k, z) => { const d = q => m.dof[3*k+q] < 0 ? 0 : r.u[m.dof[3*k+q]]*scale*z; return [ox+s0*(m.xy[k][0]+d(0)), oy-s0*(m.xy[k][1]+d(1))]; }; let s = "";
    for (const M of m.mem) s += line([P(M.nodes[0], 0), P(M.nodes[M.nodes.length-1], 0)], "#dfe5eb", 1.2);
    m.mem.forEach((M, i) => { s += line(M.nodes.map(k => P(k, 1)), heat(r.eta[i]), M.kind === "col" ? 5 : M.kind === "beam" ? 4 : 2); });
    for (let i = 0; i <= B; i++) { const [x, y] = [ox+s0*L*i, oy]; s += i === m.gone ? line([[x-8, y-46], [x+8, y-30]], C.mag, 3.5)+line([[x-8, y-30], [x+8, y-46]], C.mag, 3.5)+rect(x-12, y+4, 24, 5, C.grey) : `<path d="M${x} ${y}l-9 13h18z" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>`; }
    return s;
  }
  return {S, B, h, L, ULS, ACC, H, make, heat, draw};
})();
