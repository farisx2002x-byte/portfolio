// «المدينة الحيّة»: مجسّم تخيلي لمدينة ساحلية تنبني مع التمرير بمراحل العمل نفسها:
// رفع ميداني (سحابة نقاط) ← تحليل ملاءمة ← تخطيط المحور والمحطات ← البناء حول المحطات (TOD).
// يُجمَّع إلى assets/vendor/city.js عبر scripts/city/build.mjs
import {
  WebGLRenderer, Scene, PerspectiveCamera, Color, Fog, HemisphereLight, DirectionalLight, InstancedMesh, BoxGeometry, SphereGeometry,
  MeshLambertMaterial, MeshBasicMaterial, Mesh, Shape, ExtrudeGeometry, PlaneGeometry, ShaderMaterial, BufferGeometry, BufferAttribute,
  Points, Group, CylinderGeometry, ConeGeometry, RingGeometry, DynamicDrawUsage, InstancedBufferAttribute, PCFSoftShadowMap, Vector3, DoubleSide,
} from "three";

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
const rng = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

const DAY = { sky: "#EDF3F1", land: "#CFD8CF", block: "#EEF1E9", bld: "#FFFFFF", sea: "#5DB9BD", sea2: "#A5DAD6", tree: "#5DA37F", line: "#E3A81F", hemi: 1.5, sun: 2.9, sunC: "#FFF0D6", hemiG: "#C2C4B0" };
const NIGHT = { sky: "#04222A", land: "#0A333C", block: "#0E3E47", bld: "#1B5560", sea: "#032A35", sea2: "#0B4650", tree: "#17594F", line: "#F3C64B", hemi: .85, sun: .75, sunC: "#8FC7E8", hemiG: "#02161B" };
const HEAT = ["#3C4F9E", "#2D86A6", "#2BAF8E", "#E2BD3B", "#E9743F"].map((c) => new Color(c));

// ألوان استعمالات الأراضي في المخطط الافتتاحي، وألوان واجهات المباني
const USE = { res: "#F2D77C", com: "#DB6F55", mix: "#EFA765", pub: "#6FA8CF", srv: "#8FCDB6", park: "#7DBB83" };
const FACADE = ["#FFFFFF", "#FFFFFF", "#FFFFFF", "#FAF6EC", "#F7EDDC", "#F1E2CC", "#EBCDB6", "#EAF3F0"].map((c) => new Color(c)), GLASS = ["#BFE0DF", "#A9D3D8", "#D7ECE8"].map((c) => new Color(c));
const coast = (z) => -37 + 4.5 * Math.sin(z * .055 + .4) + 2.2 * Math.sin(z * .14 + 1);
const lineX = (z) => 3 + 9 * Math.sin(z * .034 + .3);
const STZ = [-44, -16, 13, 41];

export function createCity(host, opt = {}) {
  const small = opt.small, canvas = document.createElement("canvas");
  const r = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  host.appendChild(canvas);
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75); r.setPixelRatio(dpr);
  r.shadowMap.enabled = true; r.shadowMap.type = PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
  const scene = new Scene(), cam = new PerspectiveCamera(30, 1, 1, 420);
  const sky = new Color(DAY.sky); scene.background = sky; scene.fog = new Fog(sky, 90, 230);
  const hemi = new HemisphereLight("#FFFFFF", DAY.hemiG, DAY.hemi), sun = new DirectionalLight(DAY.sunC, DAY.sun);
  sun.position.set(-76, 60, 10); sun.castShadow = true; const sc = sun.shadow.camera; sc.left = sc.bottom = -78; sc.right = sc.top = 78; sc.near = 5; sc.far = 220;
  sun.shadow.mapSize.setScalar(small ? 1536 : 2560); sun.shadow.bias = -.0006; sun.shadow.normalBias = .06; sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);
  const U = { night: { value: 0 }, time: { value: 0 }, sky: { value: sky } };
  const R = rng(2026);

  /* ── الأرض والبحر ── */
  const Z0 = -130, Z1 = 130, sh = new Shape(); sh.moveTo(150, -Z0); for (let z = Z0; z <= Z1; z += 2) sh.lineTo(coast(z), -z); sh.lineTo(150, -Z1);
  const landM = new MeshLambertMaterial({ color: DAY.land }), land = new Mesh(new ExtrudeGeometry(sh, { depth: .8, bevelEnabled: false }), landM);
  land.rotation.x = -Math.PI / 2; land.position.y = -.8; land.receiveShadow = true; scene.add(land);
  const seaU = { a: { value: new Color(DAY.sea) }, b: { value: new Color(DAY.sea2) }, time: U.time, sky: U.sky, night: U.night };
  const sea = new Mesh(new PlaneGeometry(260, 320), new ShaderMaterial({ uniforms: seaU,
    vertexShader: "varying vec3 w; varying float d; void main(){ vec4 p=modelMatrix*vec4(position,1.); w=p.xyz; vec4 m=viewMatrix*p; d=-m.z; gl_Position=projectionMatrix*m; }",
    fragmentShader: `uniform vec3 a,b,sky; uniform float time,night; varying vec3 w; varying float d;
      float coast(float z){ return -37.+4.5*sin(z*.055+.4)+2.2*sin(z*.14+1.); }
      void main(){ float s=coast(w.z)-w.x; float sw=sin(w.z*.21+w.x*.1+time*.4)*.5+sin(w.z*.47-time*.3)*.25;
        float k=exp(-s*.085); vec3 c=mix(a,b,clamp(k*.85+sw*.035,0.,1.));
        float ph=s*.42+sw*.55-time*.28; float w1=abs(fract(ph)-.5); float line=1.-smoothstep(.0,.05,w1-.0); line=smoothstep(.455,.5,w1);
        c=mix(c,mix(vec3(1.),vec3(.25,.6,.62),night),line*.62*exp(-s*.11)*(1.-smoothstep(95.,170.,d)));
        c=mix(c,sky,smoothstep(90.,230.,d)); gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>

      }` }));
  sea.rotation.x = -Math.PI / 2; sea.position.set(-130, -.42, 0); scene.add(sea);

  /* ── البلوكات والقطع ── */
  const blocks = [], B = [], trees = [], palms = []; const BX = 9.4, BZ = 7, SX = 1.7, SZ = 1.5;
  const stD = (x, z) => { let m = 1e9; for (const s of STZ) m = Math.min(m, Math.hypot(x - lineX(s), z - s)); return m; };
  const RX = small ? 84 : 104, RZ = small ? 92 : 112;
  const MQ = [-24.5, 2]; let mosque = null; const STX = new Set(), STR = new Set();
  let bz = 0; for (let z = -RZ; z < RZ; z += BZ + (++bz % 4 ? SZ : 3)) { let bx = 0; for (let x = -46; x < RX; x += BX + (++bx % 4 ? SX : 3)) {
    const cx = x + BX / 2, cz = z + BZ / 2; if ((bx + 1) % 4 === 0) STX.add(x + BX + 1.5); if ((bz + 1) % 4 === 0) STR.add(z + BZ + 1.5); if (x < coast(cz) + 3.4) continue;
    const far = Math.hypot(cx * .8, cz) > 64, park = !far && ((bx * 7 + bz * 5) % 13 === 0 || (Math.abs(cx - lineX(cz)) < 14 && (bx + bz * 3) % 11 === 0));
    const sd = stD(cx, cz), sh0 = cx - coast(cz), u0 = R();
    if (!mosque && Math.abs(cx - MQ[0]) < BX * .7 && Math.abs(cz - MQ[1]) < BZ * .7) { mosque = [cx, cz]; blocks.push([cx, cz, BX, BZ, false, "pub"]); for (let i = 0; i < 10; i++) trees.push([x + .7 + (i % 5) * 2, i < 5 ? z + .6 : z + BZ - .6, .42]); continue; }
    blocks.push([cx, cz, BX, BZ, park, park ? "park" : sd < 9 ? "com" : sd < 17 ? "mix" : sh0 < 14 ? "srv" : u0 < .09 ? "pub" : "res"]);
    if (park) { const n = small ? 9 : 16; for (let i = 0; i < n; i++) trees.push([x + .8 + R() * (BX - 1.6), z + .8 + R() * (BZ - 1.6), .45 + R() * .5]); continue; }
    const nx = 3, nz = 2, lw = BX / nx, ld = BZ / nz;
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const px = x + (i + .5) * lw, pz = z + (j + .5) * ld; if (Math.abs(px - lineX(pz)) < 3.1) continue; if (R() < .07) continue;
      const d = stD(px, pz), near = Math.exp(-Math.pow(d / 8.5, 2)), mid = Math.exp(-Math.pow(d / 19, 2)), shore = Math.exp(-Math.pow((px - coast(pz) - 6) / 7, 2));
      let h = .9 + R() * 1.1 + mid * (1.5 + R() * 2.2) + near * (2 + R() * 7.5) + shore * R() * 2.4; if (near > .55 && R() > .72) h += 4 + R() * 5;
      const w = lw * (.66 + R() * .22), dd = ld * (.66 + R() * .2);
      const heat = clamp(near * .75 + mid * .42 + shore * .22 + (R() - .5) * .26, 0, .999);
      const delay = clamp(d / 52, 0, 1) * .62 + R() * .1;
      if (h > 7) { B.push([px, pz, w, dd, h * .7, 0, heat, delay]); B.push([px, pz, w * .66, dd * .66, h * .3, h * .7, heat, delay]); } else B.push([px, pz, w, dd, h, 0, heat, delay]);
    } } }
  for (let z = -90; z < 90; z += small ? 3 : 2.1) palms.push([coast(z) + 1.7 + R() * .5, z, .8 + R() * .35, R() * 6.3]);
  for (let z = -80; z < 80; z += small ? 3.2 : 2.1) { trees.push([lineX(z) - 1.9, z, .34 + R() * .12]); trees.push([lineX(z) + 1.9, z + 1, .34 + R() * .12]); }

  const set = (arr, i, x, y, z, sx, sy, sz) => { const o = i * 16; arr[o] = sx; arr[o + 5] = sy; arr[o + 10] = sz; arr[o + 12] = x; arr[o + 13] = y; arr[o + 14] = z; arr[o + 15] = 1; };
  const box = new BoxGeometry(1, 1, 1); box.translate(0, .5, 0);
  const blkM = new MeshLambertMaterial({ color: "#FFFFFF" }), blk = new InstancedMesh(box, blkM, blocks.length); blk.receiveShadow = true;
  blk.instanceColor = new InstancedBufferAttribute(new Float32Array(blocks.length * 3), 3);
  blocks.forEach((b, i) => set(blk.instanceMatrix.array, i, b[0], 0, b[1], b[2], .16, b[3])); blk.frustumCulled = false; scene.add(blk);

  const bM = new MeshLambertMaterial({ color: "#FFFFFF" });
  bM.onBeforeCompile = (s) => { s.uniforms.uN = U.night;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vNo; varying float vTop;").replace("#include <begin_vertex>", "#include <begin_vertex>\n vec4 wp_=instanceMatrix*vec4(position,1.); vW=wp_.xyz; vNo=normal; vTop=instanceMatrix[1][1];");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 vW; varying vec3 vNo; varying float vTop; uniform float uN; float hsh(vec2 p){ return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
      float side=step(abs(vNo.y),.5); float ao=mix(.74,1.,smoothstep(0.,2.6,vW.y)); diffuseColor.rgb*=mix(1.,ao,side);
      
      float dz=fwidth(vW.y); float fl=smoothstep(.30,.36,abs(fract(vW.y/.62)-.5)); float vis=1.-smoothstep(.12,.34,dz);
      diffuseColor.rgb*=1.-side*(1.-fl)*.13*vis*(1.-uN);`)
      .replace("#include <opaque_fragment>", `
      vec2 uvw=vec2(abs(vNo.x)>.5?vW.z:vW.x, vW.y); vec2 cell=floor(uvw/vec2(.42,.62)); vec2 f=fract(uvw/vec2(.42,.62));
      float on=step(.58,hsh(cell+floor(vW.xz*vec2(.23,.31))*7.)); float win=step(.2,f.x)*step(f.x,.8)*step(.28,f.y)*step(f.y,.78);
      float lod=1.-smoothstep(.2,.55,dz); float lit=side*on*mix(.24,win,lod)*step(.3,vW.y)*smoothstep(.6,1.6,vTop);
      outgoingLight+=lit*uN*mix(vec3(1.,.72,.32),vec3(1.,.9,.66),hsh(cell*1.7))*1.05;
      #include <opaque_fragment>`); };
  const N = B.length, bld = new InstancedMesh(box, bM, N); bld.castShadow = bld.receiveShadow = true; bld.frustumCulled = false;
  bld.instanceMatrix.setUsage(DynamicDrawUsage); bld.instanceColor = new InstancedBufferAttribute(new Float32Array(N * 3), 3); scene.add(bld);
  const tint = []; B.forEach((b, i) => { if (b[5]) { tint.push(tint[i - 1]); return; } const tall = b[4] > 4.6 && R() > .35, c = (tall ? GLASS[Math.floor(R() * GLASS.length)] : FACADE[Math.floor(R() * FACADE.length)]).clone().multiplyScalar(.95 + R() * .07); tint.push([c.r, c.g, c.b]); });

  /* ── أشجار ── */
  const treeM = new MeshLambertMaterial({ color: DAY.tree }), tg = new SphereGeometry(1, 7, 5); tg.translate(0, .9, 0);
  const tr = new InstancedMesh(tg, treeM, trees.length); tr.castShadow = true; tr.frustumCulled = false; tr.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(tr);

  tr.instanceColor = new InstancedBufferAttribute(new Float32Array(trees.length * 3), 3); trees.forEach((_, i) => { const v = .82 + R() * .4; tr.instanceColor.array.set([v * (.92 + R() * .25), v, v * .92], i * 3); });

  /* ── نخيل الكورنيش ── */
  const pv = [], leaf = (a) => { const c = Math.cos(a), q = Math.sin(a), nx = -q * .2, nz = c * .2, m = [c * .62, 2.5, q * .62], e = [c * 1.15, 1.95, q * 1.15]; pv.push(0, 2.3, 0, m[0] + nx, m[1], m[2] + nz, m[0] - nx, m[1], m[2] - nz, m[0] + nx, m[1], m[2] + nz, ...e, m[0] - nx, m[1], m[2] - nz); };
  for (let i = 0; i < 8; i++) leaf(i / 8 * Math.PI * 2); const crownG = new BufferGeometry(); crownG.setAttribute("position", new BufferAttribute(new Float32Array(pv), 3)); crownG.computeVertexNormals();
  const trunkG = new CylinderGeometry(.06, .1, 2.35, 5); trunkG.translate(0, 1.17, 0);
  const palmM = new MeshLambertMaterial({ color: "#4F9670", side: DoubleSide }), trunkM = new MeshLambertMaterial({ color: "#A88763" });
  const pc1 = new InstancedMesh(crownG, palmM, palms.length), pc2 = new InstancedMesh(trunkG, trunkM, palms.length); for (const m of [pc1, pc2]) { m.castShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(DynamicDrawUsage); scene.add(m); }
  const setPalms = (g) => { palms.forEach((p, i) => { const k = p[2] * g, c = Math.cos(p[3]) * k, q = Math.sin(p[3]) * k; for (const m of [pc1, pc2]) { const a = m.instanceMatrix.array, o = i * 16; a.set([c, 0, -q, 0, 0, k, 0, 0, q, 0, c, 0, p[0], .05, p[1], 1], o); } }); pc1.instanceMatrix.needsUpdate = pc2.instanceMatrix.needsUpdate = true; pc1.visible = pc2.visible = g > .01; };

  /* ── مسجد قرب الكورنيش ── */
  const mq = new Group(), white = new MeshLambertMaterial({ color: "#FFFDF6" }), dome = new MeshLambertMaterial({ color: "#2FA08F" }), gold = new MeshLambertMaterial({ color: "#E3B23A" });
  const addM = (g, m, x, y, z) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; mq.add(o); return o; };
  if (mosque) { addM(new BoxGeometry(4.4, 1.7, 4), white, .6, .85, 0); addM(new BoxGeometry(2.6, 1, 3.2), white, -2.6, .5, 0); addM(new CylinderGeometry(1.35, 1.35, .5, 32), white, .6, 1.95, 0); addM(new SphereGeometry(1.35, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), dome, .6, 2.2, 0); addM(new ConeGeometry(.08, .7, 8), gold, .6, 3.85, 0);
    for (const z of [-2.5, 2.5]) { addM(new CylinderGeometry(.26, .34, 5.4, 12), white, -3.4, 2.7, z); addM(new CylinderGeometry(.46, .46, .22, 16), white, -3.4, 4.1, z); addM(new CylinderGeometry(.24, .24, 1.2, 12), white, -3.4, 6, z); addM(new ConeGeometry(.32, 1, 12), dome, -3.4, 7.1, z); }
    mq.position.set(mosque[0], .16, mosque[1]); scene.add(mq); }

  /* ── نافورة البحر ── */
  const FZ = 9, FN = small ? 1300 : 3200, fs = new Float32Array(FN * 3); for (let i = 0; i < FN * 3; i++) fs[i] = R(); const fg = new BufferGeometry(); fg.setAttribute("position", new BufferAttribute(fs, 3));
  const FU = { time: U.time, a: { value: 0 }, px: { value: 2 }, night: U.night };
  const jet = new Points(fg, new ShaderMaterial({ uniforms: FU, transparent: true, depthWrite: false,
    vertexShader: `uniform float time,a,px; varying float o; void main(){ float l=fract(time*.26+position.x); float an=position.y*6.2832; float s=position.z; float top=25.*a*(.78+.22*s);
      float y=top*4.*l*(1.-l); float sp=pow(l,3.2)*(1.5+6.*s)+.1+.35*l; vec3 p=vec3(cos(an)*sp+l*l*l*5.,y,sin(an)*sp-l*l*1.2); vec4 m=modelViewMatrix*vec4(p,1.); o=(1.-smoothstep(.75,1.,l))*a*(.6+.4*(1.-l)); gl_Position=projectionMatrix*m; gl_PointSize=px*(2.1+l*3.2)*(120./-m.z); }`,
    fragmentShader: `uniform float night; varying float o; void main(){ float q=length(gl_PointCoord-.5); if(q>.5) discard; gl_FragColor=vec4(mix(mix(vec3(.45,.78,.86),vec3(1.),.62),vec3(.75,.93,1.),night),o*(1.-smoothstep(.15,.5,q)));
#include <colorspace_fragment>

    }` })); jet.position.set(coast(FZ) - 9, -.3, FZ); jet.frustumCulled = false; jet.renderOrder = 3; scene.add(jet);
  const foam = [2.2, 3.6, 5.4].map((q) => { const m = new Mesh(new RingGeometry(q - .5, q, 60), new MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.set(jet.position.x + .8, -.36, FZ); scene.add(m); return m; });

  /* ── قوارب شراعية ── */
  const sail = (() => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([0, .5, -.1, 0, 3.6, -.1, 0, .5, -1.7, 0, .5, .1, 0, 3, .1, 0, .5, 1.2]), 3)); g.computeVertexNormals(); return g; })();
  const boats = [[-52, 44, 0], [-58, -6, 2], [-50, -30, 4]].map(([x, z, o]) => { const g = new Group(), hull = new Mesh(new BoxGeometry(.75, .45, 2.9), new MeshLambertMaterial({ color: "#B5523A" })); hull.position.y = .15; const sl = new Mesh(sail, new MeshBasicMaterial({ color: "#FFFFFF", side: DoubleSide })); g.add(hull, sl); g.userData = { x, z, o }; g.position.set(x, -.3, z); scene.add(g); return g; });

  /* ── سيارات على الشوارع الرئيسية ── */
  const xs = [...STX].filter((x) => x > -26 && x < 62), zs = [...STR].filter((z) => z > -62 && z < 66), CN = small ? 60 : 150, carC = ["#FFFFFF", "#F4F1EA", "#2C4A52", "#D9694C", "#E3A81F", "#8FA3A6"].map((c) => new Color(c)), carL = new Color("#FFD98A");
  const cars = Array.from({ length: CN }, (_, i) => { const v = i % 2, st = v ? xs : zs; return { v, s: st[Math.floor(R() * st.length)], d: R() > .5 ? 1 : -1, o: R(), k: .7 + R() * .5, c: carC[Math.floor(R() * carC.length)] }; });
  const carBox = new BoxGeometry(1, 1, 1), car = new InstancedMesh(carBox, new MeshLambertMaterial({ color: "#FFFFFF" }), CN); car.instanceColor = new InstancedBufferAttribute(new Float32Array(CN * 3), 3); car.instanceMatrix.setUsage(DynamicDrawUsage); car.frustumCulled = false; scene.add(car);
  const carTint = () => { cars.forEach((q, i) => { const n = night; car.instanceColor.array.set([lerp(q.c.r, carL.r * 2.4, n), lerp(q.c.g, carL.g * 2.4, n), lerp(q.c.b, carL.b * 2.4, n)], i * 3); }); car.instanceColor.needsUpdate = true; };
  const moveCars = (t, g) => { car.visible = g > .01; if (!car.visible) return; cars.forEach((q, i) => { const u = (q.o + t * .011 * q.k * q.d + 50) % 1; if (q.v) { const z = lerp(-66, 70, u); set(car.instanceMatrix.array, i, q.s + .42 * q.d, .3, z, .5 * g, .42 * g, 1.15 * g); } else { const x = lerp(coast(q.s) + 5, 70, u); set(car.instanceMatrix.array, i, x, .3, q.s + .42 * q.d, 1.15 * g, .42 * g, .5 * g); } }); car.instanceMatrix.needsUpdate = true; };

  /* ── طيور ── */
  const birds = Array.from({ length: small ? 6 : 11 }, (_, i) => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array([0, 0, .28, -1.3, 0, -.1, 0, 0, -.22, 0, 0, .28, 1.3, 0, -.1, 0, 0, -.22]), 3)); const m = new Mesh(g, new MeshBasicMaterial({ color: "#2B5560", side: DoubleSide, transparent: true })); m.userData = { i, x: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.9, z: Math.ceil(i / 2) * 1.7 + R() }; m.frustumCulled = false; scene.add(m); return m; });

  /* ── المحور والمحطات ── */
  const lp = []; const LN = 240; const pos = new Float32Array((LN + 1) * 6), idx = [];
  for (let i = 0; i <= LN; i++) { const z = lerp(-92, 92, i / LN), x = lineX(z), dx = lineX(z + .1) - x, l = Math.hypot(dx, .1), nx = .1 / l, nz = -dx / l, w = .62; pos.set([x - nx * w, .2, z - nz * w, x + nx * w, .2, z + nz * w], i * 6); lp.push([x, z]); if (i < LN) { const a = i * 2; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
  const lg = new BufferGeometry(); lg.setAttribute("position", new BufferAttribute(pos, 3)); lg.setIndex(idx);
  const lineM = new MeshBasicMaterial({ color: DAY.line, side: DoubleSide }), line = new Mesh(lg, lineM); line.frustumCulled = false; scene.add(line);
  const stG = new Group(), rings = []; STZ.forEach((z, i) => { const x = lineX(z), g = new Group(); g.position.set(x, 0, z);
    const base = new Mesh(new CylinderGeometry(1.35, 1.35, .5, 40), new MeshLambertMaterial({ color: "#FFFFFF" })); base.position.y = .35; base.castShadow = true;
    const cap = new Mesh(new CylinderGeometry(.82, .82, .3, 32), lineM); cap.position.y = .7; g.add(base, cap);
    for (const [q, rr] of [[0, 8], [1, 15.5]]) { const m = new Mesh(new RingGeometry(rr - .16, rr, 110), new MeshBasicMaterial({ color: q ? "#0B8E80" : "#D9A92E", transparent: true, opacity: 0, side: DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .5; g.add(m); rings.push([m, q, i]); }
    stG.add(g); }); scene.add(stG);
  const buses = Array.from({ length: 5 }, (_, i) => { const m = new Mesh(new BoxGeometry(.62, .6, 2.3), new MeshLambertMaterial({ color: "#0B6B63" })); m.position.y = .55; m.castShadow = false; m.userData = { o: i / 5, d: i % 2 ? 1 : -1 }; scene.add(m); return m; });

  /* ── سحابة النقاط ── */
  const per = small ? 22 : 46, PN = N * per + (small ? 7000 : 16000), pp = new Float32Array(PN * 3), pc = new Float32Array(PN * 3); let k = 0; const tc = new Color();
  const LOW = new Color("#1F6F8B"), MID = new Color("#1FA58C"), HI = new Color("#E0A82E"), TOP = new Color("#E9743F");
  const ramp = (h) => (h < 2 ? tc.copy(LOW).lerp(MID, h / 2) : h < 7 ? tc.copy(MID).lerp(HI, (h - 2) / 5) : tc.copy(HI).lerp(TOP, clamp((h - 7) / 8)));
  const put = (x, y, z) => { pp.set([x, y, z], k * 3); ramp(y); pc.set([tc.r, tc.g, tc.b], k * 3); k++; };
  for (const b of B) for (let i = 0; i < per; i++) { const u = R(), v = R(); const f = Math.floor(R() * 5); if (f > 2 || b[4] < 1.2) put(b[0] + (u - .5) * b[2], b[5] + b[4], b[1] + (v - .5) * b[3]); else if (f === 0) put(b[0] + (R() > .5 ? .5 : -.5) * b[2], b[5] + v * b[4], b[1] + (u - .5) * b[3]); else put(b[0] + (u - .5) * b[2], b[5] + v * b[4], b[1] + (R() > .5 ? .5 : -.5) * b[3]); }
  while (k < PN) { const z = lerp(-90, 90, R()), x = coast(z) + R() * 100; put(x, .2, z); }
  const pg = new BufferGeometry(); pg.setAttribute("position", new BufferAttribute(pp, 3)); pg.setAttribute("color", new BufferAttribute(pc, 3));
  const PU = { a: { value: 0 }, scan: { value: -100 }, px: { value: 2 }, sky: U.sky, time: U.time };
  const pts = new Points(pg, new ShaderMaterial({ uniforms: PU, transparent: true, depthWrite: false, vertexColors: true,
    vertexShader: `uniform float scan,px,a,time; varying vec3 c; varying float o,d; void main(){ c=color; float e=scan-position.z; o=smoothstep(0.,5.,e)*a; float fresh=1.-smoothstep(0.,12.,e);
      vec3 p=position; p.y+=(1.-smoothstep(0.,7.,e))*3.; vec4 m=modelViewMatrix*vec4(p,1.); d=-m.z; c=mix(c,vec3(1.,.8,.3),fresh*.7); gl_Position=projectionMatrix*m; gl_PointSize=px*(1.+fresh*.8)*(95./d); }`,
    fragmentShader: `uniform vec3 sky; varying vec3 c; varying float o,d; void main(){ vec2 q=gl_PointCoord-.5; if(dot(q,q)>.25||o<.02) discard; gl_FragColor=vec4(mix(c,sky,smoothstep(90.,230.,d)),o);
#include <colorspace_fragment>

    }` })); pts.frustumCulled = false; scene.add(pts);

  /* ── الدرون ── */
  const dr = new Group(), dm = new MeshLambertMaterial({ color: "#0A3B44" }); const body = new Mesh(new BoxGeometry(1.5, .5, 1), dm); dr.add(body); const rot = [];
  for (const [x, z] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const arm = new Mesh(new BoxGeometry(1.7, .14, .16), dm); arm.position.set(x * .8, .1, z * .7); arm.rotation.y = -Math.atan2(z * .7, x); const p = new Mesh(new CylinderGeometry(.85, .85, .04, 28), new MeshBasicMaterial({ color: "#1A7A74", transparent: true, opacity: .35, depthWrite: false })); p.position.set(x * 1.5, .32, z * 1.25); rot.push(p); dr.add(arm, p); }
  const beam = new Mesh(new ConeGeometry(10, 21, 4, 1, true), new MeshBasicMaterial({ color: "#E0A82E", transparent: true, opacity: .16, side: DoubleSide, depthWrite: false })); beam.rotation.y = Math.PI / 4; beam.scale.z = .42; beam.position.y = -10.6; dr.add(beam); dr.scale.setScalar(1.35); scene.add(dr);

  /* ── الحالة والتحديث ── */
  // لقطات الكاميرا على امتداد التمرير: [تقدّم، سمت، ارتفاع زاوي، بُعد، هدف x، هدف z، هدف y]
  const KEY = [[0, -.62, .41, 124, -9, 2, 2], [.19, -.95, .56, 98, 2, -14, 2], [.32, -1.15, .5, 98, 4, 12, 2], [.45, -.7, .98, 124, 4, 0, 0], [.56, -.5, 1.0, 118, 4, 0, 0], [.7, -.22, .66, 88, 5, 2, 0], [.8, .1, .44, 78, 4, 0, 3], [.92, .42, .3, 92, 2, 0, 4], [1, .62, .27, 118, 0, 0, 5]];
  const at = (p) => { let i = 0; while (i < KEY.length - 2 && p > KEY[i + 1][0]) i++; const a = KEY[i], b = KEY[i + 1], t = smooth(a[0], b[0], p); return a.map((v, j) => lerp(v, b[j], t)); };
  const tgt = new Vector3(), tmpA = new Color(), tmpB = new Color(); let prog = 0, cur = 0, intro = 0, night = opt.night ? 1 : 0, nightT = night, W = 1, H = 1, mx = 0, my = 0, cmx = 0, cmy = 0, last = "", dirty = true;
  const mix = (a, b) => tmpA.set(a).lerp(tmpB.set(b), night);
  const useC = Object.fromEntries(Object.entries(USE).map(([k, v]) => [k, new Color(v)]));
  function paintBlocks(inn) { // يبدأ مخططا ملونا لاستعمالات الأراضي ثم تهدأ ألوانه حين تطلع المباني
    const f = 1 - smooth(.5, .92, inn), c = mix(DAY.block, NIGHT.block).clone(), g = mix("#C2DDBE", "#12493F").clone();
    blocks.forEach((b, i) => { const q = b[4] ? g : c, u = useC[b[5]], on = f * smooth(0, .08, inn - clamp(Math.hypot(b[0] - 4, b[1]) / 120) * .2) * (1 - night * .45); blk.instanceColor.array.set([lerp(q.r, u.r, on), lerp(q.g, u.g, on), lerp(q.b, u.b, on)], i * 3); }); blk.instanceColor.needsUpdate = true; }
  function palette() {
    sky.copy(mix(DAY.sky, NIGHT.sky)); scene.fog.color.copy(sky); landM.color.copy(mix(DAY.land, NIGHT.land)); treeM.color.copy(mix(DAY.tree, NIGHT.tree)); lineM.color.copy(mix(DAY.line, NIGHT.line));
    seaU.a.value.copy(mix(DAY.sea, NIGHT.sea)); seaU.b.value.copy(mix(DAY.sea2, NIGHT.sea2)); hemi.intensity = lerp(DAY.hemi, NIGHT.hemi, night); hemi.groundColor.copy(mix(DAY.hemiG, NIGHT.hemiG)); sun.intensity = lerp(DAY.sun, NIGHT.sun, night); sun.color.copy(mix(DAY.sunC, NIGHT.sunC)); U.night.value = night;
    paintBlocks(intro); carTint(); palmM.color.copy(mix("#4F9670", "#1C5F50")); white.color.copy(mix("#FFFDF6", "#2E6A73")); dome.color.copy(mix("#2FA08F", "#2C8F84"));
  }
  const base = new Color(), hc = new Color();
  function state(p, inn) {
    if (inn < 1 || !state.done) { paintBlocks(inn); state.done = inn >= 1; }
    const gone = smooth(.1, .2, p), heatIn = smooth(.33, .42, p), heatOut = smooth(.56, .64, p), rise = clamp((p - .7) / .22), heat = heatIn * (1 - heatOut);
    const key = [p.toFixed(4), inn.toFixed(4), night.toFixed(3)].join(); if (key === last) return; last = key;
    base.copy(mix(DAY.bld, NIGHT.bld)); const M = bld.instanceMatrix.array, C = bld.instanceColor.array;
    for (let i = 0; i < N; i++) { const b = B[i], g0 = inn < 1 ? smooth(0, 1, clamp((clamp((inn - .36) / .64) * 1.75 - b[7]) / .55)) : 1, down = 1 - smooth(0, 1, clamp((gone * 1.6 - (1 - b[7]) * .6))), up = smooth(0, 1, clamp((rise * 1.72 - b[7]) / .6));
      let g = Math.max(g0 * down, up); const flat = heatIn * (1 - up) * (b[5] ? 0 : 1); const hh = Math.max(b[4] * g, flat * (.25 + b[6] * 2.6 * heat)); const y = b[5] ? b[5] * g : 0;
      const s = hh < .012 ? 0 : 1; set(M, i, b[0], .16 + y, b[1], b[2] * s, Math.max(hh, .001), b[3] * s);
      const q = b[6] * 4.6, a = Math.min(4, Math.floor(q)); hc.copy(HEAT[a]); const t = tint[i]; C[i * 3] = lerp(base.r * t[0], hc.r, heat * (1 - up)); C[i * 3 + 1] = lerp(base.g * t[1], hc.g, heat * (1 - up)); C[i * 3 + 2] = lerp(base.b * t[2], hc.b, heat * (1 - up)); }
    bld.instanceMatrix.needsUpdate = bld.instanceColor.needsUpdate = true;
    const tv = Math.max(smooth(.35, 1, inn) * (1 - gone), smooth(.62, .74, p)), T = tr.instanceMatrix.array; trees.forEach((t, i) => { const s = t[2] * tv; set(T, i, t[0], .16, t[1], s, s * 1.15, s); }); tr.instanceMatrix.needsUpdate = true; tr.visible = tv > .01; setPalms(Math.max(smooth(.45, 1, inn) * (1 - gone * .0), 0)); if (mosque) { const q = Math.max(smooth(.5, .85, inn) * (1 - gone), smooth(.74, .86, p)); mq.scale.set(1, Math.max(.001, q), 1); mq.visible = q > .01; }
    const lv = p < .3 ? (1 - gone) * smooth(.12, .6, inn) : smooth(.55, .7, p); lg.setDrawRange(0, Math.floor(LN * lv) * 6); line.visible = lv > .004;
    stG.children.forEach((g, i) => { const s = p < .3 ? (1 - gone) * smooth(.3 + i * .08, .5 + i * .08, inn) : smooth(.57 + i * .025, .62 + i * .025, p); g.scale.setScalar(Math.max(.0001, s)); g.visible = s > .01; });
    const rv = smooth(.6, .69, p) * (1 - smooth(.84, .92, p)); rings.forEach(([m, q, i]) => { const o = smooth(.6 + i * .02, .68 + i * .02, p); m.scale.setScalar(Math.max(.001, .2 + .8 * o)); m.material.opacity = rv * (q ? .62 : .95); m.visible = rv > .01; });
    const day = smooth(.6, .95, p); sun.position.set(lerp(-76, 58, day), lerp(60, 50, day), lerp(10, 46, day));
    PU.a.value = smooth(.1, .17, p) * (1 - smooth(.36, .44, p)); pts.visible = PU.a.value > .01; r.shadowMap.needsUpdate = true;
  }
  function frame(t, dt) {
    U.time.value = t; if (Math.abs(nightT - night) > .002) { night += (nightT - night) * Math.min(1, dt * 3); palette(); } else if (night !== nightT) { night = nightT; palette(); }
    cur += (prog - cur) * Math.min(1, dt * 6.5); if (Math.abs(prog - cur) < .0002) cur = prog; if (intro < 1) intro = Math.min(1, intro + dt / 4.6);
    state(cur, intro); cmx += (mx - cmx) * Math.min(1, dt * 3); cmy += (my - cmy) * Math.min(1, dt * 3);
    const fly = 1 - smooth(.16, .98, intro), K = at(cur), port = W / H < .8, az = K[1] + cmx * .07 + Math.sin(t * .09) * .025 + fly * .62, el = lerp(K[2] - cmy * .035, 1.5, fly), dist = K[3] * (port ? 1.8 : W / H < 1.3 ? 1.18 : 1) * (1 + fly * .22);
    tgt.set(K[4], K[6], K[5]); cam.position.set(tgt.x + Math.sin(az) * Math.cos(el) * dist, tgt.y + Math.sin(el) * dist, tgt.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(tgt);
    scene.fog.near = dist * .95; scene.fog.far = dist * 1.95;
    // الماسح: يقطع المدينة من الشمال إلى الجنوب أثناء مرحلة الرفع
    const sp = PU.scan.value; PU.scan.value = lerp(-70, 78, smooth(.1, .33, cur)); const dv = smooth(.08, .13, cur) * (1 - smooth(.34, .4, cur)); dr.visible = dv > .01;
    if (dr.visible) { dr.position.set(6 + Math.sin(sp * .09) * 16, 21 + (1 - dv) * 26 + Math.sin(t * 1.6) * .25, PU.scan.value - 3); dr.rotation.z = -Math.cos(sp * .09) * .14; beam.material.opacity = .17 * dv; rot.forEach((q, i) => q.rotation.y = t * 30 * (i % 2 ? 1 : -1)); }
    const bv = Math.max((1 - smooth(.1, .15, cur)) * smooth(.8, 1, intro), smooth(.7, .78, cur)); buses.forEach((b) => { const u = (b.userData.o + t * .012 * b.userData.d + 9) % 1, z = lerp(-84, 84, u); b.position.x = lineX(z) + .28 * b.userData.d; b.position.z = z; b.rotation.y = Math.atan2(lineX(z + .5) - lineX(z), .5); b.scale.setScalar(Math.max(.001, bv)); b.visible = bv > .01; });
    const ev = smooth(.55, .95, intro), sea2 = Math.max(1 - smooth(.08, .16, cur), smooth(.8, .9, cur)); moveCars(t, bv);
    FU.a.value = ev * sea2; jet.visible = ev * sea2 > .01; foam.forEach((m, i) => { const q = (t * .35 + i / 3) % 1; m.scale.setScalar(.7 + q * .9); m.material.opacity = .55 * (1 - q) * ev * sea2; });
    boats.forEach((g) => { const u = g.userData, q = Math.sin(t * .05 + u.o); g.position.set(u.x + Math.sin(t * .11 + u.o) * 1.6, -.3 + Math.sin(t * 1.1 + u.o) * .07, u.z + q * 9); g.rotation.set(0, .2 + Math.cos(t * .05 + u.o) * .3, Math.sin(t * .8 + u.o) * .05); g.scale.setScalar(Math.max(.001, ev)); });
    const bf = (t * .028 + .35) % 1, bo = ev * smooth(0, .08, bf) * (1 - smooth(.92, 1, bf)) * (1 - smooth(.1, .2, cur)) * (1 - night); birds.forEach((m) => { const u = m.userData, a = m.geometry.attributes.position, fl = Math.sin(t * 6.5 + u.i * 1.3) * .5; a.setY(1, fl); a.setY(4, fl); a.needsUpdate = true; m.position.set(lerp(-70, 60, bf) - u.z * .8 + u.x * .5, 21 + Math.sin(t * .7 + u.i) * .5, lerp(46, -34, bf) + u.x + u.z * .4); m.rotation.y = 2.1; m.material.opacity = bo; m.visible = bo > .01; });
    r.render(scene, cam);
  }
  function resize() {
    W = host.clientWidth || 1; H = host.clientHeight || 1; r.setSize(W, H, false); canvas.style.cssText = "width:100%;height:100%;display:block"; cam.aspect = W / H; PU.px.value = (small ? 2.7 : 3) * dpr * (H / 900) ** .5; FU.px.value = 1.15 * dpr * (H / 900) ** .5;
    const rtl = opt.rtl ? 1 : -1; if (W / H > 1.15) cam.setViewOffset(W, H, W * .15 * rtl, 0, W, H); else cam.setViewOffset(W, H, 0, -H * .13, W, H); cam.updateProjectionMatrix();
  }
  palette(); resize();
  let run = false, raf = 0, prev = 0, slow = 0, n = 0;
  const loop = (ms) => { if (!run) return; raf = requestAnimationFrame(loop); const t = ms / 1000, dt = Math.min(.06, t - prev || .016); prev = t; frame(t, dt); if (intro >= 1 && n < 240) { n++; if (dt > .03) slow++; if (n === 90 && slow > 45 && dpr > 1) { dpr = Math.max(1, dpr * .7); r.setPixelRatio(dpr); resize(); n = 0; slow = 0; } } };
  return { canvas, resize, set progress(v) { prog = clamp(v); }, get progress() { return prog; }, set night(v) { nightT = v ? 1 : 0; }, pointer(x, y) { mx = x; my = y; },
    start() { if (!run) { run = true; prev = performance.now() / 1000; raf = requestAnimationFrame(loop); } }, stop() { run = false; cancelAnimationFrame(raf); },
    still(p, nt = null, inn = 1, tt = 4) { if (nt != null) { night = nightT = nt; palette(); } intro = inn; prog = cur = p; frame(tt, .000001); }, dispose() { this.stop(); r.dispose(); canvas.remove(); }, count: N };
}
