// Şirket: kayıt, para, duraklar, şoförler, diğer işler, rakipler.
{
const yeni = () => ({
  v: 1, para: 300, gun: 1, sa: 8, oyn: 0, zaman: 0, puan: 4.2, yakit: 100, hasar: 0, rides: 0, seferSay: 0, susSay: 0, iy: 0, x: 3.4, z: 34, h: Math.PI, arac: 'emektar', garaj: ['emektar'], reklam: 0, kampanya: 0,
  durak: {}, is: { dolmus: { var: 0, n: [] }, kargo: { var: 0, n: [] }, vip: { var: 0, n: [] }, otobus: { var: 0, n: [] } }, tarife: 1,
  kedi: { ad: 'Boyoz', sevgi: 10, tok: 70, mama: 0, sus: 'yok', sahip: ['yok'] }, sus: { serit: 'yok', jant: 'gri', tepe: 'yok', yazi: '', korna: 'dut' }, sahip: { serit: ['yok'], jant: ['gri'], tepe: ['yok'], yazi: [''], korna: ['dut'], spoyler: ['yok'], neon: ['yok'], bas: [0] }, tas: {}, guc: {}, pazarlik: {},
  rakip: { biyik: 9000, sipsak: 32000, fiyaka: 120000 }, bugun: { taksi: 0, durak: 0, dolmus: 0, kargo: 0, vip: 0, otobus: 0, gider: 0, yolcu: 0 }, hedef: 0, alinan: [], ses: 1, sesD: 100, kam: 3, ic34: 0, vites: 0, vit34: 0, bak36: 0, otogaz: 0, netlik: 0, far: 0, bulanik: 1, harita: 'izmir', sehir: 2, pinar: { dolmus: 0, gor: 0 }, dirtus: 0, golge: 1, ipucu: 0, dayi: 0, ben: 2, bolum: 0, hassas: 1, musteri: {}, kendi: 0, pc: 0, aksam: 0, dun: null
});
G.yeniKayit = yeni;
G.kayitDuzelt = k => { if (k.sesD === undefined && k.ses === 0) k.sesD = 0; /* eski aç/kapa ayarı */ if (!k.sehir) { if (k.harita !== 'pinar' && k.x !== undefined) [k.x, k.z] = G.eskiYer(k.x, k.z); k.sehir = 2; } /* şehir büyüdü: yer aynı mahallenin yeni yerine taşınır */ const y = yeni(), d = (a, b) => { for (const i in a) if (b[i] === undefined) b[i] = a[i]; else if (a[i] && typeof a[i] === 'object' && !Array.isArray(a[i])) d(a[i], b[i]); return b; }; delete k.yardim; /* kaldırılan sürüş yardımı */ return d(y, k); };
G.S = yeni();
G.tl = n => (n < 0 ? '-' : '') + '₺' + Math.abs(Math.round(n)).toLocaleString('tr-TR');
G.para = (n, tur) => { const S = G.S; S.para += n; if (tur === 'gider') S.bugun.gider -= n; else if (tur) S.bugun[tur] += n; if (Math.abs(n) >= 20) G.E?.paraUc?.(n); };
G.ode = n => { if (G.S.para < n) { G.E.mesaj(`${G.tl(n - G.S.para)} eksik.`, 'kotu'); return false; } G.para(-n); return true; };
G.yildiz = p => { const S = G.S; S.puan = Math.max(1, Math.min(5, S.puan * .92 + p * .08)); };
G.benimDurak = () => G.duraklar.filter(d => G.S.durak[d.id]?.kim === 'ben');
G.soforler = () => { const r = []; for (const d of G.benimDurak()) for (const y of G.S.durak[d.id].yer) if (y.sof) r.push(y.sof); return r; };
G.rastSofor = () => { const s = G.soforler(); return G._rs = s[Math.random() * s.length | 0] || { ad: 'Hasan' }; };
G.moral = n => G.soforler().forEach(s => s.moral = Math.max(5, Math.min(100, s.moral + n)));
G.durakDurum = d => { const k = G.S.durak[d.id]?.kim; return !k ? 'satilik' : k === 'ben' ? 'benim' : G.rakipler.find(r => r.id === k); };
G.duraklariCiz = () => G.duraklar.forEach(d => { if (d.uzak) return; d._cay = G.S.durak[d.id]?.cay || 0; G.D.durakKur(d, G.durakDurum(d)); });
G.durakFiyat = d => Math.round(d.fiyat * (G.S.durak[d.id]?.kim ? 1.5 : 1));
G.deger = () => { const S = G.S; let t = 0; for (const d of G.benimDurak()) { t += d.fiyat; for (const y of S.durak[d.id].yer) t += (G.araclar[y.arac]?.fiyat || 0) + (y.sof ? 400 * y.sof.sev : 0); } if (S.pinar.dolmus) t += G.dolmusDuragi.fiyat; for (const k in S.is) if (S.is[k].var) { t += G.isler[k].fiyat; for (const a of S.is[k].n) t += G.araclar[a.arac].fiyat; } for (const a of S.garaj) t += G.araclar[a].fiyat; return t + Math.max(0, S.para) * .5; };
G.sofMaas = s => 170 + 55 * s.sev + G.huylar[s.huy].maas;
G.adayUret = () => { const h = Object.keys(G.huylar).sort(() => Math.random() - .5), v = new Set(G.soforler().map(s => s.ad)), a = G.isimler.filter(q => !v.has(q)).sort(() => Math.random() - .5); while (a.length < 3) a.push(G.isimler[Math.random() * G.isimler.length | 0] + ' Usta'); return [0, 1, 2].map(i => ({ ad: a[i], huy: h[i], sev: 1 + (Math.random() < .3 ? 1 : 0) + (G.S.gun > 6 && Math.random() < .4 ? 1 : 0), xp: 0, moral: 80 })); };
const pazar = () => { const S = G.S; return (.75 + S.puan * .07) * (S.kampanya > 0 ? .85 : 1) * (S.reklam > 0 ? 1.25 : 1) * (1 + Math.min(.25, S.kedi.sevgi / 400)); };
G.pazar = pazar;
G.sofGelir = (d, y) => { const s = y.sof; if (!s) return 0; const S = G.S; return 125 * d.kat * G.araclar[y.arac].kat * G.huylar[s.huy].kat * (1 + .12 * (s.sev - 1)) * (.55 + .45 * s.moral / 100) * (1 + (S.durak[d.id].cay || 0) * .06) * pazar(); };
const TAR = [[.8, 1.3], [1, 1], [1.3, .72]]; // ucuz, normal, pahalı: [bilet, doluluk]
G.isGelir = k => { const S = G.S, i = S.is[k]; if (!i.var || k === 'otobus') return 0; let t = i.n.reduce((a, b) => a + G.isler[k].gelir * G.araclar[b.arac].kat, 0) * pazar(); if (k === 'dolmus') { const m = 6 + (S.gun % 3); const r = TAR[S.tarife]; t *= r[0] * r[1] * (S.puan > 4.5 && S.tarife === 2 ? 1.2 : 1); } return t; };
G.dkGelir = () => { let t = 0; for (const d of G.benimDurak()) for (const y of G.S.durak[d.id].yer) t += G.sofGelir(d, y); for (const k in G.S.is) t += G.isGelir(k); return t + G.fabGelir(); };
G.fabGelir = () => G.S.pinar.dolmus ? G.dolmusDuragi.gelir * pazar() : 0; // Pınarbaşı'ndaki dolmuş durağı
G.gunlukMaas = () => { let t = G.soforler().reduce((a, s) => a + G.sofMaas(s), 0); for (const k in G.S.is) t += G.S.is[k].n.length * G.isler[k].maas; return t; };

G.durakAl = d => { const S = G.S, f = G.durakFiyat(d); if (!G.ode(f)) return; const r = S.durak[d.id]?.kim; if (r) S.rakip[r] *= .9; S.durak[d.id] = { kim: 'ben', yer: [{}, {}], cay: 0, cayT: 0 }; G.duraklariCiz(); G.Ses.kasa(); if (d.id === 'konak' && !S.bolum) { S.bolum = 1; setTimeout(() => G.bolum('konak'), 60); } G.E.mesaj(d.id === 'konak' ? 'Dedenin durağı yeniden açıldı!' : `${d.ad} durağı artık senin!`, 'iyi'); G.E.kutla(); G.kaydet(); };
G.yerFiyat = d => Math.round(d.fiyat * .35 * (G.S.durak[d.id].yer.length - 1));
G.cayFiyat = d => Math.round(300 * 2.2 ** G.S.durak[d.id].cay);

// ---- her saniye
let telefon = 60;
G.saniye = dt => {
  const S = G.S; G.sonraYur(dt); S.oyn += dt; if (!S.aksam) S.sa += dt / 20; S.reklam = Math.max(0, S.reklam - dt); S.kampanya = Math.max(0, S.kampanya - dt);
  // gün bitince saat durur, gelir de durur: yeni gün uyuyunca başlar
  if (!S.aksam) for (const d of G.benimDurak()) { const D = S.durak[d.id]; for (const y of D.yer) if (y.sof) { const g = G.sofGelir(d, y) * dt / 60; S.para += g; S.bugun.durak += g; const s = y.sof; s.xp += dt; s.moral = Math.max(8, s.moral - dt * .09 * (1 - D.cay * .13)); if (s.sev < 10 && s.xp > 110 * s.sev) { s.xp = 0; s.sev++; G.E.mesaj(`${s.ad} ${s.sev}. seviye oldu`, 'iyi'); } } }
  if (!S.aksam) for (const k in S.is) { const g = G.isGelir(k) * dt / 60; S.para += g; S.bugun[k] += g; }
  if (!S.aksam && S.pinar.dolmus) { const g = G.fabGelir() * dt / 60; S.para += g; S.bugun.dolmus += g; }
  for (const a of S.is.otobus.n) if (a.bit && S.oyn >= a.bit) { const f = G.seferler[a.sefer], p = Math.round(f.para * (.9 + Math.random() * .25) * (.7 + S.puan * .06)); a.bit = 0; S.seferSay++; G.para(p, 'otobus'); G.E.mesaj(`${f.ad} otobüsü döndü, ${G.tl(p)} getirdi`, 'iyi'); G.Ses.kasa(); }
  S.kedi.tok = Math.max(0, S.kedi.tok - dt * .1); if (S.kedi.tok < 15) S.kedi.sevgi = Math.max(0, S.kedi.sevgi - dt * .02);
  if (S.aksam) G.aksamYur(); else if (S.sa >= 24) { S.sa = 23.99; S.aksam = 1; G.aksamBasla(); G.kaydet(); }
  if (!S.aksam && (telefon -= dt) < 0 && !G.E.acik()) { telefon = 95 + Math.random() * 70; const u = G.olaylar.filter(o => o.kos(S) && o !== G._so); if (u.length) { const o = G._so = u[Math.random() * u.length | 0]; G.E.telefon(o.yaz(S), o.sec); } }
};
const gunBitir = G.gunBitir = () => {
  const S = G.S, m = G.gunlukMaas(), b = { ...S.bugun }; S.para -= m; const kira = 0; b.maas = m; b.net = b.taksi + b.durak + b.dolmus + b.kargo + b.vip + b.otobus - b.gider - m;
  const haber = []; for (const r of G.rakipler) S.rakip[r.id] *= r.buyu * (.985 + Math.random() * .03);
  if (S.gun >= 3 && S.gun % 3 === 0) { const bos = G.duraklar.filter(d => !S.durak[d.id] && d.id !== 'konak'), kac = Object.values(S.durak).filter(d => d.kim !== 'ben').length; if (bos.length > 1 && kac < 3) { const d = bos[Math.random() * Math.min(3, bos.length) | 0], r = G.rakipler[Math.random() * 3 | 0]; S.durak[d.id] = { kim: r.id }; S.rakip[r.id] += d.fiyat; haber.push(`${r.ad}, ${d.ad} durağını kaptı. İstersen fazlasını verip alabilirsin.`); G.duraklariCiz(); } }
  if (S.gun >= 2 && Math.random() < .3) { S.kampanya = 300; haber.push(`${G.rakipler[Math.random() * 3 | 0].ad} indirim yaptı. Gelirin bir süre düşük, reklam verirsen toparlanır.`); }
  if (S.para < 0) { const y = Math.ceil((-S.para + 500) / 100) * 100; S.para += y; S.dayi++; haber.push(`Kasa eksiye düştü. Dayın ${G.tl(y)} gönderdi: "Bu ${S.dayi}. oldu yeğenim."`); }
  b.haber = haber; b.gun = S.gun; S.gun++; S.sa = 6; S.aksam = 0; S.dun = b; S.bugun = yeni().bugun; if (G.gps?.uyku) G.gps = null; if (b.net > 0) G.Ses.kasa(); G.kaydet(); return b;
};
G.hedefBak = () => { const S = G.S; if (S.bolum === 1 && !G.pinar && !G.disari() && !G.is && G.deger() > S.rakip.fiyaka) { S.bolum = 2; G.bolum('fiyaka'); } for (let i = 0; i < G.hedefler.length; i++) if (!S.alinan.includes(i) && G.hedefler[i][1](S) >= G.hedefler[i][2]) { if (S.alinan.includes(i)) continue; if (!(G._hz ??= new Set()).has(i)) { G._hz.add(i); G.E.mesaj(`Hedef tamam: ${G.hedefler[i][0]}`, 'iyi'); G.E.rozet(); } } };
G.hedefHazir = () => G.hedefler.map((h, i) => i).filter(i => !G.S.alinan.includes(i) && G.hedefler[i][1](G.S) >= G.hedefler[i][2]);

// ---- kayıt: tarayıcı + (varsa) bulut
const AN = G.KAYIT; let bulut = null, bulutOk = false, sonBulut = 0, yaziyor = false;
G.kaydet = zorla => { const S = G.S; if (!G.basladi || G.gecis === 2) return; S.zaman = Date.now(); const p = G.oyuncuYeri?.(); if (p) Object.assign(S, p); try { localStorage.setItem(AN, JSON.stringify(S)); } catch (e) { } if (bulut && bulutOk && !yaziyor && (zorla || Date.now() - sonBulut > 25000)) { sonBulut = Date.now(); yaziyor = true; bulut.set({ s: JSON.stringify(S), oyn: S.oyn }).catch(() => { }).finally(() => yaziyor = false); } };
G.yerelKayit = () => { try { const k = JSON.parse(localStorage.getItem(AN)); return k?.v ? k : null; } catch (e) { return null; } };
G.bulutAc = async cb => { try { const c = window.claude; if (!c?.use) return; const [db, user] = await Promise.all([c.use('db'), c.use('user')]); if (!db || !user) return; const id = await user.id(); if (!id) return; const d = db.doc('data/users/' + id + '/kayit'); const s = await d.get(); if (s.metadata?.fromCache && !s.exists) return; bulut = d; if (s.exists) { const v = s.data(); let k = null; try { k = JSON.parse(v.s); } catch (e) { } cb(k?.v ? k : null, () => bulutOk = true); } else { bulutOk = true; cb(null, () => { }); } } catch (e) { } };
G.uzakta = S => { if (!S.zaman) return 0; const dk = Math.min(120, (Date.now() - S.zaman) / 60000); if (dk < 3) return 0; const p = Math.round(Math.max(0, G.dkGelir() - G.gunlukMaas() / 6) * dk * .3); S.oyn += dk * 60; S.para += p; return p; };
}
