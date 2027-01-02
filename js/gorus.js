// Görünmeyeni çizme: görüş dışında kalan, binaların arkasında kalan ve üst üste binen parçalar ekran kartına gitmez.
G.gorusKur = D => {
const T = THREE, PI = Math.PI, N = 720, KAT = 5, H = D.H, S = D.S;
// ufuk: kameranın çevresi 720 dilim. Her dilimde o yönü kapatan binaların [uzaklığı, eğimi] durur
const uz = new Float32Array(N * KAT), eg = new Float32Array(N * KAT), say = new Uint8Array(N), DL = N / (2 * PI);
let ex = 0, ey = 0, ez = 0, acik = 0; const ar = [0, 0];
// kutunun kameradan görünen açı aralığı (dilim olarak)
const aralik = (cx, cz, hx, hz, c, s) => { const o = Math.atan2(cz - ez, cx - ex); let a = 9, b = -9; for (let i = 0; i < 4; i++) { const p = i & 1 ? hx : -hx, q = i & 2 ? hz : -hz; let d = Math.atan2(cz + p * s + q * c - ez, cx + p * c - q * s - ex) - o; if (d > PI) d -= 2 * PI; else if (d < -PI) d += 2 * PI; if (d < a) a = d; if (d > b) b = d; } ar[0] = (o + a) * DL; ar[1] = (o + b) * DL; };
// engel: duvar çizgisi [x1, z1, x2, z2, yükseklik]
const L = []; const ufukKur = (kam, yakin) => { const g = kam.goz(); ex = g.x; ey = g.y; ez = g.z; say.fill(0); acik = ey < 16 + (G.zeminY || 0); if (!acik) return; let n = 0;
  for (const e of D.engel) { const vx = e[2] - e[0], vz = e[3] - e[1], t = Math.max(0, Math.min(1, ((ex - e[0]) * vx + (ez - e[1]) * vz) / (vx * vx + vz * vz))), dx = e[0] + vx * t - ex, dz = e[1] + vz * t - ez, m = dx * dx + dz * dz; if (m > 32400 || m < yakin * yakin || e[4] < ey) continue; const q = L[n++] ??= [0, null]; q[0] = m; q[1] = e; }
  for (let i = n; i < L.length; i++) L[i][0] = 1e9; L.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < n; i++) { const e = L[i][1], u = Math.max(Math.hypot(e[0] - ex, e[1] - ez), Math.hypot(e[2] - ex, e[3] - ez)), s = (e[4] - ey) / u; aralik((e[0] + e[2]) / 2, (e[1] + e[3]) / 2, (e[2] - e[0]) / 2, 0, 1, (e[3] - e[1]) / (e[2] - e[0] || 1e-9)); for (let k = Math.ceil(ar[0]); k <= ar[1]; k++) { const d = (k % N + N) % N, c = say[d]; if (c === KAT || c && eg[d * KAT + c - 1] >= s) continue; uz[d * KAT + c] = u; eg[d * KAT + c] = s; say[d] = c + 1; } } };
// kutu tamamen binaların arkasında mı?
const gizK = (cx, cz, hx, hz, c, n, h) => { if (!acik) return false; const p = ex - cx, q = ez - cz, m = Math.hypot(Math.max(0, Math.abs(p * c + q * n) - hx), Math.max(0, Math.abs(q * c - p * n) - hz)); if (m < 6) return false; const s = h > ey ? (h - ey) / m : 0; aralik(cx, cz, hx, hz, c, n); for (let k = Math.floor(ar[0]) - 1; k <= ar[1] + 1; k++) { const d = (k % N + N) % N, c = say[d], o = d * KAT; let v = 0; for (let i = 0; i < c; i++) if (uz[o + i] < m && eg[o + i] >= s) { v = 1; break; } if (!v) return false; } return true; };
// x, z: kıvrık dünyadaki yer, r: yarıçap
D.gizli = (x, z, r, h) => gizK(x, z, r, r, 1, 0, h);
const fr = new T.Frustum(), mt = new T.Matrix4(), kr = new T.Sphere(); let golgeli = 0, tam = 0; const ek = new T.Vector3(), eq = new T.Quaternion();
const agacGor = a => { kr.center.set(a[1], a[2] + a[4] * .5, a[3]); kr.radius = a[4] * .8 + 1.5; if (!fr.intersectsSphere(kr)) return false; const r = a[4] * .62; return golgeli || !D.gizli(a[1], a[3], r, a[2] + a[4] * 1.1); };
// her çizimden önce: kamera yoksa her şey açılır. ayna: binaların arkası hesaplanmaz
D.ele = (kam, ayna) => { if (kam) { kam.updateMatrixWorld(); kam.goz ??= G.buk.kam(kam, () => null).goz; } const golge = D.rend.shadowMap.needsUpdate; H.kesikSec(S, kam && !ayna && D.kes.uKes.value.z > 0);
  if (!kam) { tam = 0; acik = 0; for (const A of [D.uzakAg, D.detay]) for (const a of A) a[0].visible = !!a[7]; D.agacEle(null); return; }
  // hesap iki karede bir yapılır; kamera sıçradıysa beklemez
  if (!ayna && !golge && tam === 1 && ek.distanceToSquared(kam.goz()) < 1 && Math.abs(eq.dot(kam.quaternion)) > .9995) { tam = 2; return; }
  tam = ayna || golge ? 0 : 1; ek.copy(kam.goz()); eq.copy(kam.quaternion);
  fr.setFromProjectionMatrix(mt.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse)); const { x, z } = kam.goz();
  if (!ayna) ufukKur(kam, D.kes.uKes.value.z > 0 ? D.kes.uKesZ.value + 2 : 0); const bak = ayna || golge; // gölge çekilirken görünmeyen binalar da lazım
  for (const A of [D.uzakAg, D.detay]) for (const a of A) { const m = a[0]; m.visible = !!a[7] && !(ayna && A === D.detay) /* ufak eşya aynada seçilmez */ && (bak || !gizK(a[1], a[2], a[3], a[4], a[8], a[9], a[5])); if (m.visible) m.sira = 20 + Math.sqrt(D.kutuUzak(a, x, z)) + (m.yer || 0) * 1000; }
  golgeli = bak; D.agacEle(golge ? null : agacGor); };
// önce yakındaki, sonra arkasındaki, en son zemin: alttaki piksel boşuna boyanmaz
D.rend.setOpaqueSort((a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.object.sira || 0) - (b.object.sira || 0) || a.material.id - b.material.id || a.z - b.z || a.id - b.id);
D.eleBilgi = () => { let g = 0, t = 0; for (const A of [D.uzakAg, D.detay]) for (const a of A) if (a[7]) { t++; if (!a[0].visible) g++; } return [g, t]; };
};
