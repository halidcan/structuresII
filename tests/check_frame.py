"""Compares docs/assets/frame.js with OpenSees for linear, P-Delta and large-displacement analysis, and alpha_cr by hand with the
second-order sway in OpenSees. Needs node and openseespy.  Run from the top folder: python tests/check_frame.py"""
import json, subprocess
import openseespy.opensees as ops

E, h, L = 210e6, 3.5, 6.0
P = {"IPE330": (62.6, 11770), "IPE360": (72.7, 16270), "IPE400": (84.5, 23130), "HEB240": (106., 11260), "HEB260": (118.4, 14920), "HEB300": (149.1, 25170), "BRACE": (40., 0)}
G, Q, W, B0 = 4., 3., .8, 6.
ULS, ACC = (1.35*G+1.5*Q)*B0, (G+.5*Q)*B0
wind = lambda S: [.9*W*B0*h*(.5 if j == S-1 else 1) for j in range(S)]

def model(S, B, beam, column, variant, outriggers, gone, kind, q, H, nb=4, nc=4, steps=10):
    ops.wipe(); ops.model("basic", "-ndm", 2, "-ndf", 3); ops.uniaxialMaterial("Elastic", 1, E); ops.geomTransf({"linear": "Linear", "pdelta": "PDelta", "large": "Corotational"}[kind], 1)
    n, e, load, beams = [0], [0], {}, {}
    def node(x, y): n[0] += 1; ops.node(n[0], x, y); return n[0]
    grid = [[node(i*L, j*h) for i in range(B+1)] for j in range(S+1)]
    for i, k in enumerate(grid[0]): ops.fix(k, 1, 1, 1 if i == gone else 0)
    def member(a, b, name, k, q=0):
        (xa, ya), (xb, yb) = ops.nodeCoord(a), ops.nodeCoord(b); N = [a]+[node(xa+(xb-xa)*z/k, ya+(yb-ya)*z/k) for z in range(1, k)]+[b]; out = []
        for u, v in zip(N, N[1:]):
            e[0] += 1; ops.element("elasticBeamColumn", e[0], u, v, P[name][0]*1e-4, E, P[name][1]*1e-8, 1); out.append(e[0])
            if q:
                l = L/k
                for m, s in ((u, -1), (v, 1)): f = load.setdefault(m, [0, 0, 0]); f[1] -= q*l/2; f[2] += s*q*l*l/12
        return out
    brace = lambda a, b: (e.__setitem__(0, e[0]+1), ops.element("Truss" if kind == "linear" else "corotTruss", e[0], a, b, P["BRACE"][0]*1e-4, 1))
    for j in range(S):
        for i in range(B+1):
            if not (j == 0 and i == gone): member(grid[j][i], grid[j+1][i], column if isinstance(column, str) else column[j], nc)
    for j in range(1, S+1):
        for i in range(B): beams[i, j] = member(grid[j][i], grid[j][i+1], beam, nb, q)
    bays = {"rigid": [], "core": [(B//2, j) for j in range(S)], "ends": [(i, j) for i in (0, B-1) for j in range(S)]}.get(variant)
    if variant == "outrigger": bays = [(B//2, j) for j in range(S)]+[(i, j) for j in outriggers for i in range(B) if i != B//2]
    for i, j in bays: brace(grid[j][i], grid[j+1][i+1]); brace(grid[j][i+1], grid[j+1][i])
    ops.timeSeries("Linear", 1); ops.pattern("Plain", 1, 1)
    for k, f in load.items(): ops.load(k, *f)
    for j, f in enumerate(H or []): ops.load(grid[j+1][0], f, 0, 0)
    ops.constraints("Plain"); ops.numberer("RCM"); ops.system("BandGeneral"); ops.test("NormUnbalance", 1e-6, 50); ops.algorithm("Newton"); ops.integrator("LoadControl", 1/steps); ops.analysis("Static")
    ok = ops.analyze(steps); return ok, grid, beams

def axial(beams, gone):
    out = []
    for i in (gone-1, gone):
        if (i, 1) in beams: out.append(max(ops.basicForce(k)[0] for k in beams[i, 1]))
    return max(out)

if __name__ == "__main__":
    cases = [(S, B, v, g, k, f) for S, B in ((4, 3),) for v in ("rigid", "core", "ends", "outrigger") for g in (B//2, 0) for k in ("linear", "pdelta", "large") for f in (1, 2)]
    js = """const F=require('./docs/assets/frame.js');const C=JSON.parse(require('fs').readFileSync(0));const col=S=>'HEB260';
    const m=(S,B,v,g)=>F.build({storeys:S,bays:B,h:3.5,L:6,beam:'IPE360',column:col(S),variant:v,outriggers:[3],removed:g,nb:4,nc:4});
    console.log(JSON.stringify({r:C.cases.map(c=>{const x=F.run(m(c[0],c[1],c[2],c[3]),c[4],C.acc*c[5],null,10);return x?[x.top*1e3,x.N1]:null}),a:C.alpha.map(c=>F.alpha(m(c[0],c[1],c[2],-1),C.uls,C.w[c[0]]))}))"""
    al = [(4, 3, "rigid")]
    out = json.loads(subprocess.run(["node", "-e", js], input=json.dumps(dict(cases=cases, acc=ACC, uls=ULS, alpha=al, w={4: wind(4)})), capture_output=True, text=True, check=True).stdout)
    col = lambda S: "HEB260"; o = lambda S: [3]; worst = {}
    for c, r in zip(cases, out["r"]):
        S, B, v, g, k, f = c; ok, grid, beams = model(S, B, "IPE360", col(S), v, o(S), g, k, ACC*f, None); d = -ops.nodeDisp(grid[1][g], 2)*1e3; N = axial(beams, g)
        if ok or r is None: print(c, "OpenSees", "no result" if ok else round(d, 1), "browser", r); continue
        a, b = abs(r[0]/d-1)*100, abs(r[1]-N); w = worst.setdefault(k, [0, 0]); w[0] = max(w[0], a); w[1] = max(w[1], b)
    for k, w in worst.items(): print("%-7s deflection at the lost column: largest difference %.2f %%, axial force in the beams %.1f kN" % (k, *w))
    for (S, B, v), a in zip(al, out["a"]):
        s = []
        for k in ("linear", "pdelta"):
            _, grid, _ = model(S, B, "IPE360", col(S), v, o(S), -1, k, ULS*.5, [.01*x for x in wind(S)])
            s.append(sum(ops.nodeDisp(grid[1][i], 1) for i in (0, B))/2)                    # mean of both sides: the gravity load alone gives none
        print(S, "x", B, "alpha_cr by hand %.2f, from the second-order sway of the first floor in OpenSees %.2f" % (a, .5/(1-s[0]/s[1])))
