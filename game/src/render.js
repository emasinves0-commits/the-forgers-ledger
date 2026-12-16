// render.js — draws both plates and everything the hunt writes on them: pencil
// circles on proven forgeries, the hint's pulsing ring, the wrong-circle cross,
// floating crown values, and the adjuster's magnifying glass.

import { drawPlate, SCENE_W, SCENE_H } from './scenes.js';

export function renderPlates(state, now) {
  renderOne(state, state.ctxA, false, now);
  renderOne(state, state.ctxB, true, now);
}

function renderOne(state, ctx, isForgery, now) {
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  drawPlate(ctx, state.caseDef.scene, isForgery ? state.activeIds : EMPTY);
  // hint ring pulses on both plates, shrinking toward the forgery
  if (state.hint && now < state.hint.until) {
    const left = Math.min(1, (state.hint.until - now) / 2600);
    const r = state.hint.r + 90 * left + Math.sin(now / 130) * 7;
    ring(ctx, state.hint.x, state.hint.y, r, 'rgba(200,146,46,0.95)', 7);
    ring(ctx, state.hint.x, state.hint.y, r * 0.72, 'rgba(200,146,46,0.5)', 4);
  }
  // Marta's repainted forgeries are still wet: a faint gold sheen pulses on
  // the smaller circle she repainted, so the double-value hunt is fair —
  // you can see where her brush has been, if you study the plate.
  for (const d of state.diffs) {
    if (d.found || !d.repainted) continue;
    const pulse = 0.35 + 0.3 * Math.sin(now / 420 + d.x);
    ring(ctx, d.x, d.y, Math.max(12, d.r * 0.62), `rgba(255,205,90,${pulse})`, 4);
    ring(ctx, d.x, d.y, Math.max(8, d.r * 0.42), `rgba(255,240,200,${pulse * 0.7})`, 2);
  }
  // proven forgeries: a red pencil circle, stamped in with a pop
  for (const d of state.diffs) {
    if (!d.found) continue;
    const age = Math.min(1, (now - d.foundAt) / 260);
    const r = (d.r + 14) * (0.6 + 0.4 * easeOutBack(age));
    ring(ctx, d.x, d.y, r, '#c22e20', 8);
    ring(ctx, d.x, d.y, r - 7, 'rgba(194,46,32,0.55)', 3);
    stampTick(ctx, d.x + r * 0.72, d.y - r * 0.72);
    if (age < 1) { // ink burst: eight pencil sparks fly off the stamp
      ctx.strokeStyle = `rgba(194,46,32,${0.85 * (1 - age)})`; ctx.lineWidth = 4; ctx.lineCap = 'round';
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4 + 0.4, r1 = r + 6 + age * 34, r2 = r1 + 14 * (1 - age);
        ctx.beginPath();
        ctx.moveTo(d.x + Math.cos(a) * r1, d.y + Math.sin(a) * r1);
        ctx.lineTo(d.x + Math.cos(a) * r2, d.y + Math.sin(a) * r2);
        ctx.stroke();
      }
    }
  }
  // wrong circles fade as a grey cross
  for (const w of state.wrongMarks) {
    if (w.forgery !== isForgery) continue;
    const age = (now - w.at) / 1100;
    if (age >= 1) continue;
    ctx.strokeStyle = `rgba(70,60,50,${0.9 * (1 - age)})`;
    ctx.lineWidth = 8; ctx.lineCap = 'round';
    const s = 26;
    ctx.beginPath();
    ctx.moveTo(w.x - s, w.y - s); ctx.lineTo(w.x + s, w.y + s);
    ctx.moveTo(w.x + s, w.y - s); ctx.lineTo(w.x - s, w.y + s);
    ctx.stroke();
  }
  // floating ledger entries rise off the plate that was clicked
  for (const f of state.floaters) {
    if (f.forgery !== isForgery) continue;
    const age = (now - f.at) / 1500;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age * age;
    ctx.font = 'bold 34px Georgia, serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(42,33,24,0.85)';
    const y = f.y - 44 - age * 56;
    ctx.strokeText(f.text, f.x, y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, y);
    ctx.globalAlpha = 1;
  }
  // magnifier follows the mouse on whichever plate it hovers
  if (state.mouse && state.mouse.forgery === isForgery && state.phase === 'play') {
    magnifier(state, ctx, isForgery);
  }
}

const EMPTY = new Set();
function easeOutBack(t) { const c = 1.70158; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function ring(ctx, x, y, r, stroke, w) {
  ctx.strokeStyle = stroke; ctx.lineWidth = w;
  ctx.beginPath(); ctx.arc(x, y, Math.max(4, r), 0, 7); ctx.stroke();
}
function stampTick(ctx, x, y) {
  ctx.fillStyle = '#c22e20';
  ctx.beginPath(); ctx.arc(x, y, 15, 0, 7); ctx.fill();
  ctx.strokeStyle = '#fff8e8'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 7, y); ctx.lineTo(x - 2, y + 6); ctx.lineTo(x + 8, y - 7); ctx.stroke();
}

function magnifier(state, ctx, isForgery) {
  const { x, y } = state.mouse;
  const R = 92, zoom = 1.9;
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.clip();
  ctx.translate(x, y); ctx.scale(zoom, zoom); ctx.translate(-x, -y);
  drawPlate(ctx, state.caseDef.scene, isForgery ? state.activeIds : EMPTY);
  for (const d of state.diffs) if (d.found) ring(ctx, d.x, d.y, d.r + 14, '#c22e20', 6);
  ctx.restore();
  ctx.strokeStyle = '#4a3823'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#c8922e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, R - 7, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#4a3823'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + R * 0.72, y + R * 0.72); ctx.lineTo(x + R * 1.28, y + R * 1.28);
  ctx.stroke();
  // crosshair at the exact point a click would circle
  ctx.strokeStyle = 'rgba(194,46,32,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 16, y); ctx.lineTo(x - 5, y); ctx.moveTo(x + 5, y); ctx.lineTo(x + 16, y);
  ctx.moveTo(x, y - 16); ctx.lineTo(x, y - 5); ctx.moveTo(x, y + 5); ctx.lineTo(x, y + 16);
  ctx.stroke();
}
