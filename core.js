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
function save() { if (S) S._u = Date.now(); try { ls.setItem(KEY, JSON.stringify(S)); } catch (e) { } if (typeof cloudQueue === 'function') cloudQueue(); }
function migrate() {
  S.badges ||= {}; S.log ||= []; S.weights ||= []; S.qset ||= {}; S.qdone ||= {}; S.water ||= {}; S.claim ||= {}; S.fired ||= {}; S.spin ||= {}; S.runs ||= [];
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
  const wo = S.log.filter(l => l.kind === 'workout' || l.kind === 'minimal' || l.kind === 'run');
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
  { id: 'run1', e: '👟', t: 'A la calle', d: 'Sal a correr con GPS', f: () => (S.runs || []).length >= 1 },
  { id: 'run5', e: '🛣️', t: 'Cinco K', d: 'Corre 5 km en una salida', f: () => (S.runs || []).some(r => r.km >= 5) },
  { id: 'run25', e: '🗺️', t: 'Explorador', d: '25 km corridos en total', f: () => (S.runs || []).reduce((a, r) => a + r.km, 0) >= 25 },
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
  return { mon: dstr(mon), days, logs, sessions: logs.filter(l => l.kind === 'workout' || l.kind === 'minimal' || l.kind === 'run').length, mins: logs.reduce((a, l) => a + (l.mins || 0), 0), quests: days.reduce((a, d) => a + (S.qdone[d] || []).length, 0), water: days.filter(d => (S.water[d] || 0) >= S.p.waterGoal).length };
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
  if (typeof buddyCheer === 'function') buddyCheer();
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

/* ============ Chispa, el héroe enmascarado que se va poniendo fuerte ============ */
let mid = 0;
const POSES = { happy: ['wave', 'hip', 'flex1', 'cheer', 'guard', 'cross', 'jump'], excited: ['flex', 'cheer', 'jump', 'guard'], sleepy: ['droop'] };
const randPose = mood => sample(POSES[mood] || POSES.happy);
function mascot(stage = 1, mood = 'happy', size = 170, pose) {
  const id = 'm' + (mid++), sl = mood === 'sleepy', ex = mood === 'excited', s = clamp(stage, 1, 5), i = s - 1;
  const sw = [19, 23, 28, 34, 40][i], ww = [12, 14, 16, 17, 18][i], aT = [6, 8, 11, 14, 18][i], lT = [8, 10, 12, 14, 17][i], cx = 100, yW = 150;
  const limb = (d, w, col = 'var(--a1)') => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const gr = aT * .42 + 4, glove = (x, y) => `<circle cx="${x}" cy="${y}" r="${gr}" fill="var(--hero)" stroke="#0e0620" stroke-opacity=".4" stroke-width="1.5"/>`;
  const star = (x, y, r, col = '#fff') => `<path class="tw" d="M${x} ${y - r}L${x + r * .3} ${y - r * .3}L${x + r} ${y}L${x + r * .3} ${y + r * .3}L${x} ${y + r}L${x - r * .3} ${y + r * .3}L${x - r} ${y}L${x - r * .3} ${y - r * .3}Z" fill="${col}"/>`;
  const L = cx - sw + 3, R = cx + sw - 3, bul = aT * .5 + i * 1.5;
  /* brazos según la pose */
  pose = pose || randPose(mood); if (sl) pose = 'droop';
  const o = 20 + aT, bump = (x, y) => `<circle class="pump" cx="${x}" cy="${y}" r="${bul}" fill="var(--a1)"/>`;
  const flexArm = (d, x) => limb(`M${x} 97L${x + d * o} 97L${x + d * (o - 4)} 64`, aT) + bump(x + d * o * .5, 93 - i) + glove(x + d * (o - 4), 61);
  const hipArm = (d, x) => limb(`M${x} 97L${x + d * 15} 124L${cx + d * (ww + 1)} 149`, aT) + `<circle cx="${x + d * 8}" cy="109" r="${bul * .9}" fill="var(--a1)"/>` + glove(cx + d * (ww + 1), 150);
  const upArm = (d, x) => limb(`M${x} 97L${x + d * 14} 72L${x + d * 20} 44`, aT) + bump(x + d * 7, 85) + glove(x + d * 20, 40);
  const guardArm = (d, x) => limb(`M${x} 97L${x + d * 4} 120L${cx + d * 17} 96`, aT) + bump(x + d * 2, 108) + glove(cx + d * 17, 92);
  let arms;
  if (pose === 'droop') arms = limb(`M${L} 97L${L - 6} 128L${L - 4} 158`, aT) + glove(L - 4, 160) + limb(`M${R} 97L${R + 6} 128L${R + 4} 158`, aT) + glove(R + 4, 160);
  else if (pose === 'flex') arms = flexArm(-1, L) + flexArm(1, R);
  else if (pose === 'flex1') arms = flexArm(-1, L) + hipArm(1, R);
  else if (pose === 'hip') arms = hipArm(-1, L) + hipArm(1, R);
  else if (pose === 'cheer' || pose === 'jump') arms = upArm(-1, L) + upArm(1, R);
  else if (pose === 'guard') arms = guardArm(-1, L) + guardArm(1, R);
  else if (pose === 'walk') arms = `<g class="swing b" style="transform-origin:${L}px 97px">${limb(`M${L} 97L${L - 3} 128L${L - 2} 156`, aT)}${glove(L - 2, 158)}</g><g class="swing a" style="transform-origin:${R}px 97px">${limb(`M${R} 97L${R + 3} 128L${R + 2} 156`, aT)}${glove(R + 2, 158)}</g>`;
  else if (pose === 'cross') arms = limb(`M${R} 97L${R + 2} 122L${cx - 11} 124`, aT) + glove(cx - 11, 124) + limb(`M${L} 97L${L - 2} 120L${cx + 11} 116`, aT) + glove(cx + 11, 116);
  else arms = hipArm(-1, L) + `<g class="wave" style="transform-origin:${R}px 97px">${limb(`M${R} 97L${R + 17} 100L${R + 21} 70`, aT)}<circle cx="${R + 9}" cy="97" r="${bul * .9}" fill="var(--a1)"/>${glove(R + 21, 66)}</g>`;
  /* torso */
  let torso = `<path d="M${cx - sw} 97Q${cx - sw} 86 ${cx - sw + 9} 86H${cx + sw - 9}Q${cx + sw} 86 ${cx + sw} 97L${cx + ww} ${yW}H${cx - ww}Z" fill="var(--a1)"/>`
    + `<path d="M${cx - sw} 97L${cx - ww} ${yW}h5L${cx - sw + 7} 92z" fill="var(--hero)"/><path d="M${cx + sw} 97L${cx + ww} ${yW}h-5L${cx + sw - 7} 92z" fill="var(--hero)"/>`
    + `<path d="M${cx + 3} 88H${cx + sw - 9}Q${cx + sw} 88 ${cx + sw} 97L${cx + ww} ${yW}H${cx + 3}Z" fill="#000" opacity=".15"/>`;
  if (s === 1) torso += `<path d="M90 130q10 5 20 0M92 138q8 4 16 0" stroke="#000" stroke-opacity=".22" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (s >= 3) torso += `<path d="M${cx - sw * .62} 106Q${cx - sw * .3} 122 ${cx - 2} 108M${cx + sw * .62} 106Q${cx + sw * .3} 122 ${cx + 2} 108" stroke="#000" stroke-opacity=".28" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  if (s >= 4) torso += `<path d="M${cx} 122V${yW - 2}M${cx - ww * .6} 133H${cx + ww * .6}M${cx - ww * .6} 142H${cx + ww * .6}" stroke="#000" stroke-opacity=".25" stroke-width="2" stroke-linecap="round"/>`;
  const ant = `<g transform="translate(100 112) scale(${.78 + i * .12}) translate(-100 -112)"><g stroke="#0b0612" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M98 105L89 99L85 105M98 108L87 108L83 115M99 111L90 118L88 125M102 105L111 99L115 105M102 108L113 108L117 115M101 111L110 118L112 125M99 95L94 88L90 90M101 95L106 88L110 90"/></g><g fill="#0b0612"><circle cx="100" cy="98" r="4.6"/><ellipse cx="100" cy="107" rx="3.6" ry="4.6"/><ellipse cx="100" cy="122" rx="6.6" ry="9.2"/></g><ellipse cx="97.500" cy="118" rx="1.800" ry="4.200" fill="#fff" opacity=".18"/></g>`;
  torso += ant;
  torso += `<rect x="${cx - ww - 1}" y="${yW}" width="${ww * 2 + 2}" height="8" rx="3" fill="#140828"/>` + (s >= 3 ? `<rect x="${cx - 5}" y="${yW + 1}" width="10" height="6" rx="2" fill="${s >= 5 ? '#ffd34d' : 'var(--a2)'}"/>` : '');
  /* piernas */
  const leg = d => { const x0 = cx + d * ww * .5, xk = cx + d * (ww * .6 + 3), xf = cx + d * (ww * .7 + 3);
    return `<g class="legw ${d < 0 ? 'a' : 'b'}" style="transform-origin:${x0}px 158px">` + limb(`M${x0} 158L${xk} 196L${xf} 222`, lT) + `<circle cx="${(x0 + xk) / 2}" cy="177" r="${lT * .6 + i * .6}" fill="var(--a1)"/><circle cx="${xk}" cy="196" r="${lT * .58}" fill="var(--a1)"/>`
      + (s >= 3 ? `<circle cx="${xf + d * 2}" cy="209" r="${lT * .5 + i * .3}" fill="var(--a1)"/>` : '')
      + `<rect x="${xf - lT * .75}" y="214" width="${lT * 1.5}" height="17" rx="4" fill="#140828"/><rect x="${xf - lT * .75}" y="218" width="${lT * 1.5}" height="3" fill="var(--a2)"/><ellipse cx="${xf + d * 4}" cy="235" rx="${lT * .85 + 7}" ry="6.5" fill="#140828"/></g>`; };
  /* cabeza */
  const lens = ex ? ['M74 47Q91 39 99 56Q90 67 76 59Z', 'M126 47Q109 39 101 56Q110 67 124 59Z'] : sl ? ['M78 55Q90 51 98 57L98 59Q90 63 79 59Z', 'M122 55Q110 51 102 57L102 59Q110 63 121 59Z'] : ['M77 50Q90 43 98 55Q91 64 79 58Z', 'M123 50Q110 43 102 55Q109 64 121 58Z'];
  const eyeFill = s >= 5 ? 'var(--a2)' : '#fff';
  const head = `<g class="head" ${sl ? 'transform="rotate(-8 100 84)"' : ''}><rect x="92" y="76" width="16" height="14" rx="5" fill="var(--a1)"/><ellipse cx="100" cy="56" rx="23" ry="26" fill="var(--a1)"/>
    <path d="M78 41Q100 30 122 41L121.5 34.5Q100 24 78.500 34.500Z" fill="var(--hero)"/><path d="M96 26l8 0-3 9h-2z" fill="var(--a2)" opacity="0"/>
    ${lens.map(d => `<path d="${d}" fill="${eyeFill}" stroke="#0e0620" stroke-width="3" stroke-linejoin="round"/>`).join('')}
    ${sl ? '' : `<path d="M82 50l7-3M118 50l-7-3" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round"/>`}
    ${ex ? '<path d="M88 72Q100 84 112 72" stroke="#0e0620" stroke-opacity=".55" stroke-width="3" fill="none" stroke-linecap="round"/>' : sl ? '<path d="M93 74h14" stroke="#0e0620" stroke-opacity=".5" stroke-width="3" stroke-linecap="round"/>' : '<path d="M90 72Q100 79 111 71" stroke="#0e0620" stroke-opacity=".5" stroke-width="3" fill="none" stroke-linecap="round"/>'}</g>`;
  let back = `<ellipse cx="100" cy="243" rx="${34 + sw * .6}" ry="6" fill="#000" opacity=".35"/>`, front = '';
  if (s >= 4) back = `<ellipse cx="100" cy="140" rx="${sw + 62}" ry="122" fill="url(#${id}g)"/><g class="spin" style="transform-origin:100px 135px"><circle cx="100" cy="135" r="${sw + 66}" fill="none" stroke="var(--hero)" stroke-width="2.5" stroke-dasharray="2 13" stroke-linecap="round"/></g>` + back;
  if (s >= 2) front += star(22, 70, 8) + star(182, 118, 6, 'var(--a2)');
  if (s >= 5) front += star(176, 50, 9, 'var(--a2)') + star(30, 150, 7, 'var(--a2)');
  const sweat = s === 1 && !sl ? '<path d="M128 38q5 8 0 12q-5-4 0-12z" fill="#8fe3ff"/>' : '';
  const zz = sl ? '<text x="132" y="34" font-size="22" fill="#fff" opacity=".85" font-family="serif" font-style="italic">z</text><text x="148" y="16" font-size="15" fill="#fff" opacity=".6" font-family="serif" font-style="italic">z</text>' : '';
  return `<svg class="mascot ${pose === 'walk' ? 'walking' : ''}" viewBox="-10 0 220 254" width="${size}" height="${size * 254 / 220}" aria-hidden="true">
  <defs><radialGradient id="${id}g"><stop offset="0" stop-color="var(--hero)" stop-opacity=".55"/><stop offset="1" stop-color="var(--hero)" stop-opacity="0"/></radialGradient></defs>
  ${back}<g class="${pose === 'jump' ? 'hop' : ''}">${leg(-1)}${leg(1)}<g class="breathe">${torso}${arms}</g>${head}${sweat}${zz}</g>${front}</svg>`;
}
