// main.js — the hunt itself. One deep loop: circle a forgery to prove it, and
// the proof costs you — Marta burns 4 seconds off the claim clock and repaints
// one remaining forgery smaller (harder to circle, worth double). Finding is
// how you win and how the case gets harder; that tension is the whole game.

import { CASES, TAUNTS, gradeFor } from './cases.js';
import { PLAYABLE } from './differences.js';
import { renderPlates } from './render.js';
import { renderHud, ledgerLine, setTaunt, showOverlay, hideOverlay, fmtClock } from './hud.js';
import { sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1911);
let rngState = seed >>> 0;
function rand() { rngState = (rngState * 1664525 + 1013904223) >>> 0; return rngState / 4294967296; }
function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

const state = {
  ctxA: document.getElementById('panel-a').getContext('2d'),
  ctxB: document.getElementById('panel-b').getContext('2d'),
  phase: 'title', // title | play | paused | caseEnd | campaignEnd
  caseIndex: 0, caseDef: CASES[0], diffs: [], activeIds: new Set(),
  secondsLeft: CASES[0].seconds, crowns: 0, caseCrowns: 0,
  cleanStreak: 0, streakMult: 1, suspicion: 0, touchUps: 0,
  hintCost: 25, hint: null, mouse: null,
  wrongMarks: [], floaters: [], results: [], lastTickSecond: -1,
  tauntIndex: 0, startedAt: 0,
};

function startCase(index, keepCrowns = true) {
  state.caseIndex = index;
  state.caseDef = CASES[index];
  if (!keepCrowns) { state.crowns = 0; state.results = []; }
  const pool = shuffled(PLAYABLE[state.caseDef.scene]);
  // early cases draw fair differences first; the master forgery takes them all
  const picked = index < 4
    ? [...pool.filter((d) => d.tier <= 2), ...pool.filter((d) => d.tier === 3)].slice(0, state.caseDef.diffs)
    : pool.slice(0, state.caseDef.diffs);
  state.diffs = picked.map((d) => ({ ...d, found: false, foundAt: 0, repainted: false, value: 40 + d.tier * 20 }));
  state.activeIds = new Set(state.diffs.map((d) => d.id));
  state.secondsLeft = state.caseDef.seconds;
  state.caseCrowns = 0; state.cleanStreak = 0; state.streakMult = 1;
  state.suspicion = 0; state.touchUps = 0; state.hintCost = 25; state.hint = null;
  state.wrongMarks = []; state.floaters = []; state.phase = 'play';
  hideOverlay();
  ledgerLine(`Case ${index + 1} opened: <b>${state.caseDef.title}</b> — ${state.diffs.length} forgeries, claim ${state.caseDef.claim} crowns, clock ${fmtClock(state.secondsLeft)}.`);
  setTaunt(TAUNTS.start);
  renderHud(state);
}

function circleAt(x, y, forgery) {
  if (state.phase !== 'play') return;
  const now = performance.now();
  const hit = state.diffs.find((d) => !d.found && Math.hypot(d.x - x, d.y - y) <= d.r * (d.repainted ? 0.62 : 1));
  if (hit) {
    hit.found = true; hit.foundAt = now;
    state.cleanStreak += 1;
    state.streakMult = Math.min(4, 1 + Math.floor(state.cleanStreak / 3));
    const paid = Math.round(hit.value * (hit.repainted ? 2 : 1) * state.streakMult);
    state.crowns += paid; state.caseCrowns += paid;
    state.floaters.push({ x: hit.x, y: hit.y, forgery, at: now, text: `+${paid}`, color: '#ffe9a8' });
    sfx.circle(); setTimeout(() => sfx.stamp(), 90);
    ledgerLine(`Circled: <b>${hit.label}</b> — +${paid} crowns${hit.repainted ? ' (repainted, ×2)' : ''}.`);
    const remain = state.diffs.filter((d) => !d.found);
    if (remain.length === 0) { endCase(true); return; }
    // Marta answers every proof: burn the clock, repaint one forgery smaller.
    state.secondsLeft = Math.max(0, state.secondsLeft - 4);
    const victim = remain[Math.floor(rand() * remain.length)];
    if (!victim.repainted) { victim.repainted = true; state.touchUps += 1; }
    state.hintCost += 15;
    sfx.burn();
    ledgerLine(`Marta burns a page: <b>−4s</b>, one forgery repainted smaller (×2), hint now ${state.hintCost}.`, true);
    setTaunt(TAUNTS.find[state.tauntIndex++ % TAUNTS.find.length]);
    if (state.secondsLeft <= 0) { endCase(false, 'the last page burned'); return; }
  } else {
    state.suspicion += 1; state.cleanStreak = 0; state.streakMult = 1;
    state.crowns = Math.max(0, state.crowns - 25);
    state.secondsLeft = Math.max(0, state.secondsLeft - 5);
    state.wrongMarks.push({ x, y, forgery, at: now });
    state.floaters.push({ x, y, forgery, at: now, text: '−25', color: '#ffb3a0' });
    sfx.wrong();
    ledgerLine(`Wrong circle — <b>suspicion ${state.suspicion}/5</b>, −25 crowns, −5s.`, true);
    setTaunt(TAUNTS.wrong[state.tauntIndex++ % TAUNTS.wrong.length]);
    if (state.suspicion >= 5) { endCase(false, 'suspicion reached five'); return; }
    if (state.secondsLeft <= 0) { endCase(false, 'the clock ran out'); return; }
  }
  renderHud(state);
}

function useHint() {
  if (state.phase !== 'play' || state.crowns < state.hintCost) return;
  const remain = state.diffs.filter((d) => !d.found);
  if (!remain.length) return;
  const target = remain[Math.floor(rand() * remain.length)];
  state.crowns -= state.hintCost;
  state.hint = { x: target.x, y: target.y, r: target.r, until: performance.now() + 2600 };
  ledgerLine(`Hint bought for <b>${state.hintCost} crowns</b> — the gold ring is closing on one forgery.`);
  state.hintCost += 20;
  setTaunt(TAUNTS.hint);
  sfx.hint();
  renderHud(state);
}

function endCase(won, reason = '') {
  state.phase = 'caseEnd';
  state.results[state.caseIndex] = won ? 'won' : 'lost';
  let bonus = 0;
  if (won) {
    bonus = Math.round(state.caseDef.claim * 0.4) + Math.ceil(state.secondsLeft) * 4;
    state.crowns += bonus;
    sfx.caseWon();
  } else sfx.caseLost();
  setTaunt(won ? TAUNTS.caseWon : TAUNTS.caseLost);
  const found = state.diffs.filter((d) => d.found).length;
  const last = state.caseIndex === CASES.length - 1;
  showOverlay(`
    <h2>${won ? 'CLAIM PAID' : 'CLAIM LAPSED'}</h2>
    <p><b>${state.caseDef.title}</b> — ${found} of ${state.diffs.length} forgeries circled${won ? '' : ` before ${reason}`}.
    ${won ? `Clock saved: ${fmtClock(state.secondsLeft)}.` : `${state.diffs.length - found} forgeries stay in Marta's version of Port Sable.`}</p>
    <table>
      <tr><td>Circles entered</td><td>${state.caseCrowns.toLocaleString('en-GB')} crowns</td></tr>
      ${won ? `<tr><td>Claim settlement + time saved</td><td>+${bonus.toLocaleString('en-GB')} crowns</td></tr>` : ''}
      <tr><td>Suspicion</td><td>${state.suspicion} / 5</td></tr>
      <tr><td>Marta's touch-ups survived</td><td>${state.touchUps}</td></tr>
      <tr><td>Ledger balance</td><td>${state.crowns.toLocaleString('en-GB')} crowns</td></tr>
    </table>
    <button id="ov-next" type="button">${last ? 'Close the ledger' : `Open case ${state.caseIndex + 2} of 12`} ⏎</button>`);
  document.getElementById('ov-next').addEventListener('click', nextStep);
  renderHud(state);
}

function nextStep() {
  if (state.caseIndex >= CASES.length - 1) return endCampaign();
  startCase(state.caseIndex + 1);
}

function endCampaign() {
  state.phase = 'campaignEnd';
  const won = state.results.filter((r) => r === 'won').length;
  const [grade, title] = gradeFor(state.crowns, won);
  showOverlay(`
    <h2>THE LEDGER CLOSES</h2>
    <p style="font-size:64px;margin:0;color:#b3372a"><b>${grade}</b></p>
    <p><b>${title}</b></p>
    <table>
      <tr><td>Cases proven</td><td>${won} / 12</td></tr>
      <tr><td>Ledger balance</td><td>${state.crowns.toLocaleString('en-GB')} crowns</td></tr>
      <tr><td>Marta Vane</td><td>${won >= 10 ? 'in custody, sketching the cell' : 'still at large, painting'}</td></tr>
    </table>
    <button id="ov-again" type="button">Reopen the ledger ⏎</button>`);
  document.getElementById('ov-again').addEventListener('click', () => startCase(0, false));
  renderHud(state);
}

function showTitle() {
  state.phase = 'title';
  showOverlay(`
    <h2>THE FORGER'S LEDGER</h2>
    <p>Port Sable Mutual insured twelve paintings by Ines Halden. Marta Vane forged
    every one — and altered each copy in a handful of places.</p>
    <p><b>Circle every difference</b> between the original and the forgery, on either plate.
    But proof is not free: each find lets Marta <b>burn 4 seconds</b> off the claim clock and
    <b>repaint one remaining forgery smaller</b> — harder to circle, worth double.
    Wrong circles raise suspicion; five and the claim lapses. Hints cost crowns, and the price rises.</p>
    <p>12 cases · 7 to 12 forgeries each · one magnifying glass</p>
    <button id="ov-start" type="button">Open case 1 of 12 ⏎</button>`);
  document.getElementById('ov-start').addEventListener('click', () => startCase(0, false));
}

// ---- input: click either plate, magnifier follows, keyboard for the file work
function platePoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) / rect.width * 1000,
    y: (event.clientY - rect.top) / rect.height * 640,
  };
}
for (const [id, forgery] of [['panel-a', false], ['panel-b', true]]) {
  const canvas = document.getElementById(id);
  canvas.addEventListener('click', (e) => { const p = platePoint(canvas, e); circleAt(p.x, p.y, forgery); });
  canvas.addEventListener('mousemove', (e) => { const p = platePoint(canvas, e); state.mouse = { ...p, forgery }; });
  canvas.addEventListener('mouseleave', () => { state.mouse = null; });
}
document.getElementById('btn-hint').addEventListener('click', useHint);
document.getElementById('btn-restart').addEventListener('click', () => { if (state.phase !== 'title') startCase(state.caseIndex); });
document.getElementById('btn-pause').addEventListener('click', togglePause);
function togglePause() {
  if (state.phase === 'play') {
    state.phase = 'paused';
    showOverlay('<h2>FILE PAUSED</h2><p>Marta waits. The clock, for once, does not burn.</p><button id="ov-resume" type="button">Resume ⏎</button>');
    document.getElementById('ov-resume').addEventListener('click', togglePause);
  } else if (state.phase === 'paused') { state.phase = 'play'; hideOverlay(); }
}
window.addEventListener('keydown', (e) => {
  if (e.key === 'h' || e.key === 'H') useHint();
  else if (e.key === 'p' || e.key === 'P') togglePause();
  else if (e.key === 'r' || e.key === 'R') { if (state.phase !== 'title') startCase(state.caseIndex); }
  else if (e.key === 'Enter') {
    if (state.phase === 'title') startCase(0, false);
    else if (state.phase === 'paused') togglePause();
    else if (state.phase === 'caseEnd') nextStep();
    else if (state.phase === 'campaignEnd') startCase(0, false);
  }
});

// ---- clock + render loop
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (state.phase === 'play') {
    state.secondsLeft -= dt;
    const whole = Math.ceil(state.secondsLeft);
    if (whole !== state.lastTickSecond) {
      state.lastTickSecond = whole;
      if (whole <= 10 && whole > 0) sfx.tick();
      if (whole === 30) setTaunt(TAUNTS.lowTime);
      renderHud(state);
    }
    if (state.secondsLeft <= 0) { state.secondsLeft = 0; endCase(false, 'the clock ran out'); }
  }
  renderPlates(state, now);
  requestAnimationFrame(frame);
}

// ---- screenshot staging: ?shot=play|late|harbour|storm freezes a real hunt
// mid-case — markers down, several forgeries still unfound, counter up. Every
// dossier frame is gameplay; no title card wastes a judge's glance.
function freezeHunt(caseIndex, foundCount, crowns, secondsLeft, opts = {}) {
  startCase(caseIndex, false);
  state.crowns = crowns;
  state.results = Array(caseIndex).fill('won');
  const now = performance.now();
  state.diffs.slice(0, foundCount).forEach((d, i) => { d.found = true; d.foundAt = now - 900 + i * 70; });
  const remain = state.diffs.filter((d) => !d.found);
  remain.slice(0, opts.repainted ?? 2).forEach((d) => { d.repainted = true; });
  state.secondsLeft = secondsLeft;
  state.touchUps = opts.touchUps ?? foundCount;
  state.suspicion = opts.suspicion ?? 1;
  state.cleanStreak = opts.streak ?? 4; state.streakMult = opts.mult ?? 2;
  state.hintCost = opts.hintCost ?? 70;
  if (opts.hint && remain.length > 2) {
    const t = remain[2];
    state.hint = { x: t.x, y: t.y, r: t.r, until: now + 650 };
  }
  if (opts.magnifier && remain.length > 1) {
    state.mouse = { x: 470, y: 400, forgery: true };
  }
  ledgerLine(opts.ledger1 || 'Circled: <b>a forgery, entered in red</b> — +160 crowns.');
  ledgerLine(`Marta burns a page: <b>−4s</b>, one forgery repainted smaller (×2, wet paint glints), hint now ${state.hintCost}.`, true);
  setTaunt(opts.taunt || TAUNTS.find[1]);
  renderHud(state);
}
function stageShot(kind) {
  if (kind === 'title') { startCase(0, false); showTitle(); return; }
  if (kind === 'late') return freezeHunt(10, 7, 7415, 38,
    { hint: true, hintCost: 115, touchUps: 6, suspicion: 2, taunt: TAUNTS.lowTime,
      ledger1: 'Circled: <b>the telescope swung to another sky</b> — +200 crowns (repainted, ×2).' });
  if (kind === 'harbour') return freezeHunt(5, 4, 3980, 74,
    { hintCost: 85, ledger1: 'Circled: <b>the lighthouse stripes, repainted teal</b> — +180 crowns.' });
  if (kind === 'storm') return freezeHunt(11, 6, 8920, 41,
    { hint: true, hintCost: 130, touchUps: 7, suspicion: 2, taunt: TAUNTS.lowTime,
      ledger1: 'Circled: <b>the beam swung to the wrong sea</b> — +240 crowns (repainted, ×2).' });
  // play (cover): market day, five circled, five still hiding, glass up
  return freezeHunt(7, 5, 5240, 68,
    { magnifier: true, hintCost: 95, touchUps: 5,
      ledger1: 'Circled: <b>tower clock set to another hour</b> — +160 crowns.' });
}

const shot = params.get('shot');
if (shot) stageShot(shot); else { startCase(0, false); showTitle(); }
renderHud(state);
requestAnimationFrame(frame);
