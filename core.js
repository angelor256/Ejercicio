'use strict';
Object.values(EX).forEach(e => { e.gif = typeof GIFSET !== 'undefined' && GIFSET.has(e.id); });
/* ============ utilidades ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const pad = n => String(n).padStart(2, '0');
const dstr = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pdate = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diffDays = (a, b) => Math.round((pdate(b) - pdate(a)) / 864e5);
const monday = (d = new Date()) => { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; };
const DN = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const DNL = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const WORDER = [1, 2, 3, 4, 5, 6, 0]; // lunes primero
const uid = () => Math.random().toString(36).slice(2, 9);
const fmtT = s => `${Math.floor(s / 60)}:${pad(Math.round(s % 60))}`;
function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rngFrom(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const shuffle = (a, r = Math.random) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sample = (a, r = Math.random) => a[Math.floor(r() * a.length)];

/* ============ almacenamiento ============ */
const KEY = 'chispa.v1';
const mem = {};
const ls = (() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return localStorage; } catch (e) { return { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; }, removeItem: k => { delete mem[k]; } }; } })();
let S = null;
function load() { try { S = JSON.parse(ls.getItem(KEY)); } catch (e) { S = null; } if (S) migrate(); }
function save() { try { ls.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
function migrate() {
  S.badges ||= {}; S.log ||= []; S.weights ||= []; S.qset ||= {}; S.qdone ||= {}; S.water ||= {}; S.claim ||= {}; S.fired ||= {}; S.spin ||= {};
  if (S.pv !== 2) { if (!S.edited && S.p && S.p.place !== 'home' && S.plan) S.plan = genPlan(S.p); S.pv = 2; }
  S.rem ||= defaultRem('noche'); S.theme ||= 'fuego'; if (S.sound === undefined) S.sound = true;
}
function defaultRem(when) {
  const t = { manana: '07:30', mediodia: '12:30', tarde: '17:30', noche: '19:00' }[when] || '18:00';
  return {
    workout: { on: true, time: t }, water: { on: false, from: '09:00', to: '21:00', every: 2 },
    move: { on: false, from: '10:00', to: '18:00', every: 2 }, sleep: { on: false, time: '22:30' }, weigh: { on: false, dow: 1, time: '08:00' }
  };
}

/* ============ generador de rutinas ============ */
const eqOK = (e, p) => p.place === 'gym' || (p.place === 'db' && e.eq !== 'gym') || e.eq === 'none';
const exMods = p => ({ 'sentbulg': 1, 'zanc': 1, 'zancdb': 1, 'burpee': 1 });
function cands(g, p, used, maxLvl) { return Object.values(EX).filter(e => e.g === g && eqOK(e, p) && e.lvl <= maxLvl && !(p.nojump && e.jump) && !used.has(e.id)); }
/* prioridad de equipo: en el gym primero máquinas/poleas/barras, luego mancuernas, y solo si no hay nada, peso corporal */
const tierOf = (e, p) => p.place === 'gym' ? (e.eq === 'gym' ? 0 : e.eq === 'db' ? 1 : 2) : p.place === 'db' ? (e.eq === 'db' ? 0 : 1) : 0;
function pick(g, p, used, rnd, maxLvl = p.level) {
  let c = cands(g, p, used, maxLvl);
  if (!c.length) c = cands(g, p, used, 3);
  if (!c.length) return null;
  const best = Math.min(...c.map(e => tierOf(e, p))); c = c.filter(e => tierOf(e, p) === best);
  const w = c.map(e => {
    let x = e.lvl === p.level ? 3 : e.lvl === p.level - 1 ? 2 : 1;
    if (p.place === 'gym' && e.eq === 'gym') x *= 3;
    if (p.place === 'db' && e.eq === 'db') x *= 3;
    if ((p.pain || []).includes('dolor') && exMods()[e.id]) x *= .12;
    return x;
  });
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < c.length; i++) { r -= w[i]; if (r <= 0) return c[i]; }
  return c[c.length - 1];
}
function defVal(e, p) {
  let v = e.val;
  if (e.kind === 'reps') { if (p.goal === 'musculo' && e.eq !== 'none') v = Math.max(6, v - 2); if (p.goal === 'bajar' && e.eq === 'none') v += 2; }
  if (e.fun && e.val >= 60 && p.level === 1 && e.val < 240) v = Math.max(45, e.val - 15);
  return v;
}
const mkItem = (e, sets, p, k) => ({ ex: e.id, sets, v: defVal(e, p), k });
function biasGroups(g, p) {
  g = [...g];
  if (p.body === 'curvas') g = g.map((x, i) => x === 'piernas' && i > 0 ? 'gluteos' : x);
  if (p.body === 'fuerte') g = g.map((x, i) => x === 'core' && i > 2 ? 'hombros' : x);
  if (p.body === 'tonificado') g = g.map((x, i) => x === 'brazos' && i > 4 ? 'core' : x);
  return g;
}
function funPool(p) {
  let pool = Object.values(EX).filter(e => e.fun && eqOK(e, p) && !(p.nojump && e.jump) && e.lvl <= Math.max(1, p.level));
  if (p.place === 'gym') { const g = pool.filter(e => e.eq === 'gym'); if (g.length) pool = g; }
  return pool;
}
function funPick(p, used, rnd) {
  const pref = { baile: ['baile'], boxeo: ['boxeo'], caminar: ['marcha', 'caminadora', 'lateral'] }[p.fun] || [];
  const pool = funPool(p).filter(e => !used.has(e.id));
  if (!pool.length) return null;
  const w = pool.map(e => (pref.includes(e.id) ? 5 : 1) * (p.place === 'gym' && e.eq === 'gym' ? 1.5 : 1));
  let r = rnd() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < pool.length; i++) { r -= w[i]; if (r <= 0) return pool[i]; }
  return pool[0];
}
function genDay(type, p, rnd, label) {
  const used = new Set(), items = [];
  const sets = clamp((p.level === 1 ? 2 : 3) + (p.goal === 'musculo' && p.level > 1 ? 1 : 0), 2, 4);
  const hasFin = type !== 'fun' && p.mins >= 30 && p.goal !== 'musculo';
  const nCool = p.mins >= 20 ? 2 : 1;
  // calentamiento
  items.push(mkItem(EX.marchasuave, 1, p, 'w')); used.add('marchasuave');
  const warms = shuffle(Object.values(EX).filter(e => e.warm && !used.has(e.id)), rnd);
  items.push(mkItem(warms[0], 1, p, 'w')); used.add(warms[0].id);
  if (type === 'fun') {
    if (p.place === 'gym') {
      const C = Math.max(8, p.mins - 8), n = clamp(Math.round(C / 6), 2, 4), v = clamp(Math.round(C / n) * 60, 180, 480);
      for (let i = 0; i < n; i++) { const e = funPick(p, used, rnd); if (!e) break; used.add(e.id); items.push({ ex: e.id, sets: 1, v, k: 'm' }); }
    } else {
      const n = clamp(Math.round((p.mins - 6 - (p.mins >= 30 ? 4 : 2)) / 2.8), 2, 6);
      for (let i = 0; i < n; i++) {
        const e = funPick(p, used, rnd); if (!e) break; used.add(e.id);
        items.push({ ex: e.id, sets: e.val >= 240 ? 1 : 2, v: defVal(e, p), k: 'm' });
      }
    }
    for (let i = 0; i < (p.mins >= 30 ? 2 : 1); i++) { const e = pick('core', p, used, rnd); if (e) { used.add(e.id); items.push(mkItem(e, 2, p, 'm')); } }
  } else {
    const avail = p.mins - 3 - nCool * 0.8 - (hasFin ? 3 : 0);
    const n = clamp(Math.round(avail / (sets * 1.3)), 2, 8);
    const gs = biasGroups(DAYTPL[type].g, p);
    for (let i = 0; i < n; i++) {
      const e = pick(gs[i % gs.length], p, used, rnd); if (!e) continue;
      used.add(e.id); items.push(mkItem(e, sets, p, 'm'));
    }
    if (hasFin) { const e = funPick(p, used, rnd); if (e) { used.add(e.id); items.push({ ex: e.id, sets: e.val >= 240 ? 1 : 2, v: e.val >= 240 ? Math.min(240, defVal(e, p)) : defVal(e, p), k: 'f' }); } }
  }
  const cools = shuffle(Object.values(EX).filter(e => e.cool && !used.has(e.id)), rnd);
  for (let i = 0; i < nCool; i++) items.push(mkItem(cools[i], 1, p, 'c'));
  let name = DAYTPL[type].n, em = DAYTPL[type].e;
  if (type === 'fun') { const f = { baile: ['Cardio sin aburrirte', '🕺'], boxeo: ['Rey del ring', '🥊'], caminar: ['Paseo con poderes', '🚶'] }[p.fun]; if (f) { name = f[0]; em = f[1]; } if (p.place === 'gym') { name = 'Cardio en máquinas'; em = '🏃'; } }
  return { id: uid(), type, name: name + (label ? ' ' + label : ''), e: em, dow: null, items };
}
function genPlan(p) {
  const rnd = rngFrom(hashStr(JSON.stringify(p)) ^ (Date.now() & 0xffff));
  const types = SPLITS[p.days], dows = WEEKDAYS[p.days];
  const total = {}, seen = {};
  types.forEach(t => total[t] = (total[t] || 0) + 1);
  return types.map((t, i) => {
    seen[t] = (seen[t] || 0) + 1;
    const d = genDay(t, p, rnd, total[t] > 1 ? 'ABCD'[seen[t] - 1] : '');
    d.dow = dows[i]; return d;
  });
}
const restOf = it => { const e = EX[it.ex]; if (it.k === 'w' || it.k === 'c') return 4; if (e.g === 'cardio' || (e.g === 'core' && e.kind === 'time')) return 20; return (S && S.p && S.p.rest) || 45; };
function estMins(day) {
  let s = 0;
  for (const it of day.items) { const e = EX[it.ex]; if (!e) continue; const w = e.kind === 'time' ? it.v : it.v * 3.5; s += it.sets * (w + restOf(it) + 6); }
  return Math.max(1, Math.round(s / 60));
}
const bonusN = () => Math.min(4, Math.floor(S.log.filter(l => l.kind === 'workout').length / 6));
function effV(it) { const e = EX[it.ex]; if (it.k !== 'm') return it.v; const b = bonusN(); return e.kind === 'reps' ? it.v + b : it.v + b * 5; }
function swapOptions(day, idx) {
  const it = day.items[idx], cur = EX[it.ex], p = S.p, inDay = new Set(day.items.map(i => i.ex));
  return Object.values(EX).filter(e => {
    if (e.id === cur.id || inDay.has(e.id) || !eqOK(e, p) || (p.nojump && e.jump)) return false;
    if (it.k === 'w') return e.warm; if (it.k === 'c') return e.cool;
    if (it.k === 'f') return e.fun;
    return e.g === cur.g && !e.warm && !e.cool && e.lvl <= Math.min(3, p.level + 1);
  }).sort((a, b) => tierOf(a, p) - tierOf(b, p));
}

/* ============ XP, niveles, racha, insignias ============ */
const xpFor = n => 50 * (n - 1) * n;
const lvlOf = xp => { let n = 1; while (xp >= xpFor(n + 1)) n++; return n; };
const lvlTitle = n => LEVELS[Math.min(n - 1, LEVELS.length - 1)];
const stageOf = n => Math.min(5, 1 + Math.floor((n - 1) / 2));
function levelInfo(xp) { const n = lvlOf(xp), cur = xp - xpFor(n), need = xpFor(n + 1) - xpFor(n); return { n, cur, need, pct: cur / need * 100 }; }
function addXP(n, why) {
  const before = lvlOf(S.xp); S.xp += n; save(); xpPop(n);
  const after = lvlOf(S.xp);
  if (after > before) setTimeout(() => levelUpModal(after), 700);
  return after > before;
}
const activeDays = () => [...new Set(S.log.map(l => l.d))].sort();
function streak() {
  const a = activeDays(); if (!a.length) return { n: 0, alive: false };
  if (diffDays(a[a.length - 1], dstr()) > 2) return { n: 0, alive: false };
  let n = 1; for (let i = a.length - 1; i > 0; i--) { if (diffDays(a[i - 1], a[i]) <= 2) n++; else break; }
  return { n, alive: true };
}
function totals() {
  const wo = S.log.filter(l => l.kind === 'workout' || l.kind === 'minimal');
  return { wo: wo.length, full: S.log.filter(l => l.kind === 'workout').length, mins: S.log.reduce((a, l) => a + (l.mins || 0), 0), quests: Object.values(S.qdone).reduce((a, b) => a + b.length, 0), st: streak().n };
}
const BADGES = [
  { id: 'first', e: '🌱', t: 'Primer paso', d: 'Completa tu primera misión', f: t => t.wo >= 1 },
  { id: 'w3', e: '🔥', t: 'Calentando', d: '3 entrenos', f: t => t.wo >= 3 },
  { id: 'w10', e: '💪', t: 'Hábito en marcha', d: '10 entrenos', f: t => t.wo >= 10 },
  { id: 'w25', e: '🏅', t: 'Imparable', d: '25 entrenos', f: t => t.wo >= 25 },
  { id: 'w50', e: '👑', t: 'Leyenda', d: '50 entrenos', f: t => t.wo >= 50 },
  { id: 's3', e: '⚡', t: 'Racha de 3', d: '3 días activos seguidos', f: t => t.st >= 3 },
  { id: 's7', e: '🌟', t: 'Racha de 7', d: '7 días activos seguidos', f: t => t.st >= 7 },
  { id: 's14', e: '💎', t: 'Racha de 14', d: '14 días activos seguidos', f: t => t.st >= 14 },
  { id: 'min', e: '🕔', t: 'Solo 5 minutos', d: 'Haz tu primera mini-misión', f: () => S.log.some(l => l.kind === 'minimal') },
  { id: 'q5', e: '🎯', t: 'Cazador de retos', d: '5 retos del día', f: t => t.quests >= 5 },
  { id: 'q25', e: '🏹', t: 'Maestro de retos', d: '25 retos del día', f: t => t.quests >= 25 },
  { id: 'spin', e: '🎡', t: 'Suertudo', d: 'Completa un reto de la ruleta', f: () => S.log.some(l => l.kind === 'surprise') },
  { id: 'hr', e: '⏳', t: 'Una hora', d: '60 min en movimiento', f: t => t.mins >= 60 },
  { id: 'h5', e: '🚀', t: 'Cinco horas', d: '300 min en movimiento', f: t => t.mins >= 300 },
  { id: 'wt', e: '⚖️', t: 'Con datos', d: 'Registra tu peso 3 veces', f: () => S.weights.length >= 3 },
  { id: 'edit', e: '🎨', t: 'Diseñador', d: 'Personaliza tu rutina', f: () => !!S.edited },
  { id: 'lv5', e: '🌋', t: 'Nivel 5', d: 'Llega al nivel 5', f: () => lvlOf(S.xp) >= 5 },
  { id: 'early', e: '🌅', t: 'Madrugador', d: 'Entrena antes de las 8 am', f: () => S.log.some(l => l.h !== undefined && l.h < 8 && l.kind !== 'surprise') },
  { id: 'water', e: '🌊', t: 'Hidratado', d: 'Completa tu meta de agua', f: () => Object.values(S.water).some(v => v >= S.p.waterGoal) }
];
function checkBadges() {
  const t = totals(); let news = [];
  for (const b of BADGES) if (!S.badges[b.id] && b.f(t)) { S.badges[b.id] = dstr(); news.push(b); }
  if (news.length) {
    save();
    news.forEach((b, i) => setTimeout(() => { toast(`${b.e} <b>Insignia:</b> ${b.t}`); sfx('win'); }, 600 + i * 900));
    news.forEach(b => addXP(25));
    confetti(60);
  }
  return news;
}

/* ============ retos diarios / semanales ============ */
function todaysQuests() {
  const d = dstr();
  if (!S.qset[d]) {
    const r = rngFrom(hashStr(d + S.p.name));
    S.qset[d] = [sample(QUESTS.m, r), sample(QUESTS.h, r), sample(QUESTS.f, r)].map(q => QUESTS.m.concat(QUESTS.h, QUESTS.f).indexOf(q));
    save();
  }
  const all = QUESTS.m.concat(QUESTS.h, QUESTS.f);
  return S.qset[d].map(i => ({ i, ...all[i], done: (S.qdone[d] || []).includes(i) }));
}
function weekInfo() {
  const mon = monday(), days = [...Array(7)].map((_, i) => dstr(addDays(mon, i)));
  const logs = S.log.filter(l => days.includes(l.d));
  return { mon: dstr(mon), days, logs, sessions: logs.filter(l => l.kind === 'workout' || l.kind === 'minimal').length, mins: logs.reduce((a, l) => a + (l.mins || 0), 0), quests: days.reduce((a, d) => a + (S.qdone[d] || []).length, 0), water: days.filter(d => (S.water[d] || 0) >= S.p.waterGoal).length };
}
function weeklyChallenges() {
  const w = weekInfo(), n = Math.max(2, Math.min(S.plan.length, S.p.days));
  return [
    { id: 'ses', e: '🎯', t: `Cumple ${n} misiones esta semana`, cur: w.sessions, max: n, xp: 120 },
    { id: 'min', e: '⏱️', t: 'Suma 60 minutos en movimiento', cur: w.mins, max: 60, xp: 100 },
    { id: 'qst', e: '🧩', t: 'Completa 8 retos del día', cur: w.quests, max: 8, xp: 100 },
    { id: 'wat', e: '💧', t: 'Cumple tu meta de agua 4 días', cur: w.water, max: 4, xp: 80 }
  ].map(c => ({ ...c, got: !!S.claim[w.mon + c.id], ready: c.cur >= c.max }));
}

/* ============ efectos: sonido, confeti, toasts ============ */
let actx = null;
function sfx(kind) {
  if (!S || !S.sound) return;
  try {
    actx ||= new (window.AudioContext || window.webkitAudioContext)();
    const tones = { tick: [[880, .08]], go: [[1175, .25]], win: [[523, .12], [659, .12], [784, .12], [1046, .3]], done: [[660, .1], [880, .18]], rest: [[440, .15]] }[kind] || [];
    let t = actx.currentTime;
    tones.forEach(([f, d]) => { const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(actx.destination); o.start(t); o.stop(t + d + .02); t += d * .9; });
  } catch (e) { }
  if (navigator.vibrate && (kind === 'go' || kind === 'win')) try { navigator.vibrate(kind === 'win' ? [60, 40, 60] : 60); } catch (e) { }
}
function toast(m) { const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = m; $('#toasts').appendChild(t); setTimeout(() => t.remove(), 3300); }
function xpPop(n) { const e = document.createElement('div'); e.className = 'xp-pop'; e.textContent = `+${n} XP`; e.style.left = '50%'; e.style.top = '38%'; document.body.appendChild(e); setTimeout(() => e.remove(), 1700); }
let confettiRun = false, parts = [];
function confetti(n = 120) {
  const c = $('#confetti'), x = c.getContext('2d');
  c.width = innerWidth * devicePixelRatio; c.height = innerHeight * devicePixelRatio;
  const cs = getComputedStyle(document.body), cols = ['--a1', '--a2', '--a3'].map(v => cs.getPropertyValue(v).trim() || '#ffb547').concat(['#fff']);
  for (let i = 0; i < n; i++) parts.push({ x: c.width / 2 + (Math.random() - .5) * c.width * .3, y: c.height * .45, vx: (Math.random() - .5) * 16 * devicePixelRatio, vy: (-Math.random() * 16 - 6) * devicePixelRatio, s: (4 + Math.random() * 7) * devicePixelRatio, r: Math.random() * 6, vr: (Math.random() - .5) * .4, col: sample(cols), life: 1 });
  if (confettiRun) return; confettiRun = true;
  (function loop() {
    x.clearRect(0, 0, c.width, c.height);
    parts = parts.filter(p => p.life > 0 && p.y < c.height + 40);
    for (const p of parts) { p.vy += .45 * devicePixelRatio; p.x += p.vx; p.y += p.vy; p.vx *= .99; p.r += p.vr; p.life -= .006; x.save(); x.globalAlpha = Math.max(0, p.life + .2); x.translate(p.x, p.y); x.rotate(p.r); x.fillStyle = p.col; x.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .6); x.restore(); }
    if (parts.length) requestAnimationFrame(loop); else { confettiRun = false; x.clearRect(0, 0, c.width, c.height); }
  })();
}
function sheet(html) { $('#sheetRoot').innerHTML = `<div class="scrim" data-a="closeSheet"></div><div class="sheet"><div class="grab"></div>${html}</div>`; }
function closeSheet() { $('#sheetRoot').innerHTML = ''; }
function modal(html) { const d = document.createElement('div'); d.className = 'modal'; d.innerHTML = `<div class="box">${html}</div>`; $('#modalRoot').appendChild(d); return d; }

/* ============ Chispa, la mascota (versión chivo) ============ */
let mid = 0;
function mascot(stage = 1, mood = 'happy', size = 170) {
  const id = 'm' + (mid++), sl = mood === 'sleepy', ex = mood === 'excited';
  const star = (x, y, s, col = '#fff') => `<path class="tw" d="M${x} ${y - s}L${x + s * .3} ${y - s * .3}L${x + s} ${y}L${x + s * .3} ${y + s * .3}L${x} ${y + s}L${x - s * .3} ${y + s * .3}L${x - s} ${y}L${x - s * .3} ${y - s * .3}Z" fill="${col}"/>`;
  const arm = (d, hand) => `<path d="${d}" stroke="var(--a1)" stroke-width="15" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="var(--a2)" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/><circle cx="${hand[0]}" cy="${hand[1]}" r="${hand[2] || 11}" fill="var(--a2)" stroke="var(--a1)" stroke-width="3"/>`;
  const flexL = `<g>${arm('M34 156L6 150L8 116', [8, 110, 12])}<circle class="pump" cx="17" cy="148" r="10" fill="var(--a1)"/></g>`;
  const flexR = `<g>${arm('M166 156L194 150L192 116', [192, 110, 12])}<circle class="pump" cx="183" cy="148" r="10" fill="var(--a1)"/></g>`;
  const armL = sl ? arm('M32 160L16 196', [15, 200]) : flexL;
  const armR = sl ? arm('M168 160L184 196', [185, 200]) : ex ? flexR : arm('M168 158L194 178', [198, 183]);
  const lens = (x, dy) => `<g transform="translate(${x} ${dy})"><path d="M0 0h40q5 0 5 6v8q0 15-17 15H17Q0 29 0 14z" fill="#140828"/><path d="M5 4h14l-13 22H3z" fill="#fff" opacity=".28"/><path class="tw" d="M26 5h6l-10 20h-6z" fill="#fff" opacity=".18"/></g>`;
  const shades = sl
    ? `<g transform="translate(0 -34)">${lens(54, 100)}${lens(101, 100)}<path d="M99 106h3" stroke="#140828" stroke-width="5"/></g><path d="M66 122q10 9 20 0M114 122q10 9 20 0" stroke="#2a1342" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `${lens(53, 98)}${lens(102, 98)}<path d="M98 106h4" stroke="#140828" stroke-width="5"/><path d="M53 104l-9-3M147 104l9-3" stroke="#140828" stroke-width="4" stroke-linecap="round"/>`;
  const mouth = sl ? `<path d="M92 156h16" stroke="#2a1342" stroke-width="5" stroke-linecap="round"/><text x="150" y="80" font-size="22" fill="#fff" opacity=".85" font-family="serif" font-style="italic">z</text><text x="164" y="60" font-size="16" fill="#fff" opacity=".6" font-family="serif" font-style="italic">z</text>`
    : ex ? `<path d="M82 148q18 32 38 -2z" fill="#2a1342"/><path d="M92 162q10-8 20-2" fill="#ff7a8a"/>`
      : `<path d="M86 150q16 13 32-6" stroke="#2a1342" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M118 144l5-3" stroke="#2a1342" stroke-width="4" stroke-linecap="round"/>`;
  let back = '', mid2 = '', front = '';
  if (stage >= 4) back += `<g class="spin"><circle cx="100" cy="125" r="100" fill="none" stroke="var(--a3)" stroke-width="2.5" stroke-dasharray="2 13" stroke-linecap="round" opacity=".9"/></g>`;
  if (stage >= 4) back += `<path d="M58 112Q12 166 22 226Q100 204 178 226Q188 166 142 112Z" fill="var(--a3)" opacity=".92"/><path d="M58 112Q30 160 34 214Q70 200 90 204Q50 170 58 112Z" fill="#000" opacity=".16"/>`;
  if (stage >= 2) front += star(26, 60, 9) + star(178, 92, 7, 'var(--a3)') + star(168, 36, 6);
  if (stage >= 2) mid2 += `<path d="M40 92Q100 62 160 92l-3 17Q100 82 43 109z" fill="var(--a3)"/><path d="M40 92Q100 62 160 92" stroke="#fff" stroke-opacity=".4" stroke-width="2" fill="none"/>`;
  if (stage >= 3) mid2 += `<path d="M104 172l-22 28h14l-6 22 24-30h-14z" fill="#ffe14d" stroke="#ff9d00" stroke-width="2" stroke-linejoin="round"/>`;
  if (stage >= 5) front += `<path d="M72 44l8 24 20-20 20 20 8-24 5 36H67z" fill="#ffd34d" stroke="#e8a000" stroke-width="2.5" stroke-linejoin="round" transform="translate(0 -22)"/><circle cx="100" cy="36" r="5" fill="#ff4f6d"/>`;
  const shoe = x => `<path d="M${x} 242q0-17 15-17h14q13 0 17 17z" fill="#fff"/><rect x="${x - 3}" y="239" width="50" height="9" rx="4.5" fill="var(--a3)"/><path d="M${x + 12} 232h14M${x + 14} 237h12" stroke="#c9c2e6" stroke-width="2" stroke-linecap="round"/>`;
  return `<svg class="mascot" viewBox="-16 -6 232 262" width="${size}" height="${size * 262 / 232}" aria-hidden="true">
  <defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a2)"/><stop offset=".55" stop-color="var(--a1)"/><stop offset="1" stop-color="var(--a1)"/></linearGradient>
  <linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6c8"/><stop offset="1" stop-color="var(--a2)"/></linearGradient></defs>
  ${back}
  <rect x="73" y="200" width="14" height="34" rx="7" fill="var(--a1)"/><rect x="113" y="200" width="14" height="34" rx="7" fill="var(--a1)"/>${shoe(54)}${shoe(100).replace(/x="97"/, 'x="97"')}
  <g class="flame"><path d="M100 10C118 50 176 78 176 142c0 50-36 72-76 72s-76-22-76-72c0-40 30-56 46-86 8 24 22 22 30-46z" fill="url(#${id}a)"/>
  <path class="inner" d="M100 74c10 26 52 44 52 82 0 32-24 48-52 48s-52-16-52-48c0-28 20-38 30-58 6 16 16 16 22-24z" fill="url(#${id}b)" opacity=".5"/></g>
  ${armL}${armR}${mid2}
  <circle cx="62" cy="146" r="8" fill="#ff7a8a" opacity=".5"/><circle cx="138" cy="146" r="8" fill="#ff7a8a" opacity=".5"/>
  ${shades}${mouth}${front}</svg>`;
}
