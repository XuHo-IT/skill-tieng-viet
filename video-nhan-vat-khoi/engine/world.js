// Sets and props. Every set is built from boxes, cones and canvas textures so
// the look is "blocky game" without copying any real game's map.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { planksTex, snowTex, rugTex, signTex, canvasTex } from './tex.js';

const M = new Map();
export const std = (color, o = {}) => {
  const k = JSON.stringify([color, o]);
  if (!M.has(k)) M.set(k, new THREE.MeshStandardMaterial({ color, roughness: 0.75, ...o }));
  return M.get(k);
};
const texStd = (tex, o = {}) => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, ...o });

export function box(w, h, d, material, { r = 0, cast = true, receive = true } = {}) {
  const geo = r ? new RoundedBoxGeometry(w, h, d, 2, r) : new THREE.BoxGeometry(w, h, d);
  const m = new THREE.Mesh(geo, material);
  m.castShadow = cast;
  m.receiveShadow = receive;
  return m;
}
function at(obj, x, y, z, ry = 0) {
  obj.position.set(x, y, z);
  obj.rotation.y = ry;
  return obj;
}
// Deterministic pseudo-random so every frame of a shot builds the same set.
export function rng(seed = 1) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- props ----------
export function house({ w = 12, h = 8, d = 10, color = '#3f6fb5', roof = '#ffffff', snow = true, door = '#4a2f1e', windows = 2, trim = '#f3efe6' } = {}) {
  const g = new THREE.Group();
  const wallTex = planksTex(color).clone();
  wallTex.needsUpdate = true;
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  wallTex.repeat.set(w / 6, h / 4);
  const walls = box(w, h, d, texStd(wallTex));
  walls.position.y = h / 2;
  g.add(walls);
  // pitched roof: two slabs
  const roofMat = std(snow ? '#f4f8fc' : roof, { roughness: 0.9 });
  const pitch = 0.55;
  const slabW = (w / 2 + 0.8) / Math.cos(pitch);
  for (const s of [-1, 1]) {
    const slab = box(slabW, 0.7, d + 1.6, roofMat);
    slab.position.set((s * w) / 4.1, h + Math.tan(pitch) * (w / 4) + 0.2, 0);
    slab.rotation.z = -s * pitch;
    g.add(slab);
  }
  // gable fill
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2, 0); shape.lineTo(w / 2, 0); shape.lineTo(0, Math.tan(pitch) * (w / 2)); shape.closePath();
  const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: d - 0.2, bevelEnabled: false }), texStd(wallTex));
  gable.position.set(0, h, -d / 2 + 0.1);
  gable.castShadow = true;
  g.add(gable);
  // door + frame
  const doorM = box(2.6, 4.6, 0.3, std(door));
  doorM.position.set(0, 2.3, d / 2 + 0.1);
  g.add(doorM);
  const frame = box(3.2, 5, 0.2, std(trim));
  frame.position.set(0, 2.5, d / 2 + 0.02);
  g.add(frame);
  const knob = box(0.25, 0.25, 0.2, std('#d6b45a', { metalness: 0.6, roughness: 0.3 }));
  knob.position.set(0.9, 2.3, d / 2 + 0.3);
  g.add(knob);
  // windows
  const glass = std('#9fd3f5', { emissive: '#ffcf7a', emissiveIntensity: 0, roughness: 0.15, metalness: 0.1 });
  const xs = windows === 1 ? [w / 3.2] : [-w / 3.2, w / 3.2];
  for (const x of xs) {
    const fr = box(3, 3, 0.25, std(trim));
    fr.position.set(x, h * 0.55, d / 2 + 0.08);
    g.add(fr);
    const gl = box(2.4, 2.4, 0.3, glass);
    gl.position.set(x, h * 0.55, d / 2 + 0.12);
    gl.userData.window = true;
    g.add(gl);
    for (const [ww, hh] of [[0.18, 2.4], [2.4, 0.18]]) {
      const bar = box(ww, hh, 0.36, std(trim));
      bar.position.set(x, h * 0.55, d / 2 + 0.14);
      g.add(bar);
    }
    if (snow) { const sn = box(3.2, 0.3, 0.7, std('#f4f8fc')); sn.position.set(x, h * 0.55 - 1.6, d / 2 + 0.3); g.add(sn); }
  }
  // upper window
  const up = box(2.2, 2.2, 0.3, glass); up.position.set(0, h + 1.6, d / 2 - 0.02); up.userData.window = true; g.add(up);
  const upf = box(2.7, 2.7, 0.2, std(trim)); upf.position.set(0, h + 1.6, d / 2 - 0.1); g.add(upf);
  g.userData.glass = glass;
  return g;
}

export function pine(scale = 1, snow = true, seed = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.6, 3, 8), std('#5a3b24'));
  trunk.position.y = 1.5;
  trunk.castShadow = true;
  g.add(trunk);
  const green = std('#2f5d45', { roughness: 0.9, flatShading: true });
  const white = std('#f2f7fb', { roughness: 0.95, flatShading: true });
  for (let i = 0; i < 4; i++) {
    const r = 4.2 - i * 0.9;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 3.6, 8), green);
    cone.position.y = 3.4 + i * 2.2;
    cone.rotation.y = seed + i;
    cone.castShadow = true;
    cone.receiveShadow = true;
    g.add(cone);
    if (snow) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.72, 1.4, 8), white);
      cap.position.y = cone.position.y + 1.25;
      cap.rotation.y = seed + i;
      g.add(cap);
    }
  }
  g.scale.setScalar(scale);
  return g;
}

export function bulbs(tree, count = 40, seed = 3) {
  const R = rng(seed);
  const cols = ['#ffd36b', '#ff6b6b', '#7be0ff', '#a6ff7a', '#fff1c9'];
  for (let i = 0; i < count; i++) {
    const y = 3 + R() * 9;
    const rad = (4.2 - ((y - 3) / 9) * 3.6) * 0.95;
    const a = R() * Math.PI * 2;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), new THREE.MeshBasicMaterial({ color: cols[i % cols.length] }));
    b.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    b.userData.twinkle = R() * 6;
    tree.add(b);
  }
  const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshBasicMaterial({ color: '#ffe27a' }));
  star.position.y = 12.6;
  tree.add(star);
  return tree;
}

export function lamp(color = '#ffb347', withLight = false) {
  const g = new THREE.Group();
  const wood = std('#4b3423');
  const post = box(0.5, 9, 0.5, wood); post.position.y = 4.5; g.add(post);
  const arm = box(2.6, 0.4, 0.4, wood); arm.position.set(1.1, 8.6, 0); g.add(arm);
  const cage = box(1.1, 1.5, 1.1, std('#2a2a2a')); cage.position.set(2.1, 7.6, 0); g.add(cage);
  const glow = box(0.85, 1.2, 0.85, new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 2.4 }), { cast: false });
  glow.position.set(2.1, 7.6, 0); g.add(glow);
  if (withLight) {
    const l = new THREE.PointLight(color, 40, 22, 1.6);
    l.position.set(2.1, 7.2, 0.8);
    g.add(l);
  }
  return g;
}

export function lantern(color = '#d62828') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 12), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.2, roughness: 0.6 }));
  body.scale.y = 0.85;
  g.add(body);
  for (const y of [0.62, -0.62]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 12), std('#e9b949', { metalness: 0.4 })); cap.position.y = y; g.add(cap); }
  const tassel = box(0.12, 0.8, 0.12, std('#e9b949')); tassel.position.y = -1.1; g.add(tassel);
  return g;
}

export function fence(len = 10) {
  const g = new THREE.Group();
  const wood = std('#5b4030');
  for (let x = 0; x <= len; x += 2.5) { const p = box(0.4, 3, 0.4, wood); p.position.set(x - len / 2, 1.5, 0); g.add(p); }
  for (const y of [1, 2.2]) { const rail = box(len + 0.4, 0.35, 0.25, wood); rail.position.set(0, y, 0); g.add(rail); }
  return g;
}

export function sign(text, { w = 6, h = 3, post = true, paper = false, bg, fg } = {}) {
  const g = new THREE.Group();
  const board = box(w, h, 0.3, [std('#5a3b24'), std('#5a3b24'), std('#5a3b24'), std('#5a3b24'), texStd(signTex(text, { paper, bg, fg, w: 512, h: Math.round((512 * h) / w) })), std('#5a3b24')]);
  board.position.y = post ? 3.4 + h / 2 : 0;
  g.add(board);
  if (post) { const p = box(0.4, 3.6, 0.4, std('#4b3423')); p.position.y = 1.8; g.add(p); }
  g.userData.board = board;
  return g;
}

export function podium() {
  const g = new THREE.Group();
  const wood = texStd(planksTex('#7a4d2c', { vertical: true }));
  const base = box(3.4, 3.6, 2.2, wood, { r: 0.08 });
  base.position.y = 1.8;
  g.add(base);
  const top = box(3.8, 0.3, 2.6, std('#5c3a20'));
  top.position.set(0, 3.7, 0.1);
  top.rotation.x = -0.18;
  g.add(top);
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.2), std('#222'));
  mic.position.set(1.4, 4.3, 0.6);
  mic.rotation.x = 0.5;
  g.add(mic);
  return g;
}

export function table(w = 10, d = 4) {
  const g = new THREE.Group();
  const top = box(w, 0.4, d, texStd(planksTex('#6b4226')));
  top.position.y = 2.6;
  g.add(top);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.4, 2.6, 0.4, std('#4a2d19')); l.position.set((x * (w - 1)) / 2, 1.3, (z * (d - 1)) / 2); g.add(l); }
  return g;
}

export function chair(color = '#5a3720') {
  const g = new THREE.Group();
  const seat = box(2.2, 0.3, 2.2, std(color)); seat.position.y = 1.6; g.add(seat);
  const back = box(2.2, 2.6, 0.3, std(color)); back.position.set(0, 2.9, -1); g.add(back);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const l = box(0.25, 1.6, 0.25, std('#3b2414')); l.position.set(x * 0.9, 0.8, z * 0.9); g.add(l); }
  return g;
}

export function plate(food = true) {
  const g = new THREE.Group();
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.55, 0.12, 20), std('#f3f3f3', { roughness: 0.3 }));
  g.add(p);
  if (food) { const f = box(0.7, 0.4, 0.7, std('#c8662d'), { r: 0.15 }); f.position.y = 0.25; g.add(f); }
  return g;
}

export function log(len = 2.4) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.38, len, 10), std('#7a5232', { flatShading: true }));
  m.rotation.z = Math.PI / 2;
  m.castShadow = true;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

export function bonfire(seed = 5) {
  const g = new THREE.Group();
  const R = rng(seed);
  for (let i = 0; i < 12; i++) {
    const l = log(4 + R() * 2);
    l.rotation.y = (i / 12) * Math.PI * 2;
    l.children[0].rotation.x = 0.55;
    l.position.y = 1 + R() * 0.5;
    g.add(l);
  }
  const flames = new THREE.Group();
  const fc = ['#ffdd57', '#ff9f1c', '#ff5400'];
  for (let i = 0; i < 9; i++) {
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.9 + R() * 0.9, 3 + R() * 3, 6), new THREE.MeshBasicMaterial({ color: fc[i % 3], transparent: true, opacity: 0.92 }));
    f.position.set((R() - 0.5) * 2.2, 2.4 + R(), (R() - 0.5) * 2.2);
    f.userData.flame = R() * 10;
    flames.add(f);
  }
  g.add(flames);
  const l = new THREE.PointLight('#ff9a3c', 70, 34, 1.6);
  l.position.y = 4;
  l.userData.flicker = true;
  g.add(l);
  g.userData.flames = flames;
  g.userData.light = l;
  return g;
}

export function snowman() {
  const g = new THREE.Group();
  const w = std('#f7fbff', { roughness: 0.95 });
  for (const [r, y] of [[1.6, 1.4], [1.15, 3.6], [0.8, 5.2]]) { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), w); s.position.y = y; s.castShadow = true; g.add(s); }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.8, 8), std('#ff8c1a')); nose.rotation.x = Math.PI / 2; nose.position.set(0, 5.2, 0.95); g.add(nose);
  for (const x of [-0.28, 0.28]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), std('#111')); e.position.set(x, 5.45, 0.72); g.add(e); }
  const hat = box(1.1, 1, 1.1, std('#222')); hat.position.y = 6.3; g.add(hat);
  return g;
}

export function mountain(r = 30, h = 26, seed = 1) {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), std('#c9d6e3', { flatShading: true, roughness: 1 }));
  m.position.y = h / 2 - 2;
  m.rotation.y = seed;
  g.add(m);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.42, h * 0.42, 7), std('#ffffff', { flatShading: true }));
  cap.position.y = h - 2 - h * 0.21;
  cap.rotation.y = seed;
  g.add(cap);
  return g;
}

export function shovel() {
  const g = new THREE.Group();
  const h = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 4), std('#c9a46a'));
  h.position.y = -1;
  g.add(h);
  const blade = box(1.2, 0.1, 1.2, std('#2e6b3a'));
  blade.position.y = -3;
  blade.rotation.x = 0.4;
  g.add(blade);
  return g;
}

export function popsicle() {
  const g = new THREE.Group();
  const s = box(0.3, 1.6, 0.08, std('#e2c48e'), { r: 0.04 });
  g.add(s);
  return g;
}

export function crate(color = '#9b6b3d') {
  return box(2, 2, 2, texStd(planksTex(color)), { r: 0.05 });
}

// ---------- sky / weather ----------
export const TIMES = {
  ngay: { top: '#2f6fcf', mid: '#7fb8ea', bottom: '#cfe3f5', sun: '#fff6e8', sunI: 2.1, hemi: ['#cfe6ff', '#7f8ea0', 0.8], fog: '#c9def2', exposure: 0.82, sunPos: [30, 50, 25], windows: 0 },
  chieu: { top: '#6a7fb8', mid: '#f2b38a', bottom: '#ffd9a8', sun: '#ffc58a', sunI: 2.4, hemi: ['#ffd7b0', '#6f6a7a', 0.9], fog: '#f0c7a5', exposure: 1.0, sunPos: [-40, 18, 20], windows: 0.6 },
  toi: { top: '#0c1430', mid: '#23305e', bottom: '#46507e', sun: '#9fb4ff', sunI: 0.55, hemi: ['#5866a8', '#1a1a2a', 0.55], fog: '#2a3460', exposure: 1.15, sunPos: [20, 40, -10], windows: 1.6 },
};

export function skyDome(time) {
  const T = TIMES[time] || TIMES.ngay;
  const c = canvasTex(`sky:${time}`, 16, 512, (g, w, h) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, T.top); grd.addColorStop(0.42, T.mid); grd.addColorStop(0.5, T.bottom); grd.addColorStop(1, T.bottom);
    g.fillStyle = grd; g.fillRect(0, 0, w, h);
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(400, 32, 16), new THREE.MeshBasicMaterial({ map: c, side: THREE.BackSide, fog: false, depthWrite: false }));
  return m;
}

export function snowfall(count = 1600, area = 80, seed = 9) {
  const R = rng(seed);
  const base = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) { base[i * 3] = (R() - 0.5) * area; base[i * 3 + 1] = R() * 40; base[i * 3 + 2] = (R() - 0.5) * area; }
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(base);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const dot = canvasTex('flake', 32, 32, (g) => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size: 0.35, map: dot, transparent: true, depthWrite: false, color: '#ffffff' }));
  pts.userData.update = (t) => {
    for (let i = 0; i < count; i++) {
      const y = base[i * 3 + 1] - t * 3.2;
      pos[i * 3 + 1] = ((y % 40) + 40) % 40;
      pos[i * 3] = base[i * 3] + Math.sin(t * 0.8 + i) * 0.6;
    }
    geo.attributes.position.needsUpdate = true;
  };
  pts.frustumCulled = false;
  return pts;
}

// ---------- sets ----------
// Each set returns { group, spots, focus, interior } — spots are named places
// for actors: [x, z, facingDegrees].
export const SETS = {
  'lang-tuyet'(o) {
    const g = new THREE.Group();
    const R = rng(o.seed || 11);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    g.add(ground);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(9, 300), std('#c4cfdc', { roughness: 0.9 }));
    road.rotation.x = -Math.PI / 2;
    road.position.y = 0.02;
    road.receiveShadow = true;
    g.add(road);
    const colors = ['#3f6fb5', '#4f8a5b', '#b0473f', '#7b5aa6', '#c98a3b', '#2f8f8f', '#5a7fb0'];
    for (let i = -3; i <= 4; i++) {
      for (const side of [-1, 1]) {
        const hh = house({ color: colors[(i + 10 + (side > 0 ? 3 : 0)) % colors.length], h: 7 + R() * 3, w: 11 + R() * 3, windows: R() > 0.4 ? 2 : 1 });
        at(hh, side * 15, 0, i * -18, side > 0 ? -Math.PI / 2 : Math.PI / 2);
        g.add(hh);
        if (R() > 0.35) g.add(at(pine(0.9 + R() * 0.5, true, i), side * (26 + R() * 8), 0, i * -18 + 9));
      }
      g.add(at(lamp('#ffb347', i === 0 || i === -1), -6, 0, i * -18 + 6, 0));
      if (i % 2 === 0) g.add(at(fence(10), 7, 0, i * -18 + 4, Math.PI / 2));
    }
    for (let i = 0; i < 7; i++) g.add(at(mountain(40 + R() * 25, 30 + R() * 25, i), (R() - 0.5) * 300, 0, -170 - R() * 60));
    g.add(at(snowman(), 7, 0, -9, -0.6));
    return { group: g, spots: { duong: [0, 0, 0], 'le-trai': [-4, 3, 20], 'le-phai': [4, 3, -20], cua: [-8, -2, 90], xa: [0, -30, 0] }, snow: true };
  },

  'quang-truong'(o) {
    const g = new THREE.Group();
    const R = rng(o.seed || 21);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    g.add(ground);
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(22, 40), std('#cdd6e0', { roughness: 0.9 }));
    plaza.rotation.x = -Math.PI / 2;
    plaza.position.y = 0.02;
    plaza.receiveShadow = true;
    g.add(plaza);
    const tree = bulbs(pine(1.5, true, 2), 70, 4);
    at(tree, 0, 0, -16);
    g.add(tree);
    const colors = ['#3f6fb5', '#4f8a5b', '#b0473f', '#7b5aa6', '#c98a3b', '#2f8f8f'];
    for (let i = 0; i < 9; i++) {
      const a = Math.PI * 0.62 + (i / 8) * Math.PI * 1.76;
      const hh = house({ color: colors[i % colors.length], h: 8 + R() * 3, windows: 2 });
      at(hh, Math.cos(a) * 40, 0, Math.sin(a) * 40, -a - Math.PI / 2);
      g.add(hh);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      g.add(at(lamp('#ffb347', i < 2), Math.cos(a) * 21, 0, Math.sin(a) * 21, -a));
    }
    // red lanterns strung between two poles
    for (let i = 0; i < 7; i++) { const l = lantern(); l.position.set(-12 + i * 4, 10.5 - Math.sin((i / 6) * Math.PI) * 1.6, -9); g.add(l); }
    const rope = box(26, 0.08, 0.08, std('#333')); rope.position.set(0, 11, -9); g.add(rope);
    for (const x of [-13.5, 13.5]) { const p = box(0.5, 11.5, 0.5, std('#4b3423')); p.position.set(x, 5.75, -9); g.add(p); }
    for (let i = 0; i < 6; i++) g.add(at(mountain(40 + R() * 25, 30 + R() * 25, i), (R() - 0.5) * 300, 0, -170 - R() * 60));
    const pd = podium();
    at(pd, 0, 0, -5);
    g.add(pd);
    if (o.bonfire) g.add(at(bonfire(), 0, 0, 4));
    return { group: g, spots: { buc: [0, -7.2, 0], 'canh-buc': [-5, -5, 20], giua: [0, 4, 0], 'dam-dong': [0, 10, 180], 'truoc-cay': [0, -10, 0] }, snow: true };
  },

  'trong-nha'(o) {
    const g = new THREE.Group();
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), texStd(planksTex('#7a5230', { vertical: true })));
    floor.material.map.wrapS = floor.material.map.wrapT = THREE.RepeatWrapping;
    floor.material.map.repeat.set(5, 5);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);
    const wallTex = planksTex(o.wall || '#8b5a34', { vertical: true });
    const wallMat = texStd(wallTex);
    const back = box(40, 16, 1, wallMat); back.position.set(0, 8, -12); g.add(back);
    const left = box(1, 16, 40, wallMat); left.position.set(-16, 8, 0); g.add(left);
    const right = box(1, 16, 40, wallMat); right.position.set(16, 8, 0); g.add(right);
    // window to snowy outside
    const outside = canvasTex('outside', 256, 256, (c, w, h) => {
      const grd = c.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#9cc9ee'); grd.addColorStop(0.6, '#e8f2fb'); grd.addColorStop(1, '#ffffff');
      c.fillStyle = grd; c.fillRect(0, 0, w, h);
      c.fillStyle = '#2f5d45'; for (let i = 0; i < 6; i++) { const x = 20 + i * 44; c.beginPath(); c.moveTo(x, 120); c.lineTo(x - 22, 190); c.lineTo(x + 22, 190); c.fill(); }
      c.fillStyle = '#f4f8fc'; c.fillRect(0, 186, w, 70);
    });
    const win = new THREE.Mesh(new THREE.PlaneGeometry(12, 7), new THREE.MeshBasicMaterial({ map: outside }));
    win.position.set(0, 8.5, -11.45);
    g.add(win);
    const trim = std('#efe8da');
    for (const [w, h, x, y] of [[13, 0.5, 0, 12.1], [13, 0.5, 0, 4.9], [0.5, 7.6, -6.3, 8.5], [0.5, 7.6, 6.3, 8.5], [0.3, 7, 0, 8.5], [12, 0.3, 0, 8.5]]) { const b = box(w, h, 0.6, trim); b.position.set(x, y, -11.3); g.add(b); }
    for (const sx of [-1, 1]) { const cur = box(2.2, 9, 0.4, std('#b8383b', { roughness: 0.95 })); cur.position.set(sx * 7.8, 8.4, -11.1); g.add(cur); }
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(18, 12), texStd(rugTex()));
    rug.rotation.x = -Math.PI / 2;
    rug.position.set(0, 0.03, 0);
    rug.receiveShadow = true;
    g.add(rug);
    const tb = table(10, 4.5);
    at(tb, 0, 0, -3);
    g.add(tb);
    for (const x of [-3, 0, 3]) g.add(at(plate(o.food !== false), x, 2.86, -3));
    g.add(at(chair(), -7, 0, 2, Math.PI * 0.8));
    const lampL = new THREE.PointLight('#ffcf8a', 120, 40, 1.5);
    lampL.position.set(4, 11, 4);
    g.add(lampL);
    const shade = box(2, 1.2, 2, new THREE.MeshStandardMaterial({ color: '#ffdca0', emissive: '#ffc070', emissiveIntensity: 1.6 }), { cast: false });
    shade.position.set(4, 13.2, 4);
    g.add(shade);
    // a few frames on the wall
    for (const [x, c] of [[-11, '#c9a46a'], [11, '#8fb3c9']]) { const f = box(3, 3.6, 0.3, std(c)); f.position.set(x, 9, -11.4); g.add(f); }
    return { group: g, spots: { ban: [0, 0.5, 0], 'ban-trai': [-4.2, -3, 90], 'ban-phai': [4.2, -3, -90], 'sau-ban': [0, -6.4, 0], ghe: [-7, 2, 144], 'cua-so': [0, -9, 180], giua: [0, 3, 0] }, interior: true };
  },

  'cua-nha'(o) {
    const g = new THREE.Group();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ map: snowTex(), roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    g.add(ground);
    const hh = house({ color: o.houseColor || '#3f6fb5', w: 16, h: 10, d: 12 });
    at(hh, 0, 0, -6);
    g.add(hh);
    const step = box(5, 0.6, 2.2, std('#8a6a4f')); step.position.set(0, 0.3, 1.1); g.add(step);
    g.add(at(lamp('#ffb347', true), 6, 0, 3, Math.PI));
    g.add(at(pine(1.1, true, 3), -14, 0, -2));
    g.add(at(pine(0.9, true, 5), 15, 0, -4));
    g.add(at(fence(14), -13, 0, 6));
    const neighbor = house({ color: '#4f8a5b', w: 12, h: 8 });
    at(neighbor, -24, 0, -14, 0.3);
    g.add(neighbor);
    return { group: g, spots: { cua: [0, 2.6, 180], truoc: [0, 6, 0], 'truoc-trai': [-3, 6, 20], 'truoc-phai': [3, 6, -20] }, snow: true };
  },

  'lop-hoc'(o) {
    const g = new THREE.Group();
    const tiles = canvasTex('tiles', 128, 128, (c, w, h) => {
      c.fillStyle = '#d8d2c4'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#b9b2a2'; c.fillRect(0, 0, w / 2, h / 2); c.fillRect(w / 2, h / 2, w / 2, h / 2);
    }, { repeat: [12, 12] });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(48, 48), new THREE.MeshStandardMaterial({ map: tiles, roughness: 0.5 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    g.add(floor);
    const wall = std('#efe3c8', { roughness: 0.9 });
    const lower = std('#5f8f7a', { roughness: 0.8 });
    const back = box(48, 16, 1, wall); back.position.set(0, 8, -15); g.add(back);
    const rear = box(48, 16, 1, wall); rear.position.set(0, 8, 20); g.add(rear);
    const ceil = box(48, 0.5, 48, std('#f4efe4')); ceil.position.set(0, 16, 0); g.add(ceil);
    const backLow = box(48, 3, 1.1, lower); backLow.position.set(0, 1.5, -14.9); g.add(backLow);
    for (const sx of [-1, 1]) {
      const side = box(1, 16, 48, wall); side.position.set(sx * 18, 8, 0); g.add(side);
      const low = box(1.1, 3, 48, lower); low.position.set(sx * 17.9, 1.5, 0); g.add(low);
    }
    // blackboard
    const board = canvasTex(`board:${o.board || ''}`, 1024, 384, (c, w, h) => {
      c.fillStyle = '#23423a'; c.fillRect(0, 0, w, h);
      c.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 30; i++) c.fillRect((i * 97) % w, (i * 53) % h, 120, 8);
      c.fillStyle = '#f4f1e6'; c.textAlign = 'center'; c.textBaseline = 'middle';
      const lines = String(o.board ?? 'KIỂM TRA 15 PHÚT').split('\n');
      c.font = '800 86px "Be Vietnam Pro", "Segoe UI", sans-serif';
      lines.forEach((l, i) => c.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * 100));
    });
    const bb = box(18, 6.5, 0.4, [std('#6b4a2b'), std('#6b4a2b'), std('#6b4a2b'), std('#6b4a2b'), texStd(board, { roughness: 0.95 }), std('#6b4a2b')]);
    bb.position.set(0, 8.2, -14.3);
    g.add(bb);
    const frame = box(18.8, 7.2, 0.3, std('#8a6a44')); frame.position.set(0, 8.2, -14.5); g.add(frame);
    // windows on the left with daylight
    for (const z of [-8, 0, 8]) {
      const win = box(0.3, 6, 5, new THREE.MeshStandardMaterial({ color: '#cfe9ff', emissive: '#cfe9ff', emissiveIntensity: 1.1 }));
      win.position.set(-17.4, 8.5, z);
      g.add(win);
      const bar = box(0.5, 6, 0.3, std('#f4efe4')); bar.position.set(-17.3, 8.5, z); g.add(bar);
    }
    // clock
    const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.2, 28), std('#ffffff'));
    clock.rotation.x = Math.PI / 2;
    clock.position.set(11, 12.5, -14.3);
    g.add(clock);
    const hand = box(0.12, 0.9, 0.1, std('#111')); hand.position.set(11, 12.8, -14.15); g.add(hand);
    // desks
    const deskTop = texStd(planksTex('#b9864f'));
    const spots = { bang: [0, -11.5, 0], 'ban-gv': [6, -9, -30], giua: [0, -4, 0] };
    let n = 1;
    for (const z of [-2, 4, 10]) {
      for (const x of [-8, 0, 8]) {
        const d = new THREE.Group();
        const top = box(4.4, 0.3, 2.6, deskTop); top.position.y = 3.1; d.add(top);
        const body = box(4.2, 1.2, 2.4, std('#7c8f9f')); body.position.y = 2.4; d.add(body);
        for (const lx of [-1.9, 1.9]) { const l = box(0.25, 2.4, 2.2, std('#6d7580')); l.position.set(lx, 1.2, 0); d.add(l); }
        const paper = box(1.2, 0.04, 1.6, std('#d9d6cc', { roughness: 1 })); paper.position.set(0, 3.27, 0.2); d.add(paper);
        at(d, x, 0, z);
        g.add(d);
        const ch = chair('#6d7580');
        at(ch, x, 0, z + 2.6, Math.PI);
        ch.scale.setScalar(0.85);
        g.add(ch);
        spots[`ghe-${n}`] = [x, z + 2.4, 180];
        n++;
      }
    }
    const tdesk = box(6, 3, 3, texStd(planksTex('#7a4d2c'))); tdesk.position.set(6, 1.5, -9); g.add(tdesk);
    const light = new THREE.PointLight('#fff6e0', 70, 50, 1.4); light.position.set(0, 14, 0); g.add(light);
    return { group: g, spots, interior: true };
  },

  'hanh-lang'(o) {
    const g = new THREE.Group();
    const L = 70;
    const carpet = canvasTex('carpet', 128, 256, (c, w, h) => {
      c.fillStyle = '#5a1418'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#c99a4b'; c.fillRect(10, 0, 6, h); c.fillRect(w - 16, 0, 6, h);
      c.fillStyle = '#7a2228'; for (let y = 20; y < h; y += 48) { c.beginPath(); c.moveTo(w / 2, y); c.lineTo(w / 2 + 16, y + 16); c.lineTo(w / 2, y + 32); c.lineTo(w / 2 - 16, y + 16); c.fill(); }
    }, { repeat: [1, 14] });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, L), new THREE.MeshStandardMaterial({ map: carpet, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -L / 2 + 14;
    floor.receiveShadow = true;
    g.add(floor);
    const paper = canvasTex('wallpaper', 128, 128, (c, w, h) => {
      c.fillStyle = '#5b4a36'; c.fillRect(0, 0, w, h);
      c.fillStyle = '#4a3b2b'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 14, h);
      c.fillStyle = '#6b5a44'; for (let x = 16; x < w; x += 32) for (let y = 8; y < h; y += 32) c.fillRect(x - 3, y, 6, 6);
    }, { repeat: [L / 8, 2] });
    for (const sx of [-1, 1]) {
      const wall = box(0.6, 11, L, new THREE.MeshStandardMaterial({ map: paper, roughness: 0.9 }));
      wall.position.set(sx * 5.3, 5.5, -L / 2 + 14);
      g.add(wall);
      const rail = box(0.8, 0.4, L, std('#3a2618')); rail.position.set(sx * 5, 3.4, -L / 2 + 14); g.add(rail);
    }
    const ceil = box(11, 0.5, L, std('#2a2420')); ceil.position.set(0, 11, -L / 2 + 14); g.add(ceil);
    const end = box(11, 11, 0.5, std('#1a1412')); end.position.set(0, 5.5, -L + 14); g.add(end);
    const start = o.doorStart ?? 50;
    let k = 0;
    for (let z = 8; z > -L + 18; z -= 9) {
      for (const sx of [-1, 1]) {
        const num = String(start + k).padStart(3, '0');
        const door = box(0.3, 7, 3.6, std('#3b2414'));
        door.position.set(sx * 4.95, 3.5, z);
        g.add(door);
        const fr = box(0.2, 7.6, 4.2, std('#24160c')); fr.position.set(sx * 5.02, 3.8, z); g.add(fr);
        const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), new THREE.MeshStandardMaterial({ map: signTex(num, { bg: '#c9a24a', fg: '#2a1a0a', w: 256, h: 128 }), roughness: 0.4, metalness: 0.3 }));
        plate.position.set(sx * 4.78, 7.8, z);
        plate.rotation.y = -sx * Math.PI / 2;
        g.add(plate);
        k++;
      }
      // ceiling lamp
      const shade = box(1.4, 0.4, 1.4, new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffcf8a', emissiveIntensity: 1.8 }), { cast: false });
      shade.position.set(0, 10.6, z);
      shade.userData.flickerLamp = z;
      g.add(shade);
      if (z > -24) {
        const l = new THREE.PointLight('#ffcf8a', 45, 18, 1.6);
        l.position.set(0, 9.8, z);
        l.userData.flickerLamp = z;
        g.add(l);
      }
    }
    return { group: g, spots: { dau: [0, 10, 180], giua: [0, 0, 180], 'canh-cua': [-2.4, -5, -90], cuoi: [0, -34, 180], 'sau-lung': [0, 16, 180] }, interior: true, dark: true };
  },

  'vuot-may'(o) {
    const g = new THREE.Group();
    const R = rng(o.seed || 31);
    const cols = ['#ff5d8f', '#3ddc97', '#4cc9f0', '#ffd166', '#a78bfa', '#ff9f1c'];
    const path = [[0, 8, 0], [0, 0, 1.5], [-3, -8, 3], [2, -15, 4.5], [-1, -23, 6], [3, -31, 7.5], [0, -40, 9]];
    const spots = {};
    path.forEach(([x, z, y], i) => {
      const big = i === 0 || i === path.length - 1;
      const p = box(big ? 9 : 4.2, 1, big ? 9 : 4.2, std(cols[i % cols.length], { roughness: 0.45 }), { r: 0.3 });
      p.position.set(x, y - 0.5, z);
      g.add(p);
      spots[`b${i + 1}`] = [x, z, 180, y];
    });
    // a red "do not touch" block and a spinning bar
    const kill = box(4.4, 1.1, 2.2, new THREE.MeshStandardMaterial({ color: '#ff2d2d', emissive: '#ff2d2d', emissiveIntensity: 0.9 }), { r: 0.15 });
    kill.position.set(-0.5, 2.3, -11.5);
    g.add(kill);
    const bar = box(7, 0.5, 0.5, std('#ffffff'), { r: 0.1 });
    bar.position.set(-1, 7.2, -23);
    bar.userData.spin = 2.2;
    g.add(bar);
    // checkpoint flag
    const pole = box(0.25, 5, 0.25, std('#dddddd')); pole.position.set(3, 11.5, -40); g.add(pole);
    const flag = box(2.2, 1.3, 0.1, new THREE.MeshStandardMaterial({ color: '#3ddc97', emissive: '#3ddc97', emissiveIntensity: 0.4 })); flag.position.set(4.1, 13.3, -40); g.add(flag);
    // clouds
    const cloud = std('#ffffff', { roughness: 1 });
    for (let i = 0; i < 26; i++) {
      const c = new THREE.Group();
      for (let k = 0; k < 5; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(2 + R() * 2.5, 12, 10), cloud); s.position.set(k * 2.4 - 5, R() * 1.5, R() * 2); c.add(s); }
      c.position.set((R() - 0.5) * 140, -14 + R() * 10, 20 - R() * 140);
      c.scale.setScalar(1 + R() * 1.5);
      g.add(c);
    }
    return { group: g, spots, sky: true };
  },
};
SETS['dong-lua'] = (o) => SETS['quang-truong']({ ...o, bonfire: true });
