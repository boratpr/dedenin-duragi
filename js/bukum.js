// Şehrin gerçek kıyı biçimi. Oyunun mantığı (yollar, trafik, kayıt) düz ızgarada x,z ile çalışır;
// burası o düz ızgarayı Alsancak'tan Üçkuyular'a kıvrılan kıyıya çevirir. Çizilen her şey kıvrık dünyada durur.
{
const PI = Math.PI, XR = 64; // kıvrımın ekseni sahile yakın ikinci cadde: sahilde daralma en çok yüzde 15, içeride açılma en çok yüzde 28
// [z, derece]: güneye giden caddenin batıya dönüşü. Çizilen haritadaki kıyıdan alındı, bloklar bozulmasın diye yumuşatıldı
const YON = [[-740, 6], [-586, 9], [-200, 28], [-72, 34], [56, 41], [120, 45], [248, 52], [376, 57], [504, 61], [632, 64], [760, 68], [888, 76], [1016, 84], [1180, 90], [1420, 92]];
const A0 = -1300, AR = 8, N = 340, T = [], CX = [], CZ = [], TH = [];
const yon = z => { let i = 0; while (i < YON.length - 2 && z > YON[i + 1][0]) i++; const [a, p] = YON[i], [b, q] = YON[i + 1]; return Math.max(p < q ? p : q, Math.min(p > q ? p : q, p + (q - p) * (z - a) / (b - a))) * PI / 180; };
for (let i = 0; i < N; i++) { let t = 0; for (let k = -4; k <= 4; k++) t += yon(A0 + i * AR + k * 7); TH[i] = t / 9; }
{ let x = 0, z = 0; for (let i = 0; i < N; i++) { if (i) { const a = (TH[i] + TH[i - 1]) / 2; x -= Math.sin(a) * AR; z += Math.cos(a) * AR; } CX[i] = x; CZ[i] = z; } }
const COS = TH.map(Math.cos), SIN = TH.map(Math.sin); let ii = 0, ff = 0;
const bul = z => { const t = (z - A0) / AR; ii = Math.max(0, Math.min(N - 2, Math.floor(t))); ff = t - ii; };
// başlangıç noktası Saat Kulesi'nin olduğu sokakta (0,0) kalsın
bul(24); const KX = CX[ii] + (CX[ii + 1] - CX[ii]) * ff, KZ = CZ[ii] + (CZ[ii + 1] - CZ[ii]) * ff; for (let i = 0; i < N; i++) { CX[i] -= KX; CZ[i] -= KZ; }
const sonuc = { x: 0, z: 0, a: 0 }, K = G.buk = {
  son: null, duz: 0, // duz: 1 iken bükme kapalıdır (ayrı, düz haritalar için)
  // düz ızgara noktası -> dünyadaki yeri
  x: (x, z) => { if (K.duz) return x; bul(z); const a = ii, b = a + 1, u = x - XR; return CX[a] + u * COS[a] + (CX[b] - CX[a] + u * (COS[b] - COS[a])) * ff; },
  z: (x, z) => { if (K.duz) return z; bul(z); const a = ii, b = a + 1, u = x - XR; return CZ[a] + u * SIN[a] + (CZ[b] - CZ[a] + u * (SIN[b] - SIN[a])) * ff; },
  // o noktadaki dönüş açısı: dünyadaki yön = ızgaradaki yön - aci
  aci: z => { if (K.duz) return 0; bul(z); const f = Math.max(0, Math.min(1, ff)); return TH[ii] + (TH[ii + 1] - TH[ii]) * f; },
  // kuzey-güney boyunun o noktada kaç kat açıldığı
  kat: (x, z) => { if (K.duz) return 1; bul(z); return Math.max(.4, 1 + (x - XR) * (TH[ii + 1] - TH[ii]) / AR); },
  // dünyadan ızgaraya (harita dokunuşu ve denemeler için)
  ters: (wx, wz) => { if (K.duz) return [wx, wz]; let e = 1e18, x = 0, z = 0; for (let i = 0; i < N; i++) { const d = (wx - CX[i]) ** 2 + (wz - CZ[i]) ** 2; if (d < e) { e = d; z = A0 + i * AR; } } for (let k = 0; k < 12; k++) { const a = K.aci(z), c = Math.cos(a), s = Math.sin(a), dx = wx - K.x(XR, z), dz = wz - K.z(XR, z); x = XR + dx * c + dz * s; z += (dz * c - dx * s) / K.kat(x, z); } return [x, z]; },
  // duran geometriyi köşe köşe büker (P: konumlar, Nr: yönler, na: yön başına sayı)
  dizi: (P, Nr, na) => { const yv = Nr instanceof Int8Array ? Math.round : v => v; for (let i = 0, n = P.length / 3; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2]; P[i * 3] = K.x(x, z); P[i * 3 + 2] = K.z(x, z); if (Nr) { const a = K.aci(z), c = Math.cos(a), s = Math.sin(a), u = Nr[i * na], w = Nr[i * na + 2]; Nr[i * na] = yv(u * c - w * s); Nr[i * na + 2] = yv(w * c + u * s); } } },
  // bir matrisi (4x4 dizisi) yerine koyar. ax, az verilirse o noktanın çerçevesine katı bağlanır
  mat: (e, ax = e[12], az = e[14]) => { const X = K.x(ax, az), Z = K.z(ax, az), a = K.aci(az), c = Math.cos(a), s = Math.sin(a); e[12] -= ax; e[14] -= az; for (let i = 0; i < 16; i += 4) { const p = e[i], q = e[i + 2]; e[i] = p * c - q * s; e[i + 2] = p * s + q * c; } e[12] += X; e[14] += Z; },
  // durağın çevresindeki insan ve eşyalar durağa bağlı kalır ki sandalyede oturan sandalyesinden kaymasın
  yer: (x, z, bagli) => { let X = K.x(x, z), Z = K.z(x, z), a = K.aci(z); if (bagli) for (const d of G.duraklar) { const u = Math.hypot(d.x - x, d.z - z); if (u > 9) continue; const t = Math.min(1, (9 - u) / 4), w = t * t * (3 - 2 * t), b = K.aci(d.z), c = Math.cos(b), s = Math.sin(b), p = x - d.x, q = z - d.z; X += (K.x(d.x, d.z) + p * c - q * s - X) * w; Z += (K.z(d.x, d.z) + p * s + q * c - Z) * w; a += (b - a) * w; break; } sonuc.x = X; sonuc.z = Z; sonuc.a = a; return sonuc; },
  // sahnenin üst düzey nesnesi: oyun x,z yazar, çizimde kıvrık yerine konur. capa: bağlı olduğu nokta, bagli: durağa bağlı
  tak: (o, sahne) => { if (o.bukuk) return; o.bukuk = 1; o.updateMatrix = function () { ASIL.call(this); if (this.parent !== sahne || this.ham) return; const e = this.matrix.elements; if (this.capa) K.mat(e, this.capa.x, this.capa.z); else if (this.bagli) { const p = K.yer(this.position.x, this.position.z, 1), x = p.x, z = p.z; e[12] = e[14] = 0; dondur(e, p.a); e[12] = x; e[14] = z; } else K.mat(e); }; },
  // kamera: baktığı kişinin ya da arabanın çerçevesine bağlıdır. kim(): {x, z} ya da boş (oda içi)
  kam: (cam, kim) => { cam.updateMatrix = function () { ASIL.call(this); if (this.ham) return; const k = kim(); if (!k) return; const p = K.yer(k.x, k.z, k.kamera), X = p.x, Z = p.z, e = this.matrix.elements; e[12] -= k.x; e[14] -= k.z; dondur(e, p.a); e[12] += X; e[14] += Z; }; cam.lookAt = function (...a) { this.ham = 1; THREE.PerspectiveCamera.prototype.lookAt.apply(this, a); this.ham = 0; }; cam.goz = () => { const e = cam.matrixWorld.elements; goz.x = e[12]; goz.y = e[13]; goz.z = e[14]; return goz; }; return cam; },
  // tek parça duran bir ağı yerine koyar
  koy: o => { const x = o.position.x, z = o.position.z, a = K.aci(z); o.position.x = K.x(x, z); o.position.z = K.z(x, z); o.quaternion.premultiply(q.setFromAxisAngle(Y, -a)); return o; }
};
const Y = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion(), goz = new THREE.Vector3(), ASIL = THREE.Object3D.prototype.updateMatrix;
K.son = sonuc; const dondur = (e, a) => { const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 16; i += 4) { const p = e[i], q = e[i + 2]; e[i] = p * c - q * s; e[i + 2] = p * s + q * c; } };
}
