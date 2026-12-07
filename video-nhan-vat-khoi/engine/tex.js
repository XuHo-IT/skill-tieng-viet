// Canvas-drawn textures: faces, clothes, planks, signs. Everything is drawn
// here so the pack ships no image assets and every look stays original.
import * as THREE from 'three';

const cache = new Map();

export function canvasTex(key, w, h, draw, { repeat = null, srgb = true } = {}) {
  const k = key + (repeat ? `@${repeat}` : '');
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  cache.set(k, t);
  return t;
}

const shade = (hex, f) => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return '#' + c.getHexString();
};

// ---------- faces ----------
// eyes: tron (big round, cartoon), cham (two dots), ngai (sleepy half)
// mouth: cuoi, ha (open O), meu (sad), thang (flat), nhech (smirk), gian (angry), cuoi-to
export const FACES = {
  'binh-thuong': { eyes: 'tron', mouth: 'thang' },
  vui: { eyes: 'tron', mouth: 'cuoi' },
  'cuoi-to': { eyes: 'tron', mouth: 'cuoi-to' },
  'ngac-nhien': { eyes: 'tron-nho', mouth: 'ha' },
  buon: { eyes: 'tron', mouth: 'meu', brows: 'buon' },
  khoc: { eyes: 'tron', mouth: 'meu', brows: 'buon', tears: true },
  gian: { eyes: 'tron', mouth: 'gian', brows: 'gian' },
  'nghi-ngo': { eyes: 'tron', mouth: 'nhech', brows: 'lech' },
  'chan-doi': { eyes: 'ngai', mouth: 'thang' },
  'tu-hao': { eyes: 'nham', mouth: 'cuoi-to' },
  so: { eyes: 'tron-nho', mouth: 'run', brows: 'buon', sweat: true },
};

export function faceTex(skin, name = 'binh-thuong', talk = 0) {
  const f = FACES[name] || FACES['binh-thuong'];
  const open = talk > 0.5;
  return canvasTex(`face:${skin}:${name}:${open}`, 256, 256, (g, w, h) => {
    g.fillStyle = skin;
    g.fillRect(0, 0, w, h);
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const ink = '#1d1a1a';
    const ex = [86, 170];
    const ey = 112;
    // brows
    if (f.brows) {
      g.strokeStyle = ink;
      g.lineWidth = 9;
      for (const [i, x] of ex.entries()) {
        const s = i === 0 ? -1 : 1;
        g.beginPath();
        if (f.brows === 'gian') { g.moveTo(x - 26 * s * -1, ey - 52); g.lineTo(x + 22 * s * -1, ey - 36); }
        else if (f.brows === 'buon') { g.moveTo(x - 24 * s * -1, ey - 36); g.lineTo(x + 22 * s * -1, ey - 50); }
        else { const y = i === 0 ? ey - 44 : ey - 56; g.moveTo(x - 22, y); g.lineTo(x + 22, y + (i === 0 ? 0 : 6)); }
        g.stroke();
      }
    }
    // eyes
    for (const x of ex) {
      if (f.eyes === 'tron' || f.eyes === 'tron-nho') {
        const r = f.eyes === 'tron' ? 30 : 32;
        g.fillStyle = '#fff';
        g.strokeStyle = ink;
        g.lineWidth = 7;
        g.beginPath(); g.ellipse(x, ey, r * 0.92, r, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = ink;
        const pr = f.eyes === 'tron' ? 11 : 7;
        g.beginPath(); g.arc(x + (x < 128 ? 3 : -3), ey + 3, pr, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff';
        g.beginPath(); g.arc(x + (x < 128 ? 6 : 0), ey - 2, 3, 0, Math.PI * 2); g.fill();
      } else if (f.eyes === 'cham') {
        g.fillStyle = ink;
        g.beginPath(); g.ellipse(x, ey, 9, 14, 0, 0, Math.PI * 2); g.fill();
      } else if (f.eyes === 'ngai') {
        g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 7;
        g.beginPath(); g.ellipse(x, ey, 28, 30, 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = skin; g.fillRect(x - 36, ey - 36, 72, 34);
        g.beginPath(); g.moveTo(x - 30, ey - 2); g.lineTo(x + 30, ey - 2); g.stroke();
        g.fillStyle = ink; g.beginPath(); g.arc(x, ey + 10, 9, 0, Math.PI * 2); g.fill();
      } else if (f.eyes === 'nham') {
        g.strokeStyle = ink; g.lineWidth = 9;
        g.beginPath(); g.arc(x, ey + 8, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
      }
    }
    // mouth
    g.strokeStyle = ink;
    g.fillStyle = '#3a1616';
    g.lineWidth = 8;
    const my = 186;
    const m = open && !['ha', 'cuoi-to', 'run'].includes(f.mouth) ? 'noi' : f.mouth;
    g.beginPath();
    switch (m) {
      case 'cuoi': g.arc(128, my - 26, 34, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); break;
      case 'cuoi-to':
        g.moveTo(88, my - 10); g.quadraticCurveTo(128, my + 40, 168, my - 10); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.fillRect(100, my - 8, 56, 9); break;
      case 'ha': g.ellipse(128, my, 16, open ? 24 : 20, 0, 0, Math.PI * 2); g.fill(); g.stroke(); break;
      case 'meu': g.arc(128, my + 24, 28, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); break;
      case 'gian': g.moveTo(100, my + 4); g.lineTo(156, my - 4); g.stroke(); break;
      case 'nhech': g.moveTo(104, my); g.quadraticCurveTo(140, my + 6, 160, my - 12); g.stroke(); break;
      case 'run': g.moveTo(98, my); for (let i = 0; i < 6; i++) g.lineTo(108 + i * 10, my + (i % 2 ? -7 : 7)); g.stroke(); break;
      case 'noi': g.ellipse(128, my, 18, 13, 0, 0, Math.PI * 2); g.fill(); g.stroke(); break;
      default: g.moveTo(108, my); g.lineTo(148, my); g.stroke();
    }
    if (f.tears) {
      g.fillStyle = '#5cc8ff';
      for (const x of ex) { g.beginPath(); g.moveTo(x, ey + 30); g.quadraticCurveTo(x - 12, ey + 64, x, ey + 70); g.quadraticCurveTo(x + 12, ey + 64, x, ey + 30); g.fill(); }
    }
    if (f.sweat) {
      g.fillStyle = '#7fd4ff';
      g.beginPath(); g.moveTo(214, 40); g.quadraticCurveTo(200, 74, 214, 80); g.quadraticCurveTo(228, 74, 214, 40); g.fill();
    }
  });
}

// ---------- clothes ----------
// style: tron (plain), ao-phao (puffer stripes), ao-len (knit), vest (suit w/ lapels), soc (stripes), hoodie
export function shirtTex(color, style = 'tron', part = 'torso') {
  return canvasTex(`shirt:${color}:${style}:${part}`, 128, 128, (g, w, h) => {
    g.fillStyle = color;
    g.fillRect(0, 0, w, h);
    if (style === 'ao-phao') {
      for (let y = 0; y < h; y += 26) {
        const grd = g.createLinearGradient(0, y, 0, y + 26);
        grd.addColorStop(0, shade(color, 1.18)); grd.addColorStop(0.7, color); grd.addColorStop(1, shade(color, 0.62));
        g.fillStyle = grd; g.fillRect(0, y, w, 26);
      }
      if (part === 'front') { g.fillStyle = shade(color, 0.55); g.fillRect(61, 0, 6, h); }
    } else if (style === 'ao-len') {
      g.strokeStyle = shade(color, 0.78); g.lineWidth = 3;
      for (let x = 4; x < w; x += 10) { g.beginPath(); for (let y = 0; y < h; y += 8) { g.lineTo(x + (y % 16 ? 3 : -3), y); } g.stroke(); }
    } else if (style === 'soc') {
      for (let y = 0; y < h; y += 22) { g.fillStyle = shade(color, 0.55); g.fillRect(0, y, w, 9); }
    } else if (style === 'vest' && part === 'front') {
      g.fillStyle = '#f4f1ea'; g.beginPath(); g.moveTo(40, 0); g.lineTo(88, 0); g.lineTo(64, 86); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.moveTo(40, 0); g.lineTo(58, 0); g.lineTo(64, 86); g.lineTo(44, 128); g.lineTo(30, 128); g.fill();
      g.beginPath(); g.moveTo(88, 0); g.lineTo(70, 0); g.lineTo(64, 86); g.lineTo(84, 128); g.lineTo(98, 128); g.fill();
      g.fillStyle = '#111'; g.beginPath(); g.moveTo(52, 14); g.lineTo(64, 20); g.lineTo(76, 14); g.lineTo(76, 28); g.lineTo(64, 22); g.lineTo(52, 28); g.fill();
      g.fillStyle = '#e8c24a'; for (const y of [52, 72, 92]) { g.beginPath(); g.arc(98, y, 3.5, 0, 7); g.fill(); }
    } else if (style === 'hoodie' && part === 'front') {
      g.fillStyle = shade(color, 0.75); g.fillRect(30, 80, 68, 40);
      g.strokeStyle = '#eee'; g.lineWidth = 3; g.beginPath(); g.moveTo(54, 0); g.lineTo(54, 34); g.moveTo(74, 0); g.lineTo(74, 34); g.stroke();
    }
    if (part === 'front' && style === 'tron') {
      g.fillStyle = shade(color, 0.8); g.beginPath(); g.moveTo(46, 0); g.lineTo(64, 18); g.lineTo(82, 0); g.fill();
    }
  });
}

export function pantsTex(color, shoe = '#2a2a2a') {
  return canvasTex(`pants:${color}:${shoe}`, 64, 128, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = shade(color, 0.82); g.fillRect(0, 0, w, 6);
    g.fillStyle = shoe; g.fillRect(0, h - 22, w, 22);
    g.fillStyle = '#ffffff22'; g.fillRect(0, h - 22, w, 4);
  });
}

// ---------- environment ----------
export function planksTex(color, { vertical = false } = {}) {
  return canvasTex(`planks:${color}:${vertical}`, 256, 256, (g, w, h) => {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const f = 0.82 + ((i * 37) % 11) / 40;
      g.fillStyle = shade(color, f);
      if (vertical) g.fillRect((i * w) / n, 0, w / n, h); else g.fillRect(0, (i * h) / n, w, h / n);
      g.fillStyle = shade(color, 0.55);
      if (vertical) g.fillRect((i * w) / n, 0, 3, h); else g.fillRect(0, (i * h) / n, w, 3);
      g.strokeStyle = shade(color, 0.72); g.lineWidth = 1.5;
      for (let k = 0; k < 4; k++) {
        g.beginPath();
        if (vertical) { const x = (i * w) / n + 6 + k * 7; g.moveTo(x, 0); g.bezierCurveTo(x + 4, h / 3, x - 4, (2 * h) / 3, x + 2, h); }
        else { const y = (i * h) / n + 6 + k * 7; g.moveTo(0, y); g.bezierCurveTo(w / 3, y + 3, (2 * w) / 3, y - 3, w, y + 1); }
        g.stroke();
      }
    }
  });
}

export function snowTex() {
  return canvasTex('snow', 512, 512, (g, w, h) => {
    g.fillStyle = '#e9f0f8'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) {
      const x = (i * 9301 + 49297) % 233280 / 233280 * w;
      const y = (i * 4096 + 150889) % 714025 / 714025 * h;
      g.fillStyle = i % 3 ? '#dfe8f3' : '#f7fbff';
      g.fillRect(x, y, 3, 3);
    }
  }, { repeat: [24, 24] });
}

export function rugTex() {
  return canvasTex('rug', 256, 256, (g, w, h) => {
    g.fillStyle = '#6e2a24'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c99a4b'; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#2d1a3a'; g.lineWidth = 5; g.strokeRect(30, 30, w - 60, h - 60);
    g.fillStyle = '#c99a4b';
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { g.save(); g.translate(58 + i * 28, 58 + j * 28); g.rotate(Math.PI / 4); g.fillRect(-6, -6, 12, 12); g.restore(); }
  });
}

export function signTex(text, { bg = '#7a4a2a', fg = '#fbe9cf', paper = false, w = 512, h = 256, font = 0 } = {}) {
  return canvasTex(`sign:${text}:${bg}:${fg}:${paper}:${w}x${h}`, w, h, (g) => {
    if (paper) {
      g.fillStyle = '#f6f2e8'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e4ddcc'; g.fillRect(0, h - 10, w, 10);
    } else {
      g.fillStyle = bg; g.fillRect(0, 0, w, h);
      g.strokeStyle = shade(bg, 0.6); g.lineWidth = 14; g.strokeRect(7, 7, w - 14, h - 14);
      g.fillStyle = shade(bg, 0.85); for (let y = 30; y < h; y += 38) g.fillRect(14, y, w - 28, 2);
    }
    const lines = String(text).split('\n');
    let size = font || Math.min(h / (lines.length * 1.25), 130);
    g.font = `900 ${size}px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif`;
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > w * 0.86) size *= (w * 0.86) / widest;
    g.font = `900 ${size}px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillStyle = paper ? '#1b1b1b' : fg;
    lines.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.15));
  });
}

// One layer of a big 3D word. Layers are stacked to fake extrusion.
export function wordTex(text, layer, palette) {
  return canvasTex(`word:${text}:${layer}:${palette}`, 1024, 512, (g, w, h) => {
    const lines = String(text).split('\n');
    let size = 300 / Math.max(1, lines.length * 0.8);
    g.font = `900 ${size}px "Be Vietnam Pro", "Arial Black", "Segoe UI", sans-serif`;
    const widest = Math.max(...lines.map((l) => g.measureText(l).width));
    if (widest > w * 0.94) size *= (w * 0.94) / widest;
    g.font = `900 ${size}px "Be Vietnam Pro", "Arial Black", "Segoe UI", sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const P = WORD_PALETTES[palette] || WORD_PALETTES.bang;
    lines.forEach((l, i) => {
      const y = h / 2 + (i - (lines.length - 1) / 2) * size * 1.02;
      if (layer === 'front') {
        const grd = g.createLinearGradient(0, y - size / 2, 0, y + size / 2);
        grd.addColorStop(0, P[0]); grd.addColorStop(0.55, P[1]); grd.addColorStop(1, P[2]);
        g.fillStyle = grd;
        g.fillText(l, w / 2, y);
        g.lineWidth = 6; g.strokeStyle = P[3]; g.strokeText(l, w / 2, y);
        // highlight streak
        g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.35)';
        g.fillRect(0, y - size * 0.42, w, size * 0.16); g.restore();
      } else {
        g.fillStyle = P[4];
        g.fillText(l, w / 2, y);
      }
    });
  });
}

export const WORD_PALETTES = {
  bang: ['#ffffff', '#bfe9fb', '#7cc3e6', '#e9fbff', '#5c9fc4'],
  vang: ['#fff6c2', '#ffd23f', '#f59f00', '#fff1a8', '#a35a00'],
  do: ['#ffd0c8', '#ff4d4d', '#b3001b', '#ffe1dc', '#6b0010'],
  xanh: ['#e3ffd9', '#7be06a', '#2e9b3a', '#e9ffe2', '#1b5e22'],
  trang: ['#ffffff', '#f2f2f2', '#cfcfcf', '#ffffff', '#7c7c7c'],
};
