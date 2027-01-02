// Harita sembolleri: her yerin kendi işareti. Çizimler 24 x 24'lük kutuda, hepsi bu oyun için çizildi.
{
const C = {
  // [dolgu, çizgi, çizgi kalınlığı, zemin rengi, çizim rengi]
  benzin: ['M4.500 3h10v16.500h1V22h-12v-2.500h1zM7 5.500v5h5v-5z', 'M15 12h1.700q1.300 0 1.300 1.400V17q0 1.700 1.500 1.700T21 17V8.500L17.800 5', 1.8, '#e0402b'],
  taksi: ['M9 2.500h6V6H9zM7.300 7h9.400l2 4.600q2.300.6 2.300 2.800V19h-1.500v2.500h-3V19h-9v2.500h-3V19H3v-4.600q0-2.200 2.300-2.800zM8.700 8.800l-1.200 2.900h9l-1.200-2.900zM6.800 13.600a1.400 1.400 0 1 0 .01 0zM17.200 13.600a1.400 1.400 0 1 0 .01 0z', '', 0, '#f5b700', '#14171a'],
  metro: ['M3 20V4h4.200L12 13l4.800-9H21v16h-3.600V10.500L13.400 18h-2.800L6.600 10.500V20z', '', 0, '#7a2fa8'],
  galeri: ['M7.500 2.500a5 5 0 1 0 .01 0zM7.500 5.700a1.800 1.800 0 1 1-.01 0z', 'M11 11l9 9M15.500 15.500l3-3M18.300 18.300l2.500-2.500', 2.6, '#1f7fd6'],
  oto: ['M21 7a5.700 5.700 0 0 1-7.600 6.600L7 20a2.400 2.400 0 0 1-3.400-3.400L10 10.200A5.700 5.700 0 0 1 16.800 2.700L13.400 6.200l.8 3.200 3.200.8z', '', 0, '#f26a12'],
  dolmus: ['M6 2.500h12q2 0 2 2V18h-1.300v3h-3v-3H8.300v3h-3v-3H4V4.500q0-2 2-2zM6.300 5.500V12h11.400V5.500zM7.500 13.800a1.300 1.300 0 1 0 .01 0zM16.500 13.800a1.300 1.300 0 1 0 .01 0z', '', 0, '#0f8f7e'],
  otobus: ['M6 2.500h12q2 0 2 2V18h-1.300v3h-3v-3H8.300v3h-3v-3H4V4.500q0-2 2-2zM6.300 5.500V12h11.400V5.500zM7.500 13.800a1.300 1.300 0 1 0 .01 0zM16.500 13.800a1.300 1.300 0 1 0 .01 0z', '', 0, '#4152c4'],
  vapur: ['M10.700 2h2.600v2.800H17V10l4.500 1.700-2.600 6q-1.700 0-3-1.200Q14.300 18 12 18t-3.900-1.500q-1.300 1.200-3 1.200l-2.600-6L7 10V4.800h3.700zM9 6.800v2.400l3-1.100 3 1.100V6.800z', 'M3 21q2.250-1.800 4.500 0t4.500 0 4.500 0 4.500 0', 1.7, '#0f6fa8'],
  tren: ['M7.500 2h9Q19 2 19 4.500V15q0 2.500-2.500 2.500h-9Q5 17.500 5 15V4.500Q5 2 7.500 2zM7.300 5v5.500h9.400V5zM8.500 12.500a1.300 1.300 0 1 0 .01 0zM15.500 12.500a1.300 1.300 0 1 0 .01 0z', 'M8.500 18L6 22M15.500 18l2.500 4M7.500 20h9', 1.8, '#4152c4'],
  hastane: ['M9 3h6v6h6v6h-6v6H9v-6H3V9h6z', '', 0, '#ffffff', '#d92b2b'],
  okul: ['M12 3.500L1 9.300l11 5.800 11-5.800zM5.500 13.500v4q6.500 4.500 13 0v-4L12 17z', 'M21.500 10v6.500', 1.7, '#96591f'],
  stad: ['M12 7.700l4 2.900-1.500 4.700h-5L8 10.600z', 'M12 2.800a9.200 9.200 0 1 0 .01 0zM12 7.700V3M16 10.600l4.600-1.500M14.500 15.300l2.900 4M9.500 15.300l-2.900 4M8 10.600L3.400 9.100', 1.6, '#2b8a4b'],
  park: ['M12 1.500l6 7.500h-2.800L20 15.500h-6.500V22h-3v-6.500H4L8.800 9H6z', '', 0, '#2b8a4b'],
  luna: ['M12 8.500a1.700 1.700 0 1 0 .01 0z', 'M12 2.500a7.700 7.700 0 1 0 .01 0zM12 2.500v15.400M4.300 10.200h15.400M6.600 4.800l10.800 10.800M17.400 4.800L6.600 15.600M12 10.200L7.500 22M12 10.200L16.500 22', 1.5, '#c2407e'],
  carsi: ['M4 8h16l1 13.500H3z', 'M8 9.500V6.500a4 4 0 0 1 8 0v3', 2, '#c2407e'],
  tarih: ['M12 2l10 5.800V10H2V7.800zM4 11.500h3v6.500H4zM10.500 11.500h3v6.500h-3zM17 11.500h3v6.500h-3zM2 19.500h20V22H2z', '', 0, '#8a6a3b'],
  saat: ['M12 .8l3.200 4.700V8H16v10h1.800v4H6.200v-4H8V8h.8V5.500zM12 9.200a2.700 2.700 0 1 0 .01 0z', 'M12 10.500v1.600h1.100', 1, '#8a6a3b'],
  liman: ['', 'M12 2.700a2.200 2.200 0 1 0 .01 0zM12 7.200V21M7.500 10.500h9M3.500 13.500Q4.500 21 12 21t8.500-7.500', 2.3, '#35607a'],
  semt: ['M12 2.500L1.500 12H5v9.500h5v-6h4v6h5V12h3.500z', '', 0, '#5a6874'],
  meydan: ['M6 2.500l13 4.200-11 4.800V20h3v2H3v-2h3z', '', 0, '#5a6874'],
  fabrika: ['M2.500 21.500V10l6 4.200V10l6 4.200V2.500h4.200l1 19z', '', 0, '#6b5d48'],
  sofor: ['M12 9.700a2.300 2.300 0 1 0 .01 0z', 'M12 3.200a8.800 8.800 0 1 0 .01 0zM3.600 10.500L9.800 11.600M20.400 10.500L14.200 11.600M12 14.300V20.500', 2.9, '#f5b700', '#14171a'],
  yolcu: ['M12 2.500a4.300 4.300 0 1 0 .01 0zM3.500 21.500q0-9 8.500-9t8.500 9z', '', 0, '#1f9d55'],
  hedef: ['M5 2h2.500v20H5zM8.500 3h3.700v3.200H8.500zM15.900 3h3.600v3.200h-3.600zM12.200 6.200h3.700v3.200h-3.700zM8.500 9.400h3.700v3.200H8.500zM15.900 9.400h3.600v3.200h-3.600z', '', 0, '#ffffff', '#14171a']
};
const AD = { benzin: 'Benzinlik', taksi: 'Taksi durağı', metro: 'Metro', galeri: 'Araba galerisi', oto: 'Otoshop', dolmus: 'Dolmuş durağı', otobus: 'Otogar', vapur: 'İskele', tren: 'Gar', hastane: 'Hastane', okul: 'Okul', stad: 'Stadyum', park: 'Park', luna: 'Lunapark', carsi: 'Çarşı', tarih: 'Tarihi yer', saat: 'Saat Kulesi', liman: 'Liman', semt: 'Semt', meydan: 'Meydan', fabrika: 'Fabrika, depo', sofor: 'Senin şoförün', yolcu: 'Bekleyen yolcu', hedef: 'Gidilecek yer' };
// yerlerin türü
const TUR = { saat: 'saat', konakisk: 'vapur', kemer: 'carsi', asansor: 'tarih', basmane: 'tren', pasaport: 'vapur', cumhur: 'meydan', kultur: 'park', luna: 'luna', alsisk: 'vapur', gar: 'tren', stad: 'stad', otogar: 'otobus', liman: 'liman', hastane: 'hastane', yurt: 'okul', lise: 'okul', goztepe: 'vapur', susuz: 'park', guzelpark: 'park', sahilstad: 'stad', uckuyular: 'meydan', uckisk: 'vapur', pazar: 'carsi', gundogdu: 'meydan', agora: 'tarih', fuar: 'park', kopru: 'tarih', yolculim: 'vapur', konteyner: 'liman', rihtim: 'liman', bozyel: 'fabrika', jant: 'fabrika', okul: 'okul', metro: 'metro', carsi: 'carsi', banka: 'tarih', depo: 'fabrika', kargo: 'fabrika', dogu: 'fabrika' };
const yol = {}, al = t => yol[t] ??= { d: new Path2D(C[t][0]), c: new Path2D(C[t][1]) };
G.simgeTur = id => TUR[id] || 'semt'; G.simgeAd = t => AD[t];
// yalnız çizim: o = 24 birimlik kutunun büyütmesi
G.simgeCiz = (k, t, x, y, o, renk) => { const y_ = al(t); k.save(); k.translate(x - 12 * o, y - 12 * o); k.scale(o, o); k.fillStyle = k.strokeStyle = renk; k.fill(y_.d, 'evenodd'); if (C[t][1]) { k.lineWidth = C[t][2]; k.lineCap = k.lineJoin = 'round'; k.stroke(y_.c); } k.restore(); };
// harita işareti: koyu kenarlı, parlak renkli şekil. Koyu renkler kuş bakışı resmin üstünde okunsun diye açılır
const PAR = { benzin: '#ff5b47', taksi: '#ffc60a', metro: '#c98bff', galeri: '#55b2ff', oto: '#ff8b36', dolmus: '#2fd6bd', otobus: '#8f9dff', vapur: '#5cc8ff', tren: '#8f9dff', hastane: '#ff5a5a', okul: '#f0b070', stad: '#5fdc86', park: '#6fdc6f', luna: '#ff7fbd', carsi: '#ff7fbd', tarih: '#e6c27a', saat: '#e6c27a', liman: '#8ccbe6', semt: '#dfe5ea', meydan: '#dfe5ea', fabrika: '#d9c49b', sofor: '#ffc60a', yolcu: '#4fe08a', hedef: '#c77dff' };
G.simge = (k, t, x, y, r, zemin) => { const o = r * .084, y_ = al(t); k.save(); k.translate(x - 12 * o, y - 12 * o); k.scale(o, o); k.lineJoin = k.lineCap = 'round'; k.strokeStyle = k.fillStyle = 'rgba(8,11,15,.92)'; k.lineWidth = 5.6; k.stroke(y_.d); k.fill(y_.d); if (C[t][1]) { k.lineWidth = C[t][2] + 5.6; k.stroke(y_.c); } k.restore(); G.simgeCiz(k, t, x, y, o, zemin || PAR[t]); };
const res = {}; G.simgeResim = (t, zemin, renk) => res[t + zemin + renk] ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; G.simge(c.getContext('2d'), t, 32, 32, 25, zemin, renk); return c.toDataURL(); })();
}
