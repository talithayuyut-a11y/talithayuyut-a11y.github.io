// Real Thai landmarks B (north, northeast, south): Wat Chedi Luang, Prasat Hin Phimai, Ko Tapu
// Every landmark is built 1:1 in metres (distances between places are compressed, the places themselves are not).
// Pure procedural geometry, merged into one draw mesh per landmark (+1 paving decal for each temple).
// Architecture only: no Buddha images or other figures are modelled (the niches are left empty).
import * as T from './three.module.min.js';
import { B, loftYZ, nagaHeadS } from './models.js';
import { LAY as Y } from './pbr.js';
import { RUIN, floor, floorMat } from './places.js';
import { terrainH, noise, rng, clamp, ss ,tick} from './world.js';
import { track, part, lodGeo, toLOD, band, tufts, CIRC } from './lm-a.js';
import { shrubs, hedge, ruinWall } from './site.js';

const LSC = Y.concrete ?? Y.stone; // งานปั้นก้อนเดียว (ช้าง นาค) ไม่มีรอยก่อ
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), PI = Math.PI, TAU = PI * 2;
// Material layers. LAY.brick / LAY.sandstone are added to pbr.js by the lead; until they exist the
// stone layer is used and the hue comes from the vertex colour (stone texture tinted brick-red / pink-grey).
const LB = Y.brick ?? Y.stone, LS = Y.sandstone ?? Y.stone, LST = Y.stone, LR = Y.laterite ?? Y.rock, LG = Y.grass;
const M4 = (x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(s, s, s));
const rot = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];

// ---------- small builders ----------
// append another builder's raw arrays through a matrix (keeps its colours / layers / uvs)
function addB(b, s, m, keep = 0) {
  b.pad(); const k0 = b.p.length / 3, v = V(), nm = new T.Matrix3().getNormalMatrix(m);
  for (let i = 0; i < s.p.length; i += 3) {
    v.set(s.p[i], s.p[i + 1], s.p[i + 2]).applyMatrix4(m); b.p.push(v.x, v.y, v.z);
    v.set(s.n[i], s.n[i + 1], s.n[i + 2]).applyMatrix3(nm).normalize(); b.n.push(v.x, v.y, v.z);
  }
  for (const c of s.c) b.c.push(c);
  for (const u of s.u) b.u.push(u);
  for (const t of s.t) b.t.push(t);
  if (b.t0) for (const t of s.t0 || s.t) b.t0.push(t);
  const i0 = b.i.length;
  for (const i of s.i) b.i.push(i + k0);
  part(b, i0, keep);s.pad();b.a.length=b.f.length=k0*4;for(const a of s.a)b.a.push(a);for(const f of s.f)b.f.push(f);
}
// subdivided box (vertex colour weathering needs vertices across big faces)
function sbox(b, w, h, d, col, o = {}, seg = 3) {
  const n = v => Math.min(18, Math.max(1, Math.ceil(v / seg)));
  return b.add(new T.BoxGeometry(w, h, d, n(w), n(h), n(d)), col, o);
}
// custom indexed geometry from a polar grid: f(theta, row) -> [radius, y]  (rows bottom -> top)
function polar(NA, NR, f, warp) {
  const p = [], ix = [], uv = [];
  for (let j = 0; j < NR; j++) for (let i = 0; i <= NA; i++) {
    const a = i / NA * TAU, [r, y] = f(a, j);
    let x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (warp) [x, z] = warp(x, y, z);
    p.push(x, y, z); uv.push(i / NA, j / (NR - 1));
  }
  for (let j = 0; j < NR - 1; j++) for (let i = 0; i < NA; i++) {
    const a = j * (NA + 1) + i, c = a + NA + 1;
    ix.push(a, c, a + 1, a + 1, c, c + 1);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  g.setIndex(ix); g.computeVertexNormals();
  // seam: average normals of the duplicated first/last column
  const N = g.attributes.normal;
  for (let j = 0; j < NR; j++) {
    const a = j * (NA + 1), c = a + NA, n = V(N.getX(a) + N.getX(c), N.getY(a) + N.getY(c), N.getZ(a) + N.getZ(c)).normalize();
    N.setXYZ(a, n.x, n.y, n.z); N.setXYZ(c, n.x, n.y, n.z);
  }
  return g;
}
// Khmer / Thai arch outline (pointed, lobed, with upturned naga ends), half width w, height h
function archShape(w, h, hole = 0) {
  const s = new T.Shape(), L = [], n = 8;
  for (let i = 1; i <= n; i++) { const t = i / n; L.push([w * (1 - t ** 1.5), h * t ** .8]); }
  const R = [[w * 1.1, 0], [w * 1.24, h * .22]];                     // bottom corner, upturned naga end
  for (let i = 0; i < n; i++) { const a = L[i], c = L[i + 1]; R.push(a); if (c) R.push([(a[0] + c[0]) / 2 + h * .035, (a[1] + c[1]) / 2 + h * .02]); }
  R.push([0, h * 1.2]);                                              // finial
  s.moveTo(-R[0][0], R[0][1]);
  for (let i = 0; i < R.length - 1; i++) s.lineTo(R[i][0], R[i][1]);  // bottom edge, right side up
  s.lineTo(0, h * 1.2);
  for (let i = R.length - 2; i >= 1; i--) s.lineTo(-R[i][0], R[i][1]); // left side down
  if (hole) {
    const p = new T.Path(), q = [[w, 0], ...L];
    p.moveTo(-w * hole, .02);
    for (const v of q) p.lineTo(-v[0] * hole, Math.max(.02, v[1] * hole));
    for (const v of q.slice().reverse().slice(1)) p.lineTo(v[0] * hole, Math.max(.02, v[1] * hole));
    s.holes.push(p);
  }
  return s;
}
function ped(b, w, h, d, col, o, hole = 0) {
  const g = new T.ExtrudeGeometry(archShape(w, h, hole), { depth: d, bevelEnabled: false, curveSegments: 2 });
  g.translate(0, 0, -d / 2);
  b.add(g, col, o);
}
// Thai redented plan (yo mum): square with stepped corners, unit half-width
const RQ = [[1, .42], [.88, .42], [.88, .6], [.76, .6], [.76, .76], [.6, .76], [.6, .88], [.42, .88]];
const RPLAN = [];
for (let k = 0; k < 4; k++) for (const [x, z] of RQ) { const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k]; RPLAN.push([x * c - z * s, x * s + z * c]); }
// loft the redented plan through a [half-width, y] profile; hard edges; optional broken top (cut)
function rloft(b, prof, col, o = {}) {
  const p = [], n = RPLAN.length, j = o.j || 0;
  const P = (i, l) => { const q = RPLAN[(i + n) % n], [r, y] = prof[l], w = j ? 1 + noise(q[0] * 5 + y * 1.3 + (o.seed || 0), q[1] * 5 + y) * j : 1; return [q[0] * r * w, y, q[1] * r * w]; };
  for (let l = 0; l < prof.length - 1; l++) for (let i = 0; i < n; i++) {
    const a = P(i, l), c = P(i + 1, l), d = P(i + 1, l + 1), e = P(i, l + 1);
    p.push(...a, ...e, ...c, ...c, ...e, ...d);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  if (o.cut) { const A = g.attributes.position.array; for (let i = 1; i < A.length; i += 3) { const m = o.cut + noise(A[i - 1] * .7 + 3, A[i + 1] * .7) * o.cut * .16; if (A[i] > m) A[i] = m; } }
  g.computeVertexNormals();
  b.add(g, col, { t: o.t ?? LS, c2: o.c2, m: o.m });
}
// little bush / tree crown: crumpled icosahedron
function bush(b, x, y, z, s, seed, o = {}) {
  const g = new T.IcosahedronGeometry(1, 1), q = g.attributes.position;
  for (let i = 0; i < q.count; i++) { const k = .78 + .4 * noise(q.getX(i) * 1.7 + seed, q.getY(i) * 1.7 + q.getZ(i)); q.setXYZ(i, q.getX(i) * k, q.getY(i) * k * .72, q.getZ(i) * k); }
  g.computeVertexNormals();
  b.add(g, o.col ?? 0x3e4f26, { t: LG, x, y, z, s, sy: s * (o.sy || 1), c2: o.c2 ?? 0x66703a, m: o.m });
}
// positional warp: same displacement field for coincident vertices -> eroded surfaces without cracks
function warp(b, from, amp, f = .23, seed = 0, yMin = -1e9) {
  const P = b.p;
  for (let i = from * 3; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; if (y < yMin) continue;
    P[i] += amp * noise(y * f + seed, z * f + 3.1); P[i + 2] += amp * noise(x * f + 7.7, y * f - seed);
    P[i + 1] += amp * .35 * noise(x * f * .7 - 2, z * f * .7 + seed);
  }
}
// vertex colour weathering: rain streaks, large stains, damp/soot foot, stucco remnants, moss and ash on ledges
function weather(b, from, o = {}) {
  b.pad(); const P = b.p, N = b.n, C = b.c, s = o.seed || 0;
  for (let i = from; i < P.length / 3; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], ny = N[i * 3 + 1], h = x * .93 + z * .91;
    let k = 1;
    k *= 1.12 - (o.streak ?? .34) * .6 * Math.max(0, noise(h * 1.6 + s, y * .06 + s * .3)) * (1 - Math.abs(ny));
    k *= .82 + .32 * noise(x * .045 + s, z * .045 + y * .05);
    if (o.lichen) k *= 1 - o.lichen * clamp(noise(x * .31 + z * .27 + s, y * .38) * 1.6 + .1, 0, 1) - o.lichen * .35 * clamp(noise(x * 1.3 - z * 1.1, y * 1.7 + s) * 2, 0, 1);
    k *= 1 - (o.soot ?? .38) * .6 * (1 - ss(0, o.sootH ?? 4, y - (o.y0 || 0)));

    let r = C[i * 3] * k, g = C[i * 3 + 1] * k, c = C[i * 3 + 2] * k;
    if (o.stucco && Math.abs(ny) < .6) { const q = noise(h * .11 + 7 + s, y * .09); if (q > .26) { const t = Math.min(1, (q - .26) * 4) * o.stucco; r += (.30 - r) * t; g += (.287 - g) * t; c += (.255 - c) * t; } }
    if (ny > .5 && o.moss) { const m = clamp(.2 + .7 * noise(x * .21 + s, z * .21), 0, 1) * o.moss * ny; r += (.032 - r) * m; g += (.045 - g) * m; c += (.016 - c) * m; }
    if (ny > .5 && o.ash) { const a = o.ash * ny * clamp(.45 + noise(x * .13, z * .13 + s), 0, 1); r += (.24 - r) * a; g += (.232 - g) * a; c += (.22 - c) * a; }
    if (o.desat) { const l = r * .3 + g * .59 + c * .11, d = o.desat * (.7 + .3 * noise(x * .07 + 2, z * .07 + y * .04)); r += (l - r) * d; g += (l - g) * d; c += (l - c) * d; }
    // ปูนฉาบเหลือเป็นหย่อมบนอิฐ: ผิวเดียวเป็นปูน ให้เชดเดอร์เปิดอิฐตามค่าหลุด (ไม่เป็นรอยสามเหลี่ยม)
    if (o.stucco && b.t[i] == LB && LB == Y.brick) { const q = noise(h * .11 + 7 + s, y * .09) + .35 * noise(h * .5, y * .4 + s); b.t[i] = Y.plaster; b.a[i * 4 + 1] = clamp(.97 - Math.max(0, q - .02) * 1.25 * o.stucco, .3, .97); const l = .42 * k; r = l * 1.02; g = l * .97; c = l * .87; }
    b.a[i * 4 + 2] = Math.max(b.a[i * 4 + 2], Math.max(0, noise(h * .21 + s, y * .1) * .9) * (1 - Math.abs(ny)));
    C[i * 3] = r; C[i * 3 + 1] = g; C[i * 3 + 2] = c;
  }
}
const nv = b => b.p.length / 3;
const pn = (a, f, y, s = 0) => noise(Math.cos(a) * f + s, Math.sin(a) * f + y);   // noise periodic around a circle (no seams)
const uvR = (b, from, ku, kv) => { for (let i = from; i < b.u.length / 2; i++) { b.u[i * 2] *= ku; b.u[i * 2 + 1] *= kv; } };
const uvs = (b, from, k) => { for (let i = from * 2; i < b.u.length; i++) b.u[i] *= k; };

// =====================================================================================
// 1. WAT CHEDI LUANG, Chiang Mai (Lanna brick chedi)
// Sources: https://en.wikipedia.org/wiki/Wat_Chedi_Luang  (base 54 m, built 82 m, upper ~30 m fell in the 1545 quake)
//          https://www.sacred-destinations.com/thailand/chiang-mai-wat-chedi-luang (ruin now ~60 m; four naga stairways
//          to four niches, one per side; elephants stand guard midway up the platform; original height 84 m)
// Used: square stepped base 54 m wide, 4 setback tiers to the niche terrace at 25 m, square body 24 m with an arched
// niche on each side reached by a 45-degree naga stair, round bell base, bell broken at 55-60 m (present top 60 m).
// =====================================================================================
const BR = 0xbe7e56, BR2 = 0x9c6444, STU = 0xc4b69a, NG = 0xbcae92, DK = 0x1c1713, EL = 0x8a8476;
function elephant() {          // forequarters emerging from the wall (wall plane z=0, facing +z), ~4 m tall
  const b = new B(), o = (k) => ({ t: LSC, c2: 0x9c9484, ...k });
  b.sph(1, EL, o({ x: 0, y: 2.35, z: .55, sx: 1.3, sy: 1.25, sz: 1.35 }), 8);
  b.sph(.95, EL, o({ y: 3.15, z: 1.75, sx: 1.0, sy: 1.0, sz: .85 }), 8);
  for (const e of [-1, 1]) {
    b.sph(.42, EL, o({ x: e * .36, y: 3.85, z: 1.6 }), 6);                                   // twin domes
    b.sph(.85, EL, o({ x: e * 1.05, y: 3.0, z: 1.3, sx: .24, sy: 1.05, sz: .85, ry: e * .35 }), 7); // ears
    b.cyl(.43, .5, 2.3, EL, o({ x: e * .62, y: 1.15, z: 1.55 }), 7);                           // forelegs
    b.cyl(.55, .58, .25, 0x7d776c, o({ x: e * .62, y: .12, z: 1.6 }), 7);
    b.tube([[e * .36, 2.55, 2.4], [e * .45, 2.2, 2.85], [e * .38, 2.25, 3.15]], .11, 0xb3ab9a, o({ taper: .5 }), 4, 4); // tusks
  }
  b.tube([[0, 2.9, 2.45], [0, 2.1, 3.05], [0, 1.1, 3.15], [0, .45, 3.0], [0, .3, 3.35]], .34, EL, o({ taper: .45 }), 6, 8); // trunk
  b.box(3.4, .3, 3.9, 0x7d776c, o({ y: .15, z: 1.7 }));
  return b;
}
function nagaHead() {   // Lanna three-headed naga rising from the balustrade (neck base at origin, facing +z)
  const b = new B(), o = { t: LSC, loss: 0 };
  loftYZ(b, [[-.1, -.9, .55, .55], [.15, -.45, .62, .62], [.75, .05, .66, .60], [1.5, .22, .78, .54], [2.2, .38, .84, .46], [2.7, .60, .74, .38]], NG, o, 16, 9);
  { const q = new T.Shape(); q.moveTo(-.5, 0); q.bezierCurveTo(-1.45, .9, -1.45, 2.0, -.78, 2.5); q.quadraticCurveTo(-.35, 2.8, 0, 3.6); q.quadraticCurveTo(.35, 2.8, .78, 2.5); q.bezierCurveTo(1.45, 2.0, 1.45, .9, .5, 0);
    b.add(new T.ExtrudeGeometry(q, { depth: .16, bevelEnabled: true, bevelSize: .08, bevelThickness: .08, bevelSegments: 2, curveSegments: 9 }), NG, { t: LSC, y: 1.05, z: -.28, rx: .08 }); }
  for (const [dx, dy, ry, k] of [[0, 0, 0, 1.95], [-.72, -.55, -.42, 1.45], [.72, -.55, .42, 1.45]]) nagaHeadS(b, M4(dx, 2.62 + dy, .75, ry), k, NG);
  return b;
}
function luang(c, cx, cz, h0) {
  const b = track(new B()), { cols, plats, lampAt } = c, W = (x, y, z) => [cx + x, h0 + y, cz + z];
  const k0 = 0;
  // --- stepped square base: [half-side, y0, y1]
  const TI = [[27, 0, 10], [23, 10, 16], [19, 16, 21], [16, 21, 25]];
  for (const [hs, y0, y1] of TI) {
    const e = y0 ? .5 : 1.2;
    sbox(b, 2 * hs, y1 - y0 + e, 2 * hs, BR, { t: LB, y: (y0 + y1 - e) / 2, c2: BR2 }, 3);
    sbox(b, 2 * hs + .9, .75, 2 * hs + .9, BR2, { t: LB, y: y0 + .4 }, 4);          // base moulding
    sbox(b, 2 * hs + .5, .4, 2 * hs + .5, BR, { t: LB, y: y0 + 1.0 }, 4);
    sbox(b, 2 * hs + .4, .32, 2 * hs + .4, BR, { t: LB, y: y1 - .95 }, 4);          // cornice
    for (let k = 0; k < 4; k++) {                                                   // top cornice, broken in places
      const m = M4(0, 0, 0, k * PI / 2), n = 7, s0 = hs + (k % 2 ? -.4 : .4), L = 2 * s0 / n;
      for (let i = 0; i < n; i++) if (noise(i * 1.7 + k * 5.3, hs + .5) > -.28) b.box(L + .01, .5, .8, BR2, { t: LB, m, x: -s0 + (i + .5) * L, y: y1 - .3, z: hs });
    }
    // recessed panel rhythm: shallow pilasters on the tall lowest tier
    if (!y0) for (let k = 0; k < 4; k++) for (let t = -24; t <= 24; t += 6) if (Math.abs(t) > 5) {
      const m = M4(0, 0, 0, k * PI / 2);
      b.box(1.3, 7.2, .35, BR2, { t: LB, x: t, y: 5.4, z: hs + .12, m });
    }
  }
  // ฐานล่างเป็นขั้นอิฐคล้ำตะไคร่ และแถบช่องกลมบนผนังระเบียงช้าง
  for (const [o, h] of [[1.3, 1.5], [.95, 2.9], [.6, 4.2]]) sbox(b, 54 + 2 * o, h + .5, 54 + 2 * o, 0x6e5440, { t: LB, y: h / 2 - .25, c2: 0x564836 }, 3);
  for (let k = 0; k < 4; k++) { const m = M4(0, 0, 0, k * PI / 2);
    for (let t = -21; t <= 21; t += 1.75) if (Math.abs(t) > 4.8) { b.cyl(.42, .42, .5, 0x2a1a12, { t: LB, m, x: t, y: 14.7, z: 22.84, rx: PI / 2 }, 12); b.add(new T.TorusGeometry(.47, .09, 5, 12), BR, { t: LB, m, x: t, y: 14.7, z: 23.08 }); }
    b.box(46.3, .28, .3, BR2, { t: LB, m, y: 15.5, z: 23.1 }); b.box(46.3, .28, .3, BR2, { t: LB, m, y: 13.9, z: 23.1 }); 
    // ย่อมุมเรือนธาตุ: อกไก่และเสาเก็จเรียงเป็นจังหวะ
    for (const e of [-1, 1]) for (const [x, w, d] of [[6.6, 1.5, .7], [8.9, 1.3, .5], [10.6, 1.0, .35]]) b.box(w, 12.2, d, x > 8 && x < 10 ? BR2 : BR, { t: LB, m, x: e * x, y: 31, z: 12 + d / 2 });
    for (const [y, h, o] of [[25.6, .5, 1.1], [26.3, .4, .85], [36.3, .4, .85], [36.9, .4, 1.1]]) b.box(24 + 2 * o, h, .8, BR2, { t: LB, m, y, z: 12 + o - .4 });
  }
  // --- square body with corner pilasters, then mouldings, then the round bell
  sbox(b, 24, 12.6, 24, BR, { t: LB, y: 30.9, c2: BR2 }, 3);
  for (const x of [-1, 1]) for (const z of [-1, 1]) b.box(1.6, 12, 1.6, BR2, { t: LB, x: x * 11.75, y: 31, z: z * 11.75 });
  sbox(b, 25.2, .9, 25.2, BR2, { t: LB, y: 37.4 }, 4);
  sbox(b, 23, 1.2, 23, BR, { t: LB, y: 38.4 }, 4);
  sbox(b, 21, .9, 21, BR2, { t: LB, y: 39.4 }, 4);
  {
    // ยอดพังตั้งแต่ พ.ศ. 2088: ฐานบัวกลมเหลือครึ่ง แกนอิฐเอียงแตกเป็นหน้าผา ขอบเป็นขั้นตามก้อนอิฐ (เทียบภาพถ่าย)
    const pr = [[10.1, 39.75], [10.1, 40.6], [9.5, 40.8], [9.5, 42.2], [9.9, 42.4], [9.9, 43], [9.2, 43.2], [9.2, 44.4], [9.0, 45.4], [8.9, 46.6], [8.75, 47.8], [8.65, 49], [8.5, 50.2], [8.4, 51.4], [8.2, 52.6], [8.0, 53.8], [7.8, 55], [7.5, 56.2], [7.1, 57.4], [6.6, 58.6], [5.6, 59.4], [4.2, 59.8], [2.6, 60], [1.2, 60.1], [.05, 60.15]];
    const g = new T.LatheGeometry(pr.map(p => new T.Vector2(p[0], p[1])), 48), q = g.attributes.position;
    const cutH = (a, r) => { const d = Math.cos(a - .7) * r / 9; return 50.2 + 4.4 * d + 2.4 * noise(Math.cos(a) * r * .22 + 3, Math.sin(a) * r * .22) + 1.2 * noise(Math.cos(a) * r * .6, Math.sin(a) * r * .6 + 9); };
    for (let i = 0; i < q.count; i++) {
      let x = q.getX(i), y = q.getY(i), z = q.getZ(i);
      const a = Math.atan2(z, x), r = Math.hypot(x, z);
      let rr = r * (1 + (y > 45 ? .10 : .012) * pn(a, 2.2, y * .16, 1) + (y > 45 ? .05 : .008) * pn(a, 6, y * .5, 3));
      const c = Math.round(cutH(a, r) / .55) * .55;
      if (y > c) { const o = y - c; y = c + Math.min(1.4, o * .10) * Math.max(0, pn(a, 3, r * .3) + .4); }
      q.setXYZ(i, Math.cos(a) * rr, y, Math.sin(a) * rr);
    }
    g.computeVertexNormals();
    b.add(g, BR, { t: LB, c2: 0x8a4a30 });
    // กำแพงอิฐหักรอบขอบยอด
    for (const [a0, a1, H] of [[-.5, .5, 1.6], [.5, 1.4, 2.4], [1.4, 2.1, 1.2], [-1.3, -.5, 1.0]]) { const R = 7.0, p0 = [Math.cos(a0) * R, Math.sin(a0) * R], p1 = [Math.cos(a1) * R, Math.sin(a1) * R]; ruinWall(b, p0[0], p0[1], p1[0], p1[1], Math.min(cutH(a0, R), cutH(a1, R)) - 1.6, H + 1, 1.6, BR, { t: LB, seed: a0 * 9, rag: 1.3 }); }
  }
  // --- pass 2: round bead mouldings (บัวลูกแก้ว) above each tier's base course, bead ring and up-turned lotus petals at the foot of the bell
  {
    const kb = nv(b), SQP = [[1, -1], [1, 1], [-1, 1], [-1, -1]];
    for (const [hs, y0] of TI) band(b, SQP, hs + .02, y0 + 1.22, .3, .1, .55, BR2, { kind: 'bead', t: LB });
    band(b, CIRC(56), 9.92, 42.42, .56, .1, .5, BR, { kind: 'bead', t: LB });
    for (let i = kb; i < nv(b); i++) b.t[i] = LB;
  }
  // --- per face: naga stairway, niche porch, elephants
  const H = 25, Z0 = 17, RUN = .42, RISE = .42, NS = Math.round(H / RISE), ZB = Z0 + NS * RUN, SW = 3.2;   // stair: 45 deg, 6.4 m between balustrades
  const ele = elephant(), nh = nagaHead();
  for (let k = 0; k < 4; k++) {
    const a = k * PI / 2, m = M4(0, 0, 0, a);
    // stair: one solid stepped profile extruded across 5 m
    {
      const s = new T.Shape(); s.moveTo(Z0 - 1.6, -1); s.lineTo(Z0 - 1.6, H); s.lineTo(Z0, H);
      for (let i = 0; i < NS; i++) { s.lineTo(Z0 + i * RUN, H - (i + 1) * RISE); s.lineTo(Z0 + (i + 1) * RUN, H - (i + 1) * RISE); }
      s.lineTo(ZB, -1);
      const g = new T.ExtrudeGeometry(s, { depth: 2 * SW, bevelEnabled: false });
      b.add(g, BR, { t: LB, ry: -PI / 2, x: SW, m, c2: BR2 });
      for (const e of [-1, 1]) {
        const p = new T.Shape(); p.moveTo(Z0 - 1.6, -1); p.lineTo(Z0 - 1.6, H + 1.4); p.lineTo(ZB + .3, 1.4); p.lineTo(ZB + .3, -1);
        const q = new T.ExtrudeGeometry(p, { depth: 1.1, bevelEnabled: false });
        b.add(q, BR2, { t: LB, ry: -PI / 2, x: e > 0 ? SW + 1.1 : -SW, m, c2: BR });
        // naga body along the balustrade, rising into the head at the foot of the stair
        const x = e * (SW + .55), pts = [];
        for (let i = 0; i <= 8; i++) { const u = Z0 - 1.2 + (ZB - Z0 + .9) * i / 8; pts.push([x, H + 1.4 - (u - Z0 + 1.6) * H / (ZB - Z0 + 1.9) + .42, u]); }
        pts.push([x, 2.0, ZB + .9]);
        b.tube(pts, .5, NG, { t: LSC, m, c2: 0xaaa294 }, 8, 26);
        addB(b, nh, m.clone().multiply(M4(x, 1.55, ZB + 1.05, 0, 1.25)), -1);
        b.box(1.7, 1.4, 2.4, STU, { t: LST, x, y: .7, z: ZB + .6, m });
      }
    }
    // niche porch at the body face (z=12): pillars, dark empty recess, pointed arch frame, stacked porch roof, gable
    {
      const o = (k2) => ({ t: LB, m, ...k2 });
      for (const e of [-1, 1]) {
        b.box(1.5, 7.4, 3.8, BR, o({ x: e * 2.85, y: H + 3.7, z: 13.9, c2: BR2 }));
        b.box(1.9, .6, 4.1, BR2, o({ x: e * 2.85, y: H + .3, z: 13.9 }));
      }
      b.box(4.3, 7.0, .5, DK, { t: Y.none, m, y: H + 3.5, z: 12.25 });
      b.box(4.3, .35, 3.6, STU, { t: LST, m, y: H + .17, z: 13.9 });
      b.box(4.2, .2, 3.5, DK, { t: Y.none, m, y: H + 6.9, z: 13.9 });
      ped(b, 2.2, 2.6, .7, STU, { t: LST, m, y: H + 4.5, z: 15.55 }, .78);
      for (const e of [-1, 1]) { b.box(.9, 5.2, .8, STU, { t: LSC, m, x: e * 2.35, y: H + 2.6, z: 15.75 }); b.box(1.15, .4, 1.0, STU, { t: LSC, m, x: e * 2.35, y: H + 5.1, z: 15.75 }); b.box(1.15, .5, 1.0, STU, { t: LSC, m, x: e * 2.35, y: H + .45, z: 15.75 }); }
      { // ซุ้มทรงสูงปูนปั้นสีครีม มีครีบลายเปลวเรียงรอบกรอบ
        const A = [[-2.75, 5.3], [-2.85, 6.6], [-2.35, 8.1], [-1.35, 9.6], [0, 11.4], [1.35, 9.6], [2.35, 8.1], [2.85, 6.6], [2.75, 5.3]];
        b.tube(A.map(p => [p[0], H + p[1], 15.95]), .34, STU, { t: LSC, m }, 6, 26); b.tube(A.map(p => [p[0] * .76, H + (p[1] - 5.3) * .82 + 5.3, 16.0]), .2, STU, { t: LSC, m }, 5, 22);
        const cv = new T.CatmullRomCurve3(A.map(p => V(p[0], H + p[1], 15.95))); for (let i = 1; i < 22; i++) { const q = cv.getPointAt(i / 22), g = cv.getTangentAt(i / 22), an = Math.atan2(g.y, g.x) + (0); b.add(new T.ConeGeometry(.26, 1.0, 4), STU, { t: LSC, m, x: q.x - g.y * .55, y: q.y + g.x * .55, z: q.z, rz: an, sz: .4 }); }
        b.add(new T.ConeGeometry(.35, 2.4, 6), STU, { t: LSC, m, y: H + 12.6, z: 15.95, sz: .6 });
      }
      b.box(7.6, 1.3, 4.0, BR2, o({ y: H + 7.9, z: 13.9 }));
      b.box(6.6, 1.1, 3.4, BR, o({ y: H + 9.1, z: 13.6 }));
      b.box(5.4, 1.0, 2.8, BR2, o({ y: H + 10.1, z: 13.2 }));
      ped(b, 3.3, 3.6, .8, BR, { t: LB, m, y: H + 8.5, z: 15.6, c2: STU });
    }
    // elephants on the first terrace (y=10) emerging from the second tier wall (23 m)
    for (const t of [-17.5, -10.5, 10.5, 17.5]) {
      addB(b, ele, m.clone().multiply(M4(t, 10, 22.75, 0, 1.08)), -1);
      const [X, Z] = rot(t, 24.6, a); cols.push([cx + X, cz + Z, 1.7, h0 + 14.5]);
    }
    {
      const [X, Z] = rot(22.6, 22.6, a);
      addB(b, ele, M4(X, 10, Z, a + PI / 4, 1.08), -1);
      const [X2, Z2] = rot(24, 24, a); cols.push([cx + X2, cz + Z2, 1.7, h0 + 14.5]);
    }
    // ---- collision + standable surfaces of this face
    for (let u = 0; u <= ZB - Z0; u += 1.2) for (const e of [-1, 1]) { const [X, Z] = rot(e * (SW + .6), Z0 + u, a); cols.push([cx + X, cz + Z, .6, h0 + H - u + 1.4]); }
    for (let i = 0; i < NS; i += 2) for (const x of [-2.2, -.73, .73, 2.2]) { const [X, Z] = rot(x, Z0 + (i + .5) * RUN, a); plats.push({ x: cx + X, z: cz + Z, r: 1.0, top: h0 + H - (i + 1) * RISE + .05 }); }
    for (const x of [-1.8, 1.8]) { const [X, Z] = rot(x, Z0 - .8, a); plats.push({ x: cx + X, z: cz + Z, r: 1.7, top: h0 + H }); }
    { const [X, Z] = rot(0, 13.9, a); plats.push({ x: cx + X, z: cz + Z, r: 1.9, top: h0 + H + .35 }); }
  }
  // terraces: walkable rings on each tier top + wall collision rings
  const ring = (out, inn, top) => {
    const c0 = (out + inn) / 2, w = out - inn, r = w / 2 + .35, sp = w * .78;
    for (let k = 0; k < 4; k++) for (let t = -out + r; t <= out - r + .01; t += sp) {
      if (Math.abs(t) < 4.4 && top < h0 + 24) continue;
      const [X, Z] = rot(t, c0, k * PI / 2); plats.push({ x: cx + X, z: cz + Z, r, top });
    }
  };
  ring(27, 23, h0 + 10); ring(23, 19, h0 + 16); ring(19, 16, h0 + 21); ring(16, 12, h0 + 25);
  const wallRing = (hs, top, r = 2.1) => {
    for (let k = 0; k < 4; k++) for (let t = -hs + r; t <= hs - r + .01; t += 2.6) { const [X, Z] = rot(t, hs - r, k * PI / 2); cols.push([cx + X, cz + Z, r, top]); }
  };
  wallRing(28.2, h0 + 4.2); wallRing(27, h0 + 10); wallRing(23, h0 + 16); wallRing(19, h0 + 21); wallRing(16, h0 + 25);
  cols.push([cx, cz, 12, h0 + 61]);
  for (const x of [-1, 1]) for (const z of [-1, 1]) cols.push([cx + x * 10.4, cz + z * 10.4, 2.6, h0 + 40]);
  // fallen brick from the 1545 collapse, piled at two corners and scattered on terraces
  {
    const r = rng(54);
    for (let i = 0; i < 70; i++) {
      const ca = r() < .55 ? [1, -1] : [-1, 1], tier = r() < .6 ? 0 : 1, hs = [27, 23][tier], y = [0, 10][tier];
      const x = ca[0] * (hs + r() * (tier ? 0 : 5)) - ca[0] * r() * 8, z = ca[1] * (hs + r() * (tier ? 0 : 5)) - ca[1] * r() * 8, s = .25 + r() ** 2 * 1.1;
      if (tier && (Math.abs(x) < 23 && Math.abs(z) < 23)) continue;
      b.box(s * (1.2 + r()), s * .7, s * (.9 + r() * .6), [BR, BR2, 0x7b4a36][i % 3], { t: LB, x, y: y + s * .25, z, rx: (r() - .5) * .8, ry: r() * 6, rz: (r() - .5) * .8 });
    }
  }
  if (Y.brick == null) for (let i = k0; i < nv(b); i++) if (b.c[i * 3] > b.c[i * 3 + 1] * 1.8) { b.u[i * 2] *= 2.3; b.u[i * 2 + 1] *= 3.3; }
  warp(b, k0, .22, .21, 1.7);
  weather(b, k0, { stucco: .16, moss: .55, ash: .15, soot: .5, sootH: 5, seed: 3, desat: .04 });
  const LSH = [];
  // weeds and small fig trees rooted in the broken crown and on ledges (added after weathering, own colours)
  {
    const r = rng(9);
    for (let i = 0; i < 18; i++) {
      const k = r() * 4 | 0, ti = r() * 4 | 0, [hs, , y1] = TI[ti], t = (r() * 2 - 1) * (hs - 4);
      if (Math.abs(t) < 4) continue;
      const [X, Z] = rot(t, hs - .8, k * PI / 2); const q = .5 + r() * .6; LSH.push([cx + X, h0 + y1 - .08, cz + Z, q, q, q, i, .8 + r() * .3]);
    }
    tufts(b, 0, 260, 21, { y0: .6, s: .5, ash: .35 });
  }
  const G = lodGeo(b.bake(.7,{gy:0}), 3), mesh = c.put(G.g, cx, h0, cz, 0, 1, RUIN);
 mesh.userData.lmb = 1; toLOD(mesh, G.f, 170);
  { const f = floor(cx, cz, 104, 104, 0, floorMat('plaza')); f.userData.lmb = 1; c.scene.add(f); }
  { const sh = LSH, rr = rng(6); for (let k = 0; k < 4; k++) for (let t = -24; t <= 24; t += 3.4) if (Math.abs(t) > 7 && rr() < .8) { const [X, Z] = rot(t + rr(), 29.8 + rr() * .8, k * PI / 2); sh.push([cx + X, terrainH(cx + X, cz + Z) - .05, cz + Z, .8 + rr() * .6, .8 + rr() * .9, .8 + rr() * .6, rr() * 6, .85 + rr() * .4]); } shrubs(c.scene, c.q ?? 1, 2, sh);
    for (const [a, q, s] of [[.8, 50, 1.6], [2.3, 51, 1.8], [3.9, 50, 1.5], [5.5, 51, 1.7], [1.2, 55, 1.3], [4.3, 54, 1.4]]) { const x = cx + Math.cos(a) * q, z = cz + Math.sin(a) * q; (c.ex || []).push([x, terrainH(x, z), z, 0, s, a * 4]); } }
  // night: warm oil-lamp glow at the south and east stair feet and in two niches
  lampAt(...W(-4, 3.6, ZB + 2), 0xffa04a); lampAt(...W(4, 3.6, ZB + 2), 0xffa04a);
  lampAt(...W(0, H + 2.2, 13.6), 0xffb45a); lampAt(...W(13.6, H + 2.2, 0), 0xffb45a);
  return { mesh, tris: G.near, far: G.far };
}

// =====================================================================================
// 2. PRASAT HIN PHIMAI, Nakhon Ratchasima (Khmer sandstone sanctuary)
// Sources: https://www.lovethailand.org/travel/en/46-Nakhon-Ratchasima/3154-Phimai-Historical-Park.html
//   central tower ~28 m high on a square base ~22 m a side; inner gallery 80 m N-S x 72 m E-W, passage ~2.35 m wide;
//   outer wall 277.5 x 220 m; naga bridge raised ~2.5 m; Prang Brahmadat base 14.5 m / 15 m high (laterite);
//   Prang Hin Daeng 11.4 m across / 15 m high (red sandstone).
//   https://en.wikipedia.org/wiki/Phimai_Historical_Park  (white sandstone sanctuary almost 32 m long incl. mandapa;
//   laterite for hidden parts; oriented toward Angkor, i.e. facing south / south-south-east)
//   https://www.nationthailand.com/life/travel/40073834 (prang 28 m)
// Compressed: the cruciform naga terrace really stands at the outer south gate (~140 m out); here it sits
// just outside the inner south gopura so the whole axis fits the pad. Everything else is 1:1.
// =====================================================================================
// เรฟภาพถ่าย: ปรางค์ประธานหินทรายขาวนวล ระเบียงคดหินทรายแดงคล้ำ กรอบหน้าต่างหินอ่อนสี
const SA = 0xd8c8a6, SA2 = 0xc0ae8c, SP = 0xb49a7c, LAT = 0xa2735a, SD = 0x221c17, RS = 0xa8705a, GA = 0xb0846a, GA2 = 0x90664f, FR = 0xcdbb98;
function vault(b, len, span, rise, col, m, t = LS) {   // corbelled sandstone vault, axis along local x
  const g = new T.CylinderGeometry(1, 1, 1, 8, 1, false, -PI / 2, PI);
  g.rotateX(-PI / 2); g.scale(span / 2, rise, len); g.rotateY(PI / 2);
  b.add(g, col, { t, m });
}
function hood7(heads = 7) {        // multi-headed naga terminal of a balustrade (facing +z)
  const b = new B(), o = (k) => ({ t: LS, c2: 0xc2b6a2, ...k });
  b.tube([[0, .85, -2.2], [0, .85, -.8], [0, 1.0, 0], [0, 1.9, .25], [0, 2.6, .2]], .3, SA, o({}), 6, 10);
  const sh = new T.Shape();
  sh.moveTo(-.3, 0); sh.bezierCurveTo(-1.5, .4, -1.7, 1.5, -1.1, 2.2); sh.quadraticCurveTo(-.5, 2.8, 0, 3.0); sh.quadraticCurveTo(.5, 2.8, 1.1, 2.2); sh.bezierCurveTo(1.7, 1.5, 1.5, .4, .3, 0);
  const g = new T.ExtrudeGeometry(sh, { depth: .22, bevelEnabled: false, curveSegments: 4 }); g.translate(0, 0, -.11);
  b.add(g, SA, o({ y: 1.2, z: .1, rx: .12 }));
  for (let i = 0; i < heads; i++) {
    const t = i / (heads - 1) * 2 - 1, hx = t * 1.25, hy = 3.05 + (1 - t * t) * .75;
    b.tube([[t * .4, 2.2, .3], [hx * .9, hy - .55, .38], [hx, hy, .5]], .13, SA2, o({}), 4, 4);
    b.sph(.2, SA, o({ x: hx, y: hy + .04, z: .7, sz: 1.6, sy: .8 }), 6);
  }
  return b;
}
// Khmer prang: redented cella, cornice, five diminishing tiers with corner antefixes and face pediments, lotus-bud crown
function prangK(b, m, o = {}) {
  const k = o.k || 1, col = o.col ?? SA, c2 = o.c2 ?? SP, t = o.t ?? LS, pr = [], A = (r, y) => pr.push([r * k, y * k]);
  for (const q of [[6.6, -.6], [6.6, .5], [6.2, .62], [6.2, 1.1], [6.5, 1.25], [6.5, 1.6], [5.8, 1.8], [5.6, 1.92], [5.6, 8.6], [5.9, 8.8], [5.9, 9.2], [6.3, 9.4], [6.3, 9.9], [5.6, 10.1]]) A(...q);
  let y = 10.1, r = 5.45;
  const HH = [2.9, 2.75, 2.5, 2.2, 1.85], RR = [5.45, 5.3, 4.9, 4.2, 3.25, 2.05];   // โป่งกลางสอบปลายแบบดอกบัวตูม
  HH.forEach((hh, i) => {
    const r2 = RR[i + 1];
    A(r * .94, y); A(r * .94, y + hh * .58); A(r * 1.02, y + hh * .64); A(r * 1.02, y + hh * .8); A(r2 * .98, y + hh);
    if (!o.cut || (y + hh) * k < o.cut - 1) {
      for (let cn = 0; cn < 4; cn++) for (const [u, v] of [[.98, .42], [.76, .76], [.42, .98]]) {   // corner antefixes (naga / flame)
        const cs = [1, 0, -1, 0][cn], sn = [0, 1, 0, -1][cn], px = (u * cs - v * sn) * r * k, pz = (u * sn + v * cs) * r * k;
        b.add(new T.ConeGeometry(.34 * k * (1.1 - i * .1), 1.3 * k * (1 - i * .1), 5), i % 2 ? col : c2, { t, x: px, y: (y + hh * 1.12) * k, z: pz, ry: Math.atan2(px, pz) + .785, m });
      }
      for (let f = 0; f < 4; f++) for (const u of [-.62, -.26, .26, .62]) {   // บรรพแถลงและกลีบขนุนเรียงถี่รอบชั้น
        const w = (Math.abs(u) > .5 ? .88 : 1), mm = m.clone().multiply(M4(0, 0, 0, f * PI / 2));
        b.add(new T.ConeGeometry(.36 * k * (1.05 - i * .1), 1.0 * k * (1 - i * .09), 4), (i + (u > 0 ? 1 : 0)) % 2 ? col : c2, { t, x: u * r * .98 * k, y: (y + hh * 1.0) * k, z: r * w * .97 * k, ry: .785, sz: .5, rx: -.10, m: mm });
        b.box(r * .20 * k, hh * .46 * k, .14 * k, c2, { t, x: u * r * .98 * k, y: (y + hh * .30) * k, z: r * (Math.abs(u) > .5 ? .80 : .955) * k, m: mm });
      }
      for (let f = 0; f < 4; f++) ped(b, r * .36 * k, hh * .78 * k, .3 * k, i % 2 ? c2 : col, { t, m: m.clone().multiply(M4(0, (y + hh * .62) * k, 0, f * PI / 2)).multiply(M4(0, 0, r * 1.03 * k)) });
    }
    y += hh; r = r2;
  });
  for (const q of [[1.95, 0], [2.25, .3], [2.25, .7], [1.75, .95], [2.0, 1.35], [1.9, 2.0], [1.25, 2.7], [.45, 3.2], [.05, 3.4]]) A(q[0], y + q[1]);
  rloft(b, pr, col, { j: .015, c2, cut: o.cut, t, m, seed: o.seed || 0 });
  // porches on the sides listed in o.porch (0=+z/S,1=+x/E,2=-z/N,3=-x/W): wall, dark door, stacked pediments
  for (const f of o.porch || []) {
    const mm = m.clone().multiply(M4(0, 0, 0, f * PI / 2)), Z = 5.6 * k;
    b.box(4.6 * k, 7.2 * k, 2.8 * k, col, { t, m: mm, y: 5.5 * k, z: Z + 1.2 * k, c2 });
    b.box(1.7 * k, 3.6 * k, .3 * k, SD, { t: Y.none, m: mm, y: 3.75 * k, z: Z + 2.65 * k });
    b.box(2.5 * k, .55 * k, .45 * k, c2, { t, m: mm, y: 5.85 * k, z: Z + 2.7 * k });                  // lintel
    for (const e of [-1, 1]) b.cyl(.2 * k, .2 * k, 3.6 * k, col, { t, m: mm, x: e * 1.15 * k, y: 3.75 * k, z: Z + 2.75 * k }, 8); // colonnettes
    ped(b, 2.5 * k, 2.4 * k, .5 * k, col, { t, m: mm, y: 7.0 * k, z: Z + 2.45 * k });
    ped(b, 1.9 * k, 2.0 * k, .45 * k, c2, { t, m: mm, y: 8.9 * k, z: Z + 1.6 * k });
    b.box(3.6 * k, 1.9 * k, 1.6 * k, col, { t, m: mm, y: 9.2 * k, z: Z + .4 * k });
  }
}
function galSeg(b, l, r, m, ruin) {            // one bay of the inner gallery: axis along x, outside +z, floor at y=0
  const t = LS, o = (k) => ({ t, m, ...k });
  b.box(l + .02, 1.0, 4.9, LAT, { t: LR, m, y: .5, c2: GA2 });                    // laterite plinth / floor
  const hw = ruin > .75 ? 1.2 + r() * 1.2 : ruin > .5 ? 2.3 + r() * .8 : 3.0;      // remaining wall height
  b.box(l + .02, hw, .9, GA, o({ y: 1 + hw / 2, z: 1.62, c2: GA2 }));             // outer wall
  for (const [y, h, z] of [[.18, .4, 3.35], [.5, .34, 3.05], [.8, .3, 2.78], [1.08, .3, 2.5], [1.34, .24, 2.28]]) b.box(l + .02, h, 1.6, h > .32 ? LAT : GA2, { t: LR, m, y: y + (r() - .5) * .05, z: z - .8 }); // ฐานบัวซ้อนชั้น
  for (const e of [-1, 1]) b.box(.42, Math.min(hw, 2.9), .3, r() < .75 ? FR : GA, o({ x: e * (l / 2 - .24), y: 1.4 + (Math.min(hw, 2.9) - .4) / 2, z: 2.12 })); // เสาติดผนัง
  if (hw > 2.2) {                                                                  // false window, outer face
    b.box(1.5, 1.5, .12, SD, o({ t: Y.none, y: 2.6, z: 2.04 }));
    for (const e of [-.45, 0, .45]) { b.cyl(.1, .1, 1.45, FR, o({ x: e, y: 2.6, z: 2.12 }), 6); for (const q of [-.45, 0, .45]) b.cyl(.135, .135, .1, FR, o({ x: e, y: 2.6 + q, z: 2.12 }), 6); }
    for (const e of [-1, 1]) b.box(.2, 1.9, .3, FR, o({ x: e * .85, y: 2.6, z: 2.13 }));      // กรอบหน้าต่างหินสีอ่อน
    b.box(2.1, .24, .34, FR, o({ y: 3.45, z: 2.13 })); b.box(2.2, .22, .4, FR, o({ y: 1.74, z: 2.13 }));
  }
  for (const e of [-1, 1]) b.box(.8, hw, .9, GA, o({ x: e * (l / 2 - .4), y: 1 + hw / 2, z: -1.62 })); // inner piers
  if (hw >= 3) b.box(l - 1.6, .95, .9, GA2, o({ y: 3.52, z: -1.62 }));
  b.box(l - 1.6, .6, .9, GA2, o({ y: 1.3, z: -1.62 }));                              // sill
  const nb = Math.round((l - 1.6) / .42), cb = hw > 2.6 ? nb : Math.floor(nb * r());
  for (let i = 0; i < cb; i++) b.cyl(.12, .12, 1.35, GA, o({ x: -(l - 1.6) / 2 + (i + .5) * (l - 1.6) / nb, y: 2.27, z: -1.62 }), 5); // balusters
  if (hw >= 3) {
    b.box(l + .02, .55, 4.1, GA2, o({ y: 4.27 }));                                   // lintel course
    if (hw >= 3 && ruin >= .2) for (let i = 0, x = -l / 2; x < l / 2 - .3; i++) { const w = .7 + r() * .8, h = .25 + r() * r() * 1.3; if (r() < .8) b.box(Math.min(w, l / 2 - x), h, 1.2 + r() * .8, [GA, GA2, LAT][i % 3], { t: LR, m, x: x + Math.min(w, l / 2 - x) / 2, y: 4.5 + h / 2, z: 1.2 + (r() - .5) * .5, ry: (r() - .5) * .08 }); x += w; }
    if (ruin < .2) { vault(b, l + .02, 4.1, 1.55, GA, m.clone().multiply(M4(0, 4.5, 0))); b.box(l + .02, .3, .5, GA2, o({ y: 6.1 })); }
  }
  if (ruin > .5) for (let i = 0; i < 4; i++) { const s = .35 + r() * .5; b.box(s * 1.6, s * .7, s, [GA, GA2, LAT][i % 3], { t, m, x: (r() - .5) * l, y: 1 + s * .3, z: (r() - .5) * 3.2 + (r() < .5 ? 3.3 : 0), ry: r() * 3, rz: (r() - .5) * .5 }); }
  return hw >= 3 ? 4.6 : 1 + hw;
}
function gopura(b, m, big) {                    // cruciform gateway with passage along local z (outside +z)
  const s = big ? 1.25 : 1, t = LS, o = (k) => ({ t, m, ...k });
  b.box(8.3 * s, 1.0, 13 * s, LAT, { t: LR, m, y: .5 });
  for (const e of [-1, 1]) {
    b.box(2.6 * s, 6.2 * s, 7.4 * s, GA, o({ x: e * (1.55 * s + 1.3 * s), y: 1 + 3.1 * s, c2: GA2 }));       // central chamber walls
    b.box(1.5 * s, 4.8 * s, 2.6 * s, GA, o({ x: e * 2.25 * s, y: 1 + 2.4 * s, z: 4.9 * s }));              // outer porch
    b.box(1.5 * s, 4.8 * s, 2.6 * s, GA, o({ x: e * 2.25 * s, y: 1 + 2.4 * s, z: -4.9 * s }));             // inner porch
    for (const z of [-1, 1]) b.cyl(.24 * s, .24 * s, 3.4 * s, GA2, o({ x: e * 1.35 * s, y: 1 + 1.7 * s, z: z * 6.25 * s }), 8);
  }
  b.box(3.2 * s, .7 * s, 13 * s, GA2, o({ y: 1 + 6.55 * s }));                                              // lintels across
  vault(b, 13 * s, 3.4 * s, 1.6 * s, GA, m.clone().multiply(M4(0, 1 + 6.9 * s, 0, PI / 2)));
  vault(b, 8.8 * s, 3.3 * s, 1.5 * s, GA, m.clone().multiply(M4(0, 1 + 6.4 * s, 0)));
  b.box(7.8 * s, 1.6 * s, 4.2 * s, GA2, o({ y: 1 + 7.2 * s }));
  b.box(3.6 * s, 1.5 * s, 3.6 * s, GA, o({ y: 1 + 9.1 * s, c2: SP }));                                      // stepped tower stub
  b.box(2.2 * s, 1.0 * s, 2.2 * s, SP, o({ y: 1 + 10.3 * s }));
  for (const z of [-1, 1]) {
    ped(b, 2.3 * s, 2.3 * s, .5 * s, FR, { t, m: m.clone().multiply(M4(0, 1 + 6.1 * s, z * 6.3 * s, z > 0 ? 0 : PI)) });
    ped(b, 1.7 * s, 1.8 * s, .45 * s, SP, { t, m: m.clone().multiply(M4(0, 1 + 7.9 * s, z * 2.2 * s, z > 0 ? 0 : PI)) });
  }
  for (const e of [-1, 1]) ped(b, 2.4 * s, 2.2 * s, .5 * s, GA, { t, m: m.clone().multiply(M4(e * 4.3 * s, 1 + 6.2 * s, 0, e * PI / 2)) });
}
function phimai(c, cx, cz, h0) {
  const b = track(new B()), { cols, plats, lampAt } = c, AX = .35;   // main axis ~20 deg east of south (toward Angkor)
  const Wd = (x, z) => { const [X, Z] = rot(x, z, AX); return [cx + X, cz + Z]; };
  const col = (x, z, r, top) => { const [X, Z] = Wd(x, z); cols.push([X, Z, r, h0 + top]); };
  const plat = (x, z, r, top) => { const [X, Z] = Wd(x, z); plats.push({ x: X, z: Z, r, top: h0 + top }); };
  const r = rng(1108);
  // ---- inner gallery 72 (E-W, local x) x 80 (N-S, local z), centreline 2.07 m in from the outer face
  const GX = 36 - 2.07, GZ = 40 - 2.07, CORN = 3.5;
  const sides = [[0, GZ, GX, 0], [PI / 2, GX, GZ, 1], [PI, GZ, GX, 2], [-PI / 2, GX, GZ, 3]];
  for (const [ang, off, half, si] of sides) {
    const gap = 4.2 * (si ? 1 : 1.25);
    for (const sgn of [-1, 1]) {
      const a0 = gap, a1 = half - CORN, n = Math.max(1, Math.round((a1 - a0) / 3.3)), l = (a1 - a0) / n;
      for (let i = 0; i < n; i++) {
        const u = sgn * (a0 + (i + .5) * l), ruin = clamp(r() * .9 + (si == 2 ? .25 : 0) + (si == 0 ? -.15 : 0), 0, 1);
        const top = galSeg(b, l, r, M4(...[0, 0, 0], 0).multiply(new T.Matrix4().makeRotationY(ang)).multiply(M4(u, 0, off)), ruin);
        const [x, z] = rot(u, off, ang); col(x, z, 2.25, top);
        if (l > 3) { const [x2, z2] = rot(u + l * .3, off, ang); col(x2, z2, 2.25, top); const [x3, z3] = rot(u - l * .3, off, ang); col(x3, z3, 2.25, top); }
      }
    }
    gopura(b, new T.Matrix4().makeRotationY(ang).multiply(M4(0, 0, off)), si == 0);
    const s = si == 0 ? 1.25 : 1;
    for (const e of [-1, 1]) for (const zz of [-4.9, 0, 4.9]) { const [x, z] = rot(e * 2.9 * s, off + zz * s, ang); col(x, z, 1.25 * s, 1 + 7 * s); }
    for (const zz of [-6, -3, 0, 3, 6]) { const [x, z] = rot(0, off + zz * s, ang); plat(x, z, 1.5, 1.0); }
  }
  for (const x of [-1, 1]) for (const z of [-1, 1]) {        // corner pavilions
    const m = M4(x * GX, 0, z * GZ, 0);
    b.box(7, 1, 7, LAT, { t: LR, m, y: .5 });
    sbox(b, 6.2, 4.4, 6.2, GA, { t: LS, m, y: 3.2, c2: GA2 }, 2.5);
    b.box(6.8, .6, 6.8, GA2, { t: LS, m, y: 5.6 });
    b.box(4.6, 1.4, 4.6, GA, { t: LS, m, y: 6.6, c2: LAT });
    col(x * GX, z * GZ, 3.4, 7.2);
  }
  // ---- main sanctuary: platform, prang (cella centre at z=-6), antarala, mandapa, porch (total ~33 m)
  const PZ = -6, PB = 2.2;
  rloft(b, [[11.4, -.8], [11.4, .35], [10.9, .5], [10.9, 1.7], [11.2, 1.85], [11.2, PB]], LAT, { t: LR, m: M4(0, 0, PZ), c2: SA2 });
  b.box(12.6, PB + .8, 18.6, LAT, { t: LR, y: (PB - .8) / 2, z: 11.5, c2: SA2 });            // mandapa platform
  b.box(13.2, .3, 19.2, SA2, { t: LS, y: PB - .1, z: 11.5 });
  prangK(b, M4(0, PB, PZ), { porch: [1, 2, 3], seed: 2 });
  {   // pass 2: carved base and cornice mouldings of the main prang (redented plan), lotus-petal crown under the finial
    const m = M4(0, PB, PZ);
    band(b, RPLAN, 6.52, 1.26, .32, .09, .42, SA, { kind: 'bead', t: LS, m });
    band(b, RPLAN, 5.92, 8.82, .36, .08, .42, SA, { kind: 'bead', t: LS, m });
    band(b, RPLAN, 6.32, 9.42, .46, .16, .75, SA, { kind: 'petal', up: -1, t: LS, m });
    band(b, CIRC(26), 2.2, 22.55, .5, .15, .5, SA, { kind: 'petal', up: 1, t: LS, m });
    band(b, RPLAN, 11.22, 1.86, .3, .08, .5, SA2, { kind: 'bead', t: LS, m: M4(0, 0, PZ) });
  }
  // antarala z -0.6..3.6 and mandapa z 3.6..17.2, porch to 19.8
  b.box(5.2, 7.0, 4.4, SA, { t: LS, y: PB + 3.5, z: 1.5, c2: SA2 });
  vault(b, 4.6, 5.4, 1.6, SA, M4(0, PB + 7, 1.5, PI / 2));
  sbox(b, 9.6, 6.8, 13.6, SA, { t: LS, y: PB + 3.4, z: 10.4, c2: SA2 }, 2.4);
  for (const e of [-1, 1]) for (const zz of [6.6, 10.4, 14.2]) {                                // side windows with balusters
    b.box(.14, 2.0, 2.2, SD, { t: Y.none, x: e * 4.83, y: PB + 3.5, z: zz });
    for (let i = 0; i < 5; i++) b.cyl(.12, .12, 1.95, SA2, { t: LS, x: e * 4.9, y: PB + 3.5, z: zz - .8 + i * .4 }, 5);
    b.box(.4, .4, 2.6, SA2, { t: LS, x: e * 4.9, y: PB + 4.65, z: zz });
  }
  b.box(10.4, .7, 14.4, SA2, { t: LS, y: PB + 7.1, z: 10.4 });
  vault(b, 14.2, 9.8, 2.9, SA, M4(0, PB + 7.4, 10.4, PI / 2));
  b.box(.8, .5, 14.2, SA2, { t: LS, y: PB + 10.4, z: 10.4 });
  b.box(5.2, 6.4, 3.0, SA, { t: LS, y: PB + 3.2, z: 18.6, c2: SA2 });                        // south porch
  b.box(1.9, 3.8, .3, SD, { t: Y.none, y: PB + 1.9, z: 20.15 });
  b.box(2.8, .6, .45, SP, { t: LS, y: PB + 4.1, z: 20.2 });                                   // carved lintel (abstract foliage band)
  for (let i = 0; i < 7; i++) b.box(.26, .26, .12, SA2, { t: LS, x: -1.05 + i * .35, y: PB + 4.1, z: 20.45, rz: .785 });
  for (const e of [-1, 1]) b.cyl(.21, .21, 3.8, SA, { t: LS, x: e * 1.25, y: PB + 1.9, z: 20.25 }, 8);
  ped(b, 2.7, 2.6, .55, SA, { t: LS, y: PB + 6.2, z: 19.9 });
  ped(b, 4.6, 3.2, .6, SP, { t: LS, y: PB + 7.3, z: 17.4 });
  ped(b, 4.6, 3.2, .6, SP, { t: LS, y: PB + 7.3, z: 3.4, ry: PI });
  {                                                                                           // front stair to the platform
    for (let i = 0; i < 6; i++) b.box(3.6, PB - i * .37, .45, SA2, { t: LS, y: (PB - i * .37) / 2, z: 21.1 + i * .45 });
    for (let i = 0; i < 6; i++) plat(0, 21.1 + i * .45, .9, PB - i * .37);
  }
  for (const f of [1, 2, 3]) for (let i = 0; i < 5; i++) {                                     // side stairs
    const [x, z] = rot(0, 11.7 + i * .5, f * PI / 2);
    b.box(3, PB - i * .44, .5, SA2, { t: LS, m: M4(0, 0, PZ, f * PI / 2), y: (PB - i * .44) / 2, z: 11.7 + i * .5 });
    plat(x, z + PZ, .9, PB - i * .44);
  }
  // platform walk: plats + edge collision; prang / mandapa bodies
  for (let x = -9; x <= 9.01; x += 3.6) for (let z = -9; z <= 9.01; z += 3.6) plat(x, z + PZ, 2.4, PB);
  for (let z = 4; z <= 20; z += 3.2) for (const x of [-4.6, 0, 4.6]) plat(x, z, 2.2, PB);
  for (let t = -10.2; t <= 10.21; t += 2.04) for (let f = 0; f < 4; f++) {
    if (Math.abs(t) < 1.8 && f != 0) continue; if (f == 0 && Math.abs(t) < 6.4) continue;
    const [x, z] = rot(t, 10.4, f * PI / 2); col(x, z + PZ, 1.1, PB);
  }
  for (let z = 6; z <= 20; z += 2) for (const e of [-1, 1]) col(e * 5.6, z, 1.0, PB);
  col(0, PZ, 6.4, 28); col(0, 1.5, 2.6, PB + 7); for (const z of [6, 10.4, 14.8]) col(0, z, 4.8, PB + 10);
  for (const f of [1, 2, 3]) { const [x, z] = rot(0, 6.8, f * PI / 2); col(x, z + PZ, 2.3, PB + 10); }
  // Prang Hin Daeng (red sandstone, 11.4 m, ~15 m, NW) and Prang Brahmadat (laterite, 14.5 m, ~15 m, SW in front)
  prangK(b, M4(-19, 0, -14, 0), { k: .9, col: RS, c2: 0x8a5845, t: LS, cut: 15, porch: [0], seed: 5 });
  prangK(b, M4(-19, 0, 8, 0), { k: 1.12, col: 0xa07460, c2: 0x7c5848, t: LR, cut: 15, seed: 9 });
  col(-19, -14, 5.4, 15); col(-19, 8, 7, 15);
  // ---- raised walkway and cruciform naga terrace south of the gate (deck 2.5 m above ground)
  const NZ = 46.5, DY = 2.5;
  b.box(4.2, 1.0, NZ - 41.5, LAT, { t: LR, y: .5, z: (41.5 + NZ) / 2 });
  for (let z = 42.5; z < NZ; z += 1.8) plat(0, z, 1.7, 1);
  const deck = [[0, NZ + 8.5, 7.6, 17], [-6.65, NZ + 9.5, 5.7, 6.4], [6.65, NZ + 9.5, 5.7, 6.4]];
  for (const [x, z, w, d] of deck) {
    let gd = 0; for (const e of [-1, 0, 1]) for (const f of [-1, 0, 1]) { const [X, Z] = Wd(x + e * w / 2, z + f * d / 2); gd = Math.min(gd, terrainH(X, Z) - h0); } gd -= .5;
    b.box(w, .55, d, SA, { t: LS, x, y: DY - .27, z, c2: SA2 });
    b.box(Math.max(1, w - 1.7), DY - .55 - gd, Math.max(1, d - 1.7), LAT, { t: LR, x, y: (DY - .55 + gd) / 2, z });
    for (let xx = -w / 2 + .9; xx <= w / 2 - .89; xx += 1.75) for (const zz of [-d / 2 + .5, d / 2 - .5]) b.cyl(.3, .34, DY - .55 - gd, SA2, { t: LS, x: x + xx, y: (DY - .55 + gd) / 2, z: z + zz }, 6);
  }
  // naga balustrade: low posts carrying the serpent bodies, hoods at the arm ends
  const h7 = hood7(7), rail = (pts) => b.tube(pts, .32, SA, { t: LS, c2: 0xc2b6a2 }, 6, 14);
  for (const e of [-1, 1]) {
    rail([[e * 3.5, DY + .85, NZ + .4], [e * 3.5, DY + .85, NZ + 3.5], [e * 3.5, DY + .85, NZ + 6.6]]);
    rail([[e * 3.5, DY + .85, NZ + 12.4], [e * 3.5, DY + .85, NZ + 14.5], [e * 3.5, DY + .85, NZ + 16.6]]);
    rail([[e * 9.2, DY + .85, NZ + 6.6], [e * 6.3, DY + .85, NZ + 6.6], [e * 3.6, DY + .85, NZ + 6.6]]);
    rail([[e * 9.2, DY + .85, NZ + 12.4], [e * 6.3, DY + .85, NZ + 12.4], [e * 3.6, DY + .85, NZ + 12.4]]);
    for (let z = NZ + .6; z < NZ + 17; z += 1.6) if (z < NZ + 6.3 || z > NZ + 12.7) b.box(.5, .7, .5, SA2, { t: LS, x: e * 3.5, y: DY + .35, z });
    for (let x = 4.4; x < 9.4; x += 1.6) for (const z of [6.6, 12.4]) b.box(.5, .7, .5, SA2, { t: LS, x: e * x, y: DY + .35, z: NZ + z });
    addB(b, h7, M4(e * 3.5, DY - .35, NZ + 17.4, 0, .85));                       // south end (facing out)
    addB(b, h7, M4(e * 3.5, DY - .35, NZ - .2, PI, .85));                         // north end (facing the gate)
    addB(b, h7, M4(e * 9.9, DY - .35, NZ + 6.6, e * PI / 2, .85));                // arm ends
    addB(b, h7, M4(e * 9.9, DY - .35, NZ + 12.4, e * PI / 2, .85));
  }
  {                                                                             // stairs down from the south end to the real ground
    const [ex, ez] = Wd(0, NZ + 20), gE = Math.min(0, terrainH(ex, ez) - h0), n = Math.ceil((DY - gE) / .42);
    for (let i = 0; i < n; i++) {
      const top = DY - i * .42, bot = gE - 1;
      b.box(3.8, top - bot, .5, SA2, { t: LS, y: (top + bot) / 2, z: NZ + 17.2 + i * .5 });
      plat(0, NZ + 17.2 + i * .5, 1.1, top);
    }
  }
  for (let z = NZ + 1.8; z <= NZ + 16; z += 2.6) plat(0, z, 2.2, DY);
  for (const x of [-6.6, 6.6]) plat(x, NZ + 9.5, 2.6, DY);
  for (const e of [-1, 1]) {
    for (let z = NZ + .5; z <= NZ + 17; z += 1.5) if (z < NZ + 6 || z > NZ + 13) col(e * 3.6, z, .55, DY + 1.3);
    for (let x = 3.6; x <= 9.6; x += 1.5) for (const z of [6.6, 12.4]) col(e * x, NZ + z, .55, DY + 1.3);
    col(e * 9.7, NZ + 9.5, .55, DY + 1.3); col(e * 9.7, NZ + 8, .55, DY + 1.3); col(e * 9.7, NZ + 11, .55, DY + 1.3);
  }
  // scattered fallen blocks in the court
  for (let i = 0; i < 40; i++) {
    const x = (r() - .5) * 60, z = (r() - .5) * 66; if (Math.abs(x) < 13 && z > -20 && z < 24) continue; if (Math.abs(x + 19) < 9 && (Math.abs(z + 14) < 8 || Math.abs(z - 8) < 9)) continue;
    const s = .3 + r() ** 2 * .9; b.box(s * 1.7, s * .7, s, [SA, SA2, LAT, SP][i % 4], { t: LS, x, y: s * .3, z, ry: r() * 3, rx: (r() - .5) * .4 });
  }
  warp(b, 0, .07, .35, 4.2);
  weather(b, 0, { moss: .55, ash: .25, soot: .4, sootH: 2.5, streak: .55, seed: 11, lichen: .30 });
  tufts(b, 0, 340, 44, { y0: .4, s: .45, ash: .3 });
  const G = lodGeo(b.bake(.55,{gy:0}), 2.6), mesh = c.put(G.g, cx, h0, cz, AX, 1, RUIN);
 mesh.userData.lmb = 1; toLOD(mesh, G.f, 150);
  { const f = floor(cx, cz, 70, 78, AX, floorMat('stone')); f.userData.lmb = 1; c.scene.add(f); }
  // ทางเดินศิลาแลงขอบหินทราย พุ่มไม้สองข้าง จามจุรีใหญ่ร่มรอบระเบียงคด
  { const [px, pz] = Wd(0, NZ + 33), f = floor(px, pz, 6.4, 24, AX, floorMat('lat')); f.userData.lmb = 1; c.scene.add(f);
    const sh = [], rr = rng(8); for (const e of [-1, 1]) for (let i = 0; i < 7; i++) { const [x, z] = Wd(e * (5.2 + rr() * .5), NZ + 22.5 + i * 3.2); sh.push([x, terrainH(x, z) - .1, z, 1.5 + rr() * .4, 1.5 + rr() * .5, 1.5 + rr() * .4, rr() * 6, .95 + rr() * .35]); }
    for (let i = 0; i < 26; i++) { const a = rr() * TAU, [x, z] = Wd(Math.cos(a) * (43 + rr() * 6), Math.sin(a) * (46 + rr() * 6)); sh.push([x, terrainH(x, z) - .1, z, .8 + rr() * .8, .7 + rr() * .6, .8 + rr() * .8, rr() * 6, .75 + rr() * .4]); }
    shrubs(c.scene, c.q ?? 1, 2, sh);
    for (const [x0, z0, s, t] of [[-15, NZ + 14, 1.75, 0], [16, NZ + 17, 1.9, 0], [-22, NZ + 30, 1.5, 0], [23, NZ + 33, 1.6, 0], [47, 20, 1.7, 0], [-47, 24, 1.8, 0], [48, -14, 1.5, 0], [-47, -18, 1.65, 0], [22, -50, 1.7, 0], [-20, -51, 1.5, 0], [-24, 27, 1.15, 0], [24, 26, 1.2, 0], [24, -24, 1.1, 0]]) { const [x, z] = Wd(x0, z0); (c.ex || []).push([x, terrainH(x, z), z, t, s, x0]); } }
  // night: torches at the naga terrace, gate and the mandapa door
  const L = (x, y, z, k) => { const [X, Z] = Wd(x, z); lampAt(X, h0 + y, Z, k); };
  L(-3.5, DY + 2.6, NZ + 17.6, 0xff9a40); L(3.5, DY + 2.6, NZ + 17.6, 0xff9a40); L(0, 4, 36, 0xffa850); L(0, PB + 3, 21.4, 0xffb45a);
  return { mesh, tris: G.near, far: G.far };
}

// =====================================================================================
// 3. KO TAPU + KHAO PHING KAN, Phang Nga Bay (limestone sea stack)
// Source: https://en.wikipedia.org/wiki/Khao_Phing_Kan  (Ko Tapu 20 m tall, ~4 m across at the waterline, ~8 m at
//   the top, ~40 m west of the northern part of Khao Phing Kan; the western island ~130 m across; the name means
//   leaning hills, a flat limestone slab collapsed sideways against another).
// Khao Phing Kan's cliff height is not given there: ~42 m used (estimate from photos with the 20 m stack).
// =====================================================================================
function tapu(c, tx, tz) {
  const b = track(new B()), { cols, plats } = c, k0 = 0;
  // --- the needle: lathe-like polar grid, narrow tidal notch, widening to 8 m, rounded vegetated top, slight lean
  const YS = [-24, -18, -11, -5, -2.2, -1, -.2, .7, 1.6, 2.6, 3.4, 4.3, 5.3, 6.4, 7.6, 8.8, 10, 11.2, 12.4, 13.6, 14.7, 15.6, 16.5, 17.2, 17.9, 18.4, 18.9, 19.3, 19.7, 19.9, 20.3, 20.5];
  const RP = (y) => y < -5 ? 2.55 + (-5 - y) * .045 : y < -1.2 ? 2.35 : y < 1.8 ? 1.88 : y < 2.6 ? 2.0 : y <= 15.6 ? 2.0 + 2.0 * Math.pow(ss(2.6, 15.6, y), .85) :
    [[17.2, 3.92], [18.4, 3.6], [19.3, 3.0], [19.9, 2.1], [20.3, 1.1], [20.5, .05]].find(q => y <= q[0] + .01)[1];
  const TR = (a, y) => {
    const cl = Math.exp(-((((a - 2.2 + TAU) % TAU) - PI) ** 2) / .02) * .22 * ss(-2, 6, y);   // vertical cleft
    return RP(y) * (1 + .2 * noise(Math.cos(a) * 1.1 + 3, Math.sin(a) * 1.1 + y * .03) + .08 * pn(a, 3.2, y * .12, 7) + .05 * Math.sin(a * 13 + 3 * pn(a, 1, y * .1, 2)) + .06 * pn(a, 9, y * .05, 11) - .05 * Math.max(0, pn(a, 16, y * .06, 4)) + .045 * pn(a, 6, y * .7, 9) + .03 * Math.max(0, pn(a, 2, y * 1.3, 5)) - cl);
  };
  const g = polar(84, YS.length, (a, j) => {
    const y = YS[j];
    return [TR(a, y), y + (j == YS.length - 1 ? .3 : (y > 19 ? .35 * pn(a, 2, 1, 4) : 0))];
  }, (x, y, z) => [x + Math.max(0, y) * .032, z + Math.max(0, y) * .012]);
  const s0 = nv(b);
  b.add(g, 0xc2b8a3, { t: Y.rock }); 
  // ลายหินยืดลงแนวตั้งรอบเกาะ
  const uvC = (from, ox, oz, ku, kv, R) => { for (let i = from; i < b.p.length / 3; i++) { const x = b.p[i * 3] - ox, z = b.p[i * 3 + 2] - oz, r = Math.hypot(x, z); if (b.n[i * 3 + 1] > .7) { b.u[i * 2] = x * ku; b.u[i * 2 + 1] = z * ku; } else { b.u[i * 2] = Math.atan2(z, x) * R * ku; b.u[i * 2 + 1] = b.p[i * 3 + 1] * kv; } } };
  // limestone colours: grey with orange iron stain and black algae streaks; wet dark tidal band; green-dark below
  const paint = (from, cx0, cz0, ytop, veg = 0) => {
    const P = b.p, N = b.n, C = b.c, cA = new T.Color(0xcfc3aa), cO = new T.Color(0xb8683a), cP = new T.Color(0xe0c8a0), cK = new T.Color(0x47423b), cW = new T.Color(0x2c2b25), cU = new T.Color(0x34443a), cV = new T.Color(0x46602a), q = new T.Color();
    for (let i = from; i < P.length / 3; i++) {
      const x = P[i * 3] - cx0, y = P[i * 3 + 1], z = P[i * 3 + 2] - cz0, ny = N[i * 3 + 1];
      const H2 = (f, fy, o) => .5 * (noise(x * f + o, y * fy) + noise(z * f + o + 13.7, y * fy + 5));
      // หินปูน: เทาคล้ำเป็นพื้น หน้าผาที่เพิ่งกะเทาะเป็นส้มและครีม ลายน้ำดำไหลลงเป็นริ้วตั้ง
      const base = H2(.07, .03, 0) * 1.5; q.copy(cA).lerp(cK, clamp(.36 - base * .8, 0, .8));
      const st = H2(.16, .022, 3) * 1.7, st2 = H2(1.1, .02, 9) * 1.5, st3 = H2(.55, .03, 31) * 1.5;
      if (st > .10) q.lerp(cO, Math.min(1, (st - .10) * 3.2) * .78);
      if (st3 > .24) q.lerp(cP, Math.min(1, (st3 - .24) * 3) * .7);
      if (st2 > .06) q.lerp(cK, Math.min(1, (st2 - .06) * 2.6) * .85);
      q.multiplyScalar(.82 + .36 * H2(2.6, .3, 21)); b.a[i * 4 + 2] = 0;
      if (y < 2.4 && y > -1.6) q.lerp(cW, .85 * (1 - Math.abs(y - .4) / 2.2));
      if (y <= -1.6) q.lerp(cU, Math.min(1, (-1.6 - y) / 3));
      if (ny > .42 && y > 3) { q.lerp(cV, clamp((ny - .42) * 2.4, 0, 1) * (.7 + .3 * noise(x * .3, z * .3))); b.t[i] = LG; }
      if (y > ytop) { q.lerp(cV, .5); b.t[i] = LG; }
      C[i * 3] = q.r; C[i * 3 + 1] = q.g; C[i * 3 + 2] = q.b;
    }
  };
  uvC(s0, 0, 0, .28, .07, 3.2); paint(s0, 0, 0, 19.2);
  cols.push([tx + .3, tz, 2.5, 21]); plats.push({ x: tx + .55, z: tz + .2, r: 3.2, top: 20.25 });
  // --- Khao Phing Kan (western part, ~130 m across) east-south-east of the stack, with the leaning slabs on its beach
  const KX = 45 + 60, KZ = 32, R0 = 58, HK = 42;
  const Rp = (a) => R0 * (1 + .27 * noise(Math.cos(a) * 1.2 + 11, Math.sin(a) * 1.2) + .1 * noise(Math.cos(a) * 4, Math.sin(a) * 4 + 5) + .035 * noise(Math.cos(a) * 11, Math.sin(a) * 11));
  const KY = [-24, -12, -4, -1.4, -.3, .8, 1.9, 3.2, 6, 11, 17, 24, 31, 36, 39.5];
  const KF = (y) => y < -1.4 ? 1.06 : y < 2 ? .945 : y < 3.3 ? .985 : y < 12 ? 1.015 : y < 30 ? 1.015 - (y - 12) * .002 : .979 - (y - 30) * .007;
  const TOP = [[.86, 40.8], [.7, 42.2], [.5, 43.2], [.28, 43.8], [0, 44]];
  const gK = polar(150, KY.length + TOP.length, (a, j) => {
    const R = Rp(a), rim = HK * (.8 + .26 * noise(Math.cos(a) * 2 + 1, Math.sin(a) * 2) + .1 * noise(Math.cos(a) * 6, Math.sin(a) * 6 + 2));
    if (j < KY.length) { const y = KY[j] * (KY[j] > 30 ? rim / 39.5 : 1); return [R * KF(KY[j]) * (1 + .055 * pn(a, 9, KY[j] * .03) + .045 * pn(a, 22, KY[j] * .05) - .035 * Math.max(0, pn(a, 34, KY[j] * .04, 8)) + .015 * pn(a, 60, KY[j] * .2, 3)), y]; }
    const [f, y] = TOP[j - KY.length], ca = Math.cos(a), sa = Math.sin(a);
    return f > 0 ? [R * f * .96, y * rim / 39.5 + 7 * Math.max(0, noise(ca * f * 3.3 + 2, sa * f * 3.3))] : [0, HK * 1.06];
  });
  // ความสูงผิวบนของเกาะจากรูปทรงจริง
  const kp = gK.attributes.position, topY = (x, z) => { let m = -1e9, q = 1e9; for (let i = KY.length * 151; i < kp.count; i++) { const d = (kp.getX(i) - x) ** 2 + (kp.getZ(i) - z) ** 2; if (d < q) { q = d; m = kp.getY(i); } } return m; };
  const s1 = nv(b);
  b.add(gK, 0xc2b8a3, { t: Y.rock, x: KX, z: KZ }); 
  uvC(s1, KX, KZ, .16, .035, 58); paint(s1, KX, KZ, 36, 1);
  // collision ring for the island (swimmers / gliders)
  for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, R = Rp(a) * .93 - 5; cols.push([tx + KX + Math.cos(a) * R, tz + KZ + Math.sin(a) * R, 6.2, 48]); }
  cols.push([tx + KX, tz + KZ, R0 * .7, 48]);
  // beach on the west shore facing Ko Tapu, with the two leaning slabs that give the island its name
  {
    const a = PI + .12, R = Rp(a), bx0 = KX + Math.cos(a) * (R * .95), bz0 = KZ + Math.sin(a) * (R * .95);
    const sand = new T.CylinderGeometry(1, 1.15, 1, 20, 1); const sp = sand.attributes.position;
    for (let i = 0; i < sp.count; i++) sp.setY(i, sp.getY(i) * (1 + .3 * noise(sp.getX(i) * 2, sp.getZ(i) * 2)));
    sand.computeVertexNormals();
    b.add(sand, 0xb8aa8a, { t: Y.sand, x: bx0 - 3, y: -.3, z: bz0, sx: 9, sy: 1.8, sz: 16, c2: 0xcbbd9c });
    for (const [dz, dx] of [[-8, -3], [0, -6], [8, -3]]) plats.push({ x: tx + bx0 - 3 + dx, z: tz + bz0 + dz, r: 5, top: .6 });
    const slab = (w, hgt, d, x, z, rz, ry, seed) => {
      const q = new T.BoxGeometry(w, hgt, d, 3, 9, 5), pp = q.attributes.position;
      for (let i = 0; i < pp.count; i++) {
        const X = pp.getX(i), Yy = pp.getY(i), Z = pp.getZ(i), n = noise(Yy * .18 + seed, Z * .2) * .9 + noise(Yy * .5, Z * .5 + seed) * .3, top = (Yy + hgt / 2) / hgt;
        pp.setXYZ(i, X * (1 + .12 * n) + n * .6, Yy, Z * (1 - .25 * top * top) + n * .3);
      }
      q.computeVertexNormals();
      const s2 = nv(b); b.add(q, 0xc2b8a3, { t: Y.rock, x, y: hgt / 2 - 1.2, z, rz, ry }); return s2;
    };
    const sA = slab(6.5, 26, 15, bx0 + 2.5, bz0 - 1, -.06, .15, 3);
    slab(5, 22, 12, bx0 - 3.2, bz0 + 1.5, -.4, .1, 7);
    paint(sA, bx0, bz0, 99);
    cols.push([tx + bx0 + 2.5, tz + bz0 - 1, 5, 26], [tx + bx0 + 2.5, tz + bz0 - 6, 4, 26], [tx + bx0 + 2.5, tz + bz0 + 4, 4, 26]);
    const r = rng(77);
    for (let i = 0; i < 26; i++) { const aa = i * 2.4 + r() * .6, d = Math.sqrt((i + .5) / 26) * R0 * .74; const x = Math.cos(aa) * d, z = Math.sin(aa) * d; (c.ex || []).push([tx + KX + x, topY(x, z) - .25, tz + KZ + z, i % 4 == 3 ? 1 : 0, .55 + r() * .55, r() * 6]); }
  }
  { // ป่าคลุมยอดและชะง่อนผา: ก้อนเรือนยอดแน่นบนหลังเกาะ บางลงตามหน้าผา ห้อยลงขอบ
    const J = [], rr = rng(123), kk = gK.attributes.position, kn = gK.attributes.normal;
    for (let i = 0; i < 230; i++) { const aa = i * 2.39996, d = Math.sqrt((i + .5) / 230), R = Rp(aa) * .985 * d, x = Math.cos(aa) * R, z = Math.sin(aa) * R, s = (3.1 + rr() * 2.6) * (d > .9 ? .85 : 1); J.push([tx + KX + x, topY(x, z) - s * .10, tz + KZ + z, s, s * (.75 + rr() * .5), s, rr() * 6, .62 + rr() * .5]); }
    for (let i = 0, n = 0; i < 2600 && n < 210; i++) { const v = rr() * kk.count | 0, x = kk.getX(v), y = kk.getY(v), z = kk.getZ(v), a = Math.atan2(z, x); if (y < 5 || y > 38) continue; const w = noise(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + y * .05) + .55 * noise(x * .16, y * .13 + z * .1) + (y - 20) * .012; if (w < .16) continue; const s = 1.5 + rr() * 2.0 * Math.min(1, w + .5); J.push([tx + KX + x * .985, y - s * .25, tz + KZ + z * .985, s, s * (.8 + rr() * .4), s, rr() * 6, .58 + rr() * .5]); n++; }
    for (let i = 0; i < 30; i++) { const a = rr() * TAU, d = Math.sqrt(rr()) * 3.3; J.push([tx + Math.cos(a) * d + .65, 19.8 - d * .14, tz + Math.sin(a) * d + .24, .9 + rr() * .8, .9 + rr() * .9, .9 + rr() * .8, rr() * 6, .7 + rr() * .5]); }
    for (let i = 0; i < 26; i++) { const a = rr() * TAU, y = 8 + rr() * 11, R = TR(a, y) - .05; if (noise(Math.cos(a) * 2, Math.sin(a) * 2 + y * .1) < -.05) continue; J.push([tx + Math.cos(a) * R + y * .032, y - .3, tz + Math.sin(a) * R + y * .012, .55 + rr() * .7, .6 + rr() * .6, .55 + rr() * .7, rr() * 6, .7 + rr() * .5]); }
    shrubs(c.scene, c.q ?? 1, 0, J, { far: 900, r: .66, g: .74, b: .62 }); }
  const G = lodGeo(b, 4), mesh = c.put(G.g, tx, 0, tz, 0, 1, RUIN); mesh.userData.lmb = 1; toLOD(mesh, G.f, 260);
  return { mesh, tris: G.near, far: G.far };
}

export async function build(c) {
  const F = c.F, spots = [], info = {};
  const run = (k, f) => { try { info[k] = f(); } catch (e) { console.warn('lm-b ' + k, e); } };
  await tick(); if (F.lmLuang) run('luang', () => luang(c, F.lmLuang[0], F.lmLuang[1], F.lmLuang[3]));
  await tick(); if (F.lmPhimai) run('phimai', () => phimai(c, F.lmPhimai[0], F.lmPhimai[1], F.lmPhimai[3]));
  const TX = 552, TZ = 1112;
  await tick(); run('tapu', () => tapu(c, TX, TZ));
  if (F.lmLuang) spots.push({ n: 'วัดเจดีย์หลวง', en: 'Wat Chedi Luang', x: F.lmLuang[0], z: F.lmLuang[1], fact: 'เจดีย์อิฐล้านนา ฐานกว้างราว 54 ม. เดิมสูงราว 82 ม. ยอดหักจากแผ่นดินไหว พ.ศ. 2088 เหลือสูงราว 60 ม.' });
  if (F.lmPhimai) spots.push({ n: 'ปราสาทหินพิมาย', en: 'Prasat Hin Phimai', x: F.lmPhimai[0], z: F.lmPhimai[1], fact: 'ปราสาทหินทรายแบบเขมร ปรางค์ประธานสูงราว 28 ม. ระเบียงคดยาว 80 x 72 ม. หันหน้าไปทางทิศใต้' });
  spots.push({ n: 'เกาะตาปู', en: 'Ko Tapu', x: TX, z: TZ, fact: 'เสาหินปูนกลางอ่าวพังงา สูงราว 20 ม. โคนกว้างเพียงราว 4 ม. แต่ยอดกว้างราว 8 ม.' });
  return { spots, info };
}
