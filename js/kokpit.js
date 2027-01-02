// Aracın içi: sürücü gözünden görünüm. Ön konsol, direksiyon, göstergeler, vites kolu, dikiz aynası.
// Kendi sahnesinde durur ve şehirden önce çizilir; konsolun arkasında kalan şehir hiç boyanmaz.
G.kokpitKur = () => {
const T = THREE, PI = Math.PI, D = G.D, O = G.O, rend = D.rend, $ = i => document.getElementById(i), kis = (v, a, b) => Math.max(a, Math.min(b, v));
const S = new T.Scene(), C = new T.PerspectiveCamera(56, 2, .04, 12), FOV = 56, EG = -.045, tn = Math.tan(FOV * PI / 360);
C.rotation.x = EG;
const gok = new T.HemisphereLight('#fff', '#444', 1), gun = new T.DirectionalLight('#fff', 1), lam = new T.PointLight('#ffd9a0', 0, 1.6, 1.6); S.add(gok, gun, gun.target, lam);

// ---- araç tipine göre iç mekân
// goz: gözün araçtaki yeri [sola, yukarı, öne]; ust/alt: üst ve alt plastik; ser: süs şeridi; dir: direksiyon kolu sayısı
const IC = {
  emektar: { goz: [.20, 1.30, .10], ust: '#2a211b', alt: '#5a4636', tav: '#b9ab92', ser: 'ahsap', dir: 2, sim: '#1a1613', ince: 1 },
  meltem: { goz: [.20, 1.40, .28], ust: '#1d2023', alt: '#33383d', tav: '#a9aaa8', ser: 'metal', dir: 3, sim: '#14161a' },
  lodos: { goz: [.20, 1.48, .30], ust: '#1a1c20', alt: '#26292e', tav: '#8f9294', ser: 'duz', serR: '#7d1d1a', dir: 3, sim: '#121417' },
  poyraz: { goz: [.20, 1.38, .22], ust: '#17191b', alt: '#5b5148', tav: '#b3aca0', ser: 'ahsap', dir: 4, sim: '#111315' },
  imbat: { goz: [.20, 1.56, .22], ust: '#1b1e22', alt: '#c3c5c4', tav: '#c9cbca', ser: 'metal', dir: 2, sim: '#15181b', ekran: 1 },
  safir: { goz: [.20, 1.42, .22], ust: '#100f10', alt: '#6d4a32', tav: '#d3c6b0', ser: 'ahsap', dir: 4, sim: '#0e0e10', ekran: 1 },
  kumru: { goz: [.28, 1.75, 1.25], ust: '#25292c', alt: '#3c4347', tav: '#a5a79f', ser: 'yok', dir: 2, sim: '#15181a', ince: 1, dik: 1 },
  turna: { goz: [.28, 1.85, 1.10], ust: '#202326', alt: '#34393e', tav: '#a9abaa', ser: 'yok', dir: 4, sim: '#14171a', dik: 1 },
  pelikan: { goz: [.28, 1.85, 1.10], ust: '#202326', alt: '#34393e', tav: '#a9abaa', ser: 'yok', dir: 4, sim: '#14171a', dik: 1 },
  flamingo: { goz: [.34, 2.20, 4.3], ust: '#24282c', alt: '#474d52', tav: '#b3b5b2', ser: 'metal', dir: 4, sim: '#15181b', dik: 1 }
};

// ---- malzemeler
const pur = (() => { const N = 128, h = new Float32Array(N * N), r = G.rng; for (let i = 0; i < N * N; i++) h[i] = r(); const c = document.createElement('canvas'); c.width = c.height = N; const k = c.getContext('2d'), d = k.createImageData(N, N), a = (x, y) => h[((y + N) % N) * N + (x + N) % N], b = (x, y) => (a(x, y) * 2 + a(x + 1, y) + a(x - 1, y) + a(x, y + 1) + a(x, y - 1)) / 6; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; d.data[i] = 128 + (b(x - 1, y) - b(x + 1, y)) * 150; d.data[i + 1] = 128 + (b(x, y - 1) - b(x, y + 1)) * 150; d.data[i + 2] = 255; d.data[i + 3] = 255; } k.putImageData(d, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(38, 38); t.anisotropy = 4; return t; })();
const agac = G.doku(256, 64, (k, W, H) => { k.fillStyle = '#6b3f22'; k.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { const y = G.rng() * H, a = 1 + G.rng() * 3; k.strokeStyle = `rgba(${G.rng() < .5 ? '38,18,8' : '150,96,52'},${.1 + G.rng() * .3})`; k.lineWidth = .5 + G.rng() * 1.6; k.beginPath(); for (let x = 0; x <= W; x += 8) k.lineTo(x, y + Math.sin(x * 2 * PI / W + i) * a); k.stroke(); } }); agac.wrapS = agac.wrapT = T.RepeatWrapping; agac.repeat.set(4, 16);
const M = {
  duz: new T.MeshStandardMaterial({ vertexColors: true, roughness: .74, metalness: 0, normalMap: pur, normalScale: new T.Vector2(.3, .3) }),
  metal: new T.MeshStandardMaterial({ vertexColors: true, roughness: .3, metalness: .9 }),
  ahsap: new T.MeshStandardMaterial({ map: agac, roughness: .22, metalness: 0 }),
  ten: new T.MeshStandardMaterial({ vertexColors: true, roughness: .58, metalness: 0, normalMap: pur, normalScale: new T.Vector2(.16, .16) }),
  kumas: new T.MeshStandardMaterial({ vertexColors: true, roughness: .97, metalness: 0, normalMap: pur, normalScale: new T.Vector2(.38, .38) })
};
const serit = new T.MeshBasicMaterial({ color: '#ffb52e', toneMapped: false });
const agla = (y, g) => { for (const t in M) { const q = y.bitir(t); if (q) { q.deleteAttribute('aB'); const m = new T.Mesh(q, M[t]); m.frustumCulled = false; g.add(m); } } return g; };
// iki yönlü ızgaradan yumuşak yüzey
const yuzey = (n, m, f) => { const p = [], ix = []; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) p.push(...f(i / n, j / m)); for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
const egri = (P, t) => { const u = t * (P.length - 1), i = Math.min(P.length - 2, u | 0), k = u - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)]; return b.map((_, q) => .5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k)); };

// ---- ekran birimi: arayüzle aynı yerde dursun diye her parça ekrandaki yerinden hesaplanır
let W = 844, H = 390, u = 10; const ue = new T.Euler(EG, 0, 0), yv = new T.Vector3();
const yer = (px, py, d) => yv.set((px / W * 2 - 1) * tn * (W / H) * d, (1 - 2 * py / H) * tn * d, -d).applyEuler(ue).clone();
const bir = d => 2 * tn * d / H * u; // d uzaklığında 1u kaç metre

let kaput = null, kok = null, dirG = null, ibH = null, ibD = null, kol = null, aynaM = null, boncuk = null, imza = '', K = IC.emektar;
const kart = (w, h, W_, H_, fn, o = {}) => { const c = document.createElement('canvas'); c.width = W_; c.height = H_; const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = T.LinearFilter; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, toneMapped: false, transparent: !!o.say })); m.frustumCulled = false; const k = c.getContext('2d'); let an; m.yaz = (...a) => { const s = a.join('|'); if (s === an) return; an = s; k.clearRect(0, 0, W_, H_); fn(k, W_, H_, ...a); t.needsUpdate = true; }; m.at = () => { t.dispose(); m.geometry.dispose(); m.material.dispose(); }; return m; };
let eks = [], gosG = null, gos = null, taks = null, rad = null, plk = null;
const F = '"Barlow Condensed","DejaVu Sans",sans-serif';

const A0 = PI * 1.08, A1 = -PI * .08; // ibre başı ve sonu
// yarım ay kadran: n büyük çizgi, altında rakam
function kadran(k, x, y, r, n, ara) {
  const g = k.createRadialGradient(x, y, r * .1, x, y, r); g.addColorStop(0, '#1d2a35'); g.addColorStop(.75, '#11171d'); g.addColorStop(1, '#0b0e11'); k.fillStyle = g; k.beginPath(); k.arc(x, y, r, 0, 7); k.fill();
  k.lineCap = 'butt'; k.strokeStyle = '#39444d'; k.lineWidth = 16; k.beginPath(); k.arc(x, y, r * .93, -A0, -A1); k.stroke();
  for (let i = 0; i <= n * ara; i++) { const a = A0 + (A1 - A0) * i / (n * ara), b = i % ara === 0, c = Math.cos(a), q = -Math.sin(a); k.strokeStyle = '#eef2f5'; k.lineWidth = b ? 6 : 3; k.beginPath(); k.moveTo(x + c * r * .97, y + q * r * .97); k.lineTo(x + c * r * (b ? .80 : .87), y + q * r * (b ? .80 : .87)); k.stroke(); }
}
function kur() {
  K = IC[O.arac] || IC.meltem; if (kok) { S.remove(kok); kok.traverse(q => q.isMesh && !eks.includes(q) && q.geometry.dispose()); eks.forEach(e => e.at()); } eks = [];
  kok = new T.Group(); S.add(kok); const y = new G.Yapi(), taksi = O.tur === 'taksi';
  const DX = 22 * u, DY = H - 7.2 * u, dd = .62, dud = .86, cam = 1.16, bu = bir(dud);
  // üst yüzeyin ekrandaki yeri: 15,6u. Ortada hafif iner, camda yükselir
  const lip = yer(W / 2, H - 15.4 * u, dud), yl = lip.y, zl = lip.z, dx = yer(DX, 0, dud).x;
  // aracın ortası sürücü koltuğuna göre bulunur: direksiyon, koltuk ve kapı aynı hizada
  const [dw, , of] = OLC(), sx = yer(DX, 0, dd).x, gx = K.goz[0] = Math.max(sx + of, -dw + .34);
  const dip = K.dik ? -.02 : .015, pr = [[-cam, yl + dip - .015], [-1.07, yl + dip + .006], [-.98, yl + .008], [zl - .02, yl], [zl + .035, yl - .018], [zl + .05, yl - .055], [zl + .03, yl - .10]];
  y.ekle('duz', yuzey(40, 24, (a, b) => { const x = (a - .5) * 2 * dw, [z, h] = egri(pr, b), e = Math.min(1, Math.abs(x) / dw); return [gx + x, h - e * e * .012, z - (1 - e * e) * .02 * (1 - b)]; }), K.ust, 0, 0, 0);
  const pr2 = [[zl + .02, yl - .095], [zl + .012, yl - .11], [zl + .035, yl - .13], [zl + .05, yl - .2], [zl - .02, yl - .42], [zl - .15, yl - .72], [zl - .40, -1.12]];
  y.ekle('kumas', yuzey(24, 16, (a, b) => { const x = (a - .5) * 2 * dw, [z, h] = egri(pr2, b), e = Math.min(1, Math.abs(x) / dw); return [gx + x, h - e * e * .012, z]; }), K.alt, 0, 0, 0);
  if (K.ser !== 'yok') y.ekle(K.ser, yuzey(30, 3, (a, b) => { const x = (a - .5) * 2 * dw, e = Math.min(1, Math.abs(x) / dw); return [gx + x, yl - .068 - b * .03 - e * e * .012, zl + .058 - b * .012]; }), K.serR || '#aab0b5', 0, 0, 0);
  // gösterge paneli: direksiyonun üstünde, göze dönük. Solda benzin, sağda hız; direksiyon ikisini de kapatmaz
  const vurgu = taksi ? '#ffb52e' : '#49b6ff'; serit.color.set(vurgu);
  const gd = .80, gb = bir(gd), gp = yer(DX, H - 19.3 * u, gd), gw = 21.5 * gb, gh = gw * .43, ol = gw / 1024, gk = gosG = new T.Group(); gk.position.copy(gp); gk.rotation.x = -Math.atan2(-gp.y, -gp.z) * .85; kok.add(gk);
  { const v = new G.Yapi(); v.yuv('duz', K.ust, 0, -.004, -.045, gw * 1.09, gh * 1.14, .075, .03); v.yuv('metal', '#9aa2a8', 0, 0, -.0065, gw * 1.022, gh * 1.05, .006, .012); v.yuv('duz', '#07090b', 0, 0, -.004, gw * 1.006, gh * 1.015, .006, .010); v.yuv('duz', K.ust, 0, gh * .565, .002, gw * 1.09, .016, .05, .007); v.yuv('duz', K.ust, 0, -gh * .62 - .06, -.06, gw * .7, .15, .06, .02); agla(v, gk); }
  const M2 = 236, M3 = 788, MY = 236, MR = 186;
  gos = kart(gw, gh, 1024, 440, k => { const z = k.createLinearGradient(0, 0, 0, 440); z.addColorStop(0, '#0d1216'); z.addColorStop(1, '#06080a'); k.fillStyle = z; k.fillRect(0, 0, 1024, 440); kadran(k, M2, MY, MR, 4, 2); kadran(k, M3, MY, MR, 7, 2);
    k.lineWidth = 16; for (const [a, b, c] of [[0, .2, '#ff3b2b'], [.2, .4, '#ffb52e'], [.4, 1, '#35c46f']]) { k.strokeStyle = c; k.beginPath(); k.arc(M2, MY, MR * .93, -(A0 + (A1 - A0) * a), -(A0 + (A1 - A0) * b)); k.stroke(); }
    k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 54px ${F}`; for (const [t, q] of [['0', 0], ['½', .5], ['1', 1]]) { const a = A0 + (A1 - A0) * q; k.fillStyle = q ? '#ffffff' : '#ff6a52'; k.fillText(t, M2 + Math.cos(a) * 122, MY + 6 - Math.sin(a) * 118); }
    k.font = `700 36px ${F}`; k.fillStyle = '#eef2f5'; for (let i = 0; i <= 7; i++) { const a = A0 + (A1 - A0) * i / 7; k.fillText(i * 20, M3 + Math.cos(a) * 122, MY + 4 - Math.sin(a) * 122); }
    G.simgeCiz(k, 'benzin', M2 - 82, 372, 2.9, vurgu); k.font = `700 30px ${F}`; k.fillStyle = '#9aa6af'; k.fillText('km/s', M3 + 142, 380); }); gos.yaz(1); gk.add(gos); eks.push(gos);
  const ib = x => { const uz = 150 * ol, g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(uz, uz * .085).translate(uz * .5, 0, 0), new T.MeshBasicMaterial({ color: '#ff4a2e', toneMapped: false })), t = new T.Mesh(new T.CircleGeometry(uz * .17, 24).translate(0, 0, .0006), new T.MeshBasicMaterial({ color: '#2c343b', toneMapped: false })); g.add(m, t); g.position.set((x - 512) * ol, (220 - MY) * ol, .003); gk.add(g); return g; }; ibD = ib(M2); ibH = ib(M3);
  // değişen yazılar: depo yüzdesi, hız, ortada vites, devir ve uyarı
  const yz_ = (w, h, x, y_, fn) => { const m = kart(w * ol, h * ol, w, h, fn); m.position.set((x - 512) * ol, (220 - y_) * ol, .0015); gk.add(m); eks.push(m); return m; }, zmn = (k, w, h) => { k.fillStyle = '#080b0d'; k.fillRect(0, 0, w, h); k.textAlign = 'center'; k.textBaseline = 'middle'; };
  gos.yk = yz_(150, 84, M2 + 32, 374, (k, w, h, v) => { zmn(k, w, h); k.fillStyle = v < 20 ? '#ff4a33' : '#ffffff'; k.font = `700 80px ${F}`; k.fillText('%' + v, w / 2, 46); });
  gos.hz = yz_(130, 84, M3 + 40, 374, (k, w, h, v) => { zmn(k, w, h); k.fillStyle = '#ffffff'; k.font = `700 84px ${F}`; k.fillText(v, w / 2, 46); });
  gos.orta = yz_(150, 250, 512, 190, (k, w, h, vt, dv, az, ar) => { zmn(k, w, h); k.fillStyle = vurgu; k.font = `700 120px ${F}`; k.fillText(vt, w / 2, 62); for (let i = 0; i < 10; i++) { k.fillStyle = i < dv ? i > 7 ? '#ff4a33' : '#e8ebed' : '#29323a'; k.fillRect(7 + i * 14, 140 - i * 2, 10, 24 + i * 2); } k.font = `700 34px ${F}`; k.fillStyle = az ? '#ff4a33' : ar ? '#ffb400' : '#7d8a94'; k.fillText(az ? 'Yakıt az' : ar ? 'Servis' : 'devir', w / 2, 200); });
  // orta konsol: büyük yol ekranı, altında düğmeler, iki yanda ince ızgaralar
  const ox = yer(Math.min(40.6, W / u - 41.6) * u, 0, dud).x, iz = (x, yy, w, h) => { y.yuv('duz', '#0d0e10', x, yy, zl + .052, w, h, .03, .008); for (let i = 0; i < 3; i++) y.kutu('duz', '#30353a', x, yy - h * .28 + i * h * .28, zl + .067, w * .94, h * .05, .012, 0, .5); y.kutu('metal', '#c3c9cd', x, yy - h * .5, zl + .066, w, .0035, .004); };
  iz(gx - dw + .10, yl - .082, .14, .042); iz(gx + dw - .13, yl - .082, .20, .042);
  { const d = .77, b = bir(d), p = yer(Math.min(40.6, W / u - 41.6) * u, H - 9.6 * u, d), g = new T.Group(), v = new G.Yapi(), a = 15 * b, h = 8.6 * b; g.position.copy(p); g.rotation.x = -Math.atan2(-p.y, -p.z) * .6;
    v.yuv('duz', '#0b0d0f', 0, 0, -.012, a * 1.05, h * 1.09, .018, .010); v.yuv('metal', '#aab1b6', 0, 0, -.016, a * 1.062, h * 1.11, .012, .010); for (let i = -2; i <= 2; i++) v.yuv('duz', i ? '#22272b' : vurgu, i * a * .17, -h * .67, -.012, a * .14, h * .13, .014, .004); for (const q of [-1, 1]) { v.ekle('metal', new T.CylinderGeometry(.012, .0135, .022, 28), '#c9ced2', q * a * .47, -h * .67, -.006, 1, 1, 1, PI / 2); v.ekle('duz', new T.CylinderGeometry(.0095, .0095, .004, 24), '#14171a', q * a * .47, -h * .67, .006, 1, 1, 1, PI / 2); } agla(v, g);
    rad = kart(a, h, 640, 640 * h / a | 0, (k, w, h, sa, ad, me, yon, tik) => { k.fillStyle = '#0d141b'; k.fillRect(0, 0, w, h); const q = h, c = $('harita'); if (c) { k.save(); k.beginPath(); k.rect(0, 0, q, h); k.clip(); k.drawImage(c, 0, 0, q, h); k.restore(); } const X = q + 22, O_ = (w + q) / 2; k.fillStyle = vurgu; k.fillRect(q, 0, 4, h); k.textBaseline = 'middle'; k.textAlign = 'left'; k.fillStyle = '#ffffff'; k.font = `700 64px ${F}`; k.fillText(sa, X, 46);
      if (ad) { const s_ = 3.4; k.save(); k.translate(X - 8, 88); k.scale(s_, s_); k.strokeStyle = vurgu; k.lineWidth = 5.5; k.lineCap = k.lineJoin = 'round'; k.stroke(new Path2D(G.E.OK[yon] || G.E.OK.duz)); k.restore(); k.fillStyle = '#ffffff'; k.font = `700 46px ${F}`; k.fillText(me, X, 254); k.fillStyle = '#9fb0bd'; k.font = `600 32px ${F}`; let t = ad; while (k.measureText(t).width > w - X - 10 && t.length > 4) t = t.slice(0, -2); k.fillText(t === ad ? t : t + '…', X, 300); } else { k.fillStyle = '#9fb0bd'; k.font = `600 38px ${F}`; k.fillText('FM 98,4', X, 130); for (let i = 0; i < 14; i++) { const n = 18 + Math.abs(Math.sin(i * 1.7 + tik * .9)) * 74; k.fillStyle = i % 2 ? vurgu : '#4b5a66'; k.fillRect(X + i * 17, 270 - n, 11, n); } k.fillStyle = '#9fb0bd'; k.font = `600 32px ${F}`; k.fillText('Radyo Körfez', X, 306); } }); rad.position.z = .0005; g.add(rad); eks.push(rad); kok.add(g); }
  // torpido gözü ve deri dikişleri
  { const dk = '#c9a36a', px = ox + .30, pw = Math.min(.42, gx + dw - px - .12); if (pw > .2) { y.yuv('kumas', K.alt, px + pw / 2, yl - .215, zl + .050, pw, .135, .03, .014); y.yuv('metal', '#c3c9cd', px + pw / 2, yl - .172, zl + .068, .07, .010, .008, .003); }
    for (let i = 0; i < 90; i++) { const x = (i / 89 - .5) * 2 * (dw - .03), e = Math.abs(x) / dw; y.kutu('duz', dk, gx + x, yl - .012 - e * e * .012, zl + .0385, .009, .0022, .0022); y.kutu('duz', dk, gx + x, yl - .128 - e * e * .012, zl + .040, .009, .0022, .0022); } }
  // ön konsol boyunca ışık şeridi ve krom çizgi
  { const sr = new T.Mesh(yuzey(40, 1, (a, b) => { const x = (a - .5) * 2 * dw, e = Math.min(1, Math.abs(x) / dw); return [gx + x, yl - .057 - b * .0055 - e * e * .012, zl + .0625]; }), serit); sr.frustumCulled = false; kok.add(sr); y.ekle('metal', yuzey(40, 1, (a, b) => { const x = (a - .5) * 2 * dw, e = Math.min(1, Math.abs(x) / dw); return [gx + x, yl - .102 - b * .005 - e * e * .012, zl + .054]; }), '#c3c9cd', 0, 0, 0); }
  // taksimetre konsolun üstünde
  const tx = ox + 1.6 * bu, tw = 11.5 * bu; y.yuv('duz', '#15171a', tx, yl + 1.75 * bu, zl - .045, tw, 3.7 * bu, .06, .012); y.kutu('duz', '#0c0d0e', tx, yl + .1 * bu, zl - .05, tw * .5, .03, .05);
  taks = kart(tw * .94, 3.2 * bu, 440, 150, (k, w, h, ad, v) => { k.fillStyle = '#160505'; k.fillRect(0, 0, w, h); k.fillStyle = '#c9ced2'; k.font = `600 34px ${F}`; k.textBaseline = 'middle'; k.textAlign = 'left'; k.fillText(ad, 14, 28); k.font = '700 74px DSEG7,"Barlow Condensed",monospace'; k.textAlign = 'right'; k.fillStyle = 'rgba(255,60,40,.09)'; k.fillText('88888', w - 14, 96); k.fillStyle = '#ff4330'; k.fillText(v, w - 14, 96); }); taks.position.set(tx, yl + 1.75 * bu, zl - .0145); kok.add(taks); eks.push(taks);
  // vites konsolu: arayüzdeki vites alanıyla aynı yerde
  { const d = .7, b = bir(d), p = yer(W - 27.2 * u, H - 7.6 * u, d), g = new T.Group(), v = new G.Yapi(); g.position.copy(p); g.rotation.x = -.5; y.yer(p.x, p.y, p.z); y.yuv('duz', K.ust, 0, -.012, -.05, 14.6 * b, 14 * b, .07, .012, 0, -.5); y.yuv('metal', '#aab1b6', 0, -.001, -.013, 13.3 * b, 13.1 * b, .012, .006, 0, -.5); y.yer();
    { const c = Math.cos(.5), q = Math.sin(.5), h = 7.4 * b, n = -.03, A = [p.z - h * q + n * c, p.y + h * c + n * q], Z = [p.z + h * q + n * c, p.y - h * c + n * q], sh = new T.Shape(); sh.moveTo(-A[0], A[1]); sh.lineTo(-Z[0], Z[1]); sh.lineTo(-Z[0] + .015, Z[1] - .05); sh.lineTo(-Z[0] + .05, -1.12); sh.lineTo(-zl + .12, -1.12); sh.lineTo(-zl + .02, yl - .11); sh.closePath(); const e = new T.ExtrudeGeometry(sh, { depth: 13.6 * b, bevelThickness: .012, bevelSize: .012, bevelSegments: 3 }); e.translate(0, 0, -6.8 * b).rotateY(PI / 2).translate(p.x, 0, 0); y.ekle('kumas', e.index ? e : e, K.alt, 0, 0, 0); }
    plk = kart(12.4 * b, 12.2 * b, 256, 252, (k, w, h, man, sec) => { k.fillStyle = '#121416'; k.fillRect(0, 0, w, h); k.strokeStyle = '#000'; k.lineCap = 'round'; k.lineJoin = 'round'; const X = [50, 128, 206], Y = [70, 126, 182], yaz = (t, x, yy, on) => { k.fillStyle = on ? '#f5b700' : '#dfe4e8'; k.fillText(t, x, yy); }; k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = `700 44px ${F}`;
      const yol = c => { k.strokeStyle = c; k.beginPath(); if (man) { for (const x of X) { k.moveTo(x, Y[0]); k.lineTo(x, Y[2]); } k.moveTo(X[0], Y[1]); k.lineTo(X[2], Y[1]); } else { k.moveTo(128, Y[0] - 8); k.lineTo(128, Y[2] + 8); } k.stroke(); }; k.lineWidth = 34; yol('#4b5258'); k.lineWidth = 26; yol('#050606');
      if (man) { ['1', '3', '5'].forEach((t, i) => yaz(t, X[i], 27, sec === t)); ['2', '4', 'R'].forEach((t, i) => yaz(t, X[i], 228, sec === t)); yaz('N', 89, 92, sec === 'N'); } else { yaz('R', 66, Y[0] - 8, sec === 'R'); yaz('N', 66, 126, sec === 'N'); yaz('D', 66, Y[2] + 8, sec === 'D'); } }); plk.position.z = .0085; g.add(plk); eks.push(plk);
    kol = new T.Group(); kol.sx = 78 / 256 * 12.4 * b; kol.sy = 56 / 252 * 12.2 * b; kol.position.z = .009; v.koni('duz', '#0c0d0e', 0, 0, .012, 1.7 * b, .024, 16, PI / 2); v.sil('metal', '#c3c9cd', 0, .012, .036, .0045, .006, .055, 10, PI / 2 - .25); v.top('duz', K.sim, 0, .021, .072, 1.5 * b, 1, 1, .9, 10); v.top('metal', '#b9c0c5', 0, .0215, .0765 + 1.5 * b * .55, .62 * b, 1, 1, .5, 10); agla(v, kol); g.add(kol); kok.add(g); }
  // ön cam direkleri, tavan, cam altı ve kapılar
  const TV = .30; for (const q of [-1, 1]) { const A = [gx + q * (dw + .005), yl - .05, -cam + .01], Z = [gx + q * (dw - .10), TV + .01, -.47]; y.ekle('kumas', yuzey(10, 10, (i, n) => { const o = i * PI * 2; return [A[0] + (Z[0] - A[0]) * n + Math.cos(o) * .034, A[1] + (Z[1] - A[1]) * n + Math.sin(o) * .02, A[2] + (Z[2] - A[2]) * n + Math.sin(o) * .026]; }), K.tav, 0, 0, 0); }
  y.yuv('kumas', K.tav, gx, TV + .012, -.47, dw * 2 - .16, .045, .07, .018); for (const q of [-1, 1]) y.yuv('kumas', K.tav, gx + q * dw * .48, TV - .012, -.37, dw * .74, .018, .15, .008, 0, -.10);
  y.kutu('duz', '#0b0c0d', gx, yl - .045, -cam - .05, dw * 2 + .06, .03, .16);
  // kaput dışarıdaki arabanın renginde
  if (!K.dik) { const bo = O.m.u?.uBoya?.value ?? new T.Color('#f5b400'), q = new T.Mesh(yuzey(28, 14, (a, b) => { const x = (a - .5) * 2, e = Math.abs(x), kr = Math.exp(-(((e - .72) / .05) ** 2)) * .008; return [gx + x * (.80 - b * .04), yl - .012 - b * .075 - b ** 6 * .03 - e ** 4 * .035 + kr, -cam - .10 - b * 1.12]; }), new T.MeshStandardMaterial({ color: bo, roughness: .28, metalness: .1, side: T.DoubleSide })); q.frustumCulled = false; kok.add(q); kaput = q; } else kaput = null;
  // yan aynalar: ekranın iki kenarında, camın önünde. Görüntü orta aynayla aynı resimden gelir
  for (const q of [-1, 1]) { const d = .42, b = bir(d), p = yer(W / 2 + q * (W / 2 - (q < 0 ? 4.1 : 4.7) * u), H * .5 - (q < 0 ? 0 : .8) * u, d), a = (q < 0 ? 6.5 : 7.4) * b, h = 6.1 * b, g = new T.Group(), v = new G.Yapi(); g.position.copy(p); g.rotation.set(EG, -q * .10, 0);
    v.yuv('duz', '#15171a', 0, 0, -.017, a * 1.1, h * 1.14, .027, .011); v.yuv('metal', '#8f979d', 0, 0, -.003, a * 1.045, h * 1.07, .004, .009); agla(v, g); const m = new T.Mesh(new T.PlaneGeometry(a, h), yanMal[q < 0 ? 0 : 1]); m.frustumCulled = false; g.add(m); kok.add(g); }
  // silecekler
  for (const x of [gx - .30, gx + .32]) { y.kutu('duz', '#08090a', x, yl - .018, -cam - .04, .52, .008, .012, 0, 0, .03); }
  agla(y, kok);
  // direksiyon
  { const b = bir(dd), r = 8.7 * b, k = (K.ince ? .92 : 1.12) * b, v = new G.Yapi(), m = K.sim; dirG = new T.Group(); const p = yer(DX, DY, dd); dirG.position.copy(p); dirG.rotation.x = -.26 + EG; const ic = dirG.ic = new T.Group(); dirG.add(ic);
    v.ekle('duz', new T.TorusGeometry(r, k, 14, 64), m, 0, 0, 0); v.ekle('duz', new T.TorusGeometry(r, k * 1.03, 14, 4, .1).rotateZ(PI / 2 - .05), taksi ? '#e0a800' : '#7f868c', 0, 0, 0);
    v.ekle('duz', new T.SphereGeometry(1, 28, 14), m, 0, 0, -.012, 3.1 * b, 2.6 * b, 1.1 * b); if (!K.ince) v.ekle('duz', new T.TorusGeometry(2.1 * b, .1 * b, 8, 40), '#8b9298', 0, 0, .7 * b, 1.1, .92, 1); else v.ekle('metal', new T.TorusGeometry(1.7 * b, .16 * b, 8, 40), '#d5dade', 0, 0, .8 * b); for (let i = 0; i < 48; i++) { const a = i / 48 * PI * 2; if (Math.abs(Math.cos(a)) > .5) v.kutu('duz', '#c9a36a', Math.cos(a) * (r - k * .96), Math.sin(a) * (r - k * .96), .16 * b, .34 * b, .10 * b, .10 * b, 0, 0, a + .5); }
    const koll = a => { v.yer(); const g = yuzey(8, 6, (i, j) => { const q = (i - .5) * 2, t = j, w = (1.35 - .5 * Math.sin(t * PI)) * b * (K.ince ? .75 : 1); return [2.2 * b + (r - 2.2 * b) * t, q * w, -.010 + Math.cos(q * PI / 2) * .5 * b + t * .008]; }); v.ekle('duz', g, m, 0, 0, 0, 1, 1, 1, 0, 0, a); v.ekle('metal', yuzey(2, 6, (i, j) => [3 * b + (r - 4.2 * b) * j, (i - .5) * .5 * b, .55 * b - .008 + j * .008]), '#9da5ab', 0, 0, 0, 1, 1, 1, 0, 0, a); };
    for (const a of K.dir === 2 ? [-.12, PI + .12] : K.dir === 3 ? [.02, PI - .02, -PI / 2] : [.06, PI - .06, -PI / 2 - .5, -PI / 2 + .5]) koll(a); agla(v, ic); kok.add(dirG);
    const s = new G.Yapi(); s.ekle('duz', new T.CylinderGeometry(2.0 * b, 2.7 * b, .30, 24), K.ust, p.x, p.y - .046, p.z - .162, 1, 1, 1, PI / 2 + .26); for (const q of [-1, 1]) { s.sil('duz', '#15181b', p.x + q * 5.4 * b, p.y + 1.2 * b, p.z - .06, .32 * b, .42 * b, 6.4 * b, 10, 0, 0, PI / 2 - q * .12); s.sil('duz', '#22272b', p.x + q * 8.2 * b, p.y + 1.55 * b, p.z - .06, .5 * b, .5 * b, 1.2 * b, 10, 0, 0, PI / 2 - q * .12); } agla(s, kok); }
  // dikiz aynası ve nazar boncuğu
  { const d = .72, b = bir(d), p = yer(W * .5 + 20.5 * u, 9.4 * u, d), g = new T.Group(), v = new G.Yapi(), aw = 16 * b, ah = 4.6 * b; g.position.copy(p); g.rotation.set(EG, -.1, 0); v.yuv('duz', '#0e1012', 0, 0, -.014, aw * 1.05, ah * 1.18, .024, .009); { const a = Math.max(.05, TV - p.y - ah * .5); v.sil('duz', '#0e1012', 0, ah * .5 + a / 2, -.02 + a * .1, .006, .008, a, 8, .2); } agla(v, g); aynaM = new T.Mesh(new T.PlaneGeometry(aw, ah), aynaMal); g.add(aynaM); kok.add(g);
    boncuk = null; if (taksi || O.tur === 'dolmus') { const c = new G.Yapi(); boncuk = new T.Group(); boncuk.position.set(p.x - .02, p.y - ah * .5, p.z - .01); c.sil('duz', '#d9d2c2', 0, -.03, 0, .0009, .0009, .06, 5); c.sil('metal', '#d9b35a', 0, -.058, 0, .003, .003, .006, 10); const R = (r, z, k) => c.ekle('duz', new T.CylinderGeometry(r, r, z, 24), k, 0, -.074, 0, 1, 1, 1, PI / 2); R(.0135, .005, '#0b2f9e'); R(.0092, .0062, '#f2f4f5'); R(.0062, .0072, '#3f9fdc'); R(.003, .0082, '#07090c'); agla(c, boncuk); kok.add(boncuk); } }
  imza = im(); arG = null;
}
const im = () => [O.arac, O.tur, G.W, G.H].join();

// ---- dikiz aynası: arka görüntü seyrek ve küçük çizilir
// tek geniş resim çekilir: ortası dikiz aynasına, iki yanı yan aynalara düşer. uT: aynanın gösterdiği açı payı (sol, sağ, alt, üst)
const AG = .70, AY = .25, aynaU = { uA: { value: null }, uV: { value: 0 }, uR: { value: new T.Color('#8fa3b2') }, uY: { value: new T.Color('#50555a') }, uB: { value: new T.Color('#f5b400') } };
const aynaYap = (t, yan, oran) => new T.ShaderMaterial({ uniforms: { ...aynaU, uT: { value: new T.Vector4(...t) }, uK: { value: new T.Vector2(yan, oran) } }, toneMapped: false, vertexShader: 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `uniform sampler2D uA;uniform float uV;uniform vec3 uR,uY,uB;uniform vec4 uT;uniform vec2 uK;varying vec2 vU;
void main(){vec2 o=vec2(uK.y,1.)*.5,q=abs((vU-.5)*vec2(uK.y,1.))-o+.16;if(uK.x!=0.&&length(max(q,0.))>.16)discard;
vec2 t=vec2(mix(uT.x,uT.y,vU.x)/${(2 * AG).toFixed(3)}+.5,mix(uT.z,uT.w,vU.y)/${(2 * AY).toFixed(3)}+.5);vec3 c=uV>.5?texture2D(uA,t).rgb:mix(uY,uR,smoothstep(.38,.56,vU.y));
if(uK.x!=0.){float e=uK.x<0.?1.-vU.x:vU.x,b=.20-vU.y*.13;vec3 g=uB*(.30+.5*smoothstep(.0,.9,vU.y))*mix(.75,1.,uV)*mix(.3,1.,dot(uR,vec3(.33)));g*=mix(.35,1.,smoothstep(.0,.012,abs(vU.y-.60)));c=mix(g,c,smoothstep(b-.008,b+.008,e));}
vec2 k=min(vU,1.-vU);c*=mix(.55,.95,smoothstep(0.,.06,min(k.x*uK.y,k.y)));gl_FragColor=vec4(c,1.);}` });
const aynaMal = aynaYap([.52, -.52, -.149, .149], 0, 3.4), yanMal = [aynaYap([.62, .09, -.25, .24], -1, 1.07), aynaYap([-.09, -.68, -.25, .24], 1, 1.21)];
const aC = G.buk.kam(new T.PerspectiveCamera(2 * Math.atan(AY) * 180 / PI, AG / AY, 1, 110), () => O); let aT = null, aN = 0, aW = 0, aH = 0;
function ayna() {
  const sv = G.ic.sev(); if (aN++ % (sv > 1 ? 4 : sv ? 6 : 10)) return;
  const c = rend.domElement, w = Math.min(640, Math.round((sv ? 22 : 15) * u / H * c.height)) & ~1, h = Math.round(w * AY / AG) & ~1; if (!aT || aW !== w || aH !== h) { aT?.dispose(); aT = new T.FramebufferTexture(w, h); aT.minFilter = aT.magFilter = T.LinearFilter; aynaU.uA.value = aT; aW = w; aH = h; }
  const s = Math.sin(O.h), k = Math.cos(O.h), m = O.m; aC.position.set(O.x - s * m.boy * .2, (O.y || 0) + Math.max(1.35, m.yuk * .85), O.z - k * m.boy * .2); aC.lookAt(O.x - s * 40, .6, O.z - k * 40); aC.far = sv > 1 ? 110 : 70; aC.updateProjectionMatrix(); aC.updateMatrixWorld();
  const pr = rend.getPixelRatio(), v = m.visible, sh = rend.shadowMap.needsUpdate; m.visible = false; D.ele(aC, 1); rend.setViewport(0, 0, w / pr, h / pr); rend.setScissor(0, 0, w / pr, h / pr); rend.setScissorTest(true); rend.render(D.S, aC); rend.copyFramebufferToTexture(aT); rend.setScissorTest(false); rend.setViewport(0, 0, c.width / pr, c.height / pr); m.visible = v; if (sh) D.golgeYenile(); aynaU.uV.value = 1;
}

// ---- arkaya dönüş: sağ el sağ koltuğun başlık demirini tutar, gövde onunla döner
const B = { yon: 0, yp: 0, tut: 0, bos: 0, y: 0, p: 0, dx: 0, dy: 0, dz: 0, t: 0, ac: 0, bek: 0, ilk: 0, geri: 0, sonra: 0 }, YON = 168 * PI / 180, yum = (a, b, v) => { v = kis((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
// [yarı genişlik, koltuk sırası, sürücünün ortaya uzaklığı]
const ARKA = { kumru: [.82, 3, .44], turna: [.84, 3, .44], pelikan: [.84, 0, .44], flamingo: [1.12, 5, .66], safir: [.76, 1, .37] }, OLC = () => ARKA[O.arac] || [.72, 1, .36];
let arG = null, elG = null, ustK = null, onK = null, yolG = null, yolAn = '', hedefEl = new T.Vector3(), benAn = -1, renk = { ten: '#c98f6b', kol: '#8d2020', on: '#c98f6b' };
// kolun rengi oyuncunun kendi karakterinden alınır
const renkAl = () => { const n = G.S.ben ?? 2; if (n === benAn) return; benAn = n; try { let m; G.V.ins[G.KISI[n]].traverse(q => { if (q.isSkinnedMesh) m = q; }); const im = m.material.map.image, c = document.createElement('canvas'); c.width = c.height = 128; const k = c.getContext('2d', { willReadFrequently: true }); k.drawImage(im, 0, 0, 128, 128); const d = k.getImageData(0, 0, 128, 128).data, a = m.geometry.attributes, ad = m.skeleton.bones.map(b => b.name), L = { ten: /R_Hand$/, kol: /R_UpperArm$/, on: /R_Forearm$/ };
  for (const t in L) { const R = []; for (let i = 0; i < a.position.count; i++) { let e = 0, w = 0; for (let j = 0; j < 4; j++) { const q = a.skinWeight.getComponent(i, j); if (q > w) { w = q; e = a.skinIndex.getComponent(i, j); } } if (!L[t].test(ad[e]) || w < .6) continue; const x = kis(a.uv.getX(i) * 128 | 0, 0, 127), y = kis(a.uv.getY(i) * 128 | 0, 0, 127), o = (y * 128 + x) * 4; R.push([d[o], d[o + 1], d[o + 2]]); } if (R.length > 3) { R.sort((p, q) => p[0] + p[1] + p[2] - q[0] - q[1] - q[2]); const o = R[R.length * .6 | 0]; renk[t] = '#' + o.map(v => v.toString(16).padStart(2, '0')).join(''); } } } catch (e) { } };
// dolgulu, yumuşak köşeli minder
const minder = (w, h, d, e = .42) => { const g = new T.SphereGeometry(1, 36, 22), a = g.attributes.position, f = (v, k) => Math.sign(v) * Math.abs(v) ** k; for (let i = 0; i < a.count; i++) { const y = a.getY(i), x = a.getX(i), z = a.getZ(i), c = Math.hypot(x, z) || 1e-6, cr = f(c, e); a.setXYZ(i, f(x / c, e) * cr * w / 2, f(y, e) * h / 2, f(z / c, .7) * cr * d / 2); } g.computeVertexNormals(); return g; };
const boru = (P, r, n = 14) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), n, r, 8);
function arkaKur() {
  arG = new T.Group(); kok.add(arG); const y = new G.Yapi(), g = K.goz[0], [w, sira] = OLC(), kg = O.tur === 'kargo', uz = sira > 1 || kg ? 1.6 + Math.max(sira, 2) * .85 : 1.95, tv = .30, ss = g - OLC()[2], ps = ss + .72, kol_ = K.alt, dos = new T.Color(K.alt).multiplyScalar(.82).getStyle();
  const kolt = (x, z, bas, dir) => { y.ekle('kumas', minder(.48, .66, .15), kol_, x, -.51, z, 1, 1, 1, .10); y.ekle('kumas', minder(.29, .52, .06), dos, x, -.48, z - .058, 1, 1, 1, .10); y.ekle('kumas', new T.TorusGeometry(1, .012, 6, 60).applyMatrix4(new T.Matrix4().makeScale(.17, .25, .5)), dos, x, -.50, z + .074, 1, 1, 1, .10); y.yuv('kumas', kol_, x, -.97, z - .27, .48, .17, .52, .06); for (const s of [-1, 1]) { y.sil('metal', '#d5dade', x + s * .066, -.115, z + .022, .0062, .0062, .19, 10, .06); y.sil('duz', '#101214', x + s * .066, -.184, z + .018, .013, .015, .016, 12); } y.ekle('kumas', minder(.265, .165, .10, .5), kol_, x, bas, z + .032, 1, 1, 1, .06); };
  kolt(ps, .30, .035); kolt(ss, .32, .03); hedefEl.set(ps - .066, -.118, .322);
  // yan kapılar, kemer direkleri, tavan
  for (const s of [-1, 1]) { const x = g + s * w; const yz = yuzey(20, 8, (a, b) => { const q = -1.18 + a * (uz + 1.18), h = -.20 - b * .95; return [x + s * (Math.sin(b * PI) * .03 - .01), h, s > 0 ? q : uz - 1.18 - q]; }); y.ekle('kumas', yz, K.alt, 0, 0, 0); y.yuv('duz', K.ust, x, -.195, (uz - 1.10) / 2, .07, .045, uz + 1.10, .016);
    for (const z of sira > 1 || kg ? [-.12] : [-.12, .98]) { y.yuv('duz', K.ust, x - s * .035, -.50, z, .075, .055, .44, .022); y.yuv('duz', K.ust, x - s * .01, -.36, z - .02, .03, .16, .62, .012); y.kutu('metal', '#c3c9cd', x - s * .03, -.32, z - .20, .012, .024, .12); y.sil('metal', '#aeb5ba', x - s * .035, -.62, z - .16, .022, .022, .02, 14, 0, 0, PI / 2); y.kutu('metal', '#aeb5ba', x - s * .05, -.645, z - .13, .012, .012, .09, 0, .6); y.top('duz', '#101214', x - s * .062, -.668, z - .095, .014, 1, 1, 1, 8); y.kutu('duz', dos, x - s * .012, -.80, z, .02, .20, .74); }
    for (const z of sira > 1 || kg ? [.46, 1.55, 2.6, 3.6, 4.6].filter(q => q < uz - .3) : [.46]) y.ekle('kumas', yuzey(12, 8, (a, b) => { const o = a * PI * 2; return [x - s * (.01 + b * .075) + Math.cos(o) * .03, -.225 + b * (tv + .225), z + b * .03 + Math.sin(o) * .055]; }), K.tav, 0, 0, 0); y.yuv('kumas', K.tav, x - s * .085, tv - .018, (uz - .85) / 2, .08, .06, uz - .02, .025); }
  y.ekle('kumas', yuzey(16, 14, (a, b) => { const q = (a - .5) * 2; return [g - q * (w - .05), tv + .03 - q * q * .035, -.48 + b * (uz - (sira > 1 || kg ? 0 : .38) + .48)]; }), K.tav, 0, 0, 0); y.kutu('kumas', '#24211e', g, -1.12, (uz - 1.3) / 2, w * 2 + .04, .03, uz + 1.3); y.yuv('kumas', K.alt, (ss + ps) / 2, -.96, .12, .20, .30, 1.25, .05); y.yuv('duz', K.ust, (ss + ps) / 2, -.80, .22, .15, .06, .50, .02); y.sil('duz', '#0f1113', (ss + ps) / 2, -.745, .20, .016, .019, .28, 14, PI / 2 - .22); y.top('metal', '#b9c0c5', (ss + ps) / 2, -.712, .062, .012, 1, 1, 1, 8);
  if (sira < 2 && !kg) { // arka koltuk, pandizot, arka cam çevresi
    y.yuv('kumas', kol_, g, -1.08, 1.02, w * 1.9, .17, .60, .06); y.yuv('kumas', kol_, g, -.66, 1.36, w * 1.92, .70, .15, .06, 0, .16); for (const s of [-1, 0, 1]) y.ekle('kumas', minder(w * .56, .60, .09), dos, g + s * w * .61, -.65, 1.292, 1, 1, 1, .16); for (const s of [-1, 1]) y.ekle('kumas', minder(.27, .16, .10, .5), kol_, g + s * w * .56, -.235, 1.45, 1, 1, 1, .12);
    y.yuv('duz', K.ust, g, -.335, 1.66, w * 1.9, .03, .50, .012); for (const s of [-1, 1]) { y.sil('duz', '#0b0c0d', g + s * w * .55, -.317, 1.70, .075, .08, .012, 20); const x = g + s * w; y.ekle('kumas', yuzey(6, 8, (a, b) => [x - s * (.0 + b * .06 + (s > 0 ? a : 1 - a) * .17), -.34 + b * .66, (1.62 - b * .34) + (s > 0 ? a : 1 - a) * (.30 - b * .12)]), K.tav, 0, 0, 0); } y.yuv('kumas', K.tav, g, tv + .005, 1.55, w * 1.9, .11, .10, .025);
  } else { // minibüs, otobüs, panelvan: arka kapı camı
    y.yuv('kumas', K.alt, g, -.70, uz, w * 2, .84, .07, .02); y.yuv('kumas', K.tav, g, tv - .02, uz, w * 2, .12, .07, .02); for (const s of [-1, 0, 1]) y.yuv('kumas', K.tav, g + s * (w - .06), 0, uz, .12, .70, .07, .02);
    if (kg) { const R = [['#b98a55', .44, .40, .5], ['#a87a48', .5, .5, .55], ['#c49a66', .38, .34, .42]]; let n = 0; for (const z of [1.15, 1.8, 2.5]) for (const x of [-.46, .06, .52]) { const [c, a, b, d] = R[n++ % 3], h = -1.1 + b / 2; y.yuv('kumas', c, g + x, h, z, a, b, d, .01, (n % 3 - 1) * .08); y.kutu('kumas', '#dcc08e', g + x, h, z, .06, b + .006, d + .006, (n % 3 - 1) * .08); if (n % 2) y.yuv('kumas', R[n % 3][0], g + x, h + b * .5 + .15, z, a * .7, .30, d * .7, .01, .2); } }
    else for (let r = 0; r < sira; r++) for (const s of [-1, 1]) { const x = g + s * (w - .40), z = 1.40 + r * .85; if (z > uz - .1) continue; y.yuv('kumas', kol_, x, -1.08, z - .34, .72, .15, .5, .05); for (const q of [-1, 1]) y.ekle('kumas', minder(.36, .74, .13), kol_, x + q * .185, -.66, z, 1, 1, 1, .12); y.sil('metal', '#d9a51e', x, -.26, z + .06, .013, .013, .66, 10, 0, 0, PI / 2); }
  }
  // kemer
  for (const q of [-1, 1]) { y.yuv('duz', '#14161a', g + q * (w - .105), -.10, .40, .010, .62, .046, .004, 0, .05, q * .14); y.yuv('duz', '#14161a', g + q * (w - .125), .20, .415, .03, .05, .06, .008); } agla(y, arG);
  // sağ kol ve el
  renkAl(); elG = new T.Group(); const v = new G.Yapi(), c = renk.ten, kr = new T.Color(c).multiplyScalar(.86).getStyle();
  v.ekle('ten', new T.SphereGeometry(1, 18, 14), c, .029, -.002, .014, .0165, .043, .046); v.ekle('ten', new T.SphereGeometry(1, 14, 10), c, .024, -.004, .050, .0195, .031, .040); v.ekle('ten', new T.SphereGeometry(1, 12, 10), c, .016, .022, .030, .016, .019, .032);
  [[.030, .0088, 1], [.0115, .0092, 1.06], [-.0075, .0088, 1], [-.0255, .0076, .88]].forEach(([h, r, u]) => { const P = [[.030, h, -.012], [.029, h + .001, -.026 * u], [.014, h + .001, -.0385 * u], [-.006, h, -.031 * u], [-.0185, h - .001, -.014], [-.0165, h - .002, .003]]; v.ekle('ten', boru(P, r, 20), c, 0, 0, 0); v.top('ten', c, ...P[5], r, 1, 1, 1, 10); for (const q of [1, 3]) v.top('ten', c, ...P[q], r * 1.09, 1, .96, 1, 10); });
  { const P = [[.020, .030, .034], [.012, .043, .022], [-.004, .046, .012], [-.018, .043, -.002]]; v.ekle('ten', boru(P, .0102, 16), c, 0, 0, 0); v.top('ten', c, ...P[3], .0102, 1, 1, 1, 10); v.top('ten', c, ...P[1], .0113, 1, 1, 1, 10); v.top('ten', '#e3b9a0', -.0205, .0495, -.003, .0062, 1.1, .45, 1, 10); } agla(v, elG); arG.add(elG);
  const seg = (c, r0, r1, m, kat) => { const q = new G.Yapi(); q.ekle(m, new T.CylinderGeometry(r1, r0, 1, 20, 8).translate(0, .5, 0), c, 0, 0, 0); q.ekle(m, new T.SphereGeometry(r0 * 1.0, 16, 10).scale(1, .16, 1), c, 0, 0, 0); if (kat) q.ekle(m, new T.TorusGeometry(r1 * 1.02, .0045, 8, 22).rotateX(PI / 2).scale(1, .2, 1), kr2(c), 0, .985, 0); const g = agla(q, new T.Group()); arG.add(g); return g; }, kr2 = c => new T.Color(c).multiplyScalar(.75).getStyle(), cip = new T.Color(renk.on).getHSL({}).h, ciplak = Math.abs(cip - new T.Color(c).getHSL({}).h) < .05;
  ustK = seg(renk.kol, .062, .049, 'kumas', ciplak); onK = seg(ciplak ? c : renk.on, .043, .0275, ciplak ? 'ten' : 'kumas', !ciplak);
  yolAn = ''; yolG = null;
}
const om = new T.Vector3(), eh = new T.Vector3(), dr_ = new T.Vector3(), ek_ = new T.Vector3(), yk = new T.Vector3(0, 1, 0), bs = new T.Vector3();
function kolKur(t) {
  const e = yum(.34, .66, t), ty = YON * .56 * yum(.2, 1, t), c = Math.cos(ty), s = Math.sin(ty); om.set(B.dx * .6 + .19 * c, -.25, B.dz * .6 + .19 * s + .02);
  bs.set(.22, -.58, -.34); eh.lerpVectors(bs, hedefEl, e); eh.y += Math.sin(e * PI) * .10; eh.x += Math.sin(e * PI) * .04; dr_.subVectors(eh, om); dr_.y = 0; dr_.normalize();
  elG.position.copy(eh); elG.rotation.set(0, Math.atan2(-dr_.x, -dr_.z), 0); const bil = bs.copy(eh).addScaledVector(dr_, -.078).addScaledVector(ek_.set(-dr_.z, 0, dr_.x), .022); bil.y -= .006;
  const a = .31, b = .255; let u = bil.distanceTo(om); const f = Math.min(u, (a + b) * .995); ek_.subVectors(bil, om).normalize(); const p = (a * a - b * b + f * f) / (2 * f), h = Math.sqrt(Math.max(0, a * a - p * p)); dr_.set(-.25, -.62, -.75); dr_.addScaledVector(ek_, -dr_.dot(ek_)).normalize(); const d = eh.copy(om).addScaledVector(ek_, p * u / f).addScaledVector(dr_, h); const koy = (m, A, Z) => { m.position.copy(A); ek_.subVectors(Z, A); const L = ek_.length(); m.quaternion.setFromUnitVectors(yk, ek_.divideScalar(L)); m.scale.set(1, L, 1); }; koy(ustK, om, d); koy(onK, d, bil);
}
// arkada oturanlar
const yolcuKim = () => { const i = G.is; if (!i || i.tur === 'kargo') return null; if (i.tur === 'taksi') return [i.y.yuz]; if (i.tur === 'vip') return i.k ? [i.y.yuz] : null; if (i.ic > 0) { i.yz ??= Array.from({ length: 5 }, () => Math.random() * 14 | 0); return i.yz.slice(0, Math.min(i.ic, 5)); } return null; };
const yolKur = L => { const an = L ? L.join() : ''; if (an === yolAn && (yolG || !L)) return; yolAn = an; if (yolG) { yolG.forEach(m => arG.remove(m)); } yolG = null; if (!L) return; const g = K.goz[0], [w, sira] = OLC(); yolG = L.filter(k => G.V.ins[G.KISI[k]]).map((k, n) => { const m = G.insanYap(k, 'otur'), cok = sira > 1; m.position.set(cok ? g + (n % 2 ? -1 : 1) * (w - .42) : g + .13, -1.665, cok ? 1.16 + (n >> 1) * .85 : 1.13); m.rotation.y = PI + (cok ? (n % 2 ? -.1 : .12) : .04); m.traverse(q => { if (/Bip01_Head$/.test(q.name)) m.bas = q; }); arG.add(m); return m; }); if (!yolG.length) { yolG = null; yolAn = '?'; } };
const sinif = (a, v) => $('oyun').classList.toggle(a, !!v);
G.arkaBak = (v, hemen) => { v = v ?? !B.ac; if (v && (!acik() || G.dur)) return; B.yon = v ? YON : 0; B.yp = 0; arkada(v); if (hemen) { B.tut = B.t = B.y = B.p = B.dx = B.dy = B.dz = 0;  } };
const arkada = v => { v = v ? 1 : 0; if (v === B.ac) return; B.ac = v; if (v) { B.ilk = 1; B.bek = 0; Ses_(); } else B.geri = 0; sinif('bakis', v); sinif('geri', B.geri); };
// parmakla bakış: sürükledikçe döner, arkaya kadar gidince orada kalır, yana bakış kendiliğinden öne gelir
const don = (dx, dy) => { if (!acik() || G.dur) return; B.tut = 1; B.bos = 0; B.yon = kis(B.yon + dx * 5, -1.35, 2.95); B.yp = kis(B.yp - dy * 1.1, -.42, .34); arkada(B.yon > (B.ac ? 1.6 : 1.95)); }, birak = () => { B.tut = 0; if (B.ac) B.yon = kis(B.yon, 2.6, 2.95); };
const Ses_ = () => G.Ses.h(0, .16, 420, .12);
const bakYur = dt => {
  if (!arG) arkaKur(); const R = G.S.vites && O.vit === 'R'; if (B.ac) { if (R || O.v < -.05) { if (!B.geri) sinif('geri', B.geri = 1); } else if (G.tus.gaz && !B.tut) G.arkaBak(0); const L = yolcuKim(); if (!L && B.yolcu) G.arkaBak(0); B.yolcu = !!L; } else B.yolcu = 0;
  if (!B.tut && !B.ac && (B.yon || B.yp) && (Math.abs(O.v) > 1 || G.tus.gaz) && (B.bos += dt) > .7) B.yon = B.yp = 0;
  const hz_ = 1 - Math.exp(-dt * (B.tut ? 18 : 4.2)); B.y += (B.yon - B.y) * hz_; B.pp = (B.pp || 0) + (B.yp - (B.pp || 0)) * hz_; if (!B.tut && Math.abs(B.yon - B.y) < .002) B.y = B.yon; const t = B.t = Math.abs(kis(B.y / YON, -1, 1)), e = B.y > 0 ? t : 0, yn = Math.abs(B.y) > .4; if (yn !== B.yan) sinif('yan', B.yan = yn); B.p = B.pp - .11 * e; B.dx = .09 * e; B.dy = .03 * e; B.dz = -.12 * e; C.position.set(B.dx, B.dy, B.dz); C.rotation.set(EG + B.p, -B.y, 0, 'YXZ'); for (const m of [elG, ustK, onK]) m.visible = e > .05; if (!t) return;
  yolKur(yolcuKim()); kolKur(e); if (yolG) for (const m of yolG) { m.mix.update(dt); if (m.bas) m.bas.rotation.x += Math.sin(G.t * 1.7 + m.position.z) * .025; }
  if (B.ac && t > .78 && yolG && !G.dur) { const b = $('balon'), a = !b.hidden, sorulu = a && b.querySelector('button'); if (sorulu) { B.bek = 1.5; B.ilk = 0; } else if ((B.bek -= dt) <= 0 && (!a || B.ilk)) { B.ilk = 0; B.bek = 1.5; G.arkaSoru(); } }
};

// ---- her kare
let ibd = 0, ibh = 0, iby = 0, kx = 0, ky = 0, sal = 0, salV = 0, onV = 0; const q1 = new T.Vector3(), ak = new T.Color(), gl = rend.getContext();
const guncel = dt => {
  if (imza !== im()) { W = G.W; H = G.H; u = Math.max(7.2, Math.min(13, W / 80, H / 38)); C.aspect = W / H; C.updateProjectionMatrix(); kur(); arkaKur(); }
  bakYur(dt); C.updateMatrixWorld();
  const g = G.gece, yv_ = D.gunYon, oh = O.h - G.buk.aci(O.z), s = Math.sin(oh), c = Math.cos(oh); // güneş aracın eksenine çevrilir
  q1.set(-(yv_.x * c - yv_.z * s), yv_.y, -(yv_.x * s + yv_.z * c)); gun.position.copy(q1); gun.color.copy(D.gunes.color); gun.intensity = D.gunes.intensity * 1.0 * kis(.55 - q1.z * .6, .25, 1) * (1 - g);
  gok.color.copy(D.H.O.uGok.value); gok.groundColor.copy(D.H.O.uYer.value); const p = Math.max(gok.color.r, gok.color.g, gok.color.b, .001); gok.color.lerp(ak.setRGB(p, p, p), .5); gok.intensity = kis(1.9 / p * (1 - g * .8), .2, 9) * (2.3 + g * (1.6 - 2.6 * yum(.3, .8, B.t))); S.environment = D.S.environment; S.environmentIntensity = 1.15 * (1 - g * .6); lam.intensity = g * .5; lam.position.set(0, .28, -.45);
  const j = .92 - g * .22; for (const e of eks) e.material.color.setScalar(e === gos || e === plk ? j : 1 - g * .15);
  dirG.ic.rotation.z = -(G.direkAci?.()[1] || 0) * PI / 180;
  const hz = Math.abs(O.v) * 3.2, k = 1 - Math.exp(-dt * 12); ibd += (G.devir() - ibd) * k; ibh += (hz - ibh) * k; ibD.rotation.z = A0 + (A1 - A0) * kis(iby += (G.S.yakit / 100 - iby) * Math.min(1, dt * 3), 0, 1); ibH.rotation.z = A0 + (A1 - A0) * kis(ibh / 140, 0, 1);
  const vt = String(G.vitesAd()), man = G.S.vites ? 1 : 0; gos.hz.yaz(Math.round(hz)); gos.yk.yaz(Math.round(G.S.yakit)); gos.orta.yaz(vt, Math.round(kis(ibd, 0, 1) * 10), G.S.yakit < 20 ? 1 : 0, G.S.hasar > 70 ? 1 : 0); plk.yaz(man, vt[0]); taks.yaz($('fre').textContent, $('fr').textContent); const sa = G.S.sa % 24, sd = (sa % 1 * 6 | 0) * 10; { const L = G.E.lev || [], y_ = L[0] && !$('lev').hidden; rad.yaz(String(sa | 0).padStart(2, '0') + ':' + String(sd).padStart(2, '0'), y_ ? L[0] : '', y_ ? L[3] : '', y_ ? L[4] : '', Math.floor(G.t * 3)); }
  const X = !man || /[34N]/.test(vt) ? 0 : /[12]/.test(vt) ? -1 : 1, Y = man ? (vt === 'N' ? 0 : /[135]/.test(vt) ? 1 : -1) : vt === 'R' ? 1.1 : vt === 'N' ? 0 : -1.1, l = Math.min(1, dt * 16);
  // kol önce boşa, sonra yuvasına gider
  if (Math.abs(X - kx) > .08) { if (Math.abs(ky) > .12) ky -= Math.sign(ky) * Math.min(Math.abs(ky), dt * 14); else kx += (X - kx) * l * 1.4; } else { kx = X; ky += (Y - ky) * l; } kol.position.x = kx * kol.sx; kol.position.y = ky * kol.sy; kol.rotation.set(-ky * .16, kx * .16, 0);
  if (O.m.u?.uBoya) aynaU.uB.value.copy(O.m.u.uBoya.value); if (kaput && O.m.u?.uBoya) kaput.material.color.copy(O.m.u.uBoya.value);
  if (boncuk) { const iv = (O.v - onV) / Math.max(dt, .008); onV = O.v; salV += (-sal * 60 - salV * 1.6 - (O.gst || 0) * O.v * .9) * dt; sal = kis(sal + salV * dt, -.7, .7); boncuk.rotation.set(kis(iv * -.012, -.4, .4) * .6 + boncuk.rotation.x * .4, 0, sal); }
};
const acik = () => G.basladi && G.S.kam === 3 && !G.yur && !G.film;
G.kok = { acik, B, don, birak, S, C, K: () => K, FOV, EG, IC, ciz: dt => { guncel(dt); if (B.t < .12) ayna(); const A = rend.autoClear; rend.clear(); rend.autoClear = false; gl.depthRange(0, .5); rend.render(S, C); gl.depthRange(0, 1); const v = O.m.visible; O.m.visible = false; D.ele(D.cam); rend.render(D.S, D.cam); O.m.visible = v; rend.autoClear = A; },
  isit: async () => { imza = ''; guncel(.02); renkAl(); const dn = G.insanYap(2, 'otur'); arG.add(dn); try { await Promise.race([rend.compileAsync(S, C), new Promise(r => setTimeout(r, 3000))]); } catch (e) { } rend.render(S, C); arG.remove(dn); } };
};
