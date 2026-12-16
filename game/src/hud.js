// hud.js — the claim file around the plates: counter of forgeries remaining,
// claim clock, streak, suspicion, Marta's heat, the case queue, and the ledger
// where every circle is entered in ink.

import { CASES } from './cases.js';

const $ = (id) => document.getElementById(id);

export function fmtClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function renderHud(state) {
  const remain = state.diffs.filter((d) => !d.found).length;
  const found = state.diffs.length - remain;
  $('v-case').textContent = `${state.caseIndex + 1} / 12`;
  $('v-scene').textContent = `${state.caseDef.title} · claim ${state.caseDef.claim} crowns`;
  $('v-remain').textContent = remain;
  $('v-found').textContent = `${found} of ${state.diffs.length} circled`;
  $('spine-remain').innerHTML = `${remain}<br><small>remain</small>`;
  $('spine-found').textContent = `${found} circled · ${remain} remain`;
  $('v-clock').textContent = fmtClock(state.secondsLeft);
  $('v-clock').style.color = state.secondsLeft <= 30 ? '#b3372a' : '';
  $('v-burn').textContent = state.phase === 'play' ? 'each find burns −4s' : state.caseDef.note;
  const bar = $('clockbar');
  bar.style.width = `${Math.max(0, Math.min(100, state.secondsLeft / state.caseDef.seconds * 100))}%`;
  bar.className = state.secondsLeft <= 30 ? 'low' : '';
  $('v-streak').textContent = `×${state.streakMult}`;
  $('v-streak-sub').textContent = state.cleanStreak > 1 ? `${state.cleanStreak} clean circles in a row` : 'clean circles raise value';
  $('v-suspicion').textContent = `${state.suspicion} / 5`;
  $('v-heat').textContent = `${state.touchUps} touch-up${state.touchUps === 1 ? '' : 's'}`;
  const guarded = state.diffs.filter((d) => !d.found && d.repainted).length;
  $('v-heat-sub').textContent = guarded
    ? `${guarded} repainted forgery${guarded === 1 ? '' : 'ies'} pay ×2, circle smaller`
    : 'repainted forgeries pay ×2';
  $('claim-value').textContent = `${state.crowns.toLocaleString('en-GB')} crowns`;
  const hintBtn = $('btn-hint');
  hintBtn.innerHTML = `Hint · ${state.hintCost} crowns <kbd>H</kbd>`;
  hintBtn.disabled = state.phase !== 'play' || state.crowns < state.hintCost;
  renderQueue(state);
}

function renderQueue(state) {
  const q = $('queue');
  q.innerHTML = '';
  CASES.forEach((c, i) => {
    const chip = document.createElement('span');
    chip.className = 'q-chip' + (state.results[i] === 'won' ? ' done' : state.results[i] === 'lost' ? ' lost' : i === state.caseIndex ? ' now' : '');
    chip.textContent = `${i + 1}. ${c.title.split(',')[0]} · ${c.diffs}`;
    q.appendChild(chip);
  });
}

export function ledgerLine(html, bad = false) {
  const ol = $('ledger');
  const li = document.createElement('li');
  if (bad) li.className = 'bad';
  li.innerHTML = html;
  ol.prepend(li);
  while (ol.children.length > 5) ol.removeChild(ol.lastChild);
}

export function setTaunt(text) { $('taunt').textContent = text; }

export function showOverlay(html) {
  const o = $('overlay');
  o.innerHTML = `<div class="overlay-card">${html}</div>`;
  o.classList.remove('hidden');
}
export function hideOverlay() { $('overlay').classList.add('hidden'); }
