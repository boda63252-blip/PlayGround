// DEADBITE — procedural open world: four districts + Haven Outpost, built from primitives.
import * as THREE from '../vendor/three.module.min.js';
import { WORLD, ZONES, CRATES, GATE_Z, STRAIN_ORDER } from './data.js';

const FONT = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

function makeTex(w, h, draw, repeat = [1, 1], srgb = true) {
  const c = canvas(w, h);
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 4;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function speckle(ctx, w, h, rng, colors, count, minR = 1, maxR = 4) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rng() * colors.length)];
    const r = minR + rng() * (maxR - minR);
    ctx.beginPath();
    ctx.ellipse(rng() * w, rng() * h, r, r * (0.4 + rng()), rng() * 6.28, 0, 6.28);
    ctx.fill();
  }
}

function cracks(ctx, w, h, rng, color, n = 10) {
  ctx.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.lineWidth = 0.7 + rng() * 1.4;
    let x = rng() * w, y = rng() * h;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let j = 0; j < 5; j++) {
      x += (rng() - 0.5) * 50; y += (rng() - 0.5) * 50;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function buildTextures() {
  const rng = mulberry32(20261226);
  const T = {};

  T.baseGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#342e28'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#2a2520', '#40372e', '#3a3a2b', '#2d2f22'], 180, 4, 26);
    speckle(c, w, h, rng, ['#544636', '#1f1c18', '#4a5038'], 420, 0.6, 2.2);
    cracks(c, w, h, rng, 'rgba(12,10,8,.45)', 8);
  }, [26, 26]);

  T.harborGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#63615e'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#575552', '#6d6a65', '#4f4e4d', '#5c5349'], 140, 5, 28);
    speckle(c, w, h, rng, ['#7b7770', '#474542', '#3e3c3b'], 420, 0.6, 2);
    cracks(c, w, h, rng, 'rgba(20,18,18,.5)', 12);
    // faded dock lines
    c.strokeStyle = 'rgba(225,190,90,.22)'; c.lineWidth = 5;
    c.strokeRect(20, 20, 216, 216);
  }, [11, 11]);

  T.pineGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#303827'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#293120', '#3a412b', '#3f3c29', '#2a2b1d', '#464a30'], 200, 5, 26);
    speckle(c, w, h, rng, ['#5c5a35', '#1f2618', '#6b5a3a', '#44522f'], 500, 0.7, 2.4);
    cracks(c, w, h, rng, 'rgba(15,18,10,.35)', 6);
  }, [12, 12]);

  T.neonGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#171923'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#12141d', '#1f2230', '#1a1d2b', '#252333'], 160, 4, 24);
    speckle(c, w, h, rng, ['#3a3d50', '#0e0f16', '#473d57', '#263c4a'], 450, 0.5, 2);
    cracks(c, w, h, rng, 'rgba(5,5,10,.6)', 10);
    // wet neon reflections
    const cols = ['rgba(255,70,200,.10)', 'rgba(70,220,255,.10)', 'rgba(255,200,90,.07)'];
    for (let i = 0; i < 8; i++) {
      c.fillStyle = cols[i % cols.length];
      c.beginPath(); c.ellipse(rng() * w, rng() * h, 20 + rng() * 40, 6 + rng() * 12, 0, 0, 6.28); c.fill();
    }
  }, [11, 11]);

  T.hiveGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#2c1116'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#3c151c', '#220b0f', '#45161d', '#2a0d11'], 120, 6, 30);
    // veins
    for (let i = 0; i < 14; i++) {
      c.strokeStyle = i % 3 === 0 ? 'rgba(220,70,80,.42)' : 'rgba(110,25,38,.55)';
      c.lineWidth = 1 + rng() * 2.4;
      let x = rng() * w, y = rng() * h;
      c.beginPath(); c.moveTo(x, y);
      for (let j = 0; j < 4; j++) {
        x += (rng() - 0.5) * 90; y += (rng() - 0.5) * 90;
        c.lineTo(x, y);
      }
      c.stroke();
    }
    speckle(c, w, h, rng, ['#7d2535', '#1a070a', '#b64a52'], 300, 0.5, 2.2);
  }, [18, 8]);

  T.road = makeTex(128, 256, (c, w, h) => {
    c.fillStyle = '#1d1f26'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#171920', '#252731', '#20222c', '#2c2a31'], 180, 1, 5);
    cracks(c, w, h, rng, 'rgba(5,5,8,.55)', 5);
    // worn edge lines
    c.fillStyle = 'rgba(210,205,190,.28)';
    c.fillRect(7, 0, 4, h); c.fillRect(w - 11, 0, 4, h);
    // center double yellow dash
    c.fillStyle = 'rgba(222,170,58,.78)';
    c.fillRect(w / 2 - 7, 22, 5, 112);
    c.fillRect(w / 2 + 2, 22, 5, 112);
    speckle(c, w, h, rng, ['rgba(20,20,24,.6)'], 40, 2, 8);
  }, [1, 22]);

  T.hubGround = makeTex(256, 256, (c, w, h) => {
    c.fillStyle = '#57544f'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#4b4844', '#63605a', '#52493e', '#45423f'], 100, 6, 26);
    c.strokeStyle = 'rgba(20,18,16,.48)'; c.lineWidth = 2;
    for (let i = 0; i <= 4; i++) {
      c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke();
      c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke();
    }
    cracks(c, w, h, rng, 'rgba(15,13,12,.5)', 10);
    speckle(c, w, h, rng, ['#6f6a62', '#3d3a37'], 250, 0.5, 2);
  }, [6, 6]);

  T.water = makeTex(128, 128, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#0a3948'); g.addColorStop(0.5, '#0f5063'); g.addColorStop(1, '#092c3c');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      c.strokeStyle = i % 3 === 0 ? 'rgba(150,230,240,.32)' : 'rgba(60,160,185,.3)';
      c.lineWidth = 1 + rng() * 1.4;
      const y = rng() * h, x = rng() * w, len = 12 + rng() * 30;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + len / 2, y - 4, x + len, y); c.stroke();
    }
  }, [4, 20]);

  T.corrugated = makeTex(64, 64, (c, w, h) => {
    for (let x = 0; x < w; x += 8) {
      c.fillStyle = '#f2f2f2'; c.fillRect(x, 0, 4, h);
      c.fillStyle = '#a9a9a9'; c.fillRect(x + 4, 0, 2, h);
      c.fillStyle = '#7f7f7f'; c.fillRect(x + 6, 0, 2, h);
    }
    const g = c.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(30,15,8,.1)'); g.addColorStop(1, 'rgba(30,15,8,.38)');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
  }, [2, 1]);

  T.wood = makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#a07850'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) {
      c.fillStyle = x % 32 === 0 ? '#8f6944' : '#ab845b'; c.fillRect(x, 0, 15, h);
      c.fillStyle = 'rgba(35,20,10,.55)'; c.fillRect(x + 15, 0, 1.5, h);
      for (let i = 0; i < 5; i++) {
        c.fillStyle = 'rgba(65,40,20,.22)';
        c.fillRect(x + 2 + rng() * 8, rng() * h, 1 + rng() * 2, 8 + rng() * 30);
      }
    }
    c.fillStyle = 'rgba(20,12,8,.4)'; c.fillRect(0, 38, w, 2); c.fillRect(0, 92, w, 2);
  }, [1, 1]);

  T.warehouse = makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#404b52'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      c.fillStyle = 'rgba(255,255,255,.09)'; c.fillRect(x, 0, 2, h);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x + 3, 0, 2, h);
    }
    for (let i = 0; i < 18; i++) {
      c.fillStyle = 'rgba(130,70,35,.28)';
      c.fillRect(rng() * w, rng() * h, 2 + rng() * 4, 10 + rng() * 45);
    }
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(0, 0, w, 5); c.fillRect(0, h - 8, w, 8);
  }, [3, 2]);

  const facade = (seed, litPalette, litChance) => {
    const r = mulberry32(seed);
    return makeTex(256, 256, (c, w, h) => {
      c.fillStyle = '#141622'; c.fillRect(0, 0, w, h);
      speckle(c, w, h, r, ['#10111c', '#1b1d2c', '#181a28'], 60, 4, 20);
      // concrete bands
      c.fillStyle = '#242738'; c.fillRect(0, 0, w, 9); c.fillRect(0, h - 12, w, 12);
      for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 4; col++) {
          const x = 18 + col * 58, y = 18 + row * 45;
          c.fillStyle = '#0a0c14'; c.fillRect(x - 3, y - 3, 46, 32);
          const lit = r() < litChance;
          if (lit) {
            const colr = litPalette[Math.floor(r() * litPalette.length)];
            c.fillStyle = colr; c.globalAlpha = 0.8 + r() * 0.2; c.fillRect(x, y, 40, 26); c.globalAlpha = 1;
            c.fillStyle = 'rgba(0,0,0,.32)';
            c.fillRect(x + 13, y, 2, 26); c.fillRect(x, y + 12, 40, 2);
            c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(x + 2, y + 2, 10, 3);
          } else {
            c.fillStyle = '#0e111c'; c.fillRect(x, y, 40, 26);
            c.fillStyle = 'rgba(70,90,140,.15)'; c.fillRect(x + 2, y + 2, 12, 4);
          }
        }
      }
      // grime streaks
      for (let i = 0; i < 12; i++) {
        c.fillStyle = 'rgba(0,0,0,.18)';
        c.fillRect(r() * w, 0, 2 + r() * 5, 30 + r() * 120);
      }
    }, [1, 1]);
  };
  T.facadeA = facade(11, ['#45d6ff', '#ff58c8', '#ffd36a', '#ff9d5c', '#7cf7e0'], 0.36);
  T.facadeB = facade(29, ['#ff7a5c', '#b487ff', '#ffe08a', '#59e3ff', '#ff5cae'], 0.30);

  T.facadeLab = makeTex(128, 128, (c, w, h) => {
    c.fillStyle = '#8c908f'; c.fillRect(0, 0, w, h);
    speckle(c, w, h, rng, ['#7b807f', '#989c99', '#6f7474'], 40, 4, 16);
    c.strokeStyle = 'rgba(25,28,30,.55)'; c.lineWidth = 2;
    for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
    for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = 'rgba(120,40,30,.25)';
    for (let i = 0; i < 8; i++) c.fillRect(rng() * w, rng() * h, 2, 10 + rng() * 30);
  }, [2, 1.2]);

  T.hazard = makeTex(64, 64, (c, w, h) => {
    c.fillStyle = '#e3ae2e'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#17181c';
    for (let i = -h; i < w + h; i += 24) {
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 12, 0); c.lineTo(i + 12 + h, h); c.lineTo(i + h, h); c.closePath(); c.fill();
    }
    speckle(c, w, h, rng, ['rgba(30,25,20,.3)', 'rgba(230,220,200,.12)'], 60, 1, 4);
  }, [2, 1]);

  T.tent = makeTex(64, 64, (c, w, h) => {
    c.fillStyle = '#8b8e74'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 16) { c.fillStyle = 'rgba(30,35,25,.18)'; c.fillRect(x, 0, 2, h); }
    c.fillStyle = 'rgba(30,25,18,.25)'; c.fillRect(0, 48, w, 3); c.fillRect(0, 20, w, 2);
  }, [2, 2]);

  T.glow = (() => {
    const c = canvas(128, 128); const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.65)');
    g.addColorStop(0.55, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();

  T.spark = (() => {
    const c = canvas(32, 32); const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.4, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 32, 32);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();

  return T;
}

function textTex(text, color, opts = {}) {
  const w = opts.w || 512, h = opts.h || 128;
  const fs = opts.fontSize || 78;
  const c = canvas(w, h), ctx = c.getContext('2d');
  ctx.clearRect(0, 0, w, h);
  if (opts.bg) {
    ctx.fillStyle = opts.bg; ctx.fillRect(0, 0, w, h);
    if (opts.border) {
      ctx.strokeStyle = opts.border; ctx.lineWidth = 6; ctx.strokeRect(5, 5, w - 10, h - 10);
    }
  }
  ctx.font = `${opts.weight || 800} ${fs}px ${FONT}`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (opts.glow !== false) { ctx.shadowColor = color; ctx.shadowBlur = opts.blur ?? 18; }
  ctx.fillStyle = color;
  ctx.fillText(text, w / 2, h / 2 + (opts.dy || 4), w * 0.92);
  if (opts.glow !== false) { ctx.shadowBlur = 6; ctx.fillText(text, w / 2, h / 2 + (opts.dy || 4), w * 0.92); }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

function iconTex(kind, color) {
  const c = canvas(128, 128), x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128);
  x.shadowColor = color; x.shadowBlur = 16;
  x.fillStyle = 'rgba(8,10,14,.82)';
  x.beginPath();
  x.moveTo(64, 6); x.lineTo(112, 24); x.lineTo(112, 64); x.quadraticCurveTo(108, 100, 64, 122);
  x.quadraticCurveTo(20, 100, 16, 64); x.lineTo(16, 24); x.closePath(); x.fill();
  x.shadowBlur = 0;
  x.strokeStyle = color; x.lineWidth = 5; x.stroke();
  x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle';
  if (kind === 'boss') {
    // skull
    x.beginPath(); x.arc(64, 55, 22, Math.PI, 0); x.lineTo(86, 72); x.lineTo(80, 72); x.lineTo(80, 86); x.lineTo(48, 86); x.lineTo(48, 72); x.lineTo(42, 72); x.closePath(); x.fill();
    x.fillStyle = '#0a0c10'; x.beginPath(); x.arc(55, 60, 6, 0, 6.28); x.arc(73, 60, 6, 0, 6.28); x.fill();
    x.fillRect(61, 68, 6, 8);
  } else if (kind === 'survivor') {
    x.beginPath(); x.arc(64, 42, 12, 0, 6.28); x.fill();
    x.beginPath(); x.moveTo(38, 92); x.quadraticCurveTo(40, 60, 64, 58); x.quadraticCurveTo(88, 60, 90, 92); x.closePath(); x.fill();
  } else if (kind === 'crate') {
    x.fillRect(38, 44, 52, 42);
    x.fillStyle = '#0a0c10'; x.fillRect(38, 60, 52, 6); x.fillRect(60, 44, 8, 42);
    x.fillStyle = color; x.fillRect(54, 56, 20, 14);
  } else if (kind === 'supply') {
    x.fillRect(40, 42, 48, 44);
    x.fillStyle = '#0a0c10'; x.fillRect(56, 54, 16, 20); x.fillRect(48, 62, 32, 4);
    x.fillStyle = color; x.fillRect(52, 84, 6, 10); x.fillRect(70, 84, 6, 10);
  } else if (kind === 'gate') {
    x.fillRect(44, 52, 40, 38); x.strokeStyle = color; x.lineWidth = 6; x.beginPath(); x.arc(64, 52, 13, Math.PI, 0); x.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export function buildWorld(scene) {
  const colliders = [];
  const crates = [];
  const survivors = [];
  const flames = [];
  const beacons = [];
  const neonMats = [];
  const podMats = [];
  const waterMats = [];
  const rng = mulberry32(424242);
  const T = buildTextures();

  // ---------- materials ----------
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.86, metalness: 0.05, ...o });
  const M = {
    container: (color) => std({ map: T.corrugated, color, roughness: 0.62, metalness: 0.28 }),
    darkMetal: std({ color: 0x252a31, roughness: 0.48, metalness: 0.62 }),
    metal: std({ color: 0x565d66, roughness: 0.42, metalness: 0.7 }),
    rust: std({ color: 0x7d452b, roughness: 0.9, metalness: 0.15 }),
    concrete: std({ color: 0x86847e, roughness: 0.96 }),
    concreteDark: std({ color: 0x55534f, roughness: 0.95 }),
    hazard: std({ map: T.hazard, roughness: 0.8 }),
    wood: std({ map: T.wood, roughness: 0.9 }),
    woodDark: std({ color: 0x4b3524, roughness: 0.92 }),
    woodRoof: std({ color: 0x3d3b34, roughness: 0.9 }),
    warehouse: std({ map: T.warehouse, roughness: 0.75, metalness: 0.2 }),
    facadeA: std({ map: T.facadeA, roughness: 0.58, metalness: 0.25, emissiveMap: T.facadeA, emissive: 0xffffff, emissiveIntensity: 0.65 }),
    facadeB: std({ map: T.facadeB, roughness: 0.58, metalness: 0.25, emissiveMap: T.facadeB, emissive: 0xffffff, emissiveIntensity: 0.65 }),
    facadeLab: std({ map: T.facadeLab, roughness: 0.7, metalness: 0.2 }),
    tent: std({ map: T.tent, roughness: 0.95 }),
    tentLab: std({ color: 0xa9aca3, roughness: 0.95 }),
    black: std({ color: 0x0b0d11, roughness: 0.65, metalness: 0.25 }),
    rubber: std({ color: 0x0c0d10, roughness: 0.98 }),
    glassWarm: new THREE.MeshBasicMaterial({ color: 0xffc36b }),
    glassCyan: new THREE.MeshBasicMaterial({ color: 0x67e8ff }),
    glassRed: new THREE.MeshBasicMaterial({ color: 0xff5a5a }),
    amber: new THREE.MeshBasicMaterial({ color: 0xffb347 }),
    treeTrunk: std({ color: 0x493425, roughness: 0.98 }),
    treeLeaf: std({ color: 0xffffff, roughness: 0.95 }),
    sandbag: std({ color: 0x82775b, roughness: 0.98 }),
    labWhite: std({ color: 0xb3b6ad, roughness: 0.8 }),
    bio: std({ color: 0x4a1820, roughness: 0.55, metalness: 0.05, emissive: 0x3a0810, emissiveIntensity: 0.8 }),
    bioBright: std({ color: 0x7a2832, roughness: 0.45, emissive: 0x9c1f2c, emissiveIntensity: 1.1 }),
    bioGreen: std({ color: 0x4e7a4e, roughness: 0.5, emissive: 0x2e6a3a, emissiveIntensity: 0.9 }),
  };

  // ---------- helpers ----------
  const addCollider = (x, z, w, d, y1 = 3, rot = 0, tag = 'solid') => {
    const c = Math.abs(Math.cos(rot)), s = Math.abs(Math.sin(rot));
    const hx = c * w / 2 + s * d / 2, hz = s * w / 2 + c * d / 2;
    const col = { minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz, y0: 0, y1, active: true, tag };
    colliders.push(col);
    return col;
  };
  const addColliderRect = (minX, maxX, minZ, maxZ, y1 = 3, tag = 'solid') => {
    const col = { minX, maxX, minZ, maxZ, y0: 0, y1, active: true, tag };
    colliders.push(col);
    return col;
  };

  const addBox = (o) => {
    const geo = o.geo || new THREE.BoxGeometry(o.w || 1, o.h || 1, o.d || 1);
    const mesh = new THREE.Mesh(geo, o.mat);
    mesh.position.set(o.x, (o.y ?? 0) + (o.center ? 0 : (o.h || 1) / 2), o.z);
    if (o.rot) mesh.rotation.y = o.rot;
    if (o.rx) mesh.rotation.x = o.rx;
    if (o.rz) mesh.rotation.z = o.rz;
    mesh.castShadow = o.cast !== false;
    mesh.receiveShadow = o.receive !== false;
    (o.parent || scene).add(mesh);
    if (o.collide) addCollider(o.x, o.z, o.w || 1, o.d || 1, (o.y ?? 0) + (o.h || 1), o.rot || 0, o.tag || 'solid');
    return mesh;
  };

  const addCyl = (o) => {
    const geo = o.geo || new THREE.CylinderGeometry(o.rTop ?? o.r ?? 0.5, o.rBot ?? o.r ?? 0.5, o.h || 1, o.seg || 10);
    const mesh = new THREE.Mesh(geo, o.mat);
    mesh.position.set(o.x, (o.y ?? 0) + (o.center ? 0 : (o.h || 1) / 2), o.z);
    if (o.rot) mesh.rotation.y = o.rot;
    if (o.rx) mesh.rotation.x = o.rx;
    if (o.rz) mesh.rotation.z = o.rz;
    mesh.castShadow = o.cast !== false; mesh.receiveShadow = o.receive !== false;
    (o.parent || scene).add(mesh);
    return mesh;
  };

  const addGlow = (x, y, z, color, size, opacity = 0.55, parent = scene) => {
    const mat = new THREE.SpriteMaterial({ map: T.glow, color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });
    const s = new THREE.Sprite(mat);
    s.position.set(x, y, z); s.scale.set(size, size, 1);
    parent.add(s);
    return s;
  };

  const addSign = (text, x, y, z, rotY, color, width, height, opts = {}) => {
    const tex = textTex(text, color, { w: opts.texW || 512, h: opts.texH || 128, fontSize: opts.fontSize || 76, bg: opts.bg, border: opts.border, glow: opts.glow, blur: opts.blur });
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: !opts.bg, toneMapped: false, side: opts.double ? THREE.DoubleSide : THREE.FrontSide, depthWrite: !!opts.bg });
    if (opts.flicker) neonMats.push({ mat, phase: rng() * 10, speed: 0.6 + rng() * 2 });
    const geo = new THREE.PlaneGeometry(width, height);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z); mesh.rotation.y = rotY;
    scene.add(mesh);
    return mesh;
  };

  // ============================================================
  // GROUND / ROADS / WATER
  // ============================================================
  const baseMat = std({ map: T.baseGround, roughness: 1 });
  const base = new THREE.Mesh(new THREE.PlaneGeometry(280, 280), baseMat);
  base.rotation.x = -Math.PI / 2; base.position.y = -0.05; base.receiveShadow = true; scene.add(base);

  const addGroundPatch = (cx, cz, w, d, map, y = -0.01) => {
    const mat = std({ map, roughness: 0.97 });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    m.rotation.x = -Math.PI / 2; m.position.set(cx, y, cz); m.receiveShadow = true; scene.add(m);
    return m;
  };
  addGroundPatch(-63, -8, 82, 80, T.harborGround);
  addGroundPatch(0, -71, 96, 78, T.pineGround);
  addGroundPatch(66, -8, 88, 80, T.neonGround);
  addGroundPatch(0, 71.5, 220, 77, T.hiveGround);
  // outer dirt strips near borders so districts blend naturally

  const roadMat = std({ map: T.road, roughness: 0.86, metalness: 0.08 });
  const roadV = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 220), roadMat);
  roadV.rotation.x = -Math.PI / 2; roadV.position.set(0, 0.022, 0); roadV.receiveShadow = true; scene.add(roadV);
  const roadH = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 220), roadMat);
  roadH.rotation.set(-Math.PI / 2, 0, Math.PI / 2); roadH.position.set(0, 0.022, 0); roadH.receiveShadow = true; scene.add(roadH);

  // water (west of harbor)
  const waterMat = std({ map: T.water, color: 0xbfe7ef, roughness: 0.18, metalness: 0.35, transparent: true, opacity: 0.93 });
  const water = new THREE.Mesh(new THREE.PlaneGeometry(48, 300), waterMat);
  water.rotation.x = -Math.PI / 2; water.position.set(-125, -0.015, 0); water.receiveShadow = false; scene.add(water);
  waterMats.push(waterMat);

  // ============================================================
  // HUB — HAVEN OUTPOST
  // ============================================================
  {
    const hubMat = std({ map: T.hubGround, roughness: 0.92 });
    const disc = new THREE.Mesh(new THREE.CircleGeometry(16.5, 64), hubMat);
    disc.rotation.x = -Math.PI / 2; disc.position.y = 0.045; disc.receiveShadow = true; scene.add(disc);
    const ring = new THREE.Mesh(new THREE.RingGeometry(15.3, 15.75, 64), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.075; scene.add(ring);
    const ring2 = new THREE.Mesh(new THREE.RingGeometry(10.9, 11.05, 64), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.25, side: THREE.DoubleSide }));
    ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.075; scene.add(ring2);

    // ground direction labels
    const label = (txt, col, x, z, rot) => {
      const tex = textTex(txt, col, { w: 512, h: 96, fontSize: 62, bg: 'rgba(10,11,14,.68)', border: 'rgba(255,255,255,.15)', glow: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.86), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false }));
      m.rotation.set(-Math.PI / 2, 0, rot); m.position.set(x, 0.08, z); scene.add(m);
    };
    label('▲ PINE RIDGE', '#bfe3a1', 0, -13.2, 0);
    label('THE HIVE ▼', '#ff8e8e', 0, 13.2, Math.PI);
    label('◀ HARBOR', '#8fe6f2', -13.2, 0, -Math.PI / 2);
    label('NEON ▶', '#ff9ce6', 13.2, 0, Math.PI / 2);

    // campfire
    const fireX = -4.2, fireZ = 1.8;
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * 6.283;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), M.concreteDark);
      stone.position.set(fireX + Math.cos(a) * 0.68, 0.14, fireZ + Math.sin(a) * 0.68);
      stone.rotation.set(a, a * 2, 0); stone.castShadow = true; scene.add(stone);
    }
    for (let i = 0; i < 3; i++) {
      const log = addCyl({ x: fireX, y: 0.3, z: fireZ, r: 0.11, h: 1.25, mat: M.woodDark, rz: Math.PI / 2.4, rot: i * 2.1, center: true });
      log.position.y = 0.26;
    }
    const flameMatA = new THREE.MeshBasicMaterial({ color: 0xff7a1f, transparent: true, opacity: 0.92 });
    const flameMatB = new THREE.MeshBasicMaterial({ color: 0xffdf7a, transparent: true, opacity: 0.95 });
    const flame1 = new THREE.Mesh(new THREE.ConeGeometry(0.38, 1.05, 6), flameMatA);
    flame1.position.set(fireX, 0.82, fireZ); scene.add(flame1);
    const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.7, 5), flameMatB);
    flame2.position.set(fireX + 0.08, 0.68, fireZ - 0.05); scene.add(flame2);
    const fg1 = addGlow(fireX, 1.0, fireZ, 0xff8a3a, 5.2, 0.5);
    const fg2 = addGlow(fireX, 1.0, fireZ, 0xffd27a, 2.4, 0.75);
    const fireLight = new THREE.PointLight(0xff8f42, 36, 24, 2);
    fireLight.position.set(fireX, 1.6, fireZ); scene.add(fireLight);
    flames.push({ light: fireLight, base: 36, sprites: [fg1, fg2], phase: 0, scale: 1 });
    addCollider(fireX, fireZ, 1.3, 1.3, 1.2);
    // smoke column
    const smokeMat = new THREE.SpriteMaterial({ map: T.glow, color: 0x39322e, transparent: true, opacity: 0.22, depthWrite: false });
    for (let i = 0; i < 4; i++) {
      const sm = new THREE.Sprite(smokeMat.clone());
      sm.position.set(fireX + i * 0.15, 2.2 + i * 1.4, fireZ); sm.scale.set(2.5 + i, 2.5 + i, 1); scene.add(sm);
      flames[0].smoke = flames[0].smoke || []; flames[0].smoke.push(sm);
    }

    // tent
    const tentGeo = new THREE.ConeGeometry(1, 1, 4);
    const tent = new THREE.Mesh(tentGeo, M.tent);
    tent.rotation.y = Math.PI / 4; tent.scale.set(3.5, 3.3, 2.9); tent.position.set(-9.2, 1.65, 6.8);
    tent.castShadow = true; tent.receiveShadow = true; scene.add(tent);
    addCollider(-9.2, 6.8, 4.7, 4.0, 3.2);
    addBox({ x: -9.2, y: 0.0, z: 4.95, w: 1.4, h: 2.1, d: 0.12, mat: M.black, rot: 0.78, cast: false });
    addBox({ x: -5.6, y: 0.05, z: 7.6, w: 1.4, h: 0.6, d: 0.9, mat: M.sandbag, rot: 0.3 });

    // truck
    const truck = new THREE.Group(); truck.position.set(8.1, 0, -3.0); scene.add(truck);
    addBox({ parent: truck, x: -0.8, y: 0.55, z: 0, w: 3.4, h: 1.25, d: 2.3, mat: std({ color: 0x4e5843, roughness: 0.8, metalness: 0.2 }) });
    addBox({ parent: truck, x: 1.55, y: 0.55, z: 0, w: 1.75, h: 1.65, d: 2.2, mat: std({ color: 0x46503c, roughness: 0.75, metalness: 0.25 }) });
    addBox({ parent: truck, x: 1.72, y: 1.72, z: 0, w: 1.05, h: 0.6, d: 2.0, mat: std({ color: 0x2a3235, roughness: 0.3, metalness: 0.35 }) });
    addBox({ parent: truck, x: -0.8, y: 1.82, z: 0, w: 3.5, h: 0.12, d: 2.45, mat: M.sandbag });
    for (const wx of [-1.5, 1.55]) for (const wz of [-1.12, 1.12]) {
      addCyl({ parent: truck, x: wx, y: 0.52, z: wz, r: 0.52, h: 0.34, mat: M.rubber, rx: Math.PI / 2, center: true });
      addCyl({ parent: truck, x: wx, y: 0.52, z: wz * 1.08, r: 0.24, h: 0.37, mat: M.metal, rx: Math.PI / 2, center: true });
    }
    addGlow(10.5, 1.25, -3.9, 0xffd27a, 1.6, 0.4, truck); addGlow(10.5, 1.25, -2.1, 0xffd27a, 1.6, 0.4, truck);
    addBox({ parent: truck, x: 2.42, y: 1.05, z: -0.72, w: 0.06, h: 0.28, d: 0.4, mat: M.glassWarm, cast: false });
    addBox({ parent: truck, x: 2.42, y: 1.05, z: 0.72, w: 0.06, h: 0.28, d: 0.4, mat: M.glassWarm, cast: false });
    addCollider(8.1, -3.0, 5.4, 2.6, 2.2);

    // radio tower
    const towerX = 11.6, towerZ = 8.7, th = 16;
    for (const [dx, dz] of [[-0.75, -0.75], [0.75, -0.75], [-0.75, 0.75], [0.75, 0.75]]) {
      addCyl({ x: towerX + dx, y: th / 2, z: towerZ + dz, r: 0.08, h: th, mat: M.darkMetal, seg: 6, center: true });
    }
    for (let i = 1; i <= 5; i++) {
      const y = i * 2.7;
      addBox({ x: towerX, y, z: towerZ, w: 1.9, h: 0.12, d: 0.12, mat: M.darkMetal, center: true, rot: 0 });
      addBox({ x: towerX, y, z: towerZ, w: 0.12, h: 0.12, d: 1.9, mat: M.darkMetal, center: true });
      addBox({ x: towerX, y: y - 1.3, z: towerZ, w: 2.1, h: 0.08, d: 0.08, mat: M.darkMetal, center: true, rz: 0.55 });
    }
    addCyl({ x: towerX, y: th + 1.2, z: towerZ, r: 0.05, h: 3, mat: M.metal, center: true });
    const beacon = addGlow(towerX, th + 2.8, towerZ, 0xff3b3b, 2.6, 0.8);
    const bl = new THREE.PointLight(0xff3b3b, 22, 16, 2); bl.position.set(towerX, th + 2.5, towerZ); scene.add(bl);
    beacons.push({ sprite: beacon, light: bl, base: 0.8, phase: 0.2, speed: 2.2 });
    addCollider(towerX, towerZ, 2.4, 2.4, 15);

    // signpost
    const spX = -6.8, spZ = -4.8;
    addCyl({ x: spX, y: 1.7, z: spZ, r: 0.1, h: 3.4, mat: M.woodDark, seg: 8, center: true });
    const boards = [
      ['HARBOR  W  ◀', '#8fe6f2', 3.05], ['PINE RIDGE  ▲', '#bfe3a1', 2.5], ['NEON  ▶  E', '#ff9ce6', 1.95], ['THE HIVE  ▼  S', '#ff8e8e', 1.4],
    ];
    boards.forEach(([txt, col, y], i) => {
      addSign(txt, spX + 0.85, y, spZ + 0.14, 0, col, 2.7, 0.52, { w: 512, h: 96, fontSize: 58, bg: 'rgba(13,15,18,.94)', border: 'rgba(255,255,255,.2)', glow: false, texW: 512, texH: 96 });
    });
    addBox({ x: spX, y: 0, z: spZ, w: 0.5, h: 3.4, d: 0.3, mat: M.woodDark, collide: false, cast: false }).visible = false;
    addCollider(spX, spZ, 0.7, 0.7, 3.2);

    // sandbag clusters & barricades at hub exits
    const sandbag = (x, z, w, d, rot = 0, h = 0.7) => {
      addBox({ x, z, w, h, d, mat: M.sandbag, rot });
      addCollider(x, z, w, d, h, rot);
    };
    sandbag(-7.9, -11.5, 3.2, 0.8, 0.45); sandbag(7.9, -11.5, 3.2, 0.8, -0.45);
    sandbag(-7.4, 12.2, 3.0, 0.8, -0.35); sandbag(7.4, 12.2, 3.0, 0.8, 0.35);
    addBox({ x: -11.9, z: -3.2, w: 0.7, h: 1.0, d: 3.2, mat: M.hazard, rot: 0.1 }); addCollider(-11.9, -3.2, 0.7, 3.2, 1.0, 0.1);
    addBox({ x: 11.9, z: -4.2, w: 0.7, h: 1.0, d: 3.2, mat: M.hazard, rot: -0.1 }); addCollider(11.9, -4.2, 0.7, 3.2, 1.0, -0.1);

    // street lamps in hub
    const lamp = (x, z, color) => addStreetLamp(scene, colliders, x, z, color, 5.2, true, 22, 20);
    lamp(-12.8, -8.6, 0xffc37a); lamp(12.8, 11.4, 0xffc37a);
  }

  // ---------- reusable prop builders ----------
  function addStreetLamp(sc, cols, x, z, color, height = 5.4, collide = true, lightI = 0, dist = 18) {
    addCyl({ x, y: height / 2, z, r: 0.09, rTop: 0.07, h: height, mat: M.darkMetal, seg: 8, center: true });
    addBox({ x: x + 0.45, y: height - 0.12, z, w: 1.1, h: 0.12, d: 0.14, mat: M.darkMetal, center: true });
    addBox({ x: x + 0.95, y: height - 0.28, z, w: 0.44, h: 0.14, d: 0.3, mat: new THREE.MeshBasicMaterial({ color }), center: true, cast: false });
    addGlow(x + 0.95, height - 0.3, z, color, 4.8, 0.68);
    addGlow(x + 0.95, height - 0.3, z, color, 1.3, 0.9);
    if (lightI > 0) {
      const pl = new THREE.PointLight(color, lightI, dist, 2);
      pl.position.set(x + 0.9, height - 0.5, z); sc.add(pl);
    }
    if (collide) addCollider(x, z, 0.45, 0.45, height, 0, 'lamp');
  }

  function addContainer(x, z, rot, color, stack = false, tag = 'container') {
    const w = 6, h = 2.6, d = 2.6;
    const mat = M.container(color);
    addBox({ x, z, w, h, d, mat, rot, collide: false });
    // frames
    for (const s of [-1, 1]) {
      const ox = Math.cos(rot) * (w / 2 + 0.02) * s, oz = -Math.sin(rot) * (w / 2 + 0.02) * s;
      addBox({ x: x + ox, z: z + oz, w: 0.18, h: h + 0.08, d: d + 0.08, mat: M.darkMetal, rot, collide: false, cast: false });
    }
    addBox({ x, y: h - 0.04, z, w: w + 0.1, h: 0.12, d: d + 0.1, mat: M.darkMetal, rot, collide: false, cast: false });
    if (stack) {
      addBox({ x, y: h, z, w, h, d, mat: M.container(color), rot, collide: false });
      addBox({ x, y: h * 2 - 0.04, z, w: w + 0.1, h: 0.12, d: d + 0.1, mat: M.darkMetal, rot, collide: false, cast: false });
      addCollider(x, z, w, d, h * 2, rot, tag);
    } else addCollider(x, z, w, d, h, rot, tag);
  }

  function addBarrel(x, z, color = 0x9c5a2e) {
    addCyl({ x, z, r: 0.38, rTop: 0.36, h: 1.05, mat: std({ color, roughness: 0.7, metalness: 0.35 }), seg: 12 });
    addCyl({ x, z, y: 0.3, r: 0.4, h: 0.07, mat: M.darkMetal, seg: 12 });
    addCyl({ x, z, y: 0.72, r: 0.4, h: 0.07, mat: M.darkMetal, seg: 12 });
    addCollider(x, z, 0.8, 0.8, 1.1, 0, 'barrel');
  }

  function addWreck(x, z, rot, color, opts = {}) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
    const bodyMat = std({ color, roughness: 0.6, metalness: 0.35 });
    addBox({ parent: g, x: 0, y: 0.42, z: 0, w: 4.1, h: 0.72, d: 1.85, mat: bodyMat, center: false });
    addBox({ parent: g, x: -0.25, y: 1.1, z: 0, w: 2.15, h: 0.72, d: 1.68, mat: bodyMat, center: false });
    addBox({ parent: g, x: -0.25, y: 1.2, z: 0, w: 2.0, h: 0.5, d: 1.72, mat: std({ color: 0x141c24, roughness: 0.25, metalness: 0.5 }), center: false, cast: false });
    addBox({ parent: g, x: -0.25, y: 1.82, z: 0, w: 1.9, h: 0.08, d: 1.6, mat: bodyMat, center: false });
    for (const wx of [-1.35, 1.35]) for (const wz of [-0.94, 0.94]) {
      addCyl({ parent: g, x: wx, y: 0.4, z: wz, r: 0.4, h: 0.26, mat: M.rubber, rx: Math.PI / 2, center: true });
    }
    if (!opts.burnt) {
      addBox({ parent: g, x: 2.06, y: 0.65, z: -0.58, w: 0.05, h: 0.22, d: 0.36, mat: M.glassWarm, center: false, cast: false });
      addBox({ parent: g, x: 2.06, y: 0.65, z: 0.58, w: 0.05, h: 0.22, d: 0.36, mat: M.glassWarm, center: false, cast: false });
    } else {
      addGlow(x, 1.2, z, 0xff5a2a, 2.4, 0.3);
    }
    const c = Math.abs(Math.cos(rot)) * 4.1 / 2 + Math.abs(Math.sin(rot)) * 1.9 / 2;
    const s = Math.abs(Math.sin(rot)) * 4.1 / 2 + Math.abs(Math.cos(rot)) * 1.9 / 2;
    colliders.push({ minX: x - c, maxX: x + c, minZ: z - s, maxZ: z + s, y0: 0, y1: 1.7, active: true, tag: 'car' });
    return g;
  }

  function addTentProp(x, z, w, d, h, mat, rot = 0) {
    const t = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), mat);
    t.rotation.y = Math.PI / 4; t.scale.set(w / 1.414, h, d / 1.414); t.position.set(x, h / 2, z);
    t.castShadow = true; t.receiveShadow = true; scene.add(t);
    addCollider(x, z, w, d, h, 0, 'tent');
    return t;
  }

  // ============================================================
  // HARBOR DOCKS (west)
  // ============================================================
  {
    // warehouse
    addBox({ x: -78, z: -26, w: 22, h: 8.5, d: 14, mat: M.warehouse, collide: true, tag: 'warehouse' });
    addBox({ x: -78, y: 8.5, z: -26, w: 23, h: 0.45, d: 15, mat: M.darkMetal, center: false });
    addBox({ x: -78, y: 0, z: -18.94, w: 7.2, h: 4.8, d: 0.15, mat: std({ color: 0x20262c, roughness: 0.7, metalness: 0.4 }), center: false, cast: false });
    for (let i = 0; i < 6; i++) addBox({ x: -81.3 + i * 1.3, y: 0.2, z: -18.8, w: 0.09, h: 4.45, d: 0.06, mat: M.metal, center: false, cast: false });
    addSign('PIER 9 · SEAFOOD CO.', -78, 6.75, -18.88, 0, '#ffd9a0', 13, 1.6, { bg: 'rgba(12,15,18,.9)', border: '#6f563a', glow: false, texW: 768, texH: 112, fontSize: 64 });
    addGlow(-78, 6.7, -18.5, 0xffc27a, 7, 0.3);
    for (const wx of [-86, -72]) addBox({ x: wx, y: 5.1, z: -18.9, w: 1.6, h: 1.1, d: 0.1, mat: M.glassWarm, center: false, cast: false });
    // roof vents
    addBox({ x: -84, y: 8.95, z: -29, w: 1.4, h: 1.0, d: 1.4, mat: M.darkMetal, center: false });
    addBox({ x: -72, y: 8.95, z: -24, w: 1.1, h: 0.8, d: 1.1, mat: M.rust, center: false });

    // tackle shed
    addBox({ x: -47.5, z: -27.5, w: 7, h: 3.8, d: 6, mat: std({ map: T.corrugated, color: 0x4f868a, roughness: 0.7, metalness: 0.25 }), collide: true });
    addBox({ x: -47.5, y: 3.8, z: -27.5, w: 7.6, h: 0.3, d: 6.6, mat: M.rust, center: false });
    addSign('BAIT & TACKLE', -47.5, 3.1, -24.44, 0, '#8ff0ff', 4.6, 0.8, { texW: 512, texH: 96, fontSize: 60, bg: 'rgba(10,16,20,.9)', border: 'rgba(140,230,240,.3)', glow: false });

    // containers (arena ring)
    addContainer(-86, -10, 0, 0x3f7f8c, true);
    addContainer(-46, -14, Math.PI / 2, 0x9c4b38);
    addContainer(-90, 12, Math.PI / 2, 0xc39a3a);
    addContainer(-84, 24, 0, 0x3d5f9c);
    addContainer(-54, 28.5, Math.PI / 2, 0x9c4b38);
    addContainer(-84, 30.5, 0, 0x3f7f8c);
    addContainer(-92.5, -33, 0, 0x6b6f49);
    addBarrel(-80, 36.5, 0x8a4d2c); addBarrel(-52, 10.5, 0x4f5d6a); addBarrel(-90, 22.5, 0x8a4d2c); addBarrel(-44, 14.5, 0x4f5d6a);
    // crates & pallets decor
    addBox({ x: -71, z: -14, w: 1.8, h: 1.2, d: 1.5, mat: M.wood, collide: true });
    addBox({ x: -69, y: 1.2, z: -14.2, w: 1.3, h: 0.9, d: 1.2, mat: M.wood, rot: 0.2 });
    addBox({ x: -82, z: 20, w: 2.0, h: 0.3, d: 2.0, mat: M.woodDark, collide: false });
    addBox({ x: -82, y: 0.3, z: 20, w: 1.5, h: 1.0, d: 1.3, mat: M.wood, rot: 0.3 });

    // cranes
    const crane = (cz) => {
      const cx = -99;
      for (const dx of [-8, 0]) for (const dz of [-2.4, 2.4]) {
        addBox({ x: cx + dx - 2, y: 0, z: cz + dz, w: 0.55, h: 15, d: 0.55, mat: M.hazard, collide: dx === 0 });
      }
      addBox({ x: cx - 6, y: 14.7, z: cz, w: 18, h: 0.7, d: 1.0, mat: M.hazard, center: false });
      addBox({ x: cx - 6, y: 13.2, z: cz, w: 18, h: 0.45, d: 0.8, mat: M.hazard, center: false });
      for (let i = 0; i < 5; i++) {
        addBox({ x: cx - 13.6 + i * 3.4, y: 13.9, z: cz, w: 0.3, h: 1.15, d: 0.5, mat: M.hazard, center: false, rz: (i % 2 ? 0.55 : -0.55) });
      }
      addBox({ x: cx - 13.5, y: 6.0, z: cz, w: 0.12, h: 14.5, d: 0.12, mat: M.darkMetal, center: true });
      addBox({ x: cx - 13.5, y: 9.4, z: cz, w: 2.2, h: 0.3, d: 0.3, mat: M.hazard, center: true });
      addContainerDeco(cx - 13.5, 4.3, cz, 0.25, 0x8f3f2f);
      const b = addGlow(cx - 6, 15.9, cz, 0xff4a3a, 2.0, 0.8);
      const pl = new THREE.PointLight(0xff4a3a, 18, 20, 2); pl.position.set(cx - 6, 15.8, cz); scene.add(pl);
      beacons.push({ sprite: b, light: pl, base: 0.8, phase: cz, speed: 1.7 });
    };
    const addContainerDeco = (x, y, z, rot, color) => {
      addBox({ x, y, z, w: 5, h: 2.4, d: 2.4, mat: M.container(color), rot, center: false });
    };
    crane(-19); crane(24);

    // piers
    for (const pz of [-28, 8, 29]) {
      addBox({ x: -107, y: -0.02, z: pz, w: 12, h: 0.26, d: 4.6, mat: M.woodDark, center: false });
      for (let i = 0; i < 5; i++) addCyl({ x: -102.6 - i * 2.3, z: pz - 2.1, r: 0.16, h: 1.3, mat: M.woodDark, seg: 6, y: -0.7 });
      for (let i = 0; i < 5; i++) addCyl({ x: -102.6 - i * 2.3, z: pz + 2.1, r: 0.16, h: 1.3, mat: M.woodDark, seg: 6, y: -0.7 });
    }
    // pier bollards near playable edge
    for (const bz of [-29.7, -26.3, 6.3, 9.7]) addCyl({ x: -101.2, z: bz, r: 0.18, h: 0.8, mat: M.darkMetal, seg: 8 });

    // cargo ship silhouette on the water
    const ship = new THREE.Group(); ship.position.set(-127, 0, -6); ship.rotation.y = 0.05; scene.add(ship);
    addBox({ parent: ship, x: 0, y: -0.4, z: 0, w: 15, h: 4.6, d: 76, mat: std({ color: 0x2b343b, roughness: 0.6, metalness: 0.3 }), center: false });
    addBox({ parent: ship, x: 0, y: 4.2, z: -4, w: 16, h: 0.4, d: 78, mat: M.rust, center: false });
    for (let i = 0; i < 7; i++) for (let j = 0; j < 2; j++) {
      addBox({ parent: ship, x: -4.2 + j * 8.4, y: 4.6 + (i % 2) * 2.5, z: -28 + i * 7.8, w: 6.6, h: 2.5, d: 3.0, mat: M.container([0x8f3f2f, 0x3f7f8c, 0xc39a3a, 0x3d5f9c][(i + j) % 4]), center: false, cast: false });
    }
    addBox({ parent: ship, x: 0, y: 4.6, z: 32, w: 11, h: 9, d: 9, mat: M.labWhite, center: false, cast: false });
    addGlow(-127, 15.8, 25, 0xffd27a, 5, 0.5); addGlow(-127, 12, 14, 0xff5a5a, 3, 0.5);
    // small fishing boat
    addBox({ x: -112, y: -0.1, z: -37, w: 8, h: 1.2, d: 2.8, mat: M.labWhite, rot: 0.25, center: false });
    addBox({ x: -112, y: 1.1, z: -37, w: 2.4, h: 1.2, d: 2.0, mat: M.rust, rot: 0.25, center: false });

    // harbor lamps & scattered debris
    addStreetLamp(scene, colliders, -36, -6.5, 0xffc37a, 5.2, true, 24, 20);
    addStreetLamp(scene, colliders, -70, 6.5, 0x7fe3f0, 5.6, true, 24, 22);
    addStreetLamp(scene, colliders, -60, -37, 0xffc37a, 5.2, false, 0);
    addBox({ x: -40, z: -20, w: 2.2, h: 1.0, d: 1.6, mat: M.wood, rot: 0.4, collide: true });
    addBox({ x: -96, z: 4, w: 0.4, h: 1.2, d: 2.6, mat: M.hazard, rot: 0.2 });
    addSign('QUARANTINE LINE', -64, 2.8, 30.4, Math.PI, '#ffcf7a', 5.2, 0.8, { texW: 512, texH: 96, fontSize: 58, bg: 'rgba(12,10,8,.92)', border: 'rgba(255,180,80,.35)', glow: false });
    addCyl({ x: -64, z: 30.6, r: 0.09, h: 2.9, mat: M.darkMetal, seg: 6 });
  }

  // ============================================================
  // PINE RIDGE (north)
  // ============================================================
  const pinesExclusions = [];
  {
    // watchtower
    const tx = -24, tz = -64;
    for (const [dx, dz] of [[-1.7, -1.7], [1.7, -1.7], [-1.7, 1.7], [1.7, 1.7]]) {
      addCyl({ x: tx + dx, z: tz + dz, r: 0.16, h: 6.2, mat: M.woodDark, seg: 7, y: 0 });
    }
    addBox({ x: tx, y: 5.8, z: tz, w: 4.5, h: 0.3, d: 4.5, mat: M.wood, center: false });
    for (const s of [-1, 1]) {
      addBox({ x: tx, y: 6.1, z: tz + s * 2.1, w: 4.4, h: 0.12, d: 0.12, mat: M.woodDark, center: false });
      addBox({ x: tx + s * 2.1, y: 6.1, z: tz, w: 0.12, h: 0.12, d: 4.4, mat: M.woodDark, center: false });
      addBox({ x: tx, y: 7.0, z: tz + s * 2.1, w: 4.4, h: 0.12, d: 0.14, mat: M.woodDark, center: false });
      addBox({ x: tx + s * 2.1, y: 7.0, z: tz, w: 0.14, h: 0.12, d: 4.4, mat: M.woodDark, center: false });
    }
    for (const [dx, dz] of [[-2.05, -2.05], [2.05, -2.05], [-2.05, 2.05], [2.05, 2.05]]) addBox({ x: tx + dx, y: 6.1, z: tz + dz, w: 0.16, h: 2.0, d: 0.16, mat: M.woodDark, center: false });
    const roof = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), M.woodRoof);
    roof.rotation.y = Math.PI / 4; roof.scale.set(3.9, 2.0, 3.9); roof.position.set(tx, 9.0, tz); roof.castShadow = true; scene.add(roof);
    addGlow(tx, 8.2, tz, 0xffb04a, 3.2, 0.65);
    const tl = new THREE.PointLight(0xffa64a, 26, 18, 2); tl.position.set(tx, 8.0, tz); scene.add(tl);
    flames.push({ light: tl, base: 26, sprites: [], phase: 2.0, scale: 1 });
    addCyl({ x: tx + 2.0, z: tz + 2.1, r: 0.07, h: 6.0, mat: M.woodDark, seg: 6 });
    for (let i = 0; i < 6; i++) addBox({ x: tx + 2.0, y: 0.6 + i * 0.9, z: tz + 2.1, w: 0.7, h: 0.07, d: 0.07, mat: M.woodDark, center: true });
    addCollider(tx, tz, 4.3, 4.3, 6.2, 0, 'tower');

    // cabins
    const cabin = (x, z, w, d, h, roofCol = 0x333c30) => {
      addBox({ x, z, w, h, d, mat: M.wood, collide: true });
      addBox({ x, y: 0, z, w: w + 0.2, h: 0.45, d: d + 0.2, mat: M.concreteDark, center: false, collide: false });
      const roof = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4), std({ color: roofCol, roughness: 0.9 }));
      roof.rotation.y = Math.PI / 4; roof.scale.set((w + 1.6) / 1.414, 2.2, (d + 1.6) / 1.414); roof.position.set(x, h + 1.1, z);
      roof.castShadow = true; roof.receiveShadow = true; scene.add(roof);
      addBox({ x: x - w * 0.22, y: h + 0.8, z: z - d * 0.18, w: 0.7, h: 2.2, d: 0.7, mat: M.concreteDark, center: false });
      // windows facing road side
      const face = x < 0 ? 1 : -1;
      addBox({ x: x + face * (w / 2 + 0.02), y: 1.3, z: z - d * 0.2, w: 0.06, h: 0.95, d: 1.1, mat: M.glassWarm, center: false, cast: false });
      addBox({ x: x + face * (w / 2 + 0.02), y: 1.3, z: z + d * 0.22, w: 0.06, h: 0.95, d: 1.1, mat: M.glassWarm, center: false, cast: false });
      addGlow(x + face * (w / 2 + 0.2), 1.7, z, 0xffb45a, 4.2, 0.35);
    };
    cabin(-30, -86, 8, 7, 3.6);
    cabin(28, -92, 8, 7, 3.8, 0x42342d);
    cabin(-32, -42, 8, 6.5, 3.4, 0x2f3b30);
    cabin(26, -42, 7, 6, 3.3, 0x3c3830);

    // log piles
    const logPile = (x, z, len = 4.2, rows = 3) => {
      const r = 0.36;
      for (let row = 0; row < rows; row++) {
        const n = rows - row + (rows - row > 1 ? 1 : 0);
        for (let i = 0; i < n; i++) {
          const off = (i - (n - 1) / 2) * (r * 2 + 0.04);
          const m = addCyl({ x: x + off, y: r + row * r * 1.72, z, r, h: len, mat: M.woodDark, rx: Math.PI / 2, center: true, seg: 8 });
          m.material = row % 2 ? M.rust : M.woodDark;
        }
      }
      addCollider(x, z, rows * 1.05, len, rows * 1.25, 0, 'logs');
    };
    logPile(-8, -58, 4.4, 3);
    logPile(25, -55, 4.0, 2);
    logPile(-3, -81, 4.2, 3);
    logPile(26, -76, 3.6, 2);

    // sawmill / boss shed
    addBox({ x: 16, z: -84, w: 14, h: 5.2, d: 8, mat: std({ map: T.warehouse, color: 0x9b7d63, roughness: 0.8, metalness: 0.1 }), collide: true, tag: 'sawmill' });
    addBox({ x: 16, y: 5.2, z: -84, w: 15, h: 0.45, d: 9, mat: M.woodRoof, center: false });
    addBox({ x: 16, y: 0, z: -79.94, w: 4.6, h: 3.9, d: 0.12, mat: M.black, center: false, cast: false });
    addSign('VOLKOV LUMBER', 16, 4.6, -79.86, 0, '#ffb347', 10, 1.25, { bg: 'rgba(16,12,9,.92)', border: '#6e4c2f', glow: false, texW: 640, texH: 112, fontSize: 64 });
    // saw blade decor
    addCyl({ x: 10.6, y: 3.1, z: -79.65, r: 1.25, h: 0.12, mat: M.metal, rx: Math.PI / 2, center: true, seg: 18 });
    addCyl({ x: 10.6, y: 3.1, z: -79.5, r: 0.32, h: 0.16, mat: M.rust, rx: Math.PI / 2, center: true, seg: 10 });
    for (let i = 0; i < 10; i++) {
      const a = i / 10 * 6.283;
      addBox({ x: 10.6 + Math.cos(a) * 1.38, y: 3.1 + Math.sin(a) * 1.38, z: -79.65, w: 0.26, h: 0.26, d: 0.1, mat: M.metal, center: true, rz: a + Math.PI / 4, cast: false });
    }
    // entrance sign
    addCyl({ x: 6.2, z: -36.8, r: 0.13, h: 4.4, mat: M.woodDark, seg: 8 });
    addSign('PINE RIDGE', 6.2, 3.75, -36.6, 0, '#d7efb6', 4.6, 1.0, { bg: 'rgba(13,17,11,.94)', border: '#567243', glow: false, texW: 512, texH: 112, fontSize: 72 });
    addSign('POP. 0', 6.2, 3.05, -36.6, 0, '#ffb347', 2.4, 0.55, { bg: 'rgba(13,17,11,.94)', border: '#567243', glow: false, texW: 512, texH: 96, fontSize: 58 });
    addGlow(6.2, 4.5, -36.4, 0xffb347, 2.4, 0.5);
    addCollider(6.2, -36.8, 0.6, 0.6, 3.6, 0, 'sign');
    // scattered boulders & rusted props
    const boulder = (x, z, s = 1, collide = true) => {
      const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), std({ color: 0x5c5b54, roughness: 0.98 }));
      m.position.set(x, s * 0.45, z); m.scale.set(1.2, 0.72, 1); m.rotation.set(s, s * 2, s * 3); m.castShadow = true; m.receiveShadow = true; scene.add(m);
      if (collide) addCollider(x, z, s * 1.6, s * 1.3, s, 0, 'rock');
    };
    boulder(-38, -36, 1.1); boulder(39, -38, 1.3); boulder(37, -92, 1.4); boulder(-39, -66, 1.2); boulder(-20, -99, 0.9);
    addBox({ x: -17, z: -48, w: 1.2, h: 0.6, d: 1.8, mat: M.rust, rot: 0.4, collide: true });
    addBox({ x: -17, y: 0.3, z: -48.9, w: 1.2, h: 0.9, d: 0.8, mat: M.rust, rot: 0.4 });
    // campfire outside Cole's watchtower
    const cp = new THREE.PointLight(0xff9a45, 20, 14, 2); cp.position.set(-20.5, 0.9, -57.5); scene.add(cp);
    addGlow(-20.5, 0.8, -57.5, 0xff8a3a, 3.2, 0.55);
    const cf = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.8, 5), new THREE.MeshBasicMaterial({ color: 0xffa53a }));
    cf.position.set(-20.5, 0.6, -57.5); scene.add(cf);
    flames.push({ light: cp, base: 20, sprites: [], phase: 1.3, scale: 1 });
  }

  // ============================================================
  // NEON DISTRICT (east)
  // ============================================================
  let neonBillboard = null;
  {
    const building = (x, z, w, d, h, mat, opts = {}) => {
      addBox({ x, z, w, h, d, mat, collide: true, tag: 'building' });
      addBox({ x, y: h, z, w: w + 0.5, h: 0.35, d: d + 0.5, mat: M.darkMetal, center: false, collide: false });
      // ground-floor awning strip
      addBox({ x, y: 3.0, z: z + d / 2 + 0.14, w: w + 0.25, h: 0.22, d: 0.4, mat: opts.awning || M.darkMetal, center: false, collide: false });
      // roof machinery
      addBox({ x: x - w * 0.22, y: h + 0.35, z: z + d * 0.15, w: 1.8, h: 0.9, d: 1.4, mat: M.darkMetal, rot: 0.1 });
      addBox({ x: x + w * 0.25, y: h + 0.35, z: z - d * 0.2, w: 0.22, h: 3.1, d: 0.22, mat: M.metal, center: true });
      addGlow(x + w * 0.25, h + 3.7, z - d * 0.2, 0xff4545, 1.2, 0.7);
    };
    const signLight = (x, y, z, color, intensity = 30, dist = 19) => {
      const pl = new THREE.PointLight(color, intensity, dist, 2); pl.position.set(x, y, z); scene.add(pl);
    };
    const addVSign = (text, x, y, z, rotY, color, w, h) => {
      const tex = textTex(text, color, { w: 128, h: 384, fontSize: 84, bg: 'rgba(7,8,14,.92)', border: color, glow: true, blur: 16 });
      // draw vertically stacked
      const c = canvas(128, 384), ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(7,8,14,.94)'; ctx.fillRect(0, 0, 128, 384);
      ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.strokeRect(6, 6, 116, 372);
      ctx.font = `800 88px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.shadowColor = color; ctx.shadowBlur = 16; ctx.fillStyle = color;
      const chars = text.split('');
      chars.forEach((ch, i) => ctx.fillText(ch, 64, 384 / (chars.length + 1) * (i + 1) + 4));
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true });
      neonMats.push({ mat, phase: rng() * 9, speed: 0.8 + rng() * 2.2 });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.position.set(x, y, z); m.rotation.y = rotY; scene.add(m);
      return m;
    };

    // B1 noodle bar / arcade row
    building(42, -22, 14, 10, 11, M.facadeA, { awning: std({ color: 0xff3fb5, emissive: 0xff2aa8, emissiveIntensity: 0.6 }) });
    addSign('NOODLE BAR', 42, 6.9, -16.86, 0, '#ff62cc', 9.4, 2.0, { texW: 768, texH: 160, fontSize: 112, bg: 'rgba(10,7,16,.9)', border: '#ff43bf', glow: true, flicker: true, blur: 24 });
    addGlow(42, 6.8, -16.3, 0xff3fb5, 9, 0.3);
    addSign('OPEN LATE', 42, 4.6, -16.86, 0, '#68e9ff', 5.2, 0.9, { texW: 512, texH: 96, fontSize: 62, bg: 'rgba(6,11,18,.9)', border: '#3ebbd4', glow: true, blur: 12 });
    addVSign('RAMEN', 49.06, 6.4, -22, Math.PI / 2, '#ffd35c', 1.15, 3.9);
    signLight(42, 5.5, -14.6, 0xff3fb5, 34, 20);

    // B2 motel
    building(42, 22, 12, 10, 9.5, M.facadeB, { awning: std({ color: 0x3fcfe6, emissive: 0x1ca9c4, emissiveIntensity: 0.6 }) });
    addSign('MOTEL', 42, 6.4, 16.86, Math.PI, '#5fe5ff', 8.2, 2.0, { texW: 640, texH: 160, fontSize: 116, bg: 'rgba(5,10,16,.9)', border: '#4ad2ee', glow: true, flicker: true, blur: 24 });
    addVSign('VACANCY', 48.06, 5.2, 22, Math.PI / 2, '#ff7cda', 0.95, 3.8);
    addGlow(42, 6.2, 16.3, 0x4bd8f2, 8, 0.3);
    signLight(42, 5.2, 14.4, 0x3fd8f5, 28, 18);

    // B3 arcade + rooftop hologram
    building(78, -26, 16, 10, 15, M.facadeA, { awning: std({ color: 0xffd043, emissive: 0xd39a1a, emissiveIntensity: 0.55 }) });
    addSign('ARCADE', 78, 7.4, -20.86, 0, '#ffd95a', 10.5, 2.3, { texW: 768, texH: 160, fontSize: 122, bg: 'rgba(14,8,18,.92)', border: '#ffd043', glow: true, flicker: true, blur: 24 });
    addSign('INSERT COIN', 78, 5.1, -20.86, 0, '#ff65d2', 5.6, 0.85, { texW: 512, texH: 96, fontSize: 60, bg: 'rgba(10,8,16,.92)', border: '#bb48a0', glow: true, blur: 12 });
    addGlow(78, 7.0, -20.2, 0xffcf4a, 10, 0.32);
    signLight(78, 6.0, -18.8, 0xffc84a, 38, 22);
    // rooftop hologram
    const holoC = canvas(1024, 384), hx = holoC.getContext('2d');
    const hg = hx.createLinearGradient(0, 0, 1024, 384); hg.addColorStop(0, 'rgba(5,8,20,.88)'); hg.addColorStop(1, 'rgba(20,5,28,.88)');
    hx.fillStyle = hg; hx.fillRect(0, 0, 1024, 384);
    hx.strokeStyle = '#5fe5ff'; hx.lineWidth = 8; hx.strokeRect(10, 10, 1004, 364);
    hx.strokeStyle = 'rgba(95,229,255,.3)'; hx.lineWidth = 2;
    for (let y = 24; y < 370; y += 9) { hx.beginPath(); hx.moveTo(16, y); hx.lineTo(1008, y); hx.stroke(); }
    hx.textAlign = 'center'; hx.textBaseline = 'middle';
    hx.font = `900 146px ${FONT}`; hx.shadowColor = '#ff45c8'; hx.shadowBlur = 28; hx.fillStyle = '#ff6ad4'; hx.fillText('NEON DISTRICT', 512, 138);
    hx.shadowColor = '#53e6ff'; hx.fillStyle = '#8df1ff'; hx.font = `700 78px ${FONT}`; hx.fillText('NO SIGNAL  ·  STAY ALIVE', 512, 280);
    const holoT = new THREE.CanvasTexture(holoC); holoT.colorSpace = THREE.SRGBColorSpace;
    const holoMat = new THREE.MeshBasicMaterial({ map: holoT, transparent: true, opacity: 0.92, toneMapped: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false });
    neonMats.push({ mat: holoMat, phase: 3, speed: 1.9, base: 0.92, holo: true });
    neonBillboard = new THREE.Mesh(new THREE.PlaneGeometry(15.5, 5.8), holoMat);
    neonBillboard.position.set(78, 19.7, -25.2); neonBillboard.rotation.y = 0.08; scene.add(neonBillboard);
    for (const dx of [-7.4, 7.4]) addCyl({ x: 78 + dx, y: 17.2, z: -25.4, r: 0.12, h: 4.2, mat: M.darkMetal, seg: 6 });

    // B4 pharmacy
    building(92, 22, 12, 12, 12.5, M.facadeB, { awning: std({ color: 0x4be38f, emissive: 0x1c9c55, emissiveIntensity: 0.55 }) });
    addSign('PHARMACY', 92, 6.6, 15.86, Math.PI, '#68f5a6', 9.4, 1.9, { texW: 768, texH: 144, fontSize: 104, bg: 'rgba(5,13,11,.92)', border: '#44d68d', glow: true, flicker: true, blur: 22 });
    addVSign('24H', 85.94, 7.6, 22, -Math.PI / 2, '#ff5e6e', 0.95, 2.8);
    addGlow(92, 6.4, 15.2, 0x55ee9a, 8, 0.3);
    signLight(92, 5.4, 13.8, 0x4be38f, 28, 18);

    // B5 hotel tower
    building(68, -34, 12, 9, 19, M.facadeB, { awning: std({ color: 0xa878ff, emissive: 0x6c45c9, emissiveIntensity: 0.55 }) });
    addSign('HOTEL', 68, 12.5, -29.36, 0, '#c08cff', 8.2, 2.2, { texW: 640, texH: 160, fontSize: 122, bg: 'rgba(10,6,20,.92)', border: '#8d68d8', glow: true, flicker: true, blur: 24 });
    addVSign('HOTEL', 74.06, 9.0, -34, Math.PI / 2, '#ff72cd', 1.0, 4.6);
    addGlow(68, 12, -28.7, 0x9b7bff, 10, 0.3);
    signLight(68, 10, -27.6, 0xa878ff, 30, 22);

    // B6 corner shop
    building(94, -18, 10, 8, 9.5, M.facadeA, { awning: std({ color: 0xff6a4a, emissive: 0xb53a25, emissiveIntensity: 0.55 }) });
    addSign('24H', 88.86, 5.7, -18, -Math.PI / 2, '#ff7a5a', 3.8, 1.7, { texW: 512, texH: 144, fontSize: 108, bg: 'rgba(16,7,6,.92)', border: '#ff6a4a', glow: true, flicker: true, blur: 20 });
    addGlow(88.2, 5.6, -18, 0xff6a4a, 7, 0.3);
    signLight(88.2, 4.8, -18, 0xff6a4a, 24, 16);

    // incoming arch over the road
    addBox({ x: 29.5, z: -5.6, w: 0.6, h: 7.4, d: 0.6, mat: M.darkMetal, collide: true });
    addBox({ x: 29.5, z: 5.6, w: 0.6, h: 7.4, d: 0.6, mat: M.darkMetal, collide: true });
    addBox({ x: 29.5, y: 6.9, z: 0, w: 0.7, h: 0.55, d: 12.0, mat: M.darkMetal, center: false, collide: false });
    addSign('NEON DISTRICT', 29.14, 6.15, 0, -Math.PI / 2, '#ff6ad4', 9.5, 1.6, { texW: 768, texH: 128, fontSize: 88, bg: 'rgba(8,6,16,.95)', border: '#ff48c0', glow: true, flicker: true, blur: 24 });
    addGlow(28.9, 6.2, 0, 0xff4cc9, 5.5, 0.45);

    // plaza ring & boss arena dressing
    const ring = new THREE.Mesh(new THREE.RingGeometry(13.2, 13.55, 64), new THREE.MeshBasicMaterial({ color: 0xff59cf, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(68, 0.085, 4); scene.add(ring);
    const ringB = new THREE.Mesh(new THREE.RingGeometry(8.4, 8.55, 48), new THREE.MeshBasicMaterial({ color: 0x5fe5ff, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ringB.rotation.x = -Math.PI / 2; ringB.position.set(68, 0.085, 4); scene.add(ringB);
    // light pylons around plaza
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * Math.PI * 2 + 0.39;
      const px = 68 + Math.cos(a) * 14.4, pz = 4 + Math.sin(a) * 14.4;
      const color = i % 2 ? 0x5fe5ff : 0xff59cf;
      addCyl({ x: px, z: pz, r: 0.2, rTop: 0.14, h: 3.9, mat: M.darkMetal, seg: 6 });
      addBox({ x: px, y: 3.9, z: pz, w: 0.26, h: 0.95, d: 0.26, mat: new THREE.MeshBasicMaterial({ color }), center: false, cast: false });
      addGlow(px, 4.5, pz, color, 3.6, 0.62);
      addCollider(px, pz, 0.55, 0.55, 4.2, 0, 'pylon');
    }
    // neon ground grid lines
    for (let i = -1; i <= 1; i++) {
      addBox({ x: 68, y: 0.06, z: 4 + i * 5.5, w: 24, h: 0.025, d: 0.12, mat: new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff59cf : 0x4cc9e8 }), center: false, cast: false, receive: false });
    }

    // wrecks & street clutter
    addWreck(38, 5.8, 0.12, 0x6d2e35);
    addWreck(52, -5.9, -0.22, 0x264a63);
    addWreck(56, 12.5, 1.35, 0x8b7a2f);
    addWreck(84, 5.9, 0.16, 0x3c3f4a);
    addWreck(82, -11, -0.35, 0x5b3765);
    addWreck(34, 23.5, 1.5, 0xb04a2f);
    addWreck(102, 9.5, 1.45, 0x2f5d55, { burnt: true });
    addBox({ x: -1, y: 0, z: 0, w: 0.1, h: 0.1, d: 0.1, mat: M.black }).visible = false;
    addStreetLamp(scene, colliders, 56, 7.2, 0xff6ad4, 5.6, true, 22, 18);
    addStreetLamp(scene, colliders, 80, 7.2, 0x5fe5ff, 5.6, true, 22, 18);
    addStreetLamp(scene, colliders, 32, -6.6, 0x5fe5ff, 5.4, false, 0);
    addStreetLamp(scene, colliders, 60, -6.8, 0xff6ad4, 5.4, false, 0);
    // barricades near the arch
    addBox({ x: 33.5, z: 4.8, w: 2.8, h: 1.0, d: 0.7, mat: M.hazard, rot: 0.15 }); addCollider(33.5, 4.8, 2.8, 0.7, 1.0, 0.15);
    addBox({ x: 99, z: -6.6, w: 2.8, h: 1.0, d: 0.7, mat: M.hazard, rot: -0.2 }); addCollider(99, -6.6, 2.8, 0.7, 1.0, -0.2);
    addBox({ x: 47, z: -12, w: 1.2, h: 1.6, d: 0.9, mat: std({ color: 0x1c9a7a, roughness: 0.5, metalness: 0.3 }), rot: 0.2, collide: true });
    addBox({ x: 47.1, y: 0.9, z: -11.7, w: 0.9, h: 0.5, d: 0.05, mat: std({ color: 0x9df5ff, emissive: 0x39cfe0, emissiveIntensity: 1.1 }), rot: 0.2, cast: false });
  }

  // ============================================================
  // THE HIVE (south) + quarantine wall & gate
  // ============================================================
  let gate = null;
  let gateBeacon = null;
  const gateMats = {};
  {
    const wallZ = GATE_Z;
    const wallMat = std({ color: 0x4d4b49, roughness: 0.88, metalness: 0.15 });
    const wallMatDark = std({ color: 0x333435, roughness: 0.8, metalness: 0.25 });
    // huge quarantine wall spanning the continent
    addBox({ x: -56, z: wallZ, w: 94, h: 5.2, d: 1.6, mat: wallMat, collide: true, tag: 'wall' });
    addBox({ x: 56, z: wallZ, w: 94, h: 5.2, d: 1.6, mat: wallMat, collide: true, tag: 'wall' });
    addBox({ x: -56, y: 5.2, z: wallZ, w: 95, h: 0.4, d: 2.0, mat: wallMatDark, center: false, collide: false });
    addBox({ x: 56, y: 5.2, z: wallZ, w: 95, h: 0.4, d: 2.0, mat: wallMatDark, center: false, collide: false });
    // hazard strips on the north face
    addBox({ x: -56, y: 0.55, z: wallZ - 0.84, w: 94, h: 1.15, d: 0.08, mat: M.hazard, center: false, cast: false, collide: false });
    addBox({ x: 56, y: 0.55, z: wallZ - 0.84, w: 94, h: 1.15, d: 0.08, mat: M.hazard, center: false, cast: false, collide: false });
    // buttress pillars with red beacons
    for (const sx of [-92, -78, -64, -50, -36, -22, 22, 36, 50, 64, 78, 92]) {
      addBox({ x: sx, z: wallZ, w: 1.7, h: 6.6, d: 2.4, mat: wallMatDark, collide: false });
      addBox({ x: sx, y: 6.6, z: wallZ, w: 2.1, h: 0.3, d: 2.8, mat: M.hazard, center: false, collide: false });
      const b = addGlow(sx, 7.25, wallZ - 1.25, 0xff3f45, 2.2, 0.82);
      beacons.push({ sprite: b, light: null, base: 0.82, phase: sx * 0.7, speed: 1.4 });
    }
    // barbed wire cones along top
    for (let i = 0; i < 28; i++) {
      const sx = -101 + i * 7.5; if (Math.abs(sx) < 14) continue;
      addCyl({ x: sx, y: 5.6, z: wallZ - 0.7, r: 0.03, rTop: 0.56, rBot: 0.03, h: 1.1, mat: M.darkMetal, seg: 4, center: false, cast: false });
    }

    // gatehouse pillars and header
    addBox({ x: -11.15, z: wallZ, w: 3.2, h: 13.2, d: 3.4, mat: wallMatDark, collide: true, tag: 'gatehouse' });
    addBox({ x: 11.15, z: wallZ, w: 3.2, h: 13.2, d: 3.4, mat: wallMatDark, collide: true, tag: 'gatehouse' });
    addBox({ x: 0, y: 5.8, z: wallZ, w: 26, h: 6.6, d: 3.2, mat: wallMat, collide: false });
    addBox({ x: 0, y: 12.4, z: wallZ, w: 27, h: 0.5, d: 3.8, mat: M.hazard, center: false, collide: false });
    addBox({ x: -10.6, y: 0.9, z: wallZ - 1.72, w: 1.4, h: 4.8, d: 0.08, mat: M.hazard, center: false, collide: false, cast: false });
    addBox({ x: 10.6, y: 0.9, z: wallZ - 1.72, w: 1.4, h: 4.8, d: 0.08, mat: M.hazard, center: false, collide: false, cast: false });
    // header signs
    addSign('QUARANTINE', 0, 10.2, wallZ - 1.64, Math.PI, '#ff6b5e', 17.5, 2.5, { texW: 1024, texH: 160, fontSize: 126, bg: 'rgba(10,7,8,.92)', border: '#8f2f2f', glow: true, blur: 22 });
    addSign('PROJECT IMMUNE  ·  CONTAINMENT LEVEL 5', 0, 8.1, wallZ - 1.64, Math.PI, '#ffbf6b', 17, 0.85, { texW: 1024, texH: 96, fontSize: 58, bg: 'rgba(12,8,8,.92)', border: '#6b3e2a', glow: true, blur: 10 });
    addSign('NO RETURN', 0, 10.2, wallZ + 1.64, 0, '#ff6b5e', 15, 2.5, { texW: 1024, texH: 160, fontSize: 126, bg: 'rgba(10,7,8,.92)', border: '#8f2f2f', glow: true, blur: 22 });
    addSign('THE HIVE  ·  BEYOND THIS POINT NOTHING IS HUMAN', 0, 8.1, wallZ + 1.64, 0, '#ffbf6b', 17, 0.8, { texW: 1024, texH: 96, fontSize: 54, bg: 'rgba(12,8,8,.92)', border: '#6b3e2a', glow: true, blur: 10 });

    // gate door group (slides up when unlocked)
    const gateGroup = new THREE.Group(); scene.add(gateGroup);
    const gateMat = std({ map: T.corrugated, color: 0x48505a, roughness: 0.45, metalness: 0.55 });
    addBox({ parent: gateGroup, x: 0, z: wallZ, w: 19, h: 5.8, d: 1.25, mat: gateMat, collide: false });
    for (const yy of [1.25, 4.45]) addBox({ parent: gateGroup, x: 0, y: yy, z: wallZ, w: 19.05, h: 0.62, d: 1.36, mat: M.hazard, center: false, collide: false });
    for (const xx of [-6.2, -3.1, 0, 3.1, 6.2]) addBox({ parent: gateGroup, x: xx, z: wallZ, w: 0.24, h: 5.8, d: 1.42, mat: wallMatDark, collide: false });
    addBox({ parent: gateGroup, x: 0, y: 5.8, z: wallZ, w: 19.1, h: 0.25, d: 1.45, mat: wallMatDark, center: false, collide: false });
    // giant lock emblem
    const lockRing = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.16, 8, 24), std({ color: 0x1c1f24, roughness: 0.4, metalness: 0.7 }));
    lockRing.position.set(0, 3.05, wallZ - 0.72); gateGroup.add(lockRing);
    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.35, 0.26), std({ color: 0x262b32, roughness: 0.45, metalness: 0.65 }));
    lockBody.position.set(0, 2.75, wallZ - 0.74); gateGroup.add(lockBody);
    gateMats.lockGlow = new THREE.MeshBasicMaterial({ color: 0xff3b45 });
    const lockCore = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.62, 0.1), gateMats.lockGlow);
    lockCore.position.set(0, 2.75, wallZ - 0.89); gateGroup.add(lockCore);
    addGlow(0, 2.8, wallZ - 1.2, 0xff3b45, 5.2, 0.4).parent = scene;

    const gateCollider = addColliderRect(-9.5, 9.5, wallZ - 0.8, wallZ + 0.8, 6.2, 'gate');
    // lock status lights on pillars
    gateMats.lightMat = new THREE.MeshBasicMaterial({ color: 0xff3340 });
    gateMats.glowMatA = new THREE.SpriteMaterial({ map: T.glow, color: 0xff3340, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false });
    gateMats.glowMatB = gateMats.glowMatA.clone();
    for (const [gx, mat] of [[-11.15, gateMats.glowMatA], [11.15, gateMats.glowMatB]]) {
      addBox({ x: gx, y: 6.4, z: wallZ - 1.78, w: 0.85, h: 0.85, d: 0.12, mat: gateMats.lightMat, center: false, cast: false });
      const sp = new THREE.Sprite(mat); sp.position.set(gx, 6.85, wallZ - 2.2); sp.scale.set(5.5, 5.5, 1); scene.add(sp);
    }
    gate = { group: gateGroup, collider: gateCollider, open: 0, opening: false, openAmount: 0 };
    gateBeacon = addBeacon(0, wallZ, 'gate', '#ff6b5e', 30, 9.5);
    gateBeacon.group.position.y = 0;

    // hive lab
    addBox({ x: -30, z: 93, w: 13, h: 4.4, d: 8, mat: M.facadeLab, collide: true, tag: 'lab' });
    addBox({ x: -30, y: 4.4, z: 93, w: 14, h: 0.45, d: 9, mat: M.darkMetal, center: false, collide: false });
    addBox({ x: -30, y: 0, z: 88.94, w: 2.2, h: 3.2, d: 0.12, mat: M.black, center: false, cast: false });
    addBox({ x: -34, y: 1.3, z: 88.92, w: 2.2, h: 1.1, d: 0.08, mat: M.glassCyan, center: false, cast: false });
    addBox({ x: -26, y: 1.3, z: 88.92, w: 2.2, h: 1.1, d: 0.08, mat: M.glassCyan, center: false, cast: false });
    addSign('PROJECT IMMUNE', -30, 3.75, 88.9, Math.PI, '#7ff0ff', 8.5, 1.0, { texW: 768, texH: 112, fontSize: 66, bg: 'rgba(6,14,18,.94)', border: '#3ca8b8', glow: true, blur: 12 });
    addGlow(-30, 3.6, 88.3, 0x55e0f2, 6, 0.35);
    addBox({ x: -42, z: 94, w: 2.2, h: 1.8, d: 2.2, mat: M.darkMetal, collide: true, tag: 'generator' });
    addBox({ x: -42, y: 1.1, z: 92.86, w: 1.2, h: 0.45, d: 0.06, mat: M.glassCyan, center: false, cast: false });
    addGlow(-42, 1.6, 92.4, 0x58e6ff, 3, 0.45);
    addCyl({ x: -23, z: 95.5, r: 0.55, rTop: 0.2, h: 5.5, mat: M.metal, seg: 8 });

    // military tents
    addTentProp(27, 93, 9.5, 7, 3.9, M.tentLab);
    addSign('FIELD MED', 27, 2.9, 89.2, Math.PI, '#ff6b6b', 4.4, 0.9, { texW: 512, texH: 96, fontSize: 66, bg: 'rgba(16,10,10,.92)', border: '#a84a4a', glow: false });
    addGlow(27, 2.4, 88.7, 0xff5f5f, 4.5, 0.32);
    addTentProp(30, 66, 8, 6, 3.3, M.tent);
    addTentProp(-9, 47, 4.8, 4.4, 2.8, M.tent);
    addTentProp(12, 44.5, 4.4, 4.0, 2.6, M.tent);

    // wrecked evac vehicles
    addWreck(-11, 50, 0.26, 0x4c554a, { burnt: true });
    addWreck(9.5, 52.5, -0.2, 0x63402f, { burnt: true });
    addWreck(-24, 44, 1.15, 0x3f4448, { burnt: true });
    // quarantine barriers
    addBox({ x: -19, z: 36.5, w: 3.2, h: 1.1, d: 0.8, mat: M.hazard, rot: 0.08, collide: true });
    addBox({ x: 20, z: 37, w: 3.2, h: 1.1, d: 0.8, mat: M.hazard, rot: -0.12, collide: true });

    // spore pods & biomass around the arena
    const podMatList = [];
    const makePod = (x, z, scale, colorHex, collide = true, green = false) => {
      const mat = new THREE.MeshStandardMaterial({
        color: green ? 0x456b4d : 0x6b202b, roughness: 0.42, metalness: 0.05,
        emissive: colorHex, emissiveIntensity: 1.15,
      });
      const stem = addCyl({ x, z, y: 0, rTop: 0.55 * scale, rBot: 0.95 * scale, h: 1.9 * scale, mat: M.bio, seg: 8 });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(1.3 * scale, 12, 10), mat);
      bulb.scale.set(1, 1.25, 1); bulb.position.set(x, 2.5 * scale, z); bulb.castShadow = true; scene.add(bulb);
      for (let i = 0; i < 4; i++) {
        const a = i / 4 * 6.283 + x * 0.1;
        addCyl({ x: x + Math.cos(a) * 0.8 * scale, z: z + Math.sin(a) * 0.8 * scale, rTop: 0.08 * scale, rBot: 0.28 * scale, h: 2.0 * scale, mat: M.bio, rz: Math.cos(a) * 0.5, rx: Math.sin(a) * 0.5, seg: 5 });
      }
      const glow = addGlow(x, 2.6 * scale, z, colorHex, 5.5 * scale, 0.5);
      podMats.push({ mat, glow, base: 1.15, phase: x * 0.37 + z * 0.21, glowBase: 0.5 });
      if (collide) addCollider(x, z, 2.2 * scale, 2.2 * scale, 3.6 * scale, 0, 'pod');
      return bulb;
    };
    // ring of biomass pods (radius > 15 from boss at 0,78)
    makePod(-13, 69, 1.05, 0xff4d5a, true);
    makePod(13, 69, 1.15, 0xff4d5a, true);
    makePod(-17, 79.5, 1.0, 0xff5a6a, true);
    makePod(17, 80, 1.1, 0x5fe07a, true, true);
    makePod(-12, 89, 0.95, 0xff4d5a, true);
    makePod(13, 90.5, 1.0, 0x5fe07a, true, true);
    makePod(-8, 62, 0.9, 0xff5a6a, true);
    makePod(9, 63.5, 0.8, 0x5fe07a, true, true);
    // tall tendrils / hive spires outside the arena
    const spire = (x, z, h, lean = 0.2) => {
      const mat = new THREE.MeshStandardMaterial({ color: 0x3a1118, roughness: 0.5, emissive: 0x74121e, emissiveIntensity: 0.7 });
      addCyl({ x, z, rTop: 0.08, rBot: 0.55, h, mat, seg: 6, rz: lean, rx: lean * 0.5 });
      addCyl({ x: x + h * lean * 0.6, z, rTop: 0.05, rBot: 0.26, h: h * 0.55, mat, seg: 5, rz: -lean * 1.2 });
      addGlow(x, h * 0.9, z, 0xff4350, 3.4, 0.32);
    };
    spire(-24, 66, 6.5, 0.25); spire(25, 72, 7.5, -0.22); spire(-28, 88, 5.8, 0.32); spire(35, 74, 6.2, 0.2);
    spire(-36, 60, 7.2, -0.3); spire(38, 94, 6.8, -0.18);
    // outer hive wasteland biomass
    const outerPods = [[-64, 58, 1.5, 0xff4d5a], [66, 70, 1.7, 0x5fe07a, true], [-82, 86, 1.8, 0xff4d5a], [78, 96, 1.5, 0xff4d5a], [-55, 96, 1.3, 0x5fe07a, true], [56, 46, 1.3, 0xff4d5a], [-88, 48, 1.4, 0xff4d5a], [88, 44, 1.2, 0x5fe07a, true]];
    for (const [x, z, sc, col, green] of outerPods) makePod(x, z, sc, col, false, !!green);
    spire(-70, 46, 8, 0.3); spire(72, 56, 7, -0.25); spire(-60, 78, 9, -0.2); spire(62, 84, 8.2, 0.24);

    // spore ground lights
    for (const [x, z, col] of [[-5, 72, 0xff4d5a], [6, 84, 0x5fe07a], [2, 67, 0xff4d5a], [-2, 90, 0xff4d5a], [10, 76, 0x5fe07a]]) {
      const g = addGlow(x, 0.25, z, col, 4.2, 0.32);
      podMats.push({ mat: null, glow: g, base: 0, phase: x + z, glowBase: 0.32 });
    }
  }

  // ============================================================
  // PINE TREES (instanced) — placed after structures so they avoid colliders
  // ============================================================
  {
    const exclusions = [
      { x: 0, z: 0, r: 21 },
      ...CRATES.map(c => ({ x: c.x, z: c.z, r: 4.6 })),
      ...['harbor', 'pines', 'neon', 'hive'].map(z => ({ x: ZONES[z].survivor.pos[0], z: ZONES[z].survivor.pos[1], r: 6 })),
      { x: ZONES.pines.boss.home[0], z: ZONES.pines.boss.home[1], r: 16 },
      { x: ZONES.harbor.boss.home[0], z: ZONES.harbor.boss.home[1], r: 15 },
      { x: ZONES.neon.boss.home[0], z: ZONES.neon.boss.home[1], r: 17 },
    ];
    const overlapsCollider = (x, z, r) => {
      for (const c of colliders) {
        if (!c.active) continue;
        if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
      }
      return false;
    };
    const canPlace = (x, z) => {
      if (Math.abs(x) > 100 || Math.abs(z) > 100) return false;
      if (Math.abs(x) < 7.2 || Math.abs(z) < 7.2) return false;
      if (z > 30.5) return false; // no pine trees in the Hive
      for (const e of exclusions) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return false;
      return !overlapsCollider(x, z, 1.35);
    };
    const spots = [];
    const addSpots = (count, xmin, xmax, zmin, zmax) => {
      let tries = 0;
      while (count > 0 && tries < count * 50) {
        tries++;
        const x = xmin + rng() * (xmax - xmin), z = zmin + rng() * (zmax - zmin);
        if (!canPlace(x, z)) continue;
        // keep trees a little spread out
        if (spots.some(s => (s.x - x) ** 2 + (s.z - z) ** 2 < 14)) continue;
        const s = 0.82 + rng() * 0.62;
        spots.push({ x, z, s, rot: rng() * 6.28, shade: rng() });
        addCollider(x, z, 0.9, 0.9, 5, 0, 'tree');
        count--;
      }
    };
    addSpots(58, -45, 45, -101, -38);
    addSpots(15, -100, -52, -101, -40);
    addSpots(15, 52, 100, -101, -40);
    const count = spots.length;
    const trunkGeo = new THREE.CylinderGeometry(0.2, 0.34, 3.2, 6);
    const lowerGeo = new THREE.ConeGeometry(1.78, 3.7, 7);
    const upperGeo = new THREE.ConeGeometry(1.18, 2.9, 7);
    const trunks = new THREE.InstancedMesh(trunkGeo, M.treeTrunk, count);
    const lower = new THREE.InstancedMesh(lowerGeo, M.treeLeaf, count);
    const upper = new THREE.InstancedMesh(upperGeo, M.treeLeaf, count);
    trunks.castShadow = true; trunks.receiveShadow = true; lower.castShadow = true; lower.receiveShadow = true; upper.castShadow = true;
    const dummy = new THREE.Object3D();
    const colA = new THREE.Color(), colB = new THREE.Color();
    spots.forEach((s, i) => {
      dummy.rotation.set(0, s.rot, 0); dummy.scale.set(s.s, s.s, s.s);
      dummy.position.set(s.x, 1.6 * s.s, s.z); dummy.updateMatrix(); trunks.setMatrixAt(i, dummy.matrix);
      dummy.position.set(s.x, 4.15 * s.s, s.z); dummy.updateMatrix(); lower.setMatrixAt(i, dummy.matrix);
      dummy.position.set(s.x, 5.95 * s.s, s.z); dummy.updateMatrix(); upper.setMatrixAt(i, dummy.matrix);
      const palA = [0x2f5a3b, 0x356343, 0x2a4d36, 0x3c6a45, 0x31553a];
      const palB = [0x3e724e, 0x477a54, 0x376545, 0x4a7c56];
      colA.setHex(palA[Math.floor(s.shade * palA.length)]); colB.setHex(palB[Math.floor(s.shade * 79 % 1 * palB.length)]);
      lower.setColorAt(i, colA); upper.setColorAt(i, colB);
    });
    trunks.instanceMatrix.needsUpdate = true; lower.instanceMatrix.needsUpdate = true; upper.instanceMatrix.needsUpdate = true;
    if (lower.instanceColor) lower.instanceColor.needsUpdate = true;
    if (upper.instanceColor) upper.instanceColor.needsUpdate = true;
    scene.add(trunks, lower, upper);

    // a handful of dead trees in the Hive wasteland
    const deadMat = std({ color: 0x2b2222, roughness: 0.98 });
    for (const [x, z, h] of [[-54, 42, 4.6], [58, 60, 5.2], [-68, 98, 4.9], [70, 48, 4.2], [44, 99, 5.0], [-46, 66, 4.1], [94, 72, 5.4]]) {
      addCyl({ x, z, rTop: 0.09, rBot: 0.34, h, mat: deadMat, seg: 6, rz: (x % 3) * 0.08, rx: 0.1 });
      addCyl({ x: x + 0.7, z, y: h * 0.55, rTop: 0.04, rBot: 0.14, h: h * 0.48, mat: deadMat, seg: 5, rz: -0.75 });
      addCyl({ x: x - 0.6, z: z + 0.2, y: h * 0.68, rTop: 0.03, rBot: 0.12, h: h * 0.4, mat: deadMat, seg: 5, rz: 0.85 });
      addCollider(x, z, 0.8, 0.8, h * 0.7, 0, 'tree');
    }
  }

  // ============================================================
  // BEACONS / CRATES / SURVIVORS / RESUPPLY
  // ============================================================
  const iconCache = new Map();
  const getIconTex = (kind, color) => {
    const key = kind + color;
    if (!iconCache.has(key)) iconCache.set(key, iconTex(kind, color));
    return iconCache.get(key);
  };
  function addBeacon(x, z, kind, color, height = 20, iconY = 6.2) {
    const group = new THREE.Group(); group.position.set(x, 0, z); scene.add(group);
    const beamMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.62, height, 8, 1, true), beamMat);
    beam.position.y = height / 2; group.add(beam);
    const beam2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.16, height, 6, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    beam2.position.y = height / 2; group.add(beam2);
    const spriteMat = new THREE.SpriteMaterial({ map: getIconTex(kind, color), transparent: true, depthTest: false, depthWrite: false, opacity: 0.96 });
    const sprite = new THREE.Sprite(spriteMat); sprite.position.y = iconY; sprite.scale.set(1.7, 1.7, 1); sprite.renderOrder = 40; group.add(sprite);
    return { group, beam, beam2, sprite, beamMat, spriteMat, iconY };
  }

  // crates
  const crateWood = std({ map: T.wood, color: 0x89966a, roughness: 0.86 });
  const crateTop = std({ map: T.wood, color: 0x9ca97b, roughness: 0.82 });
  CRATES.forEach((c, idx) => {
    // check overlap with static colliders (before adding crate itself)
    let overlap = null;
    for (const col of colliders) {
      if (c.x + 0.8 > col.minX && c.x - 0.8 < col.maxX && c.z + 0.8 > col.minZ && c.z - 0.8 < col.maxZ) { overlap = col; break; }
    }
    if (overlap) console.warn('Crate overlaps collider', idx, c, overlap);
    const baseRot = (idx * 1.37) % 0.6 - 0.3;
    const g = new THREE.Group(); g.position.set(c.x, 0.04, c.z); g.rotation.y = baseRot; scene.add(g);
    addBox({ parent: g, x: 0, y: 0, z: 0, w: 1.5, h: 0.9, d: 1.05, mat: crateWood, collide: false });
    for (const xx of [-0.58, 0.58]) {
      addBox({ parent: g, x: xx, y: 0, z: 0, w: 0.13, h: 0.94, d: 1.1, mat: M.darkMetal, collide: false });
      addBox({ parent: g, x: xx, y: 0.36, z: 0, w: 0.16, h: 0.11, d: 1.14, mat: M.woodDark, collide: false });
    }
    addBox({ parent: g, x: 0, y: 0.84, z: 0, w: 1.56, h: 0.1, d: 1.1, mat: M.woodDark, collide: false });
    const latch = addBox({ parent: g, x: 0, y: 0.56, z: 0.55, w: 0.3, h: 0.28, d: 0.08, mat: new THREE.MeshBasicMaterial({ color: 0xffb347 }), collide: false, cast: false });
    const lidPivot = new THREE.Group(); lidPivot.position.set(0, 0.94, -0.52); g.add(lidPivot);
    addBox({ parent: lidPivot, x: 0, y: 0, z: 0.52, w: 1.56, h: 0.13, d: 1.1, mat: crateTop, collide: false });
    addBox({ parent: lidPivot, x: -0.58, y: 0.0, z: 0.52, w: 0.14, h: 0.15, d: 1.12, mat: M.darkMetal, collide: false });
    addBox({ parent: lidPivot, x: 0.58, y: 0.0, z: 0.52, w: 0.14, h: 0.15, d: 1.12, mat: M.darkMetal, collide: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.0, 1.12, 28), new THREE.MeshBasicMaterial({ color: 0xffb347, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(c.x, 0.09, c.z); scene.add(ring);
    const col = addCollider(c.x, c.z, 1.5, 1.05, 1.0, baseRot, 'crate');
    const beacon = addBeacon(c.x, c.z, 'crate', '#ffb347', 7.5, 4.0);
    crates.push({ ...c, id: 'crate' + idx, index: idx, group: g, lidPivot, latch, ring, collider: col, beacon, opened: false, openT: 0, baseRot });
  });

  // survivors
  const survivorNameTex = (name, role, color) => {
    const c = canvas(512, 128), x = c.getContext('2d');
    x.clearRect(0, 0, 512, 128);
    x.fillStyle = 'rgba(8,10,14,.86)'; x.fillRect(6, 8, 500, 112);
    x.strokeStyle = color; x.lineWidth = 4; x.strokeRect(6, 8, 500, 112);
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.font = `800 50px ${FONT}`; x.fillStyle = '#f4f0e6'; x.fillText(name, 256, 46);
    x.font = `600 30px ${FONT}`; x.fillStyle = color; x.fillText(role.toUpperCase() + '  ·  [ E ] RESCUE', 256, 90);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  for (const zoneId of ['harbor', 'pines', 'neon', 'hive']) {
    const zone = ZONES[zoneId], s = zone.survivor;
    const [sx, sz] = s.pos;
    let overlap = null;
    for (const col of colliders) {
      if (col.tag === 'tree' && sx + 0.7 > col.minX && sx - 0.7 < col.maxX && sz + 0.7 > col.minZ && sz - 0.7 < col.maxZ) overlap = col;
    }
    if (overlap) console.warn('Survivor overlaps tree', zoneId, overlap);
    const g = new THREE.Group(); g.position.set(sx, 0.04, sz); scene.add(g);
    const jacket = std({ color: zoneId === 'harbor' ? 0xc77a35 : zoneId === 'pines' ? 0x4b7448 : zoneId === 'neon' ? 0x8a3f9c : 0xd6d8cf, roughness: 0.85 });
    const pants = std({ color: 0x2c313d, roughness: 0.9 });
    const skin = std({ color: 0xc79874, roughness: 0.8 });
    const dark = std({ color: 0x1d2026, roughness: 0.8 });
    addBox({ parent: g, x: -0.17, y: 0, z: 0, w: 0.24, h: 0.78, d: 0.28, mat: pants, collide: false });
    addBox({ parent: g, x: 0.17, y: 0, z: 0, w: 0.24, h: 0.78, d: 0.28, mat: pants, collide: false });
    addBox({ parent: g, x: -0.17, y: 0, z: 0.06, w: 0.27, h: 0.16, d: 0.42, mat: dark, collide: false });
    addBox({ parent: g, x: 0.17, y: 0, z: 0.06, w: 0.27, h: 0.16, d: 0.42, mat: dark, collide: false });
    addBox({ parent: g, x: 0, y: 0.76, z: 0, w: 0.66, h: 0.74, d: 0.38, mat: jacket, collide: false });
    addBox({ parent: g, x: 0, y: 1.02, z: 0.2, w: 0.2, h: 0.34, d: 0.06, mat: dark, collide: false });
    addBox({ parent: g, x: -0.44, y: 0.86, z: 0.02, w: 0.2, h: 0.66, d: 0.25, mat: jacket, rotate: 0, rz: -0.2, collide: false });
    addBox({ parent: g, x: 0.46, y: 1.05, z: 0.12, w: 0.19, h: 0.62, d: 0.24, mat: jacket, rz: 0.55, collide: false });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.235, 10, 8), skin); head.position.set(0, 1.75, 0); head.castShadow = true; g.add(head);
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.245, 10, 6, 0, 6.28, 0, 1.55), dark); hair.position.set(0, 1.78, -0.02); g.add(hair);
    // backpack + glowing locator
    addBox({ parent: g, x: 0, y: 0.86, z: -0.26, w: 0.5, h: 0.58, d: 0.22, mat: std({ color: 0x3a4034, roughness: 0.9 }), collide: false });
    addGlow(0, 1.05, -0.42, parseInt(zone.survivor.color.slice(1), 16), 1.4, 0.65, g);
    // lantern on ground
    addCyl({ x: sx + 0.85, z: sz + 0.45, r: 0.13, h: 0.36, mat: M.darkMetal, seg: 8, y: 0.02 });
    addGlow(sx + 0.85, 0.42, sz + 0.45, 0xffc36b, 2.8, 0.7);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.95, 1.12, 32), new THREE.MeshBasicMaterial({ color: parseInt(s.color.slice(1), 16), transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(sx, 0.095, sz); scene.add(ring);
    const nmMat = new THREE.SpriteMaterial({ map: survivorNameTex(s.name, s.role, s.color), transparent: true, depthTest: false, depthWrite: false });
    const nameSprite = new THREE.Sprite(nmMat); nameSprite.position.set(sx, 2.72, sz); nameSprite.scale.set(3.8, 0.95, 1); nameSprite.renderOrder = 45; scene.add(nameSprite);
    const beacon = addBeacon(sx, sz, 'survivor', s.color, 22, 6.0);
    survivors.push({ id: s.id, zone: zoneId, name: s.name, role: s.role, perk: s.perk, perkDesc: s.perkDesc, x: sx, z: sz, color: s.color, group: g, ring, nameSprite, beacon, rescued: false, phase: idx * 1.7 });
  }

  // hub resupply locker
  const hubSupply = (() => {
    const x = 9.4, z = 1.8;
    const g = new THREE.Group(); g.position.set(x, 0.04, z); scene.add(g);
    addBox({ parent: g, x: 0, y: 0, z: 0, w: 1.25, h: 1.05, d: 0.9, mat: std({ color: 0x2c4b55, roughness: 0.5, metalness: 0.45 }), collide: false });
    addBox({ parent: g, x: 0, y: 1.05, z: 0, w: 1.35, h: 0.14, d: 1.0, mat: M.darkMetal, collide: false });
    for (const xx of [-0.5, 0.5]) addBox({ parent: g, x: xx, y: 0, z: 0, w: 0.1, h: 1.03, d: 0.96, mat: M.darkMetal, collide: false });
    addBox({ parent: g, x: 0, y: 0.62, z: 0.47, w: 0.52, h: 0.26, d: 0.06, mat: M.glassCyan, collide: false, cast: false });
    addBox({ parent: g, x: 0, y: 0.24, z: 0.47, w: 0.52, h: 0.08, d: 0.06, mat: M.glassCyan, collide: false, cast: false });
    addGlow(0, 0.8, 0.65, 0x5fe5ff, 2.8, 0.55, g);
    const col = addCollider(x, z, 1.25, 0.9, 1.2, 0, 'supply');
    const beacon = addBeacon(x, z, 'supply', '#5fe5ff', 8, 4.2);
    return { group: g, x, z, collider: col, beacon, cooldown: 0 };
  })();

  // beacon pillar for zone bosses (hidden when defeated)
  const bossBeacons = {};
  for (const zid of ['harbor', 'pines', 'neon', 'hive']) {
    const b = ZONES[zid].boss;
    const color = ZONES[zid].color;
    bossBeacons[b.id] = addBeacon(b.home[0], b.home[1], 'boss', color, 34, 9.0);
  }

  const world = {
    T, M, colliders, crates, survivors, gate, gateBeacon, hubSupply, bossBeacons,
    water, waterMats, flames, beacons, neonMats, podMats, neonBillboard, gateMats,
    iconTex: getIconTex,
  };
  return world;
}

export function animateWorld(world, t, dt) {
  // camp fires
  for (const f of world.flames) {
    const k = 0.86 + 0.14 * Math.sin(t * 10 + f.phase) + 0.08 * Math.sin(t * 23.7 + f.phase * 2);
    if (f.light) f.light.intensity = f.base * k;
    if (f.sprites[0]) f.sprites[0].scale.setScalar(5.2 * (0.92 + 0.12 * Math.sin(t * 9 + f.phase)));
    if (f.sprites[1]) f.sprites[1].scale.setScalar(2.4 * (0.86 + 0.2 * Math.sin(t * 15 + f.phase)));
  }
  // rotating beacon lights
  for (const b of world.beacons) {
    const k = 0.55 + 0.45 * Math.sin(t * b.speed + b.phase);
    b.sprite.material.opacity = b.base * (0.35 + 0.65 * Math.abs(k));
    if (b.light) b.light.intensity = (b.light.userData.base || (b.light.userData.base = b.light.intensity)) * (0.35 + 0.65 * Math.abs(k));
  }
  // neon flicker
  for (const n of world.neonMats) {
    const base = n.base ?? 1;
    let k = 0.9 + 0.1 * Math.sin(t * n.speed + n.phase);
    const flick = Math.sin(t * 17.3 + n.phase * 4.1) * Math.sin(t * 3.7 + n.phase);
    if (flick > 0.82) k *= 0.42;
    if (n.holo) k *= 0.88 + 0.12 * Math.sin(t * 5.2);
    n.mat.opacity = Math.max(0, Math.min(1, base * k));
    n.mat.transparent = true;
  }
  // pulsing hive biomass
  for (const p of world.podMats) {
    const k = 0.76 + 0.34 * Math.sin(t * 2.1 + p.phase);
    if (p.mat) p.mat.emissiveIntensity = p.base * k;
    if (p.glow) p.glow.material.opacity = p.glowBase * (0.65 + 0.35 * k);
  }
  // water drift
  for (const wm of world.waterMats) {
    if (wm.map) { wm.map.offset.x = (t * 0.008) % 1; wm.map.offset.y = (t * 0.012) % 1; }
  }
  // survivor idle
  for (const s of world.survivors) {
    s.group.position.y = 0.04 + Math.sin(t * 1.7 + s.phase) * 0.035;
    s.ring.rotation.z = t * (s.rescued ? 1.4 : 0.5);
    if (!s.rescued) s.nameSprite.position.y = 2.72 + Math.sin(t * 2.2 + s.phase) * 0.06;
  }
  // beacon icon bob
  for (const c of world.crates) {
    if (!c.opened) {
      c.beacon.sprite.position.y = c.beacon.iconY + Math.sin(t * 2.4 + c.index) * 0.12;
      c.ring.material.opacity = 0.4 + 0.25 * Math.sin(t * 3 + c.index);
    }
  }
  for (const s of world.survivors) {
    if (!s.rescued) s.beacon.sprite.position.y = s.beacon.iconY + Math.sin(t * 2.2 + s.phase) * 0.14;
  }
  for (const zid of ['harbor', 'pines', 'neon', 'hive']) {
    const b = world.bossBeacons[zid];
    if (b && b.group.visible) b.sprite.position.y = b.iconY + Math.sin(t * 1.9 + zid.length) * 0.16;
  }
  if (world.gateBeacon && world.gateBeacon.group.visible) {
    world.gateBeacon.sprite.position.y = world.gateBeacon.iconY + Math.sin(t * 2.0) * 0.15;
  }
}
