// Story player: builds each shot's set, cast and camera, and renders any time t
// on demand. The recorder calls window.__frame(t) for every video frame.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Avatar } from './avatar.js';
import { SETS, TIMES, skyDome, snowfall, rng, sign, log, shovel, popsicle, plate, chair, crate, lantern, snowman, pine, std, box } from './world.js';
import { wordTex, WORD_PALETTES } from './tex.js';

const W = window.innerWidth;
const H = window.innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(window.devicePixelRatio);
renderer.setSize(W, H);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.getElementById('stage').appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(48, W / H, 0.1, 900);
const composer = new EffectComposer(renderer);
const renderPass = new RenderPass(new THREE.Scene(), camera);
composer.addPass(renderPass);
const bokeh = new BokehPass(new THREE.Scene(), camera, { focus: 10, aperture: 0.0006, maxblur: 0.006 });
composer.addPass(bokeh);
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.4, 0.55, 0.9);
composer.addPass(bloom);
composer.addPass(new OutputPass());

const capEl = document.getElementById('cap');
const flashEl = document.getElementById('flash');

const r = THREE.MathUtils.degToRad;
const ease = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const clamp01 = (x) => Math.max(0, Math.min(1, x));

let story = null;
let current = { index: -1 };

// ---------- crowd outfits ----------
const PALETTE = {
  shirts: ['#c0392b', '#2e86de', '#27ae60', '#8e44ad', '#f39c12', '#16a085', '#d35400', '#ecf0f1', '#34495e', '#e84393', '#6c5ce7', '#2d3436'],
  styles: ['tron', 'ao-phao', 'ao-len', 'soc', 'hoodie', 'tron'],
  pants: ['#2c3446', '#3d3d3d', '#5b6b8c', '#6b4f3a', '#1f2a36', '#8a8f99'],
  skins: ['sang', 'ngam', 'nau', 'sang', 'vang', 'trang'],
  hair: ['ngan', 'xu', 'dai', 'buoi', 'mai', 'ngan'],
  hairColor: ['#2b1a10', '#1a1a1a', '#5b3a22', '#7a5230', '#d8c08a', '#2b1a10'],
  hats: [null, null, null, { style: 'mu-len', color: '#c0392b' }, { style: 'mu-len', color: '#2e86de' }, { style: 'mu-len', color: '#27ae60' }],
};
function randomSpec(R) {
  const pick = (a) => a[Math.floor(R() * a.length)];
  return {
    skin: pick(PALETTE.skins),
    shirt: { color: pick(PALETTE.shirts), style: pick(PALETTE.styles) },
    pants: pick(PALETTE.pants),
    hair: { style: pick(PALETTE.hair), color: pick(PALETTE.hairColor) },
    hat: pick(PALETTE.hats),
    face: pick(['binh-thuong', 'vui', 'binh-thuong', 'ngac-nhien']),
  };
}

function holdable(kind) {
  if (!kind) return null;
  const [type, ...rest] = String(kind).split(':');
  const text = rest.join(':');
  let o;
  switch (type) {
    case 'bang': // a hand-held sign with text
      o = sign(text || '...', { w: 3.4, h: 2.2, post: false, paper: true });
      o.position.set(0, 3.1, 2.1);
      return o;
    case 'go': o = log(2.4); o.position.set(0, 2.5, 1.9); return o;
    case 'xeng': o = shovel(); o.position.set(1.2, 2.8, 1.6); o.rotation.x = 0.6; return o;
    case 'que-kem': o = popsicle(); o.position.set(1.5, 2.2, 1.9); return o;
    case 'dia': o = plate(true); o.position.set(0, 2.5, 2); return o;
    case 'ghe': o = chair(); o.scale.setScalar(0.6); o.position.set(0, 1.4, 2); return o;
    case 'thung': o = crate(); o.scale.setScalar(0.8); o.position.set(0, 2.4, 2); return o;
    case 'den-long': o = lantern(); o.position.set(1.5, 1.6, 0.8); return o;
    case 'den-pin': {
      o = new THREE.Group();
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.3, 14), std('#2a2a2a'));
      body.rotation.x = Math.PI / 2;
      o.add(body);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.22, 16), new THREE.MeshBasicMaterial({ color: '#fff6d6' }));
      lens.position.z = 0.66;
      o.add(lens);
      const sp = new THREE.SpotLight('#fff1cf', 260, 45, r(20), 0.45, 1.3);
      sp.position.set(0, 0, 0.7);
      sp.target.position.set(0, -0.6, 12);
      sp.castShadow = true;
      o.add(sp, sp.target);
      o.position.set(1.5, 2.3, 1.6);
      return o;
    }
    default: return null;
  }
}

function prop(p) {
  const [type, ...rest] = String(p.type).split(':');
  const text = p.text || rest.join(':');
  switch (type) {
    case 'bien': return sign(text, { paper: p.paper, w: p.w || 6, h: p.h || 3 });
    case 'go': return log(p.len || 2.4);
    case 'dong-go': { const g = new THREE.Group(); const R = rng(4); for (let i = 0; i < (p.n || 10); i++) { const l = log(2 + R()); l.position.set((R() - 0.5) * 3, 0.4 + Math.floor(i / 4) * 0.7, (R() - 0.5) * 2); l.rotation.y = R() * 3; g.add(l); } return g; }
    case 'ghe': return chair();
    case 'thung': { const c = crate(); c.position.y = 1; const g = new THREE.Group(); g.add(c); return g; }
    case 'nguoi-tuyet': return snowman();
    case 'thong': return pine(p.scale || 1, true, 2);
    case 'den-long': { const l = lantern(p.color); l.position.y = p.y || 6; const g = new THREE.Group(); g.add(l); return g; }
    case 'kho': { // a small shed, optionally burnt
      const g = new THREE.Group();
      const burnt = p.burnt;
      const wall = box(8, 5, 6, std(burnt ? '#2b2420' : '#7a5232', { roughness: 1 }));
      wall.position.y = 2.5; g.add(wall);
      const roof = box(9, 0.6, 7, std(burnt ? '#1b1715' : '#5c3a20'));
      roof.position.y = 5.3; roof.rotation.z = burnt ? 0.25 : 0; g.add(roof);
      const door = box(2.6, 3.6, 0.2, std(burnt ? '#111' : '#3b2414')); door.position.set(0, 1.8, 3.05); g.add(door);
      return g;
    }
    default: return null;
  }
}

function placeOf(spot, set) {
  if (Array.isArray(spot)) return [spot[0], spot[1], spot[2] ?? 0, spot[3] ?? 0];
  return set.spots[spot] || set.spots[Object.keys(set.spots)[0]];
}

// ---------- big 3D word ----------
function bigWord(text, palette = 'bang') {
  const g = new THREE.Group();
  const layers = 14;
  const geo = new THREE.PlaneGeometry(8, 4);
  for (let i = layers; i >= 0; i--) {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: wordTex(text, i === 0 ? 'front' : 'side', palette), transparent: true, depthWrite: i === 0, toneMapped: false }));
    m.position.z = -i * 0.03;
    m.material.color.setScalar(i === 0 ? 0.9 : 0.8 - (i / layers) * 0.3);
    g.add(m);
  }
  return g;
}

// ---------- shot build ----------
function buildShot(i) {
  const shot = story.shots[i];
  const scene = new THREE.Scene();
  const time = shot.time || story.time || 'ngay';
  const T = TIMES[time] || TIMES.ngay;
  const set = (SETS[shot.scene] || SETS['lang-tuyet'])(shot);
  scene.add(set.group);
  if (!set.interior) scene.add(skyDome(time));
  if (set.sky) scene.fog = new THREE.Fog(T.fog, 120, 500);
  scene.fog = new THREE.Fog(set.interior ? '#2a1d14' : T.fog, set.interior ? 30 : 90, set.interior ? 120 : 420);
  renderer.toneMappingExposure = (T.exposure || 1) * (shot.exposure || 1);

  if (set.dark) { scene.fog = new THREE.Fog('#0d0907', 10, 60); renderer.toneMappingExposure = 1.1 * (shot.exposure || 1); }
  const hemi = new THREE.HemisphereLight(set.dark ? '#6a5a7a' : T.hemi[0], T.hemi[1], set.dark ? 0.32 : set.interior ? 0.7 : T.hemi[2]);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(set.interior ? '#fff0d8' : T.sun, set.dark ? 0.05 : set.interior ? 1.4 : T.sunI);
  sun.position.set(...(set.interior ? [8, 30, 18] : T.sunPos));
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.left = -45; sun.shadow.camera.right = 45; sun.shadow.camera.top = 45; sun.shadow.camera.bottom = -45;
  sun.shadow.camera.far = 200;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);
  scene.add(sun.target);
  const key = new THREE.DirectionalLight(set.dark ? '#9fb0ff' : '#fff4e6', set.dark ? 0.5 : set.interior ? 0.3 : time === 'toi' ? 0.9 : 0.4);
  scene.add(key);
  scene.add(key.target);
  // lit windows at dusk / night
  set.group.traverse((o) => { if (o.userData.window) { o.material = o.material.clone(); o.material.emissiveIntensity = T.windows; } });

  const snow = set.snow && shot.snow !== false && (story.snow !== false) ? snowfall() : null;
  if (snow) scene.add(snow);

  // cast
  const actors = [];
  for (const a of shot.actors || []) {
    const spec = { ...(story.cast?.[a.who] || {}), ...(a.look || {}) };
    if (a.face) spec.face = a.face;
    const av = new Avatar(spec);
    const p = placeOf(a.at || 'giua', set);
    av.root.position.set(p[0], p[3] || 0, p[1]);
    av.root.rotation.y = r(a.dir ?? p[2] ?? 0);
    av.from = av.root.position.clone();
    const q = a.to ? placeOf(a.to, set) : null;
    av.to = q ? new THREE.Vector3(q[0], q[3] || 0, q[1]) : null;
    if (av.to) { const d = av.to.clone().sub(av.from); av.root.rotation.y = Math.atan2(d.x, d.z); }
    av.cfg = a;
    av.root.scale.setScalar(a.scale || spec.scale || 1);
    if (a.hold) av.hold(holdable(a.hold));
    if (a.ghe) {
      const ch = chair(typeof a.ghe === 'string' ? a.ghe : undefined);
      ch.position.copy(av.root.position);
      ch.rotation.y = av.root.rotation.y;
      ch.position.addScaledVector(new THREE.Vector3(Math.sin(ch.rotation.y), 0, Math.cos(ch.rotation.y)), -0.2);
      scene.add(ch);
    }
    scene.add(av.root);
    actors.push(av);
  }
  // crowd
  const crowd = [];
  if (shot.crowd) {
    const c = typeof shot.crowd === 'number' ? { n: shot.crowd } : shot.crowd;
    const R = rng(c.seed || 7 + i);
    const center = placeOf(c.at || 'dam-dong', set);
    const radius = c.radius || Math.max(5, Math.sqrt(c.n) * 1.9);
    const look = actors[0]?.root.position || new THREE.Vector3(0, 0, 0);
    for (let k = 0; k < c.n; k++) {
      const av = new Avatar(randomSpec(R));
      let x, z, tries = 0;
      do { const a = R() * Math.PI * 2; const d = Math.sqrt(R()) * radius; x = center[0] + Math.cos(a) * d; z = center[1] + Math.sin(a) * d * (c.depth || 0.8); tries++; } while (tries < 4 && actors.some((ac) => ac.root.position.distanceTo(new THREE.Vector3(x, 0, z)) < 2.5));
      av.root.position.set(x, center[3] || 0, z);
      const toward = c.face === 'cam' ? null : look;
      av.root.rotation.y = toward ? Math.atan2(toward.x - x, toward.z - z) + (R() - 0.5) * 0.5 : (R() - 0.5) * 0.6;
      av.cfg = { do: c.do || 'dung', phase: R() * 6 };
      if (c.do === 'mix') av.cfg.do = ['dung', 'co-vu', 'vo-tay', 'dung', 'nhin-quanh'][Math.floor(R() * 5)];
      if (c.face) av.setFace(c.face === 'cam' ? av.faceName : c.face);
      if (c.signs && R() < c.signs.chance) av.hold(holdable(`bang:${c.signs.text}`)), (av.cfg.do = 'cam');
      av.root.scale.setScalar(0.96 + R() * 0.08);
      scene.add(av.root);
      crowd.push(av);
    }
  }
  // props
  for (const p of shot.props || []) {
    const o = prop(p);
    if (!o) continue;
    const pos = placeOf(p.at || [0, 0], set);
    o.position.set(pos[0], p.y || 0, pos[1]);
    o.rotation.y = r(p.dir ?? pos[2] ?? 0);
    if (p.scale) o.scale.setScalar(p.scale);
    scene.add(o);
  }
  if (shot.sign) {
    const sg = typeof shot.sign === 'string' ? { text: shot.sign } : shot.sign;
    const o = sign(sg.text, { paper: sg.paper, w: sg.w || 7, h: sg.h || 3 });
    const pos = placeOf(sg.at || [-5, -2], set);
    o.position.set(pos[0], 0, pos[1]);
    o.rotation.y = r(sg.dir ?? 0);
    scene.add(o);
  }

  // focus for camera: actor index or first actor's head
  const fi = shot.focus ?? 0;
  const focusActor = actors[fi] || actors[0];
  const focus = () => {
    if (shot.look) { const p = placeOf(shot.look, set); return new THREE.Vector3(p[0], shot.lookY ?? 4, p[1]); }
    if (!focusActor) return new THREE.Vector3(0, 4, 0);
    const v = focusActor.root.position.clone();
    v.y += (focusActor.root.scale.y || 1) * (focusActor.cfg.do === 'ngoi-dat' ? 3.2 : focusActor.cfg.do?.startsWith('ngoi') ? 4.2 : 4.6);
    return v;
  };
  const facing = focusActor ? focusActor.root.rotation.y : 0;
  const other = actors[1];

  // 3D word
  let word = null;
  if (shot.word) {
    const wcfg = typeof shot.word === 'string' ? { text: shot.word } : shot.word;
    word = bigWord(wcfg.text, wcfg.color || 'bang');
    word.userData.cfg = wcfg;
    scene.add(word);
  }

  current = { index: i, shot, scene, actors, crowd, snow, word, focus, facing, other, set, sun, key };
  clearLens();
  renderPass.scene = scene;
  bokeh.scene = scene;
  bokeh.enabled = shot.dof !== false && !!(shot.cam || 'trung').match(/can-mat|nghieng|goc-thap|trung|doi-dien/);
}

// Hide anything that would sit on the lens or block the subject near the camera.
function clearLens() {
  const { shot, crowd, set } = current;
  const F = current.focus();
  const samples = [];
  const cams = [];
  for (const p of [0, 0.5, 1]) {
    placeCamera(p, p * shot.dur);
    const c = camera.position.clone();
    cams.push(c);
    for (let k = 0; k <= 10; k++) samples.push(c.clone().lerp(F, (k / 10) * 0.55));
  }
  const box = new THREE.Box3();
  for (const o of set.group.children) {
    if (o.geometry?.type === 'PlaneGeometry' || o.geometry?.type === 'CircleGeometry') continue;
    box.setFromObject(o).expandByScalar(0.6);
    if (box.getSize(new THREE.Vector3()).length() > 120) continue;
    if (samples.some((s) => box.containsPoint(s)) || cams.some((c) => box.distanceToPoint(c) < 4)) o.visible = false;
  }
  for (const av of crowd) {
    box.setFromCenterAndSize(av.root.position.clone().setY(2.6), new THREE.Vector3(3.6, 5.8, 3));
    if (samples.some((s) => box.containsPoint(s)) || cams.some((c) => box.distanceToPoint(c) < 7)) av.root.visible = false;
  }
}

// ---------- camera ----------
function placeCamera(p, τ) {
  const { shot, focus, facing, other } = current;
  const F = focus();
  const cam = shot.cam || 'trung';
  const side = shot.camSide ?? 0; // degrees around the subject
  const yaw = facing + r(side);
  const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  const right = new THREE.Vector3(dir.z, 0, -dir.x);
  const e = ease(p);
  let pos, look = F.clone();
  switch (cam) {
    case 'can-mat': {
      const d = 7 - e * 1.1;
      pos = F.clone().addScaledVector(dir, d).addScaledVector(right, 0.6);
      pos.y = F.y + 0.25;
      look.y = F.y - 0.25;
      break;
    }
    case 'nghieng': {
      pos = F.clone().addScaledVector(dir, 6.2 - e * 0.6).addScaledVector(right, -1.2);
      pos.y = F.y + 0.6;
      look.y = F.y - 0.3;
      break;
    }
    case 'goc-thap': {
      pos = F.clone().addScaledVector(dir, 8.5 - e * 1.2).addScaledVector(right, 1.5);
      pos.y = 1.2;
      look.y = F.y + 0.4;
      break;
    }
    case 'toan-canh': {
      pos = F.clone().addScaledVector(dir, 30).addScaledVector(right, -6 + e * 12);
      pos.y = 11 + e * 1.5;
      look.y = 4;
      break;
    }
    case 'tu-tren': {
      pos = F.clone().addScaledVector(dir, 26 - e * 2).addScaledVector(right, -4 + e * 6);
      pos.y = 19 + e * 2;
      look = F.clone();
      look.y = 1.5;
      break;
    }
    case 'qua-dam-dong': {
      pos = F.clone().addScaledVector(dir, 27 - e * 3).addScaledVector(right, 1.5);
      pos.y = 7.6;
      look.y = F.y - 0.3;
      break;
    }
    case 'xoay': {
      const a = yaw + r(-25 + e * 50);
      pos = F.clone().add(new THREE.Vector3(Math.sin(a) * 13, 0, Math.cos(a) * 13));
      pos.y = F.y + 2.2;
      look.y = F.y - 0.8;
      break;
    }
    case 'doi-dien': {
      const B = other ? other.root.position.clone().setY(F.y) : F.clone();
      const mid = F.clone().add(B).multiplyScalar(0.5);
      const span = F.distanceTo(B);
      const perp = other ? new THREE.Vector3(-(B.z - F.z), 0, B.x - F.x).normalize() : dir;
      if (perp.dot(dir) < 0) perp.multiplyScalar(-1);
      pos = mid.clone().addScaledVector(perp, (span + 4) / 0.56 - e * 1.5);
      pos.y = F.y + 0.6;
      look = mid.clone(); look.y = F.y - 0.8;
      break;
    }
    case 'trung':
    default: {
      pos = F.clone().addScaledVector(dir, 12.5 - e * 1.6).addScaledVector(right, -1 + e * 2);
      pos.y = F.y + 0.9;
      look.y = F.y - 1.2;
    }
  }
  if (shot.camDist) pos = F.clone().add(pos.clone().sub(F).multiplyScalar(shot.camDist));
  if (shot.camOffset) pos.add(new THREE.Vector3(...shot.camOffset));
  camera.position.copy(pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(look);
  if (cam === 'nghieng') camera.rotateZ(r(8));
  // effects
  const fx = shot.fx || [];
  if (fx.includes('lac')) {
    const k = Math.max(0, 1 - τ / 0.6);
    camera.position.x += Math.sin(τ * 60) * 0.18 * k;
    camera.position.y += Math.cos(τ * 53) * 0.14 * k;
  }
  if (fx.includes('zoom')) {
    camera.fov = 48 - 12 * easeOut(clamp01(τ / 0.35));
  } else camera.fov = shot.fov || 48;
  camera.updateProjectionMatrix();
  bokeh.uniforms.focus.value = camera.position.distanceTo(F);
  bokeh.uniforms.aperture.value = cam === 'can-mat' || cam === 'nghieng' ? 0.0014 : 0.0007;
}

// ---------- captions ----------
function captionAt(t) {
  const chunks = story.captions;
  let c = null;
  for (const ch of chunks) { if (ch.start <= t + 1e-6) c = ch; else break; }
  if (!c || t > c.end) return null;
  return c;
}
let lastCap = '';
function drawCaption(t) {
  const c = captionAt(t);
  const html = c ? c.words.map((w) => `<span class="${w.em ? 'em' : ''}">${w.text}</span>`).join(' ') : '';
  if (html !== lastCap) {
    capEl.innerHTML = html;
    lastCap = html;
    capEl.classList.toggle('on', !!c);
  }
  if (c) {
    const k = clamp01((t - c.start) / 0.09);
    capEl.style.transform = `translate(-50%, 0) scale(${0.86 + 0.14 * easeOut(k)})`;
  }
}

// ---------- frame ----------
window.__load = async (s) => {
  story = s;
  await Promise.all([document.fonts.load('900 100px "Be Vietnam Pro"'), document.fonts.load('800 46px "Be Vietnam Pro"')]).catch(() => {});
  return { duration: s.duration, gl: renderer.getContext().getParameter(renderer.getContext().VERSION) };
};

window.__frame = (t) => {
  const shots = story.shots;
  let i = shots.findIndex((s) => t >= s.start && t < s.start + s.dur);
  if (i < 0) i = t < 0 ? 0 : shots.length - 1;
  if (current.index !== i) {
    disposeCurrent();
    buildShot(i);
  }
  const shot = shots[i];
  const τ = t - shot.start;
  const p = clamp01(τ / shot.dur);
  // actors
  const speaking = shot.talk ?? 0;
  for (const [k, av] of current.actors.entries()) {
    const a = av.cfg;
    if (av.to) {
      const mp = ease(clamp01((τ - (a.delay || 0)) / (a.walkTime || shot.dur)));
      av.root.position.lerpVectors(av.from, av.to, mp);
      if (a.jump) av.root.position.y += Math.sin(Math.PI * mp) * a.jump;
    }
    const talk = av.pose(a.do || (av.to ? 'di' : 'dung'), τ, { phase: k * 1.7 });
    const isTalker = a.talk ?? (k === speaking && (shot.quote || a.do === 'noi'));
    av.setFace(a.face || av.spec.face || 'binh-thuong', isTalker ? talk || (Math.sin(τ * 13) > 0 ? 1 : 0) : 0);
  }
  for (const av of current.crowd) av.pose(av.cfg.do, τ, { phase: av.cfg.phase });
  // set animation
  current.scene.traverse((o) => {
    if (o.userData.twinkle !== undefined) o.material.color.offsetHSL(0, 0, 0), (o.visible = Math.sin(t * 3 + o.userData.twinkle) > -0.6);
    if (o.userData.flame !== undefined) { const f = o.userData.flame; o.scale.set(1 + Math.sin(t * 9 + f) * 0.15, 1 + Math.sin(t * 13 + f) * 0.25, 1 + Math.cos(t * 9 + f) * 0.15); }
    if (o.userData.spin) o.rotation.y = t * o.userData.spin;
    if (o.userData.flickerLamp !== undefined) {
      const z = o.userData.flickerLamp;
      const on = !shot.flicker || (Math.sin(t * 23 + z) + Math.sin(t * 7 + z * 3) > -0.4 && !(τ > shot.dur * 0.55 && τ < shot.dur * 0.75));
      if (o.isLight) o.intensity = on ? 45 : 2; else o.material.emissiveIntensity = on ? 1.8 : 0.05;
    }
    if (o.userData.flicker) o.intensity = 70 + Math.sin(t * 17) * 10 + Math.sin(t * 7.3) * 8;
  });
  current.snow?.userData.update(t);
  placeCamera(p, τ);
  current.key.position.copy(camera.position).add(new THREE.Vector3(0, 3, 0));
  current.key.target.position.copy(current.focus());
  // 3D word: pops in when the narrator says it
  if (current.word) {
    const w = current.word;
    const at = shot.wordAt ?? 0.15;
    const k = clamp01((τ - at) / 0.32);
    const s = k <= 0 ? 0.001 : k < 1 ? easeOut(k) * 1.12 - Math.sin(k * Math.PI) * 0.0 : 1 + Math.sin(Math.min(1, (τ - at - 0.32) / 0.2) * Math.PI) * 0.06;
    // sits just in front of the subject, sized to the frame so it never crops
    const F = current.focus();
    const cfg = w.userData.cfg;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    const camUp = new THREE.Vector3(0, 1, 0).applyQuaternion(camera.quaternion);
    const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
    const dw = Math.max(3, camera.position.distanceTo(F) * 0.8);
    const vh = 2 * dw * Math.tan(r(camera.fov / 2));
    const vw = vh * camera.aspect;
    w.position.copy(camera.position).addScaledVector(camDir, dw).addScaledVector(camUp, vh * (cfg.y ?? 0.2)).addScaledVector(camRight, vw * (cfg.x ?? 0));
    w.quaternion.copy(camera.quaternion);
    w.rotateY(r(cfg.tilt ?? -12));
    w.rotateZ(r(Math.sin(τ * 2) * 1.5));
    w.scale.setScalar((Math.max(0.001, s) * vw * (cfg.size ?? 0.86)) / 8);
  }
  drawCaption(t);
  // flash on cut if requested
  flashEl.style.opacity = (shot.fx || []).includes('flash') ? String(Math.max(0, 1 - τ / 0.25)) : '0';
  composer.render();
  return i;
};

function disposeCurrent() {
  if (!current.scene) return;
  current.scene.traverse((o) => {
    if (o.isMesh && o.geometry && !o.geometry.parameters?.shared) o.geometry.dispose?.();
  });
  current = { index: -1 };
}

window.__ready = true;
