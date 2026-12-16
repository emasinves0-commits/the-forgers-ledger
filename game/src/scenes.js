// scenes.js — the six Port Sable paintings. Each painter draws the same plate twice;
// the forgery (Plate B) is drawn with a set of active difference ids, and every
// difference is a designed alteration inside the painting: a recoloured stripe, a
// missing cat, a clock telling another hour. Nothing is pasted on afterwards.

export const SCENE_W = 1000;
export const SCENE_H = 640;

function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function rect(c, x, y, w, h, fill) { c.fillStyle = fill; c.fillRect(x, y, w, h); }
function circ(c, x, y, r, fill) { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
function ell(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
function tri(c, x1, y1, x2, y2, x3, y3, fill) {
  c.fillStyle = fill; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.lineTo(x3, y3); c.closePath(); c.fill();
}
function line(c, x1, y1, x2, y2, stroke, w = 3) {
  c.strokeStyle = stroke; c.lineWidth = w; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}
function text(c, str, x, y, size, fill, align = 'center', weight = 'bold') {
  c.fillStyle = fill; c.font = `${weight} ${size}px Georgia, serif`; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(str, x, y);
}
function sky(c, top, mid, bot, horizon) {
  rect(c, 0, 0, SCENE_W, SCENE_H, bot);
  const g = c.createLinearGradient(0, 0, 0, horizon);
  g.addColorStop(0, top); g.addColorStop(0.6, mid); g.addColorStop(1, bot);
  rect(c, 0, 0, SCENE_W, horizon, g);
}
function cloud(c, x, y, s, fill) {
  ell(c, x, y, 58 * s, 20 * s, fill); ell(c, x - 38 * s, y + 7 * s, 38 * s, 15 * s, fill);
  ell(c, x + 40 * s, y + 6 * s, 42 * s, 16 * s, fill); ell(c, x + 4 * s, y - 13 * s, 34 * s, 17 * s, fill);
}
function gull(c, x, y, s, stroke) {
  c.strokeStyle = stroke; c.lineWidth = 3 * s; c.beginPath();
  c.moveTo(x - 16 * s, y); c.quadraticCurveTo(x - 6 * s, y - 9 * s, x, y);
  c.quadraticCurveTo(x + 6 * s, y - 9 * s, x + 16 * s, y); c.stroke();
}
function lamp(c, x, y, lit) {
  line(c, x, y, x, y - 92, '#26303a', 6); line(c, x, y - 92, x + 20, y - 92, '#26303a', 5);
  if (lit) { circ(c, x + 24, y - 84, 26, 'rgba(255,205,90,0.35)'); circ(c, x + 24, y - 84, 11, '#ffd76a'); }
  else circ(c, x + 24, y - 84, 10, '#5c6670');
  tri(c, x + 10, y - 96, x + 38, y - 96, x + 24, y - 110, '#26303a');
}
function windowLit(c, x, y, w, h, lit) {
  rect(c, x - 3, y - 3, w + 6, h + 6, '#3c2f22');
  rect(c, x, y, w, h, lit ? '#ffcf6e' : '#33505e');
  line(c, x + w / 2, y, x + w / 2, y + h, '#3c2f22', 3);
  line(c, x, y + h / 2, x + w, y + h / 2, '#3c2f22', 3);
}
function cat(c, x, y, s, body) {
  ell(c, x, y, 26 * s, 15 * s, body); circ(c, x + 24 * s, y - 12 * s, 12 * s, body);
  tri(c, x + 15 * s, y - 20 * s, x + 20 * s, y - 33 * s, x + 24 * s, y - 20 * s, body);
  tri(c, x + 26 * s, y - 21 * s, x + 33 * s, y - 32 * s, x + 35 * s, y - 19 * s, body);
  c.strokeStyle = body; c.lineWidth = 6 * s; c.beginPath();
  c.moveTo(x - 24 * s, y - 4 * s); c.quadraticCurveTo(x - 44 * s, y - 26 * s, x - 34 * s, y - 40 * s); c.stroke();
  circ(c, x + 28 * s, y - 13 * s, 2.2 * s, '#1d1d1d');
}
function person(c, x, y, s, coat, hat) {
  line(c, x, y, x - 10 * s, y + 44 * s, '#2c2c34', 7 * s); line(c, x, y, x + 11 * s, y + 44 * s, '#2c2c34', 7 * s);
  tri(c, x - 16 * s, y + 6 * s, x + 16 * s, y + 6 * s, x + 9 * s, y - 44 * s, coat);
  tri(c, x - 16 * s, y + 6 * s, x - 9 * s, y - 44 * s, x + 9 * s, y - 44 * s, coat);
  circ(c, x, y - 56 * s, 12 * s, '#e8b98d');
  ell(c, x, y - 66 * s, 19 * s, 5 * s, hat); rect(c, x - 11 * s, y - 84 * s, 22 * s, 19 * s, hat);
}
function grainAndVignette(c, seed) {
  const r = seeded(seed);
  c.fillStyle = 'rgba(60,40,20,0.05)';
  for (let i = 0; i < 900; i++) c.fillRect(r() * SCENE_W, r() * SCENE_H, 2, 2);
  const g = c.createRadialGradient(500, 320, 340, 500, 320, 760);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,24,10,0.28)');
  rect(c, 0, 0, SCENE_W, SCENE_H, g);
  c.strokeStyle = 'rgba(58,40,22,0.8)'; c.lineWidth = 6; c.strokeRect(3, 3, SCENE_W - 6, SCENE_H - 6);
}
function clockFace(c, x, y, r, hourAngle, minAngle) {
  circ(c, x, y, r + 6, '#3c2f22'); circ(c, x, y, r, '#f7ecd2');
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    line(c, x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8), x + Math.sin(a) * r, y - Math.cos(a) * r, '#3c2f22', 3);
  }
  line(c, x, y, x + Math.sin(hourAngle) * r * 0.55, y - Math.cos(hourAngle) * r * 0.55, '#222', 6);
  line(c, x, y, x + Math.sin(minAngle) * r * 0.82, y - Math.cos(minAngle) * r * 0.82, '#222', 4);
  circ(c, x, y, 5, '#b3372a');
}

// ---------------------------------------------------------------- harbour
function paintHarbour(c, v) {
  sky(c, '#7fb2c9', '#c9d9c2', '#f6cf8e', 380);
  circ(c, 818, 96, 46, '#ffdf8a'); circ(c, 818, 96, 62, 'rgba(255,223,138,0.3)');
  cloud(c, 210, 84, 1, 'rgba(255,250,238,0.92)'); cloud(c, 560, 58, 0.75, 'rgba(255,250,238,0.85)');
  cloud(c, 430, 128, 0.55, 'rgba(255,246,228,0.8)');
  tri(c, 0, 380, 300, 250, 560, 380, '#6d8a72'); tri(c, 420, 380, 700, 272, 1000, 380, '#5d7d68');
  // lighthouse on the left point
  const stripe = v.has('h1') ? '#1f7a72' : '#b3372a';
  tri(c, 96, 392, 196, 392, 160, 330, '#54606a');
  for (let i = 0; i < 5; i++) {
    const y = 332 - i * 38, w = 30 - i * 2.4;
    rect(c, 146 - w / 2, y - 38, w, 38, i % 2 ? '#f4ead2' : stripe);
  }
  rect(c, 128, 118, 36, 26, '#26303a'); circ(c, 146, 131, 9, '#ffd76a');
  tri(c, 122, 118, 170, 118, 146, 92, '#26303a');
  windowLit(c, 138, 238, 16, 22, true);
  // harbour buildings right
  const houses = [[700, 268, 92, 118, '#c96f4a'], [792, 240, 104, 146, '#e0b36a'], [896, 282, 88, 104, '#a85f52']];
  for (const [x, y, w, h, col] of houses) {
    rect(c, x, y, w, h, col); tri(c, x - 8, y, x + w + 8, y, x + w / 2, y - 44, '#5d4034');
    windowLit(c, x + 14, y + 22, 20, 26, true); windowLit(c, x + w - 34, y + 22, 20, 26, x !== 792);
    windowLit(c, x + w / 2 - 10, y + 62, 20, 26, true);
  }
  if (!v.has('h7')) windowLit(c, 902, 304, 20, 26, true); // extra lit window in original
  // water
  const wg = c.createLinearGradient(0, 380, 0, 560);
  wg.addColorStop(0, '#3e7d8c'); wg.addColorStop(1, '#27586b');
  rect(c, 0, 380, 1000, 180, wg);
  const r = seeded(41);
  c.strokeStyle = 'rgba(255,240,200,0.5)'; c.lineWidth = 3;
  for (let i = 0; i < 46; i++) { const x = r() * 980, y = 392 + r() * 150; line(c, x, y, x + 22 + r() * 30, y, 'rgba(255,240,200,0.45)', 3); }
  ell(c, 818, 470, 60, 90, 'rgba(255,205,110,0.22)');
  // boats
  boat(c, 330, 452, 1.15, '#8a4a34', v.has('h9') ? '#1f7a72' : '#e8dcc0');
  // sail emblem
  if (!v.has('h2')) star(c, 330, 372, 17, '#b3372a');
  boat(c, 600, 492, 0.85, '#4a5d74', '#e8dcc0');
  boat(c, 150, 512, 0.62, '#6d7a4a', '#f0e2c4');
  // mast flag
  line(c, 600, 492 - 118, 600, 492 - 150, '#3c2f22', 4);
  tri(c, 600, 342, 600, 362, 634, 352, v.has('h6') ? '#c8922e' : '#b3372a');
  // gulls
  gull(c, 300, 120, 1, '#33414e'); gull(c, 392, 92, 0.8, '#33414e'); gull(c, 660, 140, 0.9, '#33414e');
  if (!v.has('h3')) gull(c, 742, 104, 0.7, '#33414e');
  // dock foreground
  rect(c, 0, 548, 1000, 92, '#7a5a3c');
  for (let x = 0; x < 1000; x += 72) line(c, x, 548, x - 26, 640, '#5f452c', 5);
  line(c, 0, 548, 1000, 548, '#4c3823', 7);
  // crates and barrels
  crate(c, 96, 566, 74, v.has('h4') ? '⚓' : 'FISH');
  crate(c, 178, 584, 58, 'TEA'); crate(c, 828, 572, 68, 'SALT');
  barrel(c, 286, 578, '#8a5f36'); barrel(c, 336, 586, '#75502e');
  if (v.has('h8')) barrel(c, 716, 584, '#8a5f36'); // Marta adds a barrel
  lamp(c, 452, 612, !v.has('h5'));
  lamp(c, 958, 612, true);
  if (!v.has('h11')) cat(c, 560, 600, 1, '#2e2a33');
  // pier sign
  rect(c, 620, 540, 10, 74, '#4c3823'); rect(c, 566, 506, 118, 40, '#f0e2c4');
  c.strokeStyle = '#4c3823'; c.lineWidth = 4; c.strokeRect(566, 506, 118, 40);
  text(c, v.has('h12') ? 'PIER 6' : 'PIER 9', 625, 527, 27, '#3c2f22');
  // bunting between lamps
  c.strokeStyle = '#3c2f22'; c.lineWidth = 3; c.beginPath();
  c.moveTo(472, 520); c.quadraticCurveTo(700, 572, 958, 520); c.stroke();
  const flagCols = ['#b3372a', '#c8922e', '#1f7a72', '#e0b36a'];
  for (let i = 0; i < 9; i++) {
    if (v.has('h10') && i === 4) continue;
    const t = (i + 0.5) / 9, x = 472 + t * 486, y = 520 + Math.sin(t * Math.PI) * 30;
    tri(c, x - 13, y, x + 13, y, x, y + 26, flagCols[i % 4]);
  }
  grainAndVignette(c, 7);
}
function boat(c, x, y, s, hull, sail) {
  line(c, x, y - 20 * s, x, y - 150 * s, '#3c2f22', 6 * s);
  tri(c, x + 6 * s, y - 146 * s, x + 6 * s, y - 34 * s, x + 86 * s, y - 34 * s, sail);
  tri(c, x - 6 * s, y - 132 * s, x - 6 * s, y - 34 * s, x - 62 * s, y - 34 * s, sail);
  c.fillStyle = hull; c.beginPath();
  c.moveTo(x - 96 * s, y - 26 * s); c.lineTo(x + 104 * s, y - 26 * s);
  c.lineTo(x + 72 * s, y + 16 * s); c.lineTo(x - 64 * s, y + 16 * s); c.closePath(); c.fill();
  rect(c, x - 96 * s, y - 34 * s, 200 * s, 9 * s, '#3c2f22');
  ell(c, x, y + 26 * s, 92 * s, 8 * s, 'rgba(255,255,255,0.25)');
}
function star(c, x, y, r, fill) {
  c.fillStyle = fill; c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    i ? c.lineTo(px, py) : c.moveTo(px, py);
  }
  c.closePath(); c.fill();
}
function crate(c, x, y, s, label) {
  rect(c, x, y, s, s * 0.78, '#a87c4c');
  c.strokeStyle = '#6d4f2c'; c.lineWidth = 4; c.strokeRect(x, y, s, s * 0.78);
  line(c, x, y, x + s, y + s * 0.78, '#6d4f2c', 3); line(c, x + s, y, x, y + s * 0.78, '#6d4f2c', 3);
  rect(c, x + s * 0.18, y + s * 0.26, s * 0.64, s * 0.3, '#f0e2c4');
  text(c, label, x + s / 2, y + s * 0.42, s * 0.24, '#3c2f22');
}
function barrel(c, x, y, col) {
  ell(c, x, y + 26, 27, 34, col); ell(c, x, y - 6, 24, 9, '#c49a66');
  c.strokeStyle = '#4c3823'; c.lineWidth = 4;
  c.beginPath(); c.ellipse(x, y + 8, 27, 8, 0, 0, 7); c.stroke();
  c.beginPath(); c.ellipse(x, y + 40, 26, 8, 0, 0, 7); c.stroke();
}

// ---------------------------------------------------------------- market
function paintMarket(c, v) {
  sky(c, '#8fc3d9', '#d9e6c8', '#f8dd9e', 330);
  circ(c, 108, 88, 40, '#ffdf8a');
  cloud(c, 420, 76, 0.9, 'rgba(255,250,238,0.9)'); cloud(c, 800, 110, 0.7, 'rgba(255,250,238,0.85)');
  // clock tower centre
  rect(c, 452, 150, 96, 260, '#c8a06a'); tri(c, 440, 150, 560, 150, 500, 66, '#7a4a3a');
  rect(c, 492, 84, 16, 40, '#7a4a3a'); tri(c, 508, 84, 508, 104, 542, 94, v.has('m3') ? '#1f7a72' : '#b3372a');
  clockFace(c, 500, 216, 38, v.has('m1') ? 2.6 : 5.2, v.has('m1') ? 0.4 : 3.8);
  windowLit(c, 484, 292, 32, 48, false);
  // side buildings
  const builds = [[30, 190, 170, 220, '#d9a05f'], [200, 230, 150, 180, '#b97a56'], [650, 220, 160, 190, '#c98d5a'], [810, 180, 160, 230, '#a86a4e']];
  for (const [x, y, w, h, col] of builds) {
    rect(c, x, y, w, h, col); tri(c, x - 8, y, x + w + 8, y, x + w / 2, y - 40, '#5d4034');
    windowLit(c, x + 22, y + 30, 28, 38, true); windowLit(c, x + w - 50, y + 30, 28, 38, false);
    windowLit(c, x + w / 2 - 14, y + 92, 28, 38, true);
  }
  if (!v.has('m10')) { // flower box under a window
    rect(c, 866, 286, 64, 14, '#6d4f2c');
    for (let i = 0; i < 6; i++) circ(c, 876 + i * 11, 282, 7, i % 2 ? '#d95f7a' : '#e8a13a');
  }
  rect(c, 0, 410, 1000, 230, '#cbb086');
  const r = seeded(23);
  for (let i = 0; i < 70; i++) ell(c, r() * 1000, 430 + r() * 200, 26, 8, 'rgba(120,92,58,0.25)');
  // fountain
  ell(c, 500, 520, 118, 30, '#7d99a6'); ell(c, 500, 512, 118, 28, '#a8c8d4');
  rect(c, 488, 448, 24, 66, '#8aa4ae'); ell(c, 500, 448, 44, 12, '#a8c8d4');
  const spout = v.has('m5') ? 34 : 62;
  c.strokeStyle = 'rgba(190,228,242,0.95)'; c.lineWidth = 6; c.beginPath();
  c.moveTo(500, 446); c.quadraticCurveTo(500, 446 - spout, 462, 470); c.stroke();
  c.beginPath(); c.moveTo(500, 446); c.quadraticCurveTo(500, 446 - spout, 538, 470); c.stroke();
  circ(c, 500, 442, 10, '#cfeaf4');
  // stalls
  stall(c, 66, 452, v.has('m2') ? '#1f7a72' : '#b3372a', '#f0e2c4');
  stall(c, 716, 452, '#c8922e', '#7a4a3a');
  // produce piles on left stall
  for (let i = 0; i < 9; i++) circ(c, 104 + (i % 3) * 30, 520 - Math.floor(i / 3) * 22, 15, v.has('m4') ? '#e8862e' : '#c23b2e');
  for (let i = 0; i < 7; i++) circ(c, 756 + (i % 3) * 30, 522 - Math.floor(i / 3) * 22, 15, '#7a9a3e');
  // stall sign
  rect(c, 726, 392, 150, 36, '#f0e2c4'); c.strokeStyle = '#4c3823'; c.lineWidth = 4; c.strokeRect(726, 392, 150, 36);
  text(c, v.has('m7') ? 'PEARS 2d' : 'PEARS 3d', 801, 411, 25, '#3c2f22');
  // hanging lanterns
  c.strokeStyle = '#3c2f22'; c.lineWidth = 3; c.beginPath();
  c.moveTo(120, 330); c.quadraticCurveTo(500, 400, 880, 330); c.stroke();
  for (let i = 0; i < 7; i++) {
    if (v.has('m6') && i === 5) continue;
    const t = (i + 0.5) / 7, x = 120 + t * 760, y = 330 + Math.sin(t * Math.PI) * 42;
    line(c, x, y, x, y + 14, '#3c2f22', 3);
    ell(c, x, y + 30, 15, 19, i % 2 ? '#e8a13a' : '#d95f4a');
    ell(c, x, y + 30, 7, 19, 'rgba(255,240,200,0.55)');
  }
  person(c, 330, 520, 1, '#31556e', v.has('m8') ? '#b3372a' : '#26303a');
  person(c, 652, 536, 0.92, '#7a4a5e', '#c8922e');
  person(c, 428, 566, 0.8, '#4a6d3a', '#5d4034');
  if (v.has('m9')) crate(c, 566, 566, 60, 'EGGS');
  crate(c, 236, 576, 56, 'PLUMS');
  // pigeons
  pigeon(c, 180, 606); pigeon(c, 222, 618); if (!v.has('m11')) pigeon(c, 846, 610);
  if (!v.has('m12')) cat(c, 920, 600, 0.9, '#c97a3a');
  grainAndVignette(c, 11);
}
function stall(c, x, y, awn, alt) {
  rect(c, x, y + 60, 220, 16, '#6d4f2c');
  rect(c, x + 8, y + 76, 14, 78, '#5f452c'); rect(c, x + 198, y + 76, 14, 78, '#5f452c');
  rect(c, x + 8, y + 6, 12, 60, '#5f452c'); rect(c, x + 200, y + 6, 12, 60, '#5f452c');
  for (let i = 0; i < 6; i++) {
    c.fillStyle = i % 2 ? alt : awn; c.beginPath();
    c.moveTo(x - 8 + i * 39, y + 14); c.lineTo(x + 31 + i * 39, y + 14);
    c.lineTo(x + 22 + i * 39, y - 40); c.lineTo(x + 2 + i * 39, y - 40); c.closePath(); c.fill();
    c.beginPath(); c.arc(x + 11 + i * 39, y + 14, 19, 0, Math.PI); c.fill();
  }
  line(c, x - 8, y + 14, x + 226, y + 14, 'rgba(60,40,22,0.55)', 3);
}
function pigeon(c, x, y) {
  tri(c, x - 12, y - 4, x - 32, y - 14, x - 28, y + 2, '#5d6a76');
  ell(c, x, y, 18, 12, '#93a2ae');
  ell(c, x - 2, y - 3, 12, 7, '#7d8c99');
  circ(c, x + 15, y - 11, 8, '#4a7a72');
  tri(c, x + 22, y - 11, x + 31, y - 8, x + 22, y - 6, '#e8a13a');
  circ(c, x + 17, y - 12, 2.2, '#1d1d1d');
  line(c, x - 4, y + 11, x - 4, y + 18, '#c96a4a', 3);
  line(c, x + 6, y + 11, x + 6, y + 18, '#c96a4a', 3);
}

// ---------------------------------------------------------------- observatory
function paintObservatory(c, v) {
  sky(c, '#141c3a', '#27355e', '#4a4a72', 470);
  const r = seeded(97);
  for (let i = 0; i < 190; i++) circ(c, r() * 1000, r() * 430, r() * 2 + 0.7, 'rgba(255,246,220,0.9)');
  // constellation (one star is the forgery)
  const cons = [[150, 110], [206, 84], [262, 118], [318, 92], [366, 140]];
  c.strokeStyle = 'rgba(200,216,255,0.55)'; c.lineWidth = 2; c.beginPath();
  cons.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.stroke();
  for (const [x, y] of cons) star(c, x, y, 9, '#fff3c8');
  if (v.has('o2')) star(c, 290, 168, 10, '#fff3c8');
  // moon
  circ(c, 838, 108, 44, '#f4ead2');
  circ(c, v.has('o1') ? 812 : 864, 96, 40, '#1b2547');
  circ(c, 824, 122, 7, 'rgba(190,175,140,0.7)'); circ(c, 848, 88, 5, 'rgba(190,175,140,0.7)');
  // ringed planet
  circ(c, 600, 120, 22, '#d9a05f');
  c.strokeStyle = v.has('o10') ? 'rgba(0,0,0,0)' : '#e8dcc0'; c.lineWidth = 6;
  c.beginPath(); c.ellipse(600, 120, 46, 13, -0.35, 0, 7); c.stroke();
  if (!v.has('o11')) { // shooting star
    line(c, 430, 210, 512, 164, 'rgba(255,246,220,0.95)', 4);
    line(c, 430, 210, 492, 176, 'rgba(255,246,220,0.4)', 8);
    circ(c, 430, 210, 5, '#fff3c8');
  }
  // hill
  c.fillStyle = '#24382e'; c.beginPath();
  c.moveTo(0, 640); c.quadraticCurveTo(300, 400, 560, 452); c.quadraticCurveTo(820, 500, 1000, 452);
  c.lineTo(1000, 640); c.closePath(); c.fill();
  c.fillStyle = '#2d4638'; c.beginPath();
  c.moveTo(0, 640); c.quadraticCurveTo(420, 500, 1000, 540); c.lineTo(1000, 640); c.closePath(); c.fill();
  // observatory dome
  rect(c, 596, 356, 210, 130, '#8a7a68');
  rect(c, 596, 356, 210, 16, '#6d5f4e');
  c.fillStyle = '#b8c4cc'; c.beginPath(); c.arc(701, 356, 108, Math.PI, 0); c.fill();
  c.strokeStyle = '#7d8a96'; c.lineWidth = 4;
  for (let i = 1; i < 5; i++) { c.beginPath(); c.arc(701, 356, 108 - i * 4, Math.PI + i * 0.32, Math.PI * 2 - i * 0.32); c.stroke(); }
  // dome slit + telescope
  const ang = v.has('o3') ? -0.5 : -0.95;
  c.save(); c.translate(701, 330); c.rotate(ang);
  rect(c, -13, -128, 26, 128, '#2c3542');
  rect(c, -17, -150, 34, 44, '#c8922e'); circ(c, 0, -150, 17, '#ffe9a8');
  c.restore();
  windowLit(c, 632, 404, 30, 42, true);
  windowLit(c, 742, 404, 30, 42, !v.has('o5'));
  rect(c, 688, 424, 28, 62, '#4c3823'); circ(c, 708, 456, 4, '#c8922e');
  // cabin left
  rect(c, 128, 448, 150, 96, '#6d4f3a'); tri(c, 116, 448, 290, 448, 203, 392, '#453325');
  rect(c, 238, 402, 20, 40, '#7d6a58');
  ell(c, 252, 384, 13, 9, 'rgba(220,225,235,0.75)'); ell(c, 264, 362, 17, 11, 'rgba(220,225,235,0.55)');
  windowLit(c, 152, 478, 34, 40, true);
  rect(c, 216, 482, 34, 62, '#453325');
  // pines
  pine(c, 356, 540, 1.15); pine(c, 420, 566, 0.9); pine(c, 892, 548, 1.05); pine(c, 66, 566, 0.95);
  if (!v.has('o8')) pine(c, 500, 520, 0.8);
  // path lanterns
  for (const [x, y] of [[330, 600], [470, 616], [620, 604]]) {
    line(c, x, y, x, y - 44, '#26303a', 5);
    circ(c, x, y - 52, 20, 'rgba(255,205,90,0.3)');
    circ(c, x, y - 52, 9, (v.has('o7') && x === 470) ? '#7ad4e8' : '#ffd76a');
  }
  // owl on a post
  line(c, 806, 620, 806, 540, '#453325', 8);
  if (!v.has('o6')) {
    ell(c, 806, 516, 20, 26, '#8a6a48'); circ(c, 798, 500, 8, '#f0e2c4'); circ(c, 814, 500, 8, '#f0e2c4');
    circ(c, 798, 500, 3.5, '#1d1d1d'); circ(c, 814, 500, 3.5, '#1d1d1d');
    tri(c, 802, 510, 810, 510, 806, 517, '#e8a13a');
  }
  // sign
  rect(c, 96, 556, 9, 56, '#453325'); rect(c, 52, 524, 104, 34, '#f0e2c4');
  c.strokeStyle = '#453325'; c.lineWidth = 4; c.strokeRect(52, 524, 104, 34);
  text(c, v.has('o9') ? 'MT. VANE' : 'MT. HALDEN', 104, 542, 19, '#3c2f22');
  // fence
  for (let i = 0; i < 6; i++) {
    if (v.has('o12') && i === 3) continue;
    rect(c, 852 + i * 24, 586, 9, 48, '#c8a878');
    tri(c, 850 + i * 24, 586, 863 + i * 24, 586, 856 + i * 24, 574, '#c8a878');
  }
  line(c, 848, 602, 996, 602, '#a8885e', 6);
  line(c, 848, 622, 996, 622, '#a8885e', 6);
  grainAndVignette(c, 13);
}
function pine(c, x, y, s) {
  rect(c, x - 6 * s, y - 34 * s, 12 * s, 36 * s, '#453325');
  tri(c, x - 46 * s, y - 26 * s, x + 46 * s, y - 26 * s, x, y - 104 * s, '#1f4634');
  tri(c, x - 38 * s, y - 72 * s, x + 38 * s, y - 72 * s, x, y - 140 * s, '#26543f');
  tri(c, x - 28 * s, y - 112 * s, x + 28 * s, y - 112 * s, x, y - 172 * s, '#2d6249');
}

// ---------------------------------------------------------------- station
function paintStation(c, v) {
  sky(c, '#93b8cc', '#d5dfc4', '#f4d894', 300);
  cloud(c, 760, 74, 0.85, 'rgba(255,250,238,0.9)'); cloud(c, 240, 58, 0.65, 'rgba(255,250,238,0.85)');
  // station building
  rect(c, 560, 150, 410, 250, '#b98a5e');
  tri(c, 546, 150, 984, 150, 765, 84, '#5d4034');
  for (let i = 0; i < 4; i++) windowLit(c, 596 + i * 96, 196, 44, 62, i % 2 === 0);
  clockFace(c, 765, 150, 34, v.has('s1') ? 4.4 : 1.1, v.has('s1') ? 5.6 : 0.2);
  rect(c, 600, 286, 330, 44, '#26303a');
  text(c, v.has('s2') ? 'SOUTHBOUND · 6:40' : 'NORTHBOUND · 6:40', 765, 309, 29, '#f4ead2');
  // poster
  rect(c, 884, 344, 66, 88, '#f0e2c4'); c.strokeStyle = '#4c3823'; c.lineWidth = 4; c.strokeRect(884, 344, 66, 88);
  if (v.has('s6')) star(c, 917, 378, 20, '#1f7a72'); else circ(c, 917, 378, 19, '#e8a13a');
  text(c, 'VISIT', 917, 414, 17, '#3c2f22');
  // train left
  rect(c, 24, 300, 500, 118, '#31556e');
  rect(c, 24, 300, 500, 20, '#26303a');
  rect(c, 24, v.has('s9') ? 392 : 368, 500, 14, '#c8922e');
  for (let i = 0; i < 5; i++) {
    const x = 52 + i * 94;
    rect(c, x, 332, 66, 56, '#cfe0e8'); c.strokeStyle = '#26303a'; c.lineWidth = 4; c.strokeRect(x, 332, 66, 56);
    if (i !== 2 || !v.has('s3')) { circ(c, x + 33, 360, 15, '#e8b98d'); ell(c, x + 33, 386, 20, 12, i % 2 ? '#7a4a5e' : '#4a6d3a'); }
  }
  for (const x of [90, 210, 340, 460]) { circ(c, x, 438, 27, '#22262e'); circ(c, x, 438, 11, '#8a94a0'); }
  rect(c, 0, 462, 1000, 14, '#4c4238');
  for (let x = 10; x < 1000; x += 54) rect(c, x, 462, 30, 14, '#6d5f4e');
  // platform
  rect(c, 0, 476, 1000, 164, '#b8a888');
  line(c, 0, 500, 1000, 500, '#8a7a5e', 5);
  // signal
  line(c, 552, 560, 552, 404, '#26303a', 7);
  rect(c, 534, 352, 36, 58, '#26303a');
  circ(c, 552, 368, 11, v.has('s5') ? '#5c6670' : '#d93b2e');
  circ(c, 552, 396, 11, v.has('s5') ? '#3fae5a' : '#5c6670');
  lamp(c, 120, 606, true); lamp(c, 940, 606, !v.has('s8'));
  person(c, 640, 536, 1, '#5e3a4a', v.has('s10') ? '#c8922e' : '#26303a');
  person(c, 726, 552, 0.9, '#31556e', '#7a4a3a');
  // luggage
  suitcase(c, 596, 576, v.has('s4') ? '#1f7a72' : '#8a4a34');
  suitcase(c, 764, 588, '#4a5d74');
  if (v.has('s11')) suitcase(c, 300, 590, '#7a4a5e');
  crate(c, 420, 566, 58, 'MAIL');
  pigeon(c, 210, 612); if (!v.has('s7')) pigeon(c, 862, 618);
  if (!v.has('s12')) cat(c, 486, 606, 0.85, '#e8e2d4');
  grainAndVignette(c, 17);
}
function suitcase(c, x, y, col) {
  rect(c, x, y, 74, 48, col);
  c.strokeStyle = '#3c2f22'; c.lineWidth = 4; c.strokeRect(x, y, 74, 48);
  line(c, x + 24, y, x + 24, y + 48, '#3c2f22', 5); line(c, x + 50, y, x + 50, y + 48, '#3c2f22', 5);
  c.strokeStyle = '#3c2f22'; c.lineWidth = 5; c.beginPath();
  c.moveTo(x + 24, y); c.quadraticCurveTo(x + 37, y - 18, x + 50, y); c.stroke();
  rect(c, x + 30, y + 16, 15, 11, '#f0e2c4');
}

// ---------------------------------------------------------------- bakery street
function paintBakery(c, v) {
  sky(c, '#a8c8d9', '#e2e4c4', '#f8dd9e', 280);
  circ(c, 902, 78, 38, '#ffdf8a');
  cloud(c, 300, 70, 0.8, 'rgba(255,250,238,0.9)');
  // shopfronts
  const shops = [[24, 190, 280, 300, '#d9a05f'], [304, 160, 330, 330, '#e6c88a'], [634, 200, 342, 290, '#c98d6a']];
  for (const [x, y, w, h, col] of shops) {
    rect(c, x, y, w, h, col); tri(c, x - 8, y, x + w + 8, y, x + w / 2, y - 52, '#6d4636');
    windowLit(c, x + 30, y + 34, 40, 54, true); windowLit(c, x + w - 70, y + 34, 40, 54, false);
  }
  // chimneys + smoke
  rect(c, 150, 108, 30, 56, '#8a6a58'); rect(c, 760, 124, 30, 52, '#8a6a58');
  ell(c, 168, 92, 16, 11, 'rgba(240,240,240,0.85)'); ell(c, 184, 68, 21, 13, 'rgba(240,240,240,0.6)');
  if (v.has('b6')) { ell(c, 778, 108, 15, 10, 'rgba(240,240,240,0.85)'); ell(c, 796, 84, 20, 12, 'rgba(240,240,240,0.6)'); }
  else { ell(c, 766, 108, 13, 9, 'rgba(240,240,240,0.7)'); }
  // bakery window with bread
  rect(c, 356, 316, 226, 128, '#5d4034'); rect(c, 366, 326, 206, 108, '#ffe9b8');
  rect(c, 366, 376, 206, 8, '#8a6a48');
  const loaves = v.has('b2') ? 4 : 6;
  for (let i = 0; i < loaves; i++) {
    const x = 398 + i * 34;
    ell(c, x, 362, 17, 12, '#d99a4a');
    line(c, x - 8, 356, x - 2, 362, '#a86f2e', 3); line(c, x + 2, 356, x + 8, 362, '#a86f2e', 3);
  }
  for (let i = 0; i < 5; i++) { circ(c, 404 + i * 38, 412, 14, '#e8b36a'); circ(c, 404 + i * 38, 412, 6, '#b3372a'); }
  // awning
  for (let i = 0; i < 7; i++) {
    c.fillStyle = i % 2 ? '#f0e2c4' : (v.has('b8') ? '#1f7a72' : '#b3372a');
    c.beginPath();
    c.moveTo(340 + i * 37, 316); c.lineTo(377 + i * 37, 316); c.lineTo(368 + i * 37, 272); c.lineTo(349 + i * 37, 272);
    c.closePath(); c.fill(); circ(c, 358 + i * 37, 318, 17, i % 2 ? '#f0e2c4' : (v.has('b8') ? '#1f7a72' : '#b3372a'));
  }
  // hanging sign with pretzel / croissant
  line(c, 664, 268, 716, 268, '#26303a', 6); line(c, 700, 268, 700, 292, '#26303a', 4);
  circ(c, 700, 330, 40, '#f0e2c4'); c.strokeStyle = '#4c3823'; c.lineWidth = 5;
  c.beginPath(); c.arc(700, 330, 40, 0, 7); c.stroke();
  if (v.has('b1')) { ell(c, 700, 330, 24, 13, '#d99a4a'); line(c, 686, 320, 692, 340, '#a86f2e', 4); line(c, 708, 320, 714, 340, '#a86f2e', 4); }
  else {
    c.strokeStyle = '#b97a34'; c.lineWidth = 9; c.beginPath(); c.arc(700, 326, 19, 0, 7); c.stroke();
    line(c, 686, 312, 714, 344, '#b97a34', 8); line(c, 714, 312, 686, 344, '#b97a34', 8);
  }
  text(c, 'HALDEN & SON', 469, 246, 30, '#5d4034');
  // door + wreath
  rect(c, 140, 360, 72, 130, '#31556e'); windowLit(c, 158, 378, 36, 44, true);
  if (!v.has('b9')) {
    c.strokeStyle = '#3a6d3a'; c.lineWidth = 10; c.beginPath(); c.arc(176, 452, 20, 0, 7); c.stroke();
    circ(c, 160, 438, 6, '#d95f4a'); circ(c, 192, 438, 6, '#d95f4a'); circ(c, 176, 472, 6, '#e8a13a');
  }
  // flower boxes
  for (const bx of [54, 664]) {
    rect(c, bx, 292, 76, 15, '#6d4f2c');
    for (let i = 0; i < 6; i++) circ(c, bx + 10 + i * 12, 288, 8, v.has('b7') && bx === 664 ? '#7a5fc9' : (i % 2 ? '#d95f7a' : '#e8a13a'));
  }
  // street
  rect(c, 0, 490, 1000, 150, '#9a8a76');
  const r = seeded(31);
  for (let i = 0; i < 90; i++) ell(c, r() * 1000, 505 + r() * 125, 30, 9, 'rgba(90,76,60,0.35)');
  if (!v.has('b12')) ell(c, 520, 588, 74, 15, 'rgba(140,190,215,0.75)');
  // bicycle with basket
  bicycle(c, 250, 560, v);
  person(c, 830, 528, 1, '#7a4a5e', '#c8922e');
  lamp(c, 96, 616, !v.has('b11'));
  if (!v.has('b4')) cat(c, 640, 600, 0.95, v.has('b4x') ? '#2e2a33' : '#2e2a33');
  if (v.has('b4')) cat(c, 640, 600, 0.95, '#e8e2d4');
  // poster
  rect(c, 872, 330, 62, 84, '#f0e2c4'); c.strokeStyle = '#4c3823'; c.lineWidth = 4; c.strokeRect(872, 330, 62, 84);
  text(c, v.has('b10') ? 'FAIR' : 'FÊTE', 903, 362, 21, '#b3372a');
  circ(c, 903, 392, 13, '#e8a13a');
  grainAndVignette(c, 19);
}
function bicycle(c, x, y, v) {
  c.strokeStyle = '#26303a'; c.lineWidth = 6;
  c.beginPath(); c.arc(x - 52, y + 34, 34, 0, 7); c.stroke();
  c.beginPath(); c.arc(x + 58, y + 34, 34, 0, 7); c.stroke();
  line(c, x - 52, y + 34, x - 6, y - 18, '#b3372a', 7);
  line(c, x - 6, y - 18, x + 44, y - 14, '#b3372a', 7);
  line(c, x + 44, y - 14, x + 58, y + 34, '#b3372a', 7);
  line(c, x - 6, y - 18, x + 8, y + 34, '#b3372a', 7);
  line(c, x + 8, y + 34, x - 52, y + 34, '#b3372a', 6);
  line(c, x - 16, y - 26, x + 4, y - 26, '#26303a', 8);
  line(c, x + 44, y - 14, x + 52, y - 34, '#26303a', 6);
  line(c, x + 38, y - 38, x + 66, y - 38, '#26303a', 6);
  // basket
  tri(c, x + 58, y - 30, x + 102, y - 30, x + 92, y + 6, '#a87c4c');
  tri(c, x + 58, y - 30, x + 68, y + 6, x + 92, y + 6, '#a87c4c');
  if (!v.has('b3')) for (let i = 0; i < 5; i++) circ(c, x + 66 + i * 9, y - 36, 8, i % 2 ? '#d95f7a' : '#e8a13a');
  ell(c, x + 80, y - 44, 15, 9, '#d99a4a');
}

// ---------------------------------------------------------------- lighthouse storm
function paintStorm(c, v) {
  sky(c, '#3a4a66', '#5d6d88', '#8a94a6', 360);
  cloud(c, 200, 84, 1.25, 'rgba(52,64,86,0.95)'); cloud(c, 640, 62, 1.1, 'rgba(44,56,78,0.95)');
  cloud(c, 880, 128, 0.9, 'rgba(60,72,96,0.9)');
  if (!v.has('t10')) star(c, 452, 96, 9, '#fff3c8');
  // rain streaks
  const r = seeded(53);
  c.strokeStyle = 'rgba(200,220,240,0.35)'; c.lineWidth = 2;
  for (let i = 0; i < 90; i++) { const x = r() * 1000, y = r() * 420; line(c, x, y, x - 9, y + 26, 'rgba(200,220,240,0.35)', 2); }
  // sea
  const wg = c.createLinearGradient(0, 360, 0, 640);
  wg.addColorStop(0, '#2e5a6e'); wg.addColorStop(1, '#1d3d4e');
  rect(c, 0, 360, 1000, 280, wg);
  for (let row = 0; row < 5; row++) {
    const y = 396 + row * 52;
    c.strokeStyle = 'rgba(220,240,248,0.55)'; c.lineWidth = 5; c.beginPath();
    for (let x = 0; x <= 1000; x += 20) {
      const yy = y + Math.sin((x + row * 70) / 64) * 10;
      x ? c.lineTo(x, yy) : c.moveTo(x, yy);
    }
    c.stroke();
  }
  // big wave crest left
  c.fillStyle = '#356a80'; c.beginPath();
  c.moveTo(0, 520); c.quadraticCurveTo(120, v.has('t3') ? 470 : 420, 260, 500);
  c.quadraticCurveTo(160, 520, 0, 560); c.closePath(); c.fill();
  ell(c, 150, v.has('t3') ? 486 : 448, 66, 16, 'rgba(235,248,252,0.9)');
  // rocks + lighthouse
  tri(c, 640, 560, 880, 560, 760, 430, '#3c4652');
  tri(c, 690, 560, 830, 560, 760, 470, '#46525e');
  if (v.has('t7')) tri(c, 560, 580, 660, 580, 610, 508, '#3c4652');
  for (let i = 0; i < 5; i++) {
    const y = 438 - i * 40, w = 64 - i * 6;
    rect(c, 760 - w / 2, y - 40, w, 40, i % 2 ? '#e8e2d4' : '#b3372a');
  }
  rect(c, 736, 196, 48, 34, '#26303a');
  circ(c, 760, 213, 13, '#ffe9a8');
  tri(c, 728, 196, 792, 196, 760, 164, '#26303a');
  // beam
  if (!v.has('t1')) {
    c.fillStyle = 'rgba(255,233,168,0.4)'; c.beginPath();
    c.moveTo(760, 213); c.lineTo(180, 120); c.lineTo(210, 250); c.closePath(); c.fill();
  } else {
    c.fillStyle = 'rgba(255,233,168,0.4)'; c.beginPath();
    c.moveTo(760, 213); c.lineTo(990, 300); c.lineTo(990, 420); c.closePath(); c.fill();
  }
  rect(c, 744, 396, 32, 46, v.has('t9') ? '#1f7a72' : '#5d4034');
  windowLit(c, 750, 300, 20, 28, true);
  // keeper cottage
  rect(c, 842, 470, 128, 84, '#8a7a68'); tri(c, 832, 470, 980, 470, 906, 420, '#453325');
  windowLit(c, 862, 494, 30, 38, !v.has('t5'));
  rect(c, 922, 500, 30, 54, '#453325');
  // flag on cottage
  line(c, 906, 420, 906, 382, '#26303a', 4);
  tri(c, 906, 382, 906, 402, 940, 392, v.has('t8') ? '#c8922e' : '#b3372a');
  // boat in trouble
  c.save(); c.translate(392, 470); c.rotate(-0.1);
  line(c, 0, -10, 0, -140, '#3c2f22', 6);
  tri(c, 6, -136, 6, -26, 84, -26, '#e8dcc0');
  if (v.has('t4')) tri(c, 34, -96, 58, -70, 30, -62, '#2e5a6e'); // torn sail patch of sea
  tri(c, -6, -122, -6, -26, -58, -26, '#dccdb2');
  c.fillStyle = '#6d3a2a'; c.beginPath();
  c.moveTo(-92, -18); c.lineTo(100, -18); c.lineTo(66, 22); c.lineTo(-58, 22); c.closePath(); c.fill();
  c.restore();
  ell(c, 392, 512, 104, 12, 'rgba(235,248,252,0.7)');
  // buoy
  ell(c, 150, 586, 30, 20, v.has('t2') ? '#1f7a72' : '#d93b2e');
  rect(c, 142, 548, 16, 26, v.has('t2') ? '#1f7a72' : '#d93b2e');
  circ(c, 150, 542, 9, '#ffd76a');
  ell(c, 150, 606, 46, 9, 'rgba(235,248,252,0.65)');
  if (!v.has('t11')) ell(c, 560, 590, 58, 11, 'rgba(235,248,252,0.55)');
  gull(c, 300, 150, 1, '#dfe8ee'); if (!v.has('t6')) gull(c, 540, 196, 0.85, '#dfe8ee');
  lamp(c, 700, 620, !v.has('t12'));
  grainAndVignette(c, 29);
}

export const PAINTERS = {
  harbour: paintHarbour,
  market: paintMarket,
  observatory: paintObservatory,
  station: paintStation,
  bakery: paintBakery,
  storm: paintStorm,
};

// paintedFinish — the varnish pass every plate gets, original and forgery
// alike: visible brush strokes, a warm light fall, foreground grass silhouettes
// and a gilt inner frame, so each scene reads as a studied painting rather
// than flat shapes. Deterministic and identical on both plates: it can never
// create or hide a forgery.
function paintedFinish(c, sceneId) {
  const seed = { harbour: 101, market: 202, observatory: 303, station: 404, bakery: 505, storm: 606 }[sceneId] || 707;
  const r = seeded(seed);
  c.save();
  c.globalAlpha = 0.05; c.lineCap = 'round';
  for (let i = 0; i < 260; i++) {
    const x = r() * SCENE_W, y = r() * SCENE_H, len = 26 + r() * 70;
    c.strokeStyle = r() > 0.5 ? '#fff6dd' : '#2e1f10'; c.lineWidth = 3 + r() * 6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + len, y + (r() - 0.5) * 10); c.stroke();
  }
  c.globalAlpha = 1;
  const light = c.createLinearGradient(0, 0, SCENE_W, SCENE_H);
  light.addColorStop(0, 'rgba(255,226,160,0.14)'); light.addColorStop(0.55, 'rgba(255,226,160,0)');
  light.addColorStop(1, 'rgba(24,16,40,0.16)');
  rect(c, 0, 0, SCENE_W, SCENE_H, light);
  // foreground silhouettes along the bottom edge, same tufts on both plates
  c.fillStyle = 'rgba(26,34,22,0.55)';
  for (let x = 6; x < SCENE_W; x += 14) {
    const h = 14 + r() * 30;
    tri(c, x, SCENE_H, x + 7, SCENE_H - h, x + 14, SCENE_H, 'rgba(26,34,22,0.55)');
  }
  c.strokeStyle = 'rgba(200,146,46,0.85)'; c.lineWidth = 3;
  c.strokeRect(10, 10, SCENE_W - 20, SCENE_H - 20);
  c.strokeStyle = 'rgba(58,40,22,0.9)'; c.lineWidth = 2;
  c.strokeRect(16, 16, SCENE_W - 32, SCENE_H - 32);
  c.restore();
}

export function drawPlate(ctx, sceneId, activeDiffs) {
  PAINTERS[sceneId](ctx, activeDiffs);
  paintedFinish(ctx, sceneId);
}
