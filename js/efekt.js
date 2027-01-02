// Işık ve hava efektleri: sis, parlama, güneş ışını, parçacıklar, lamba hüzmesi. Hepsi telefon için hafif yöntemlerle yapılır.
{
const T = THREE;
// ---- sis: uzaklık sisi + yere yakın pus, güneşe bakınca ısınır. Bütün malzemeler aynı değerleri paylaşır
const SIS = G.sis = { yon: { x: 0, y: 1, z: 0 }, renk: { x: 1, y: .8, z: .55 }, pus: { x: 0, y: .25, z: 0 } }; // pus: [yoğunluk, 1/yükseklik, güneş payı]
for (const l of [T.UniformsLib.fog, ...['basic', 'lambert', 'phong', 'standard', 'physical', 'points', 'sprite'].map(k => T.ShaderLib[k]?.uniforms)]) if (l) { l.uSisY = { value: SIS.yon }; l.uSisR = { value: SIS.renk }; l.uSisP = { value: SIS.pus }; }
T.ShaderChunk.fog_pars_vertex = '#ifdef USE_FOG\nvarying vec3 vSis;\n#endif';
T.ShaderChunk.fog_vertex = '#ifdef USE_FOG\nvSis=mvPosition.xyz*mat3(viewMatrix);\n#endif';
T.ShaderChunk.fog_pars_fragment = '#ifdef USE_FOG\nuniform vec3 fogColor,uSisY,uSisR,uSisP;uniform float fogDensity;varying vec3 vSis;\n#endif';
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
{float su=length(vSis);vec3 sd=vSis/su;float sf=su*fogDensity;sf=sf*sf;float sk=sd.y*su*uSisP.y;sf+=uSisP.x*su*exp(-max(cameraPosition.y,0.)*uSisP.y)*(abs(sk)<.01?1.:(1.-exp(-clamp(sk,-8.,30.)))/sk);
float sg=max(dot(sd,uSisY),0.);sg*=sg;sg*=sg;gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(fogColor,uSisR,sg*uSisP.z),1.-exp(-sf));}
#endif`;

G.efektKur = () => {
const D = G.D, S = D.S, rend = D.rend, PI = Math.PI, E = G.Ef = {}, kis = (v, a, b) => Math.max(a, Math.min(b, v)), yum = (a, b, v) => { v = kis((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }, rnd = (a, b) => a + Math.random() * (b - a);

// ---- parlama ve güneş ışını: ekranın 1/16'sı boyutunda hesaplanır
const kare = new T.PlaneGeometry(2, 2), kam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), sah = new T.Scene(), ag = new T.Mesh(kare); ag.frustumCulled = false; sah.add(ag);
const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}', mal = (u, f) => new T.ShaderMaterial({ uniforms: u, vertexShader: VS, fragmentShader: 'varying vec2 vU;' + f, depthTest: false, depthWrite: false, toneMapped: false });
const uA = { uK: { value: null }, uP: { value: new T.Vector2() }, uE: { value: .8 } }, uB = { uK: { value: null }, uP: { value: new T.Vector2() } }, uC = { uK: { value: null }, uH: { value: null }, uP: { value: new T.Vector2() }, uG: { value: new T.Vector3() }, uR: { value: new T.Vector3(1, .8, .5) }, uO: { value: 2 } };
// 1) küçült, yalnız parlak yerler kalsın (alfa: gökyüzü aydınlığı)
const m1 = mal(uA, 'uniform sampler2D uK;uniform vec2 uP;uniform float uE;void main(){vec3 c=(texture2D(uK,vU+uP).rgb+texture2D(uK,vU-uP).rgb+texture2D(uK,vU+vec2(uP.x,-uP.y)).rgb+texture2D(uK,vU+vec2(-uP.x,uP.y)).rgb)*.25;float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(c*smoothstep(uE,uE+.22,l),smoothstep(.62,.98,dot(c,vec3(.4,.45,.15))));}');
// 2) yatay bulanıklık
const G9 = (y, t) => `vec3 c=texture2D(${t},vU).rgb*.2;for(int i=1;i<5;i++){float a=float(i)*1.6,w=i==1?.165:i==2?.12:i==3?.075:.04;c+=(texture2D(${t},vU+${y}*a).rgb+texture2D(${t},vU-${y}*a).rgb)*w;}`;
const m2 = mal(uB, `uniform sampler2D uK;uniform vec2 uP;void main(){${G9('vec2(uP.x,0.)', 'uK')}gl_FragColor=vec4(c,1.);}`);
// 3) dikey bulanıklık + güneşten yayılan ışın
const m3 = mal(uC, `uniform sampler2D uK,uH;uniform vec2 uP;uniform vec3 uG,uR;uniform float uO;void main(){${G9('vec2(0.,uP.y)', 'uH')}
if(uG.z>.01){vec2 d=(uG.xy-vU);float j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),t=0.;vec2 a=d*.9/12.;for(int i=0;i<12;i++){vec2 p=vU+a*(float(i)+j);if(p.x<0.||p.x>1.||p.y<0.||p.y>1.)continue;vec2 q=(p-uG.xy)*vec2(uO,1.);t+=texture2D(uK,p).a*exp(-dot(q,q)*7.);}c+=uR*(t/12.)*uG.z*exp(-length(d*vec2(uO,1.))*1.3);}
gl_FragColor=vec4(c,1.);}`);
const hd = () => new T.WebGLRenderTarget(4, 4, { depthBuffer: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false }), t1 = hd(), t2 = hd(), t3 = hd(); let bw = 0, bh = 0; const gv = new T.Vector3(), gy = new T.Vector3();
const gec = (m, h) => { ag.material = m; rend.setRenderTarget(h); rend.render(sah, kam); };
// doku: ekranın kopyası. Sonuç: eklenecek ışık dokusu
E.parlama = (doku, w, h, cam) => {
  if (bw !== w || bh !== h) { bw = w; bh = h; const a = Math.max(8, w >> 2), b = Math.max(8, h >> 2); t1.setSize(a, b); t2.setSize(a >> 1, b >> 1); t3.setSize(a >> 1, b >> 1); uA.uP.value.set(1 / w, 1 / h); uB.uP.value.set(1.3 / a, 1.3 / b); uC.uP.value.set(2 / a, 2 / b); uC.uO.value = w / h; }
  const g = G.gece, y = D.gok.uGun.value; let guc = 0; if (cam && g < .7 && !G.yur?.oda) { cam.getWorldDirection(gy); if (gy.dot(y) > .1) { gv.copy(y).multiplyScalar(300).add(cam.goz()).project(cam); const k = Math.max(Math.abs(gv.x), Math.abs(gv.y)); guc = yum(2, .9, k) * (.35 + E.altin * .75) * (1 - g); uC.uG.value.set(gv.x * .5 + .5, gv.y * .5 + .5, guc); } } if (!guc) uC.uG.value.z = 0;
  const r = D.gunes.color; uC.uR.value.set(Math.min(1, r.r), Math.sqrt(r.g), Math.sqrt(r.b) * .8); uA.uE.value = .86 - g * .16 - E.altin * .06;
  const oto = rend.autoClear; rend.autoClear = false; uA.uK.value = doku; gec(m1, t1); uB.uK.value = t1.texture; gec(m2, t2); uC.uH.value = t2.texture; uC.uK.value = t1.texture; gec(m3, t3); rend.setRenderTarget(null); rend.autoClear = oto; return t3.texture; };
// ---- canlı dip gölgesi: ekranın derinliği okunur, birbirine yakın yüzeylerin dibi koyulaşır. Yarı çözünürlükte 8 örnek
// Derinlik ekrandan kopyalanır (sahne ikinci kez çizilmez). Telefon buna izin vermezse yalnız bu efekt kapanır
let dR = null, dBic = -1; const dBicim = [[T.UnsignedInt248Type, T.DepthStencilFormat], [T.UnsignedIntType, T.DepthFormat], [T.UnsignedShortType, T.DepthFormat]], gl = rend.getContext(), aR0 = hd(); let aw = 0, ah = 0;
const dKur = (w, h, k) => { const t = new T.DepthTexture(w, h, dBicim[k][0]); t.format = dBicim[k][1]; t.minFilter = t.magFilter = T.NearestFilter; const r = new T.WebGLRenderTarget(w, h, { depthTexture: t, stencilBuffer: k === 0, generateMipmaps: false }); rend.initRenderTarget(r); return r; };
const dAl = r => { const s = rend.state, w = r.width, h = r.height; rend.setRenderTarget(null); s.bindFramebuffer(gl.DRAW_FRAMEBUFFER, rend.properties.get(r).__webglFramebuffer); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, null); s.disable(gl.SCISSOR_TEST); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST); s.bindFramebuffer(gl.FRAMEBUFFER, null); gl.bindFramebuffer(gl.FRAMEBUFFER, null); };
const dSil = () => { if (dR) { dR.depthTexture.dispose(); dR.dispose(); dR = null; } };
E.derin = (w, h) => { if (dBic === 9) return null; if (!dR || dR.width !== w || dR.height !== h) { dSil(); if (dBic < 0) { for (let k = 0; k < 3; k++) { for (let i = 0; i < 8 && gl.getError(); i++); try { dR = dKur(w, h, k); dAl(dR); if (!gl.getError()) { dBic = k; break; } } catch (e) { } dSil(); } if (dBic < 0) { dBic = 9; rend.setRenderTarget(null); return null; } return dR.depthTexture; } dR = dKur(w, h, dBic); } dAl(dR); return dR.depthTexture; };
E.derinBilgi = () => dBic;
const uD = { uD: { value: null }, uZ: { value: new T.Vector2(.4, 900) }, uF: { value: new T.Vector2(1, 1) }, uP: { value: new T.Vector2() }, uI: { value: 0 } };
const m4 = mal(uD, `uniform sampler2D uD;uniform vec2 uZ,uF,uP;uniform float uI;
float dz(float d){return uZ.x*uZ.y/(uZ.y-d*(uZ.y-uZ.x));}vec3 yr(vec2 p){float z=dz(texture2D(uD,p).r);return vec3((p*2.-1.)*uF*z,-z);}
void main(){float d=texture2D(uD,vU).r;float z=dz(d);if(z>58.||(uI>.5&&d<.5)){gl_FragColor=vec4(1.,1.,1.,1.);return;}
vec3 P=vec3((vU*2.-1.)*uF*z,-z),a=yr(vU+vec2(uP.x,0.))-P,b=P-yr(vU-vec2(uP.x,0.)),c=yr(vU+vec2(0.,uP.y))-P,e=P-yr(vU-vec2(0.,uP.y));vec3 N=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(e.z)?c:e));
float R=.55+z*.02,j=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),o=0.;vec2 rs=min(vec2(R)/(uF*z*2.),vec2(.10,.16));
for(int i=0;i<8;i++){float t=(float(i)+.3+j*.7)/8.,g=float(i)*2.399+j*6.283;vec3 v=yr(vU+vec2(cos(g),sin(g))*rs*t)-P;float vv=dot(v,v);o+=max(dot(v,N)-.015-z*.0022,0.)/(sqrt(vv)+.06)*max(0.,1.-vv/(R*R*1.6));}
gl_FragColor=vec4(mix(clamp(1.-o*.34,.35,1.),1.,smoothstep(30.,56.,z)),min(z/60.,1.),0.,1.);}`);
E.dip = (dt, w, h, cam, ic) => { if (aw !== w || ah !== h) { aw = w; ah = h; aR0.setSize(Math.max(8, w >> 1), Math.max(8, h >> 1)); uD.uP.value.set(1 / w, 1 / h); } const p = cam.projectionMatrix.elements; uD.uF.value.set(1 / p[0], 1 / p[5]); uD.uZ.value.set(cam.near, cam.far); uD.uI.value = ic ? 1 : 0; uD.uD.value = dt; const oto = rend.autoClear; rend.autoClear = false; gec(m4, aR0); rend.setRenderTarget(null); rend.autoClear = oto; return aR0.texture; };
E.guc = () => .30 + G.gece * .55 + E.altin * .14;

// ---- hava: sabah pusu, altın saat
E.altin = 0; const ton = new T.Color();
E.hava = () => { const h = (((G.film ? G.film.saat : G.S.sa) ?? 12) % 24 + 24) % 24, g = G.gece, a = E.altin = D.altin || 0, y = D.gok.uGun.value; SIS.yon.x = y.x; SIS.yon.y = y.y; SIS.yon.z = y.z;
  SIS.pus.x = .0007 + .0052 * yum(4.5, 6.6, h) * yum(10, 7.4, h) + .0020 * a + .0016 * g; SIS.pus.y = .20; SIS.pus.z = (.22 + .62 * a) * (1 - g); const r = D.gunes.color, m = Math.max(r.r, r.g, r.b, .01); ton.setRGB(r.r / m, r.g / m, r.b / m).convertLinearToSRGB(); SIS.renk.x = Math.min(1, ton.r); SIS.renk.y = Math.min(1, ton.g * .97); SIS.renk.z = ton.b * .92; };

// ---- parçacık havuzu: 260 damla bir kez ayrılır, ömrü biten yenisi için geri kullanılır. Hepsi tek çizim
const N = 260, P = new Float32Array(N * 3), R = new Float32Array(N * 4), B = new Float32Array(N * 3), HZ = new Float32Array(N * 3), OM = new Float32Array(N), OT = new Float32Array(N), TP = new Uint8Array(N), BY = new Float32Array(N * 2), AL = new Float32Array(N); let sira = 0, canli = 0;
const geo = new T.BufferGeometry(), aP = new T.BufferAttribute(P, 3).setUsage(T.DynamicDrawUsage), aR = new T.BufferAttribute(R, 4).setUsage(T.DynamicDrawUsage), aB = new T.BufferAttribute(B, 3).setUsage(T.DynamicDrawUsage); geo.setAttribute('position', aP); geo.setAttribute('aR', aR); geo.setAttribute('aB', aB);
const pU = { uH: { value: 400 }, uB: { value: G.D.V?.bulut || G.V.d.bulut } };
const par = new T.Points(geo, new T.ShaderMaterial({ uniforms: pU, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, toneMapped: false, vertexShader: 'attribute vec4 aR;attribute vec3 aB;uniform float uH;varying vec4 vR;varying vec2 vB;void main(){vR=aR;vB=aB.yz;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(aB.x*uH*projectionMatrix[1][1]/max(-m.z,.1),420.);if(aB.x<=0.)gl_Position=vec4(2.,2.,2.,1.);}',
  // tür 0 duman, 1 kıvılcım, 2 yaprak
  fragmentShader: 'uniform sampler2D uB;varying vec4 vR;varying vec2 vB;void main(){vec2 p=gl_PointCoord*2.-1.;float c=cos(vB.y),s=sin(vB.y);p=mat2(c,s,-s,c)*p;float a;if(vB.x<.5){float d=dot(p,p);if(d>1.)discard;float n=texture2D(uB,p*.21+vB.y*.13).r;a=(1.-d)*(1.-d)*smoothstep(.12,.75,n+.35*(1.-d));}else if(vB.x<1.5){a=smoothstep(1.,.0,length(p*vec2(1.,3.4)));}else{p.x*=1.+abs(sin(vB.y*2.7))*2.5;a=step(abs(p.x),.62*(1.-p.y*p.y))*step(abs(p.y),.95);}a*=vR.a;gl_FragColor=vec4(vR.rgb*a,vB.x>.5&&vB.x<1.5?0.:a);}' }));
par.frustumCulled = false; par.renderOrder = 6; S.add(par);
const isik = new T.Color(), at = (tp, x, y, z, vx, vy, vz, omur, by, buyu, r, g, b, al) => { const i = sira; sira = (sira + 1) % N; if (OM[i] <= 0) canli++; TP[i] = tp; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; HZ[i * 3] = vx; HZ[i * 3 + 1] = vy; HZ[i * 3 + 2] = vz; OM[i] = OT[i] = omur; BY[i * 2] = by; BY[i * 2 + 1] = buyu; R[i * 4] = r; R[i * 4 + 1] = g; R[i * 4 + 2] = b; AL[i] = al; B[i * 3 + 1] = tp; B[i * 3 + 2] = Math.random() * 6.3; };
const duman = (x, y, z, vx, vy, vz, omur, by, buyu, t, al) => at(0, x, y, z, vx, vy, vz, omur, by, buyu, isik.r * t, isik.g * t, isik.b * t, al);
const parYur = dt => { let n = 0; for (let i = 0; i < N; i++) { if (OM[i] <= 0) continue; OM[i] -= dt; const k = i * 3; if (OM[i] <= 0) { B[k] = 0; continue; } n++; const u = 1 - OM[i] / OT[i], tp = TP[i]; if (tp === 0) { const s = Math.exp(-dt * 1.8); HZ[k] *= s; HZ[k + 2] *= s; HZ[k + 1] += (.32 - HZ[k + 1]) * dt; HZ[k] += .25 * dt; } else if (tp === 1) { HZ[k + 1] -= 9.8 * dt; if (P[k + 1] < .06 && HZ[k + 1] < 0) HZ[k + 1] *= -.35; } else { const f = B[k + 2]; HZ[k] = Math.sin(G.t * 1.7 + f) * .7 + .4; HZ[k + 2] = Math.cos(G.t * 1.3 + f * 2) * .6; HZ[k + 1] = P[k + 1] < .2 ? 0 : -.75 + Math.sin(G.t * 3 + f) * .3; if (P[k + 1] < .2) HZ[k] = HZ[k + 2] = 0; }
    P[k] += HZ[k] * dt; P[k + 1] += HZ[k + 1] * dt; P[k + 2] += HZ[k + 2] * dt; B[k] = BY[i * 2] + BY[i * 2 + 1] * Math.sqrt(u); if (tp !== 1 && !(tp === 2 && P[k + 1] < .2)) B[k + 2] += dt * (tp === 2 ? 2.4 : .25); R[i * 4 + 3] = AL[i] * (tp === 1 ? 1 - u : Math.min(1, u * 9) * (1 - u) ** (tp === 2 ? .3 : 1.3)); }
  canli = n; par.visible = n > 0; if (n) aP.needsUpdate = aR.needsUpdate = aB.needsUpdate = true; };
E.parSay = () => canli;
// parçacıklar kıvrık dünyada yaşar
const K = G.buk, yer = (o, h) => ({ x: K.x(o.x, o.z), z: K.z(o.x, o.z), y: K.y(o.x, o.z), h: h - K.aci(o.z), v: o.v, m: o.m });
// çarpma: kıvılcım ve toz
E.carp = g => { const O = yer(G.O, G.O.h), s = Math.sin(O.h), c = Math.cos(O.h), b = O.m.boy; for (let i = 0; i < Math.min(26, 6 + g * 1.6); i++) at(1, O.x + s * b + rnd(-.6, .6), O.y + rnd(.4, .9), O.z + c * b + rnd(-.6, .6), rnd(-3, 3) - s * 2, rnd(1, 4.5), rnd(-3, 3) - c * 2, rnd(.3, .8), rnd(.12, .24), 0, 1.3, rnd(.8, 1.1), .35, 1); for (let i = 0; i < 6; i++) duman(O.x + s * b + rnd(-.8, .8), O.y + .3, O.z + c * b + rnd(-.8, .8), rnd(-1, 1), .4, rnd(-1, 1), rnd(.7, 1.3), .5, 1.7, .7, .5); };
let eg = 0, lt = 0, ys = 0, yt = 0, eV = 0, eH = 0; E.lastik = 0; E.toz = 0;
const uret = (dt, yk) => { const O = G.O, m = O.m, u = D.H.O.uGok.value, gi = D.gunes.intensity * .11 * (1 - G.gece * .8), gc = D.gunes.color, sinir = G.ic.sev(); { const f = (a, b) => Math.sqrt(kis(a * .6 + b * gi, 0, .85)); isik.setRGB(f(u.r, gc.r), f(u.g, gc.g), f(u.b, gc.b)); } if (!m || sinir < 1) return;
  const Q = yer(O, O.h), s = Math.sin(Q.h), c = Math.cos(Q.h), v = Math.abs(O.v), ivme = (O.v - eV) / Math.max(dt, .008), dh = G.ic.acı(Q.h - eH) / Math.max(dt, .008); eV = O.v; eH = Q.h; const yan = Math.abs(dh * O.v); // yanal ivme
  const fren = G.tus.fren && O.v > 7 && ivme < -9, kay = yan > 11.5 && v > 7, sur = !G.yur && !G.film; E.lastik += ((sur && (fren || kay) ? kis(Math.max(-ivme / 26, (yan - 9) / 10), .3, 1) : 0) - E.lastik) * Math.min(1, dt * 12); const y = yk(O.x, O.z) > .1; E.toz += ((sur && y ? kis(v / 9, 0, 1) : 0) - E.toz) * Math.min(1, dt * 8);
  const teker = (e, f) => [Q.x - s * m.boy * .58 + c * m.en * .8 * e, Q.z - c * m.boy * .58 - s * m.en * .8 * e];
  if (E.lastik > .22 && (lt -= dt) < 0) { lt = .035; for (const e of [1, -1]) { const [x, z] = teker(e); duman(x, Q.y + .18, z, O.v * s * .25 + rnd(-.4, .4), .35, O.v * c * .25 + rnd(-.4, .4), rnd(.7, 1.3), .4, 2.1, 1, .62 * E.lastik); } } else if (y && v > 4 && (lt -= dt) < 0) { lt = .09; const [x, z] = teker(Math.random() < .5 ? 1 : -1); at(0, x, Q.y + .28, z, O.v * s * .2 + rnd(-.3, .3), .25, O.v * c * .2 + rnd(-.3, .3), rnd(.6, 1), .3, 1.3, isik.r * .82, isik.g * .74, isik.b * .6, .42); }
  // egzoz: yakındaki arabalar, elektrikli olanda yok
  if ((eg -= dt) < 0) { eg = .11; const eks = (gx, gz, gh, m, gaz) => { const x = K.x(gx, gz), z = K.z(gx, gz), h = gh - K.aci(gz), s = Math.sin(h), c = Math.cos(h); duman(x - s * (m.boy + .05) + c * m.en * .5, K.y(gx, gz) + .36, z - c * (m.boy + .05) - s * m.en * .5, -s * .9 + rnd(-.1, .1), .1, -c * .9 + rnd(-.1, .1), rnd(.7, 1.2), .13, .75, .8, gaz ? .34 : .18); }; if (sur && O.arac !== 'imbat' && G.S.kam !== 3 && v < 12) eks(O.x, O.z, O.h, m, G.tus.gaz); let n = 0; for (const t of G.trafik) if (t.s && t.m.visible && t.v < 9 && n < 4 && Math.hypot(t.x - D.cam.position.x, t.z - D.cam.position.z) < 30 && Math.random() < .6) { n++; eks(t.x, t.z, t.gh || t.h, t.m, t.v > .5); } }
  // ağaçtan dökülen yaprak
  if ((yt -= dt) < 0) { yt = rnd(.3, .9); const k = D.cam.goz(), L = D.agaclar; for (let q = 0; q < 14 && L; q++) { const a = L[ys = (ys + 1 + (Math.random() * 40 | 0)) % L.length]; if (a[0] === 'palmiye' || a[0] === 'cam' || Math.abs(a[1] - k.x) > 26 || Math.abs(a[3] - k.z) > 26) continue; at(2, a[1] + rnd(-1.6, 1.6), a[2] + a[4] * rnd(.55, .8), a[3] + rnd(-1.6, 1.6), 0, -.5, 0, rnd(6, 10), rnd(.07, .12), 0, isik.r * .42, isik.g * .36, isik.b * .10, 1); break; } } };

// ---- gece sokak lambası hüzmesi: en yakın 10 lamba, tek çizim
const LN = 10, lamG = new T.CylinderGeometry(.22, 2.7, 6.9, 14, 1, true).translate(0, 3.5, 0), lamU = { uG: { value: 0 } }, lam = new T.InstancedMesh(lamG, new T.ShaderMaterial({ uniforms: lamU, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending, vertexShader: 'varying float vT;varying vec3 vN,vE;void main(){vT=clamp(position.y/6.95,0.,1.);vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);vN=normalize(vec3(normal.x,0.,normal.z));vE=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}', fragmentShader: 'uniform float uG;varying float vT;varying vec3 vN,vE;void main(){vec2 e=normalize(vE.xz);float a=pow(abs(dot(normalize(vN).xz,e)),1.8)*pow(vT,1.6)*smoothstep(1.02,.94,vT)*smoothstep(1.,6.,length(vE))*uG;gl_FragColor=vec4(vec3(1.,.76,.46)*a,1.);}' }), LN); lam.frustumCulled = false; lam.renderOrder = 4; S.add(lam); const lm4 = new T.Matrix4(); let lx = 1e9, lz = 1e9;
const lambaYur = () => { const g = G.gece; lam.visible = g > .3 && G.ic.sev() > 0; if (!lam.visible) return; lamU.uG.value = (g - .3) * .30; const k = D.cam.goz(); if (Math.hypot(k.x - lx, k.z - lz) < 5) return; lx = k.x; lz = k.z; const L = D.lambalar.filter(a => a[2] === 1).map(a => [Math.hypot(a[0] - lx, a[1] - lz), a]).filter(a => a[0] < 90).sort((a, b) => a[0] - b[0]); lam.count = Math.min(LN, L.length); for (let i = 0; i < lam.count; i++) lam.setMatrixAt(i, lm4.setPosition(L[i][1][0], .3 + L[i][1][3], L[i][1][1])); lam.instanceMatrix.needsUpdate = true; };

E.adim = (dt, yk) => { if (!G.dur || G.film) { uret(dt, yk); parYur(dt); } };
E.kare = () => { E.hava(); lambaYur(); pU.uH.value = rend.domElement.height * .5; };
E.isit = () => { const L = [m1, m2, m3, m4]; for (const m of L) { ag.material = m; rend.setRenderTarget(t1); rend.render(sah, kam); } rend.setRenderTarget(null); };
};

// ---- sentez sesler: deniz, cırcır böceği, lastik, kaldırım. Hiçbiri kayıt değil, hepsi o an hesaplanır
G.sesKat = (c, ana, gur) => { const K = {}, yap = (tip, f, q) => { const l = c.createBiquadFilter(), g = c.createGain(); l.type = tip; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; l.connect(g).connect(ana); return [l, g]; };
  { const [l, g] = yap('lowpass', 700, .4); gur().connect(l); K.deniz = g; K.denizF = l; } // dalga
  { const [l, g] = yap('bandpass', 1150, 7), [l2, g2] = yap('bandpass', 1720, 9); const a = c.createOscillator(), b = c.createOscillator(), n = c.createGain(); a.type = b.type = 'sawtooth'; a.frequency.value = 571; b.frequency.value = 604; n.gain.value = 120; gur().connect(n); n.connect(a.frequency); n.connect(b.frequency); a.connect(l); b.connect(l); a.connect(l2); b.connect(l2); a.start(); b.start(); K.las = g; K.las2 = g2; K.lasO = [a, b]; } // lastik
  { const [l, g] = yap('lowpass', 130, 1.1); gur().connect(l); K.kal = g; } // kaldırım taşı
  { const o = c.createOscillator(), a = c.createGain(), d = c.createOscillator(), dg = c.createGain(), g = c.createGain(); o.frequency.value = 4300; d.type = 'square'; d.frequency.value = 17; dg.gain.value = .5; a.gain.value = .5; d.connect(dg).connect(a.gain); o.connect(a).connect(g).connect(ana); g.gain.value = 0; o.start(); d.start(); K.cir = g; }
  G.sesKatYur = () => { const t = c.currentTime, k = G.D.cam.position, S = G.S.ses && G.basladi && !G.dur && !G.film && !G.yur?.oda, ic = G.S.kam === 3 && !G.yur ? .5 : 1, E = G.Ef, h = (n, v, s = .15) => n.gain.setTargetAtTime(S ? v : 0, t, s), kiyi = G.pinar ? 0 : Math.max(0, 1 - Math.max(0, k.x + 20) / 55), dal = .55 + .45 * Math.sin(G.t * .62) * Math.sin(G.t * .23 + 1);
    h(K.deniz, kiyi * kiyi * dal * .16 * ic, .4); K.denizF.frequency.setTargetAtTime(380 + dal * 620, t, .4); h(K.las, E.lastik > .25 ? E.lastik * .10 * ic : 0, .04); h(K.las2, E.lastik > .25 ? E.lastik * .05 * ic : 0, .04); K.lasO[0].frequency.setTargetAtTime(520 + E.lastik * 90, t, .08); h(K.kal, E.toz * .5 * (.6 + .4 * Math.sin(G.t * Math.abs(G.O.v) * 3.4)), .03);
    const gc = Math.max(0, G.gece - .55) / .45; h(K.cir, gc * .010 * ic * (Math.sin(G.t * 1.9) > -.2 ? 1 : .05) * (Math.sin(G.t * .31) > -.5 ? 1 : 0), .05); }; };
}
