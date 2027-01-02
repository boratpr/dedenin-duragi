// Geometri toplayıcı: şehrin binlerce parçasını malzemeye göre birleştirir. Dokulu malzemelerde kaplama koordinatı dünya konumundan gelir.
{
const T = THREE, PI = Math.PI;
G.rng = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
const renk = {}; G.renk = c => renk[c] ??= new T.Color(c);
const geo = {}; const ge = (k, f) => geo[k] ??= f();
// malzeme başına doku ölçeği (birim başına tekrar)
const OLC = { asfalt: .31, karo: .28, meydan: .19, parke: .3, cim: .24, siva: .3, tas: .26, beton: .2, mermer: .25, kiremit: .36, ahsap: .5, metal: .4, duz: .32, krom: .5, kumas: 1.1, cali: .55, saha: .17, toprak: .19, bordur: .45 };
const ZEM = new Set(['asfalt', 'karo', 'meydan', 'parke', 'cim', 'zbeton', 'saha', 'toprak', 'bordur', 'cizgi']), _m = new T.Matrix4(), _p = new T.Vector3(), _q = new T.Quaternion(), _e = new T.Euler(), _s = new T.Vector3(), _v = new T.Vector3(), _w = new T.Vector3(), _n = new T.Matrix3();
// şehir kıvrıldığı için kuzey-güney yönünde uzun kutu ve levhalar ara köşe alır (yalnız uzun olanlar)
const bolun = g => { const e = _m.elements, a = Math.abs(e[2]), b = Math.abs(e[6]), c = g === geo.k ? Math.abs(e[10]) : 0, u = Math.max(a, b, c); if (u < (g === geo.k ? 14.5 : 8)) return g; const n = Math.ceil(u / 10), y = u === a ? 0 : u === b ? 1 : 2; return ge(`${g === geo.k ? 'kb' : 'pb'}${y},${n}`, () => { const s = [1, 1, 1]; s[y] = n; return g === geo.k ? new T.BoxGeometry(1, 1, 1, ...s) : new T.PlaneGeometry(1, 1, s[0], s[1]); }); };
const IRI = G.IRI = 3.2; // yarıçapı bundan küçük parçalar ayrıntı sayılır
class Yapi {
  constructor() { this.k = {}; this.o = new T.Matrix4(); }
  yer(x = 0, y = 0, z = 0, ry = 0, s = 1) { this.o.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(s, s, s)); return this; }
  kova(t) { return this.k[t] ??= { p: [], n: [], c: [], i: [], u: [], b: [], y: [] }; }
  ekle(tur, g, c, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0, uv) {
    _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(sx, sy, sz)).premultiply(this.o);
    // küçük parçalar ayrı kareye: uzakta çizilmez
    // şehir iki geçişte kurulur. 1: iri parçalar, bütün şehir için bir kez. 2: ayrıntılar, yalnız oyuncunun çevresindeki adalar için
    let hedef = this; if (this.gecis) { const hep = tur === 'cizgi' || tur === 'isik'; if (this.gecis === 2 && hep) return this; g.boundingSphere ?? g.computeBoundingSphere(); const r = g.boundingSphere.radius * _m.getMaxScaleOnAxis(), iri = hep || r >= IRI; if (this.gecis === 1) { if (!iri) return this; } else { G.dipCiz?.(_m, g, tur); if (iri) return this; if (r < 1.05) hedef = this.ufak; } }
    else if (this.ufak && tur !== 'cizgi' && tur !== 'isik') { g.boundingSphere ?? g.computeBoundingSphere(); if (g.boundingSphere.radius * _m.getMaxScaleOnAxis() < 1.05) hedef = this.ufak; }
    if (!this.gecis && this.ufak && G.dipCiz) G.dipCiz(_m, g, tur);
    if (this.buk && this.yokus(tur, g, c, hedef, uv)) return this; if (this.buk && (g === geo.k || g === geo.p)) g = bolun(g); const b = hedef.kova(tur), base = b.p.length / 3, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, o = OLC[tur]; c = G.renk(c); _n.getNormalMatrix(_m);
    for (let i = 0; i < P.count; i++) {
      _v.fromBufferAttribute(P, i).applyMatrix4(_m); b.p.push(_v.x, _v.y, _v.z); _w.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); b.n.push(_w.x, _w.y, _w.z); b.c.push(c.r, c.g, c.b);
      if (uv) b.u.push(uv[0] + U.getX(i) * uv[2], uv[1] + U.getY(i) * uv[3]);
      else if (o) { const ax = Math.abs(_w.x), ay = Math.abs(_w.y), az = Math.abs(_w.z); ay > .72 ? b.u.push(_v.x * o, _v.z * o) : ax > az ? b.u.push(_v.z * o, _v.y * o) : b.u.push(_v.x * o, _v.y * o); }
      else U ? b.u.push(U.getX(i), U.getY(i)) : b.u.push(0, 0);
      b.b.push(this.tohum || 0); b.y.push(uv && uv[0] + uv[2] / 2 >= .5 ? 1 : 0);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) b.i.push(base + g.index.getX(i)); else for (let i = 0; i < P.count; i++) b.i.push(base + i);
    return this;
  }
  // yokuştaki parça. Zemin türleri yüzeye bölünerek oturur, binalar düz durur ve eteği yokuşa uzar, küçük eşya olduğu gibi kalkar
  yokus(tur, g, c, hedef, uv) {
    const K = G.buk, e = _m.elements; g.boundingSphere ?? g.computeBoundingSphere(); const s = g.boundingSphere, R = s.radius * _m.getMaxScaleOnAxis(); _v.copy(s.center).applyMatrix4(_m); const mx = _v.x, mz = _v.z; if (K.duzMu(Math.min(mx - R, this.capa ? this.capa[0] : mx), Math.max(mx + R, this.capa ? this.capa[0] : mx), Math.min(mz - R, this.capa ? this.capa[1] : mz), Math.max(mz + R, this.capa ? this.capa[1] : mz))) return false;
    const b = hedef.kova(tur), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, o = OLC[tur], n = P.count, V = [], zem = ZEM.has(tur); c = G.renk(c); _n.getNormalMatrix(_m);
    for (let i = 0; i < n; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(_m); _w.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); let u, v; if (uv) { u = uv[0] + U.getX(i) * uv[2]; v = uv[1] + U.getY(i) * uv[3]; } else if (o) { const ax = Math.abs(_w.x), ay = Math.abs(_w.y), az = Math.abs(_w.z); ay > .72 ? (u = _v.x * o, v = _v.z * o) : ax > az ? (u = _v.z * o, v = _v.y * o) : (u = _v.x * o, v = _v.y * o); } else { u = U ? U.getX(i) : 0; v = U ? U.getY(i) : 0; } V.push([_v.x, _v.y, _v.z, _w.x, _w.y, _w.z, u, v]); }
    let I = []; if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i)); else for (let i = 0; i < n; i++) I.push(i); let C = V;
    if (this.capa) { const Y = K.y(...this.capa); for (const v of V) { const t = Math.max(0, Math.min(1, (v[1] - .5) / 2.6)), y = v[1]; v[1] += t * (Y - K.y(v[0], v[2])); if (y < .4) v[1] -= .7; } }
    else if (this.kati) { const px = this.o.elements[12], pz = this.o.elements[14], Y = Math.min(K.y(px, pz), K.y(px + 6, pz + 6), K.y(px - 6, pz + 6), K.y(px + 6, pz - 6), K.y(px - 6, pz - 6)); for (const v of V) v[1] += Y - K.y(v[0], v[2]); }
    else if (G.pinar && !zem && R > 3.6) { for (const v of V) if (v[1] < .35) v[1] -= .4; } // 1:1 haritada eğim az: bina bütün durur, eteği toprağa girer
    else if (zem || R > 3.6) [C, I] = K.bol(V, I, 8);
    else { const a = this.o.elements, yakin = Math.hypot(a[12] - mx, a[14] - mz) < 6, Y = yakin ? K.y(a[12], a[14]) : K.y(mx, mz); for (const v of V) v[1] += Y - K.y(v[0], v[2]); }
    const base = b.p.length / 3, t = this.tohum || 0, yy = uv && uv[0] + uv[2] / 2 >= .5 ? 1 : 0; for (const v of C) { b.p.push(v[0], v[1], v[2]); b.n.push(v[3], v[4], v[5]); b.c.push(c.r, c.g, c.b); b.u.push(v[6], v[7]); b.b.push(t); b.y.push(yy); } for (const i of I) b.i.push(base + i); return true;
  }
  kutu(t, c, x, y, z, w, h, d, ry = 0, rx = 0, rz = 0) { return this.ekle(t, ge('k', () => new T.BoxGeometry(1, 1, 1)), c, x, y, z, w, h, d, rx, ry, rz); }
  // köşesi pahlı kutu
  yuv(t, c, x, y, z, w, h, d, r = .06, ry = 0, rx = 0, rz = 0) { if (r < .035) return this.kutu(t, c, x, y, z, w, h, d, ry, rx, rz); return this.ekle(t, ge(`r${w},${h},${d},${r}`, () => { r = Math.min(r, w / 2.05, h / 2.05, d / 2.05); const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r; s.moveTo(-a, -b); s.lineTo(a, -b); s.lineTo(a, b); s.lineTo(-a, b); s.closePath(); const e = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 1, steps: 1 }); e.translate(0, 0, -(d - 2 * r) / 2); return e; }), c, x, y, z, 1, 1, 1, rx, ry, rz); }
  sil(t, c, x, y, z, a, b, h, n = 12, rx = 0, ry = 0, rz = 0) { return this.ekle(t, ge(`c${a},${b},${n}`, () => new T.CylinderGeometry(a, b, 1, Math.max(a, b) < .16 ? Math.min(n, 6) : Math.max(a, b) < .4 ? Math.min(n, 9) : n)), c, x, y, z, 1, h, 1, rx, ry, rz); }
  top(t, c, x, y, z, r, sx = 1, sy = 1, sz = 1, d = 10) { if (r < .3 && d > 5) d = 5; return this.ekle(t, ge('s' + d, () => new T.SphereGeometry(1, d * 2, d)), c, x, y, z, r * sx, r * sy, r * sz); }
  // budanmış çalı: yüzeyi pürüzlü top
  cali(c, x, y, z, r, sx = 1, sy = 1, sz = 1, v = 0) { return this.ekle('cali', ge('cl' + v % 4, () => { const g = new T.IcosahedronGeometry(1, 3), p = g.attributes.position, w = new T.Vector3(), n = new T.Vector3(), f = q => Math.sin(q.x * 7.1 + v * 2.3) * Math.cos(q.y * 6.3 + v) * Math.sin(q.z * 7.7 - v) * .16 + Math.sin(q.x * 15 + q.y * 13 + v) * Math.sin(q.z * 17 + q.y * 9) * .07; for (let i = 0; i < p.count; i++) { w.fromBufferAttribute(p, i).normalize(); w.multiplyScalar(1 + f(w)); p.setXYZ(i, w.x, w.y, w.z); } g.computeVertexNormals(); const N = g.attributes.normal; for (let i = 0; i < p.count; i++) { n.fromBufferAttribute(N, i).lerp(w.fromBufferAttribute(p, i).normalize(), .55).normalize(); N.setXYZ(i, n.x, n.y, n.z); } return g; }), c, x, y, z, r * sx, r * sy, r * sz); }
  kubbe(t, c, x, y, z, r, h = r) { return this.ekle(t, ge('d', () => new T.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI / 2)), c, x, y, z, r, h, r); }
  koni(t, c, x, y, z, r, h, n = 10, rx = 0, rz = 0, ry = 0) { return this.ekle(t, ge('o' + n, () => new T.ConeGeometry(1, 1, n)), c, x, y, z, r, h, r, rx, ry, rz); }
  halka(t, c, x, y, z, r, k, rx = 0, ry = 0, n = 24) { return this.ekle(t, ge(`h${k / r},${n},${k < .05}`, () => new T.TorusGeometry(1, k / r, k < .05 ? 4 : 7, k < .05 ? Math.min(n, 18) : n)), c, x, y, z, r, r, r, rx, ry); }
  don(t, c, x, y, z, pts, n = 16) { n = Math.min(n, 10); return this.ekle(t, ge('l' + pts.join() + n, () => new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n)), c, x, y, z); }
  duz(t, c, x, y, z, w, d, rz = 0, uv) { return this.ekle(t, ge('p', () => new T.PlaneGeometry(1, 1)), c, x, y, z, w, d, 1, -PI / 2, 0, rz, uv); }
  dik(t, c, x, y, z, w, h, ry = 0, uv, rx = 0) { return this.ekle(t, ge('p', () => new T.PlaneGeometry(1, 1)), c, x, y, z, w, h, 1, rx, ry, 0, uv); }
  daire(t, c, x, y, z, r, n = 28) { return this.ekle(t, ge('q' + n, () => new T.CircleGeometry(1, n)), c, x, y, z, r, r, 1, -PI / 2); }
  kemer(t, c, x, y, z, w, h, ry = 0, d = 0) { return this.ekle(t, ge(`a${w},${h},${d}`, () => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h); s.absarc(0, h, w / 2 * 1.1, PI, 0, true); s.lineTo(w / 2, 0); return d ? new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false, curveSegments: 14 }) : new T.ShapeGeometry(s, 14); }), c, x, y, z, 1, 1, 1, 0, ry); }
  // kırma çatı
  cati(t, c, x, y, z, w, d, h) { const L = Math.max(0, (w - d) / 2), M = Math.max(0, (d - w) / 2), a = w / 2, b = d / 2; const V = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-L, h, M], [L, h, M], [L, h, -M], [-L, h, -M]]; const F = [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]], p = []; for (const f of F) for (const i of [0, 1, 2, 0, 2, 3]) p.push(...V[f[i]]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); return this.ekle(t, g, c, x, y, z); }
  bitir(tur) {
    const b = this.k[tur]; if (!b) return null; const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(b.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(b.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(b.c, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(b.u, 2)); g.setAttribute('aB', new T.Float32BufferAttribute(b.b, 1)); g.setIndex(b.i); g.computeBoundingSphere(); return g;
  }
}
G.Yapi = Yapi;
G.doku = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
G.yaziDoku = (yazi, bg, fg, w = 512, h = 96, fs = .62, font = '"Barlow Condensed"', ag = 700) => G.doku(w, h, (k, W, H) => {
  if (bg) { k.fillStyle = bg; k.fillRect(0, 0, W, H); } k.fillStyle = fg; let s = H * fs; const F = () => k.font = `${ag} ${s}px ${font},"DejaVu Sans",sans-serif`; F();
  while (k.measureText(yazi).width > W * .92) { s *= .95; F(); } k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(yazi, W / 2, H * .54);
});
}
