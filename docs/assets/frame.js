/* frame.js: plane frame solver behind the figures of lessons A.3 and A.4.
   Three types of analysis: linear, P-Delta (geometric stiffness, iteration on N) and large displacements (co-rotational, Newton-Raphson).
   Elastic steel. Units: kN, m. Checks: tests/check_frame.py */
(function (root) {
  "use strict";
  // A [cm2], I [cm4], Wpl [cm3], from the profile tables
  const PROFILE = {IPE300: [53.8, 8360, 628], IPE330: [62.6, 11770, 804], IPE360: [72.7, 16270, 1019], IPE400: [84.5, 23130, 1307], IPE450: [98.8, 33740, 1702],
    HEB180: [65.3, 3831, 481], HEB200: [78.1, 5696, 642], HEB220: [91.0, 8091, 827], HEB240: [106.0, 11260, 1053], HEB260: [118.4, 14920, 1283], HEB280: [131.4, 19270, 1534], HEB300: [149.1, 25170, 1869], BRACE: [40, 0, 0]};
  const E = 210e6, FY = 355e3;                                              // kN/m2
  const sec = n => { const [A, I, W] = PROFILE[n]; return {A: A*1e-4, I: I*1e-8, W: W*1e-6}; };

  function solve(A, b, n) {                                                 // symmetric elimination without pivoting. neg: number of negative pivots, 0 = stable
    const x = Float64Array.from(b); let neg = 0;
    for (let k = 0; k < n; k++) {
      const d = A[k*n+k]; if (Math.abs(d) < 1e-9) return null; if (d < 0) neg++;
      for (let i = k+1; i < n; i++) { const f = A[k*n+i]/d; if (f !== 0) { for (let j = i; j < n; j++) A[i*n+j] -= f*A[k*n+j]; x[i] -= f*x[k]; } }
    }
    for (let i = n-1; i >= 0; i--) { let s = x[i]; for (let j = i+1; j < n; j++) s -= A[i*n+j]*x[j]; x[i] = s/A[i*n+i]; }
    x.neg = neg; return x;
  }

  /* o: storeys, bays, h, L, beam, column (name, or function of the storey), variant (rigid, core, ends, outrigger),
        outriggers (storey numbers from 0), removed (line of the lost ground-floor column, or -1; its foundation and the diagonals stay), nb (elements per beam), nc (elements per column) */
  function build(o) {
    const {storeys: S, bays: B, h, L} = o, nb = o.nb || 4, nc = o.nc || 2, xy = [], el = [], mem = [], gone = o.removed === undefined ? -1 : o.removed;
    const node = (x, y) => xy.push([x, y])-1, id = [];
    for (let j = 0; j <= S; j++) { id.push([]); for (let i = 0; i <= B; i++) id[j].push(node(i*L, j*h)); }
    const member = (a, b, name, kind, k, info) => { const s = sec(name), [xa, ya] = xy[a], [xb, yb] = xy[b], list = [a];
      for (let z = 1; z < k; z++) list.push(node(xa+(xb-xa)*z/k, ya+(yb-ya)*z/k)); list.push(b);
      const M = {kind, name, nodes: list, els: [], L: Math.hypot(xb-xa, yb-ya), s, ...info};
      for (let z = 0; z < k; z++) { M.els.push(el.length); el.push({a: list[z], b: list[z+1], kind, s, L: M.L/k, c: (xb-xa)/M.L, t: (yb-ya)/M.L}); } mem.push(M); };
    for (let j = 0; j < S; j++) for (let i = 0; i <= B; i++) if (!(j === 0 && i === gone)) member(id[j][i], id[j+1][i], typeof o.column === "function" ? o.column(j) : o.column, "col", nc, {i, j});
    for (let j = 1; j <= S; j++) for (let i = 0; i < B; i++) member(id[j][i], id[j][i+1], o.beam, "beam", nb, {i, j});
    const cross = (i, j) => { member(id[j][i], id[j+1][i+1], "BRACE", "brace", 1, {i, j}); member(id[j][i+1], id[j+1][i], "BRACE", "brace", 1, {i, j}); };
    const mid = (B-1)/2;
    if (o.variant === "core" || o.variant === "outrigger") for (let j = 0; j < S; j++) cross(mid, j);
    if (o.variant === "ends") for (let j = 0; j < S; j++) { cross(0, j); cross(B-1, j); }
    if (o.variant === "outrigger") for (const j of o.outriggers) for (let i = 0; i < B; i++) if (i !== mid) cross(i, j);
    const dof = new Int32Array(3*xy.length).fill(-1), base = new Set(id[0]); let n = 0;
    xy.forEach((_, k) => { for (let d = 0; d < 3; d++) if (!(base.has(k) && (d < 2 || k === id[0][gone]))) dof[3*k+d] = n++; });
    return {o, xy, el, mem, id, dof, n, gone, weight: mem.reduce((s, m) => s+m.s.A*m.L*7850, 0)};
  }
  const at = (m, e) => [3*e.a, 3*e.a+1, 3*e.a+2, 3*e.b, 3*e.b+1, 3*e.b+2].map(k => m.dof[k]);
  function loads(m, q, H) {                                                  // q [kN/m] on all beams, H [kN] at the left side of each floor
    const F = new Float64Array(m.n), add = (d, v) => { if (d >= 0) F[d] += v; };
    for (const e of m.el) if (e.kind === "beam") { const g = at(m, e), P = q*e.L/2, M = q*e.L**2/12; add(g[1], -P); add(g[2], -M); add(g[4], -P); add(g[5], M); }
    (H || []).forEach((v, j) => add(m.dof[3*m.id[j+1][0]], v)); return F;
  }
  function addK(m, K, g, k) { const n = m.n; for (let r = 0; r < 6; r++) if (g[r] >= 0) for (let c = 0; c < 6; c++) if (g[c] >= 0) K[g[r]*n+g[c]] += k[r][c]; }
  function local(e, N) {                                                    // elastic and geometric stiffness in local axes
    const {A, I} = e.s, L = e.L, a = E*A/L, k = [...Array(6)].map(() => new Float64Array(6)), put = (r, c, v) => { k[r][c] += v; if (r !== c) k[c][r] += v; };
    put(0, 0, a); put(3, 3, a); put(0, 3, -a);
    if (e.kind === "brace") { if (N) { put(1, 1, N/L); put(4, 4, N/L); put(1, 4, -N/L); } return k; }
    const b = E*I/L**3; put(1, 1, 12*b); put(1, 2, 6*b*L); put(1, 4, -12*b); put(1, 5, 6*b*L); put(2, 2, 4*b*L*L); put(2, 4, -6*b*L); put(2, 5, 2*b*L*L); put(4, 4, 12*b); put(4, 5, -6*b*L); put(5, 5, 4*b*L*L);
    if (N) { const g = N/L; put(1, 1, 1.2*g); put(1, 2, g*L/10); put(1, 4, -1.2*g); put(1, 5, g*L/10); put(2, 2, 2*g*L*L/15); put(2, 4, -g*L/10); put(2, 5, -g*L*L/30); put(4, 4, 1.2*g); put(4, 5, -g*L/10); put(5, 5, 2*g*L*L/15); }
    return k;
  }
  function turn(e, k) { const c = e.c, s = e.t, T = [[c, s, 0, 0, 0, 0], [-s, c, 0, 0, 0, 0], [0, 0, 1, 0, 0, 0], [0, 0, 0, c, s, 0], [0, 0, 0, -s, c, 0], [0, 0, 0, 0, 0, 1]], M = [...Array(6)].map(() => new Float64Array(6)), R = [...Array(6)].map(() => new Float64Array(6));
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let v = 0; for (let z = 0; z < 6; z++) v += k[i][z]*T[z][j]; M[i][j] = v; }
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { let v = 0; for (let z = 0; z < 6; z++) v += T[z][i]*M[z][j]; R[i][j] = v; } return R; }
  const dloc = (m, e, u) => { const v = at(m, e).map(d => d < 0 ? 0 : u[d]), c = e.c, s = e.t; return [c*v[0]+s*v[1], -s*v[0]+c*v[1], v[2], c*v[3]+s*v[4], -s*v[3]+c*v[4], v[5]]; };

  function small(m, F, q, pdelta) {                                         // linear, or P-Delta with iteration on the axial forces
    let N = m.el.map(() => 0), u = null, prev = 0;
    for (let it = 0; it < (pdelta ? 25 : 1); it++) {
      const K = new Float64Array(m.n*m.n); m.el.forEach((e, i) => addK(m, K, at(m, e), turn(e, local(e, N[i]))));
      u = solve(K, F, m.n); if (!u || (pdelta && it > 3 && u.neg)) return null;
      if (!pdelta) break;
      N = m.el.map(e => { const d = dloc(m, e, u); return E*e.s.A/e.L*(d[3]-d[0]); });
      let w = 0; for (const x of u) w = Math.max(w, Math.abs(x)); if (!isFinite(w) || w > 50) return null; if (Math.abs(w-prev) < 1e-9*w) break; prev = w;
    }
    const end = m.el.map((e, i) => { const d = dloc(m, e, u), k = local(e, pdelta ? N[i] : 0), f = k.map(r => r.reduce((s, v, j) => s+v*d[j], 0)), M = e.kind === "beam" ? q*e.L**2/12 : 0; return {N: f[3], Ma: f[2]+M, Mb: f[5]-M}; });
    return {u, end};
  }
  function large(m, F, q, steps, seen) {                                          // load in steps, full Newton-Raphson
    const u = new Float64Array(m.n), n = m.n; let end = null, neg = 0;
    for (let st = 1; st <= steps; st++) { let ok = false;
      for (let it = 0; it < 30; it++) {
        const K = new Float64Array(n*n), R = Float64Array.from(F, v => v*st/steps); end = [];
        for (const e of m.el) { const g = at(m, e), v = g.map(d => d < 0 ? 0 : u[d]), [xa, ya] = m.xy[e.a], [xb, yb] = m.xy[e.b], dx = xb-xa+v[3]-v[0], dy = yb-ya+v[4]-v[1], l = Math.hypot(dx, dy), c = dx/l, s = dy/l;
          const ang = Math.atan2(e.c*s-e.t*c, e.c*c+e.t*s), N = E*e.s.A/e.L*(l-e.L), i = E*e.s.I/e.L, ta = v[2]-ang, tb = v[5]-ang, Ma = i*(4*ta+2*tb), Mb = i*(2*ta+4*tb), br = e.kind === "brace";
          const r = [-c, -s, 0, c, s, 0], z = [s, -c, 0, -s, c, 0], A = [-s/l, c/l, 1, s/l, -c/l, 0], B = [-s/l, c/l, 0, s/l, -c/l, 1], k = [...Array(6)].map(() => new Float64Array(6)), a = E*e.s.A/e.L;
          for (let p = 0; p < 6; p++) for (let w = 0; w < 6; w++) k[p][w] = a*r[p]*r[w]+N/l*z[p]*z[w]+(br ? 0 : 4*i*(A[p]*A[w]+B[p]*B[w])+2*i*(A[p]*B[w]+B[p]*A[w])+(Ma+Mb)/l**2*(r[p]*z[w]+z[p]*r[w]));
          addK(m, K, g, k); for (let p = 0; p < 6; p++) if (g[p] >= 0) R[g[p]] -= N*r[p]+(br ? 0 : Ma*A[p]+Mb*B[p]);
          const M = e.kind === "beam" ? q*st/steps*e.L**2/12 : 0; end.push({N, Ma: br ? 0 : Ma+M, Mb: br ? 0 : Mb-M}); }
        (m.springs || []).forEach(([d, k]) => { K[d*n+d] += k; R[d] -= k*u[d]; });
        let big = 0; for (const x of R) big = Math.max(big, Math.abs(x)); const d = solve(K, R, n); if (!d) return null; neg = d.neg; if (big < 1e-6) { ok = true; break; }
        for (let p = 0; p < n; p++) u[p] += d[p];
      } if (!ok || neg) return null; if (seen) seen(st/steps, u, end); }
    return {u, end};
  }
  function run(m, type, q, H, steps) { const F = loads(m, q, H), r = type === "large" ? large(m, F, q, steps || 4) : small(m, F, q, type === "pdelta"); return r && results(m, r); }
  function results(m, r) {
    let max = 0, crit = null; const eta = m.mem.map(M => { const f = (N, W) => Math.abs(N)/(M.s.A*FY)+(M.s.W ? Math.abs(W)/(M.s.W*FY) : 0); let e = 0; for (const i of M.els) e = Math.max(e, f(r.end[i].N, r.end[i].Ma), f(r.end[i].N, r.end[i].Mb)); if (e > max) { max = e; crit = M; } return e; });
    let v = 0; for (let k = 0; k < m.xy.length; k++) if (m.dof[3*k+1] >= 0) v = Math.max(v, Math.abs(r.u[m.dof[3*k+1]]));
    const top = m.gone >= 0 ? -r.u[m.dof[3*m.id[1][m.gone]+1]] : 0, beams = m.mem.filter(M => M.kind === "beam" && M.j === 1 && m.gone >= 0 && (M.i === m.gone || M.i === m.gone-1)).map(M => Math.max(...M.els.map(i => r.end[i].N)));
    const all = m.mem.filter(M => M.kind === "beam" && m.gone >= 0 && (M.i === m.gone || M.i === m.gone-1)).map(M => Math.max(...M.els.map(i => r.end[i].N)));
    return {u: r.u, end: r.end, eta, max, crit, v, top, N1: beams.length ? Math.max(...beams) : 0, Nmax: all.length ? Math.max(...all) : 0};
  }
  function alpha(m, q, H) {                                                 // EN 1993-1-1, 5.2.1(4), smallest storey. H is only used to find the stiffness
    const r = small(m, loads(m, 0, H), 0, false), S = m.o.storeys, B = m.o.bays, x = j => j ? r.u[m.dof[3*m.id[j][B]]] : 0, list = [];
    for (let j = 1; j <= S; j++) { let h = 0; for (let k = j; k <= S; k++) h += H[k-1]; const V = q*m.o.L*B*(S-j+1); list.push(h/V*m.o.h/Math.abs(x(j)-x(j-1))); }
    return Math.min(...list);
  }
  /* Beam over two bays with fixed ends and a load P in the middle, i.e. above the lost column. k [kN/m]: stiffness of the horizontal support at each end.
     Half of the beam is calculated. Returns points [P, deflection, axial force, linear deflection] */
  function held(name, L, Pmax, k, steps) {
    const s = sec(name), z = 12, xy = [], el = []; for (let i = 0; i <= z; i++) xy.push([i*L/z, 0]); for (let i = 0; i < z; i++) el.push({a: i, b: i+1, kind: "col", s, L: L/z, c: 1, t: 0});
    const dof = new Int32Array(3*(z+1)).fill(-1); let n = 0; dof[0] = n++; for (let i = 1; i < z; i++) for (let d = 0; d < 3; d++) dof[3*i+d] = n++; dof[3*z+1] = n++;
    const m = {xy, el, dof, n, springs: [[0, k]]}, F = new Float64Array(n), out = [[0, 0, 0, 0]]; F[n-1] = -Pmax/2;
    large(m, F, 0, steps, (t, u, end) => out.push([t*Pmax, -u[n-1], end[0].N, t*Pmax*(2*L)**3/(192*E*s.I)])); return out;
  }
  const api = {held, PROFILE, build, run, alpha, solve, E, FY}; if (typeof module !== "undefined") module.exports = api; else root.Frame = api;
})(this);
