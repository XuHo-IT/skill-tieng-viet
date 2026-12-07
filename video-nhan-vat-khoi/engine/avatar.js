// Blocky avatar: head, torso, two arms, two legs, pivoting at the joints.
// Units: 1 = one block. Feet at y=0, top of head ≈ 5.2.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { faceTex, shirtTex, pantsTex } from './tex.js';

const geoCache = new Map();
function rbox(w, h, d, r = 0.08) {
  const k = `${w}:${h}:${d}:${r}`;
  if (!geoCache.has(k)) geoCache.set(k, new RoundedBoxGeometry(w, h, d, 3, r));
  return geoCache.get(k);
}
const matCache = new Map();
function mat(key, make) {
  if (!matCache.has(key)) matCache.set(key, make());
  return matCache.get(key);
}
const plain = (color, rough = 0.62) => mat(`p:${color}:${rough}`, () => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0 }));
const texMat = (tex, key) => mat(`t:${key}`, () => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }));

export const SKINS = { vang: '#f3c641', sang: '#f6d2b0', ngam: '#d9a477', nau: '#8d5a3b', trang: '#efe6dc', xam: '#cfc7bd' };

function mesh(geo, material, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

/** BoxGeometry face order: +x, -x, +y, -y, +z (front), -z (back). */
function faces(side, front, top = side, back = side) {
  return [side, side, top, side, front, back];
}

export class Avatar {
  constructor(spec = {}) {
    this.spec = spec;
    const skin = SKINS[spec.skin] || spec.skin || SKINS.sang;
    const shirt = spec.shirt || { color: '#3f7fd1', style: 'tron' };
    const sc = typeof shirt === 'string' ? { color: shirt, style: 'tron' } : shirt;
    const pants = spec.pants || '#2c3446';
    const shoes = spec.shoes || '#262626';
    this.skin = skin;
    this.faceName = spec.face || 'binh-thuong';
    this.root = new THREE.Group();
    this.body = new THREE.Group(); // bob/lean lives here
    this.root.add(this.body);

    const puff = sc.style === 'ao-phao' ? 0.18 : 0;
    // torso
    const torsoSide = texMat(shirtTex(sc.color, sc.style, 'torso'), `${sc.color}:${sc.style}:t`);
    const torsoFront = texMat(shirtTex(sc.color, sc.style, 'front'), `${sc.color}:${sc.style}:f`);
    this.torso = mesh(rbox(2 + puff, 2 + puff * 0.5, 1 + puff), faces(torsoSide, torsoFront));
    this.torso.position.y = 3;
    this.body.add(this.torso);

    // head on a neck pivot
    this.neck = new THREE.Group();
    this.neck.position.y = 4;
    this.body.add(this.neck);
    this.headMats = { side: plain(skin, 0.55), front: new THREE.MeshStandardMaterial({ map: faceTex(skin, this.faceName), roughness: 0.55 }) };
    this.head = mesh(rbox(1.25, 1.2, 1.2, 0.2), faces(this.headMats.side, this.headMats.front));
    this.head.position.y = 0.62 + (spec.tall ? 0.05 : 0);
    this.neck.add(this.head);
    this.addHair(spec.hair, spec.hat);
    for (const x of spec.extras || []) this.addExtra(x, sc);

    // arms (pivot at shoulder)
    const armSkin = spec.shortSleeve;
    const armMat = texMat(shirtTex(sc.color, sc.style, 'arm'), `${sc.color}:${sc.style}:a`);
    this.armL = new THREE.Group();
    this.armR = new THREE.Group();
    for (const [arm, sx] of [[this.armL, -1], [this.armR, 1]]) {
      arm.position.set(sx * (1.5 + puff * 0.5), 3.85, 0);
      const a = mesh(rbox(1 + puff * 0.6, 2, 1 + puff * 0.6), armSkin ? plain(skin) : armMat);
      a.position.y = -0.85;
      arm.add(a);
      if (armSkin) {
        const sleeve = mesh(rbox(1.04, 0.8, 1.04), armMat);
        sleeve.position.y = -0.2;
        arm.add(sleeve);
      } else {
        const hand = mesh(rbox(0.96, 0.32, 0.96, 0.1), plain(skin));
        hand.position.y = -1.78;
        arm.add(hand);
      }
      arm.userData.hand = new THREE.Object3D();
      arm.userData.hand.position.y = -1.9;
      arm.add(arm.userData.hand);
      this.body.add(arm);
    }
    // legs (pivot at hip)
    const legMat = texMat(pantsTex(pants, shoes), `${pants}:${shoes}`);
    this.legL = new THREE.Group();
    this.legR = new THREE.Group();
    for (const [leg, sx] of [[this.legL, -1], [this.legR, 1]]) {
      leg.position.set(sx * 0.5, 2, 0);
      const l = mesh(rbox(0.98, 2, 1), legMat);
      l.position.y = -1;
      leg.add(l);
      this.body.add(leg);
    }
    this.held = null;
  }

  addHair(hair, hat) {
    const h = typeof hair === 'string' ? { style: hair } : hair || { style: 'ngan' };
    const color = h.color || '#3b2416';
    const m = plain(color, 0.8);
    const add = (w, ht, d, x, y, z, r = 0.1, material = m) => {
      const b = mesh(rbox(w, ht, d, r), material);
      b.position.set(x, y, z);
      this.head.add(b);
      return b;
    };
    const style = h.style;
    if (style === 'ngan' || style === 'dai' || style === 'xu' || style === 'buoi' || style === 'mai') {
      add(1.38, 0.42, 1.36, 0, 0.5, -0.02, 0.16);
      add(1.36, 0.9, 0.3, 0, 0.12, -0.55, 0.12);
      if (style === 'mai') {
        add(1.3, 0.38, 0.32, 0, 0.32, 0.55, 0.14);
      } else {
        add(0.5, 0.3, 0.26, -0.35, 0.3, 0.56, 0.1);
        add(0.42, 0.24, 0.26, 0.22, 0.34, 0.56, 0.1);
      }
      add(0.28, 0.7, 1.1, -0.66, 0.16, -0.05, 0.1);
      add(0.28, 0.7, 1.1, 0.66, 0.16, -0.05, 0.1);
      if (style === 'xu') for (let i = 0; i < 5; i++) add(0.36, 0.34, 0.36, -0.5 + i * 0.25, 0.76 + (i % 2) * 0.08, -0.2 + (i % 3) * 0.2, 0.12).rotation.set(i * 0.4, i, i * 0.3);
      if (style === 'dai') { add(1.4, 1.5, 0.36, 0, -0.5, -0.56, 0.14); add(0.3, 1.3, 0.9, -0.7, -0.4, -0.15, 0.12); add(0.3, 1.3, 0.9, 0.7, -0.4, -0.15, 0.12); }
      if (style === 'buoi') { const s = mesh(new THREE.SphereGeometry(0.36, 16, 12), m); s.position.set(0, 0.7, -0.6); this.head.add(s); }
    } else if (style === 'bac' || style === 'hoi') {
      add(0.3, 0.55, 0.9, -0.67, 0.2, -0.12, 0.12);
      add(0.3, 0.55, 0.9, 0.67, 0.2, -0.12, 0.12);
      add(1.3, 0.5, 0.3, 0, 0.18, -0.56, 0.12);
      if (style === 'bac') add(1.32, 0.26, 1.2, 0, 0.62, -0.05, 0.12);
    }
    if (hat) {
      const ht = typeof hat === 'string' ? { style: hat } : hat;
      const hm = plain(ht.color || '#c0392b', 0.85);
      if (ht.style === 'mu-len') {
        const b = mesh(rbox(1.42, 0.7, 1.42, 0.28), hm); b.position.set(0, 0.48, -0.02); this.head.add(b);
        const r = mesh(rbox(1.46, 0.22, 1.46, 0.08), plain(ht.trim || '#f2f2f2', 0.9)); r.position.set(0, 0.2, -0.02); this.head.add(r);
        if (ht.pom !== false) { const p = mesh(new THREE.SphereGeometry(0.22, 14, 10), plain(ht.trim || '#f2f2f2', 0.95)); p.position.set(0, 0.92, 0); this.head.add(p); }
      } else if (ht.style === 'mu-tron') {
        const b = mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.5, 24), hm); b.position.set(0, 0.8, 0); this.head.add(b);
        const r = mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.08, 28), hm); r.position.set(0, 0.58, 0); this.head.add(r);
      } else if (ht.style === 'non-la') {
        const c = mesh(new THREE.ConeGeometry(1.25, 0.8, 28), plain('#e3c77d', 0.9)); c.position.set(0, 1.05, 0); this.head.add(c);
      } else if (ht.style === 'mu-luoi-trai') {
        const b = mesh(rbox(1.36, 0.42, 1.36, 0.18), hm); b.position.set(0, 0.55, 0); this.head.add(b);
        const v = mesh(rbox(1.2, 0.08, 0.6, 0.03), hm); v.position.set(0, 0.36, 0.85); this.head.add(v);
      }
    }
  }

  addExtra(name, sc) {
    if (name === 'tai-nghe') {
      const m = plain('#ffffff', 0.95);
      for (const sx of [-1, 1]) { const e = mesh(new THREE.SphereGeometry(0.34, 16, 12), m); e.scale.set(0.7, 1, 1); e.position.set(sx * 0.7, 0.05, 0); this.head.add(e); }
      const band = mesh(new THREE.TorusGeometry(0.72, 0.06, 8, 24, Math.PI), plain('#3a3a3a')); band.position.y = 0.05; band.rotation.z = 0; this.head.add(band);
    } else if (name === 'khan') {
      const m = plain('#2f4fb8', 0.9);
      const ring = mesh(rbox(1.5, 0.34, 1.2, 0.14), m); ring.position.set(0, 4.05, 0); this.body.add(ring);
      const tail = mesh(rbox(0.36, 1.1, 0.16, 0.06), m); tail.position.set(0.45, 3.5, 0.55); this.body.add(tail);
    } else if (name === 'kinh') {
      const m = plain('#222', 0.4);
      for (const sx of [-1, 1]) { const g = mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 20), m); g.position.set(sx * 0.3, 0.1, 0.61); this.head.add(g); }
    } else if (name === 'tui') {
      const b = mesh(rbox(1.6, 1.8, 0.6, 0.2), plain('#c0392b')); b.position.set(0, 3, -0.8); this.body.add(b);
    }
  }

  setFace(name, talk = 0) {
    const key = `${name}:${talk > 0.5}`;
    if (this._face === key) return;
    this._face = key;
    this.headMats.front.map = faceTex(this.skin, name, talk);
    this.headMats.front.needsUpdate = true;
  }

  hold(obj) {
    if (this.held) this.held.parent?.remove(this.held);
    this.held = obj;
    if (obj) this.body.add(obj);
  }

  /**
   * Pose at local time τ (seconds into the shot). Procedural, so any frame can
   * be rendered on its own — the recorder jumps straight to frame n.
   */
  pose(action, τ, o = {}) {
    const s = Math.sin, c = Math.cos;
    const r = (x) => THREE.MathUtils.degToRad(x);
    const A = this;
    const ph = (o.phase || 0) + τ;
    // reset
    for (const g of [A.armL, A.armR, A.legL, A.legR, A.neck]) g.rotation.set(0, 0, 0);
    A.body.position.set(0, 0, 0);
    A.body.rotation.set(0, 0, 0);
    const breathe = s(ph * 2.2) * 0.03;
    A.body.position.y = breathe;
    A.armL.rotation.z = -r(4) - breathe * 0.6;
    A.armR.rotation.z = r(4) + breathe * 0.6;
    let talk = 0;
    switch (action) {
      case 'noi': // talking with gestures
      case 'ke': {
        A.neck.rotation.x = s(ph * 5) * 0.06;
        A.neck.rotation.y = s(ph * 1.3) * 0.12;
        A.armR.rotation.x = -r(35) - s(ph * 3) * r(18);
        A.armR.rotation.z = r(12);
        if (action === 'ke') { A.armL.rotation.x = -r(30) - c(ph * 2.6) * r(15); A.armL.rotation.z = -r(14); }
        talk = s(ph * 14) > 0 ? 1 : 0;
        break;
      }
      case 'vay-tay':
        A.armR.rotation.z = r(160) + s(ph * 9) * r(18);
        A.neck.rotation.z = s(ph * 3) * 0.06;
        break;
      case 'di':
      case 'chay': {
        const sp = action === 'chay' ? 11 : 6.5;
        const amp = action === 'chay' ? 55 : 32;
        A.legL.rotation.x = s(ph * sp) * r(amp);
        A.legR.rotation.x = -s(ph * sp) * r(amp);
        A.armL.rotation.x = -s(ph * sp) * r(amp * 0.9);
        A.armR.rotation.x = s(ph * sp) * r(amp * 0.9);
        A.body.position.y = Math.abs(s(ph * sp)) * (action === 'chay' ? 0.25 : 0.1);
        if (action === 'chay') A.body.rotation.x = r(8);
        break;
      }
      case 'nhay': {
        const j = Math.max(0, s(ph * 4.2));
        A.body.position.y = j * 1.6;
        A.armL.rotation.z = -r(20 + j * 140);
        A.armR.rotation.z = r(20 + j * 140);
        A.legL.rotation.x = -j * r(25);
        A.legR.rotation.x = j * r(10);
        break;
      }
      case 'ngoi-dat':
        A.body.position.y = -1.45;
        A.legL.rotation.x = -r(90);
        A.legR.rotation.x = -r(90);
        A.armL.rotation.x = -r(30);
        A.armR.rotation.x = -r(30);
        break;
      case 'ngoi':
        A.body.position.y = -0.45;
        A.legL.rotation.x = -r(90);
        A.legR.rotation.x = -r(90);
        A.armL.rotation.x = -r(40);
        A.armR.rotation.x = -r(40);
        A.neck.rotation.x = s(ph * 0.8) * 0.04;
        break;
      case 'ngoi-buon':
        A.body.position.y = -0.45;
        A.legL.rotation.x = -r(90);
        A.legR.rotation.x = -r(90);
        A.armL.rotation.x = -r(70);
        A.armR.rotation.x = -r(70);
        A.neck.rotation.x = r(18);
        break;
      case 'ngac-nhien': {
        const k = Math.min(1, τ * 5);
        A.armL.rotation.z = -r(10 + 120 * k);
        A.armR.rotation.z = r(10 + 120 * k);
        A.armL.rotation.x = -r(20 * k);
        A.armR.rotation.x = -r(20 * k);
        A.body.position.y = Math.max(0, s(Math.min(τ, 0.4) * Math.PI / 0.4)) * 0.5;
        A.neck.rotation.x = -r(8 * k);
        break;
      }
      case 'khoc':
        A.armL.rotation.x = -r(150); A.armL.rotation.z = r(25);
        A.armR.rotation.x = -r(150); A.armR.rotation.z = -r(25);
        A.neck.rotation.x = r(14) + s(ph * 12) * 0.04;
        A.body.position.y = s(ph * 12) * 0.04;
        break;
      case 'chi':
        A.armR.rotation.x = -r(90);
        A.armR.rotation.z = r(6);
        A.neck.rotation.y = r(6);
        talk = s(ph * 13) > 0.2 ? 1 : 0;
        break;
      case 'cam': // holding something in front with both hands
        A.armL.rotation.x = -r(80); A.armL.rotation.z = r(14);
        A.armR.rotation.x = -r(80); A.armR.rotation.z = -r(14);
        A.neck.rotation.x = s(ph * 1.5) * 0.04;
        break;
      case 'giơ-bang':
      case 'gio-bang':
        A.armL.rotation.x = -r(165); A.armL.rotation.z = r(10);
        A.armR.rotation.x = -r(165); A.armR.rotation.z = -r(10);
        A.body.position.y += Math.abs(s(ph * 3)) * 0.08;
        break;
      case 'co-vu':
        A.armL.rotation.z = -r(150 + s(ph * 8) * 15);
        A.armR.rotation.z = r(150 + s(ph * 8 + 1) * 15);
        A.body.position.y = Math.abs(s(ph * 8)) * 0.35;
        break;
      case 'vo-tay': {
        const k = (s(ph * 14) + 1) / 2;
        A.armL.rotation.x = -r(75); A.armR.rotation.x = -r(75);
        A.armL.rotation.z = r(10 + 18 * k); A.armR.rotation.z = -r(10 + 18 * k);
        break;
      }
      case 'go-cua':
        A.armR.rotation.x = -r(95 + Math.max(0, s(ph * 12)) * 20);
        A.neck.rotation.x = -r(4);
        break;
      case 'xuc-tuyet':
        A.armL.rotation.x = -r(50 + s(ph * 3.5) * 20); A.armL.rotation.z = r(20);
        A.armR.rotation.x = -r(50 + s(ph * 3.5) * 20); A.armR.rotation.z = -r(20);
        A.body.rotation.x = r(10 + s(ph * 3.5) * 8);
        break;
      case 'nhun-vai':
        A.armL.rotation.z = -r(35); A.armR.rotation.z = r(35);
        A.armL.rotation.x = -r(30); A.armR.rotation.x = -r(30);
        A.body.position.y = Math.abs(s(ph * 2.5)) * 0.15;
        A.neck.rotation.z = r(10);
        break;
      case 'cui-dau':
        A.neck.rotation.x = r(22);
        A.body.rotation.x = r(4);
        break;
      case 'nhin-quanh':
        A.neck.rotation.y = s(ph * 2) * r(40);
        break;
      case 'run':
        A.body.position.x = s(ph * 40) * 0.04;
        A.armL.rotation.x = -r(60); A.armR.rotation.x = -r(60);
        A.armL.rotation.z = r(30); A.armR.rotation.z = -r(30);
        break;
      case 'dung':
      default:
        A.neck.rotation.y = s(ph * 0.7) * 0.06;
    }
    return talk;
  }
}
