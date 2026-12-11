'use strict';
const UI = { tab: 'home', edit: null, addG: 'todos', ob: false };
const ACT = {}, CHG = {};

/* ============ helpers de estado del día ============ */
const eIcon = e => e.gif ? `<span class="e g"><img src="ex/${e.id}.gif" alt="" loading="lazy"></span>` : `<span class="e">${e.emo}</span>`;
const eMedia = (e, cls = '') => e.gif ? `<div class="exgif ${cls}"><img src="ex/${e.id}.gif" alt="${esc(e.n)}"></div>` : `<div class="exhero" style="${cls === 'sm' ? 'width:96px;height:96px;font-size:3.2rem' : cls === 'xs' ? 'width:74px;height:74px;font-size:2.4rem;animation:none' : ''}">${e.emo}</div>`;

const todayDow = () => new Date().getDay();
const doneToday = () => S.log.some(l => l.d === dstr() && (l.kind === 'workout' || l.kind === 'minimal' || l.kind === 'run'));
function todayDay() { const t = dstr(); return S.plan.filter(x => x.dow === todayDow()).find(d => !S.log.some(l => l.d === t && l.day === d.id && l.kind !== 'surprise')) || null; }
function nextDay() { const t = todayDow(); return [...S.plan].filter(d => d.dow != null).sort((a, b) => ((a.dow - t + 7) % 7 || 7) - ((b.dow - t + 7) % 7 || 7))[0] || S.plan[0]; }
function moodNow() { if (doneToday()) return 'excited'; const a = activeDays(); const last = a.length ? a[a.length - 1] : S.created; return diffDays(last, dstr()) >= 3 ? 'sleepy' : 'happy'; }
function says() {
  const r = rngFrom(hashStr(dstr() + S.p.name)), m = moodNow();
  const k = m === 'sleepy' ? 'sleepy' : doneToday() ? 'done' : todayDay() ? 'plan' : 'rest';
  return sample(SAYS[k], r);
}
const secName = k => ({ w: 'Calentamiento', m: 'Principal', f: 'Final divertido', c: 'Enfriamiento' }[k]);
const itemTxt = it => { const e = EX[it.ex]; return e.kind === 'time' ? `${it.sets} × ${it.v >= 90 ? fmtT(it.v) : it.v + ' s'}` : `${it.sets} × ${it.v}`; };
const dayLabel = d => d.dow == null ? 'Sin día fijo' : DNL[d.dow];
const lastWeight = () => S.weights.length ? S.weights[S.weights.length - 1].kg : S.p.weight;

/* ============ HOY ============ */
function weekDotsHTML() {
  const w = weekInfo(), t = dstr();
  return `<div class="weekdots">${WORDER.map((dow, i) => {
    const date = w.days[i], plan = S.plan.some(x => x.dow === dow), dn = w.logs.some(l => l.d === date && l.kind !== 'surprise');
    return `<div class="wd ${plan ? 'plan' : ''} ${dn ? 'done' : ''} ${date === t ? 'today' : ''}">${DN[dow]}<i>${dn ? '✓' : plan ? '•' : ''}</i></div>`;
  }).join('')}</div>`;
}
function vHome() {
  const p = S.p, li = levelInfo(S.xp), st = streak(), t = dstr(), day = todayDay(), done = doneToday(), w = weekInfo();
  const hr = new Date().getHours(), gr = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
  let mission;
  if (day) {
    mission = `<div class="card glow mission"><div class="deco">${day.e}</div>
      <div class="eyebrow">Misión de hoy</div><div class="big h-big" style="font-size:1.75rem">${esc(day.name)}</div>
      <div class="mut sm" style="margin-bottom:16px">≈ ${estMins(day)} min · ${day.items.filter(i => i.k === 'm' || i.k === 'f').length} ejercicios · ${DNL[todayDow()]}</div>
      <div class="stack" style="gap:10px"><button class="btn block pulse" data-a="startDay" data-id="${day.id}">▶ Empezar misión</button>
      <div class="row" style="gap:10px"><button class="btn ghost sm grow" data-a="startMin" data-id="${day.id}">🤏 Solo 5 minutos</button><button class="btn ghost sm grow" data-a="pickDay">Elegir otro día</button></div></div></div>`;
  } else if (done) {
    mission = `<div class="card glow mission"><div class="deco">🏆</div><div class="eyebrow">Hoy</div><div class="h-mid" style="margin:4px 0 6px">¡Misión cumplida! <span class="spark">✨</span></div>
      <p class="mut sm" style="margin-bottom:14px">Ya sumaste tu día. Si te quedan ganas, un mini-reto extra siempre suma XP.</p>
      <button class="btn ghost sm" data-a="tab" data-t="retos">🎡 Mini-reto sorpresa</button></div>`;
  } else {
    const nx = nextDay();
    mission = `<div class="card mission"><div class="deco">😴</div><div class="eyebrow">Hoy</div><div class="h-mid" style="margin:4px 0 6px">Día de descanso activo</div>
      <p class="mut sm" style="margin-bottom:14px">Camina 10 minutos o baila una canción: eso ya cuenta. Tu próxima misión: <b>${nx ? esc(nx.name) : '—'}</b> (${nx ? dayLabel(nx) : ''}).</p>
      <div class="row" style="gap:10px"><button class="btn sm grow" data-a="startMin" data-id="${nx ? nx.id : ''}">🤏 Mini-misión 5 min</button><button class="btn ghost sm grow" data-a="pickDay">Entrenar igual</button></div></div>`;
  }
  const qs = todaysQuests(), wat = S.water[t] || 0, wg = p.waterGoal;
  return `<div class="stack">
  <div class="row between"><div><div class="eyebrow">${gr}</div><h1 class="h-big">${esc(p.name)} <span style="font-size:1.6rem">👋</span></h1></div>
    <div class="row" style="gap:8px"><span class="pill" title="Racha">🔥 ${st.n}</span><span class="pill" title="Nivel">⭐ ${li.n}</span></div></div>
  <div class="card" style="display:flex;gap:12px;align-items:center;padding:14px 16px"><span style="font-size:1.6rem">💬</span><div class="sm" style="line-height:1.4"><b>Chispa dice:</b> ${says()}</div></div>
  <div class="lvl"><div class="row between sm"><b>Nivel ${li.n} · ${lvlTitle(li.n)}</b><span class="mut">${li.cur}/${li.need} XP</span></div><div class="bar"><b style="width:${li.pct}%"></b></div></div>
  ${mission}
  ${typeof runCardHome === 'function' ? runCardHome() : ''}
  <div class="card"><div class="row between" style="margin-bottom:12px"><b>Tu semana</b><span class="pill">${w.sessions}/${Math.max(1, Math.min(S.plan.length, p.days))} misiones</span></div>${weekDotsHTML()}</div>
  <div class="sec"><h2>Retos de hoy</h2><span class="xs mut">Pequeños, fáciles, con XP</span></div>
  <div class="stack" style="gap:10px">${qs.map(q => `<button class="quest ${q.done ? 'done' : ''}" data-a="quest" data-i="${q.i}"><span class="e">${q.e}</span><span class="t">${esc(q.t)}</span>${q.done ? '' : `<span class="x">+${q.xp}</span>`}<span class="ck">${q.done ? '✓' : ''}</span></button>`).join('')}</div>
  <div class="card"><div class="row between" style="margin-bottom:12px"><b>💧 Agua de hoy</b><span class="mut sm">${wat}/${wg} vasos</span></div>
    <div class="glasses" style="margin-bottom:14px">${Array.from({ length: wg }, (_, i) => `<div class="glass ${i < wat ? 'on' : ''}"></div>`).join('')}</div>
    <div class="row" style="gap:10px"><button class="btn sm grow" data-a="water" data-v="1">＋ Un vaso</button><button class="btn ghost sm" data-a="water" data-v="-1">−</button></div></div>
  ${p.why ? `<div class="card center"><div class="eyebrow" style="margin-bottom:6px">Tu porqué</div><div class="h-mid" style="font-style:italic;line-height:1.3">“${esc(p.why)}”</div></div>` : ''}
  </div>`;
}
ACT.tab = d => go(d.t);
ACT.quest = d => {
  const t = dstr(), i = +d.i, all = QUESTS.m.concat(QUESTS.h, QUESTS.f), q = all[i];
  (S.qdone[t] ||= []); if (S.qdone[t].includes(i)) return;
  S.qdone[t].push(i); save(); addXP(q.xp); confetti(45); sfx('done'); checkBadges(); render();
};
ACT.water = d => {
  const t = dstr(), cur = S.water[t] || 0, nv = clamp(cur + +d.v, 0, 20); if (nv === cur) return;
  S.water[t] = nv; save();
  if (+d.v > 0 && nv === S.p.waterGoal) { addXP(20); confetti(50); toast('💧 ¡Meta de agua cumplida! +20 XP'); checkBadges(); }
  render();
};
ACT.pickDay = () => sheet(`<h2 class="h-mid" style="margin-bottom:12px">¿Qué quieres entrenar?</h2><div class="stack" style="gap:10px">${S.plan.map(d => `<button class="exrow" data-a="startDay" data-id="${d.id}"><span class="e">${d.e}</span><span><div class="n">${esc(d.name)}</div><div class="s">${dayLabel(d)} · ≈ ${estMins(d)} min</div></span><span class="go">›</span></button>`).join('')}</div>`);

/* ============ RUTINA ============ */
function vPlan() {
  const days = [...S.plan].sort((a, b) => (a.dow == null) - (b.dow == null) || ((a.dow + 6) % 7) - ((b.dow + 6) % 7));
  return `<div class="stack">
  <div><div class="eyebrow">Hecha para ti</div><h1 class="h-big">Tu <em class="fx">rutina</em></h1><p class="mut sm" style="margin-top:6px">Toca cualquier día para cambiar ejercicios, series, repeticiones o el día de la semana. Es tuya.</p></div>
  <div class="card">${weekDotsHTML()}</div>
  ${days.map(d => `<div class="card tap day" data-a="editDay" data-id="${d.id}"><div class="em">${d.e}</div><div class="grow"><div class="nm">${esc(d.name)}</div><div class="mut sm">${dayLabel(d)} · ≈ ${estMins(d)} min · ${d.items.filter(i => i.k === 'm' || i.k === 'f').length} ejercicios</div></div><span class="mut" style="font-size:1.4rem">›</span></div>`).join('')}
  <button class="btn ghost block" data-a="newDay">＋ Añadir un día</button>
  <button class="btn ghost block" data-a="regenAll">🎲 Rehacer toda mi rutina</button>
  <button class="btn ghost block" data-a="editProfile">⚙️ Cambiar mis objetivos y datos</button>
  <p class="xs dim center">Cada 6 entrenos completos, Chispa sube un poquito las repeticiones por ti. Progreso sin pensar.</p></div>`;
}
ACT.editDay = d => { UI.edit = d.id; renderEditor(); };
ACT.closeEdit = () => { UI.edit = null; $('#editor').classList.add('hide'); render(); };
ACT.regenAll = () => sheet(`<h2 class="h-mid">¿Rehacer toda la rutina?</h2><p class="mut sm" style="margin:8px 0 16px">Chispa creará una nueva con tus mismos datos. Tu progreso, XP e insignias se quedan intactos.</p><div class="stack" style="gap:10px"><button class="btn block" data-a="regenOK">Sí, sorpréndeme</button><button class="btn ghost block" data-a="closeSheet">Mejor no</button></div>`);
ACT.regenOK = () => { S.plan = genPlan(S.p); save(); closeSheet(); toast('🎲 ¡Nueva rutina lista!'); render(); };
ACT.closeSheet = closeSheet;
ACT.newDay = () => sheet(`<h2 class="h-mid" style="margin-bottom:12px">¿Qué tipo de día?</h2><div class="stack" style="gap:10px">${Object.entries(DAYTPL).map(([k, t]) => `<button class="exrow" data-a="newDayOK" data-k="${k}"><span class="e">${t.e}</span><span><div class="n">${t.n}</div></span><span class="go">›</span></button>`).join('')}</div>`);
ACT.newDayOK = d => { const nd = genDay(d.k, S.p, Math.random, ''); nd.dow = null; S.plan.push(nd); S.edited = true; save(); closeSheet(); UI.edit = nd.id; renderEditor(); };
const curDay = () => S.plan.find(d => d.id === UI.edit);
function renderEditor() {
  const d = curDay(), el = $('#editor'); if (!d) { el.classList.add('hide'); return; }
  const sec = k => { const its = d.items.map((it, i) => ({ it, i })).filter(x => x.it.k === k); if (!its.length) return ''; return `<div class="sechead">${secName(k)}</div><div class="stack" style="gap:8px">${its.map(({ it, i }) => { const e = EX[it.ex]; return `<button class="exrow" data-a="itemSheet" data-i="${i}">${eIcon(e)}<span><div class="n">${e.n}</div><div class="s">${itemTxt(it)}${e.eq !== 'none' ? ' · ' + (e.eq === 'db' ? 'mancuernas' : 'gimnasio') : ''}</div></span><span class="go">⋯</span></button>`; }).join('')}</div>`; };
  el.classList.remove('hide');
  el.innerHTML = `<div class="in"><div class="topbar"><button class="icon-btn" data-a="closeEdit" aria-label="Volver">←</button><div class="grow"><div class="eyebrow">Editando</div></div><button class="icon-btn" data-a="delDay" aria-label="Eliminar día">🗑</button></div>
  <div class="row"><div class="day"><div class="em">${d.e}</div></div><input class="inp" value="${esc(d.name)}" data-c="dayName" maxlength="32" aria-label="Nombre del día"></div>
  <div><div class="eyebrow" style="margin-bottom:8px">Día de la semana</div><div class="dowpick">${WORDER.map(w => `<button class="${d.dow === w ? 'on' : ''}" data-a="setDow" data-w="${w}">${DN[w]}</button>`).join('')}</div></div>
  <div class="row between"><span class="pill">≈ ${estMins(d)} min</span><span class="mut sm">${d.items.length} bloques</span></div>
  ${['w', 'm', 'f', 'c'].map(sec).join('')}
  <button class="btn ghost block" data-a="addExSheet">＋ Añadir ejercicio</button>
  <div class="row" style="gap:10px"><button class="btn ghost grow sm" data-a="regenDay">🎲 Rehacer este día</button><button class="btn grow sm" data-a="startDay" data-id="${d.id}">▶ Probar</button></div></div>`;
}
CHG.dayName = (d, el) => { const x = curDay(); if (x) { x.name = el.value.trim() || x.name; S.edited = true; save(); checkBadges(); } };
ACT.setDow = d => { const x = curDay(); x.dow = x.dow === +d.w ? null : +d.w; S.edited = true; save(); renderEditor(); checkBadges(); };
ACT.delDay = () => sheet(`<h2 class="h-mid">¿Eliminar este día?</h2><p class="mut sm" style="margin:8px 0 16px">Se quitará de tu rutina semanal.</p><div class="stack" style="gap:10px"><button class="btn danger block" data-a="delDayOK">Eliminar</button><button class="btn ghost block" data-a="closeSheet">Cancelar</button></div>`);
ACT.delDayOK = () => { if (S.plan.length <= 1) { closeSheet(); return toast('Necesitas al menos un día 😉'); } S.plan = S.plan.filter(d => d.id !== UI.edit); S.edited = true; save(); closeSheet(); ACT.closeEdit(); };
ACT.regenDay = () => { const x = curDay(); const nd = genDay(x.type || 'full', S.p, Math.random, ''); x.items = nd.items; save(); renderEditor(); toast('🎲 Día renovado'); };
ACT.itemSheet = d => {
  const x = curDay(), i = +d.i, it = x.items[i], e = EX[it.ex], time = e.kind === 'time';
  sheet(`<div class="row" style="gap:14px;margin-bottom:12px">${eMedia(e,'xs')}<div><h2 class="h-mid">${e.n}</h2><div class="mut sm">${GROUPS[e.g] ? GROUPS[e.g][1] : 'Movilidad'}</div></div></div>
  <div class="tipbox" style="margin-bottom:14px">${e.tip}</div>
  <div class="grid2" style="margin-bottom:14px"><div class="field"><label>SERIES</label><div class="num"><button data-a="itm" data-i="${i}" data-f="sets" data-d="-1">−</button><input value="${it.sets}" readonly><button data-a="itm" data-i="${i}" data-f="sets" data-d="1">＋</button></div></div>
  <div class="field"><label>${time ? 'SEGUNDOS' : 'REPETICIONES'}</label><div class="num"><button data-a="itm" data-i="${i}" data-f="v" data-d="-1">−</button><input value="${it.v}" readonly><button data-a="itm" data-i="${i}" data-f="v" data-d="1">＋</button></div></div></div>
  <div class="grid2" style="margin-bottom:10px"><button class="btn ghost sm" data-a="swapSheet" data-i="${i}">⇄ Cambiar ejercicio</button><button class="btn danger sm" data-a="delItem" data-i="${i}">🗑 Quitar</button></div>
  <div class="grid2"><button class="btn ghost sm" data-a="moveItem" data-i="${i}" data-d="-1">↑ Subir</button><button class="btn ghost sm" data-a="moveItem" data-i="${i}" data-d="1">↓ Bajar</button></div>`);
};
ACT.itm = d => { const x = curDay(), it = x.items[+d.i], e = EX[it.ex]; if (d.f === 'sets') it.sets = clamp(it.sets + +d.d, 1, 8); else { const step = e.kind === 'time' ? 5 : 1; it.v = clamp(it.v + step * +d.d, e.kind === 'time' ? 5 : 1, e.kind === 'time' ? 900 : 100); } S.edited = true; save(); renderEditor(); ACT.itemSheet({ i: d.i }); checkBadges(); };
ACT.delItem = d => { const x = curDay(); if (x.items.length <= 1) return toast('Deja al menos un ejercicio'); x.items.splice(+d.i, 1); S.edited = true; save(); closeSheet(); renderEditor(); checkBadges(); };
ACT.moveItem = d => { const x = curDay(), i = +d.i, j = i + +d.d; if (j < 0 || j >= x.items.length) return; const a = x.items[i], b = x.items[j]; if (a.k !== b.k) return toast('Solo puedes mover dentro del mismo bloque'); [x.items[i], x.items[j]] = [b, a]; S.edited = true; save(); renderEditor(); ACT.itemSheet({ i: j }); };
ACT.swapSheet = d => {
  const x = curDay(), opts = swapOptions(x, +d.i);
  sheet(`<h2 class="h-mid" style="margin-bottom:4px">Cambiar por…</h2><p class="mut sm" style="margin-bottom:12px">Alternativas parecidas que puedes hacer con tu equipo.</p><div class="stack" style="gap:8px">${opts.length ? opts.map(e => `<button class="exrow" data-a="swapOK" data-i="${d.i}" data-id="${e.id}">${eIcon(e)}<span><div class="n">${e.n}</div><div class="s">${e.tip.slice(0, 58)}…</div></span></button>`).join('') : '<p class="mut">No hay más alternativas con tu equipo. Prueba cambiar tu equipo en “Mis datos”.</p>'}</div>`);
};
ACT.swapOK = d => { const x = curDay(), it = x.items[+d.i], e = EX[d.id]; it.ex = e.id; it.v = defVal(e, S.p); if (e.val >= 240) it.sets = 1; S.edited = true; save(); closeSheet(); renderEditor(); toast(`${e.emo} Cambiado a ${e.n}`); checkBadges(); };
ACT.addExSheet = () => {
  const x = curDay(), inDay = new Set(x.items.map(i => i.ex)), p = S.p;
  const list = Object.values(EX).filter(e => !e.warm && !e.cool && eqOK(e, p) && !inDay.has(e.id) && (UI.addG === 'todos' || e.g === UI.addG)).sort((x, y) => tierOf(x, p) - tierOf(y, p));
  sheet(`<h2 class="h-mid" style="margin-bottom:10px">Añadir ejercicio</h2><div class="row wrap" style="gap:8px;margin-bottom:12px"><button class="chip ${UI.addG === 'todos' ? 'on' : ''}" data-a="addG" data-g="todos">Todos</button>${Object.entries(GROUPS).map(([g, v]) => `<button class="chip ${UI.addG === g ? 'on' : ''}" data-a="addG" data-g="${g}">${v[0]} ${v[1]}</button>`).join('')}</div>
  <div class="stack" style="gap:8px">${list.map(e => `<button class="exrow" data-a="addEx" data-id="${e.id}">${eIcon(e)}<span><div class="n">${e.n}</div><div class="s">${GROUPS[e.g][1]}${e.eq !== 'none' ? ' · ' + (e.eq === 'db' ? 'mancuernas' : 'gimnasio') : ''}</div></span><span class="go">＋</span></button>`).join('')}</div>`);
};
ACT.addG = d => { UI.addG = d.g; ACT.addExSheet(); };
ACT.addEx = d => { const x = curDay(), e = EX[d.id]; const at = x.items.findIndex(i => i.k === 'f' || i.k === 'c'); const it = { ex: e.id, sets: e.val >= 240 ? 1 : (S.p.level === 1 ? 2 : 3), v: defVal(e, S.p), k: 'm' }; x.items.splice(at < 0 ? x.items.length : at, 0, it); S.edited = true; save(); closeSheet(); renderEditor(); toast(`${e.emo} ${e.n} añadido`); checkBadges(); };

/* ============ RETOS ============ */
function wheelItems() {
  if (!S.spin.d || S.spin.d !== dstr()) { S.spin = { d: dstr(), idx: shuffle(SPIN.map((_, i) => i)).slice(0, 8), n: 0 }; save(); }
  return S.spin.idx.map(i => SPIN[i]);
}
function wheelSVG(items) {
  const cx = 150, cy = 150, R = 144, P = Math.PI / 180;
  const w = items.map((it, i) => {
    const a0 = (i * 45 - 22.5 - 90) * P, a1 = ((i + 1) * 45 - 22.5 - 90) * P, am = (i * 45 - 90) * P;
    const pt = (a, r) => `${(cx + r * Math.cos(a)).toFixed(1)} ${(cy + r * Math.sin(a)).toFixed(1)}`;
    return `<path d="M${cx} ${cy}L${pt(a0, R)}A${R} ${R} 0 0 1 ${pt(a1, R)}Z" fill="${i % 2 ? 'rgba(255,255,255,.14)' : 'var(--a1)'}" stroke="rgba(255,255,255,.35)" stroke-width="1.5" ${i % 2 ? '' : 'opacity=".85"'}/><text x="${(cx + 100 * Math.cos(am)).toFixed(1)}" y="${(cy + 100 * Math.sin(am)).toFixed(1)}" font-size="30" text-anchor="middle" dominant-baseline="central">${it.e}</text>`;
  }).join('');
  return `<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="148" fill="none" stroke="var(--a2)" stroke-width="4"/><g class="wg" id="wg" style="transform:rotate(${UI.rot || 0}deg)">${w}</g><circle cx="150" cy="150" r="26" fill="#1a0b2e" stroke="var(--a2)" stroke-width="4"/><text x="150" y="150" font-size="22" text-anchor="middle" dominant-baseline="central">🔥</text></svg>`;
}
function vRetos() {
  const wc = weeklyChallenges(), items = wheelItems(), got = Object.keys(S.badges).length;
  return `<div class="stack">
  <div><div class="eyebrow">Modo juego</div><h1 class="h-big">Retos y <em class="fx">recompensas</em></h1></div>
  <div class="sec"><h2>Esta semana</h2><span class="xs mut">Reclama tu XP</span></div>
  ${wc.map(c => `<div class="card"><div class="row"><div class="quest" style="padding:0;border:0;background:none;gap:12px;cursor:default"><span class="e">${c.e}</span><span class="t"><b>${c.t}</b><div class="bar teal" style="margin-top:8px"><b style="width:${Math.min(100, c.cur / c.max * 100)}%"></b></div><div class="xs mut" style="margin-top:4px">${Math.min(c.cur, c.max)} / ${c.max}</div></span></div>
    ${c.got ? '<span class="pill">✅ Reclamado</span>' : c.ready ? `<button class="btn sm" data-a="claim" data-id="${c.id}">+${c.xp} XP</button>` : `<span class="pill">🎁 ${c.xp} XP</span>`}</div></div>`).join('')}
  <div class="sec"><h2>🎡 Ruleta sorpresa</h2><span class="xs mut">Mini-retos de 1–2 min</span></div>
  <div class="card center"><div class="wheelbox"><div class="ptr">🔻</div>${wheelSVG(items)}</div>
    <p class="mut sm" style="margin:8px 0 14px">Cuando no sepas qué hacer, que decida el destino.</p><button class="btn block" id="spinBtn" data-a="spin">🎲 ¡Girar!</button></div>
  <div class="sec"><h2>Insignias</h2><span class="xs mut">${got}/${BADGES.length}</span></div>
  <div class="grid3">${BADGES.map(b => `<div class="badge ${S.badges[b.id] ? 'got' : ''}" title="${esc(b.d)}"><div class="e">${b.e}</div><b>${b.t}</b><span class="mut">${b.d}</span></div>`).join('')}</div></div>`;
}
ACT.claim = d => { const c = weeklyChallenges().find(x => x.id === d.id); if (!c || !c.ready || c.got) return; S.claim[weekInfo().mon + c.id] = 1; save(); addXP(c.xp); confetti(90); sfx('win'); toast(`🎁 +${c.xp} XP reclamados`); render(); };
let spinning = false;
ACT.spin = () => {
  if (spinning) return; spinning = true;
  const items = wheelItems(), i = Math.floor(Math.random() * 8), g = $('#wg');
  const base = Math.ceil((UI.rot || 0) / 360) * 360; UI.rot = base + 360 * 5 + (360 - i * 45);
  $('#spinBtn').disabled = true; $('#spinBtn').classList.add('hide'); sfx('rest');
  requestAnimationFrame(() => { g.style.transform = `rotate(${UI.rot}deg)`; });
  setTimeout(() => {
    spinning = false; const it = items[i]; sfx('win'); confetti(50);
    sheet(`<div class="center"><div class="exhero" style="margin-bottom:14px">${it.e}</div><div class="eyebrow">Te tocó</div><h2 class="h-big" style="margin:4px 0 8px">${it.t}</h2><p class="mut" style="margin-bottom:6px">${it.d}</p><p class="sm" style="margin-bottom:18px">⏱️ ${it.s >= 60 ? Math.round(it.s / 60 * 10) / 10 + ' min' : it.s + ' s'} · +30 XP</p><div class="stack" style="gap:10px"><button class="btn block" data-a="doMini" data-i="${SPIN.indexOf(it)}">▶ ¡Lo hago!</button><button class="btn ghost block" data-a="closeSheet">Otro giro</button></div></div>`);
    render();
  }, 4400);
};

/* ============ PROGRESO ============ */
function weightChart() {
  const ws = S.weights.slice(-20); if (ws.length < 2) return `<div class="center mut sm" style="padding:22px 0">Registra tu peso 2 veces para ver tu curva 📈</div>`;
  const tg = S.p.target, vals = ws.map(w => w.kg).concat(tg), mn = Math.min(...vals) - 1, mx = Math.max(...vals) + 1, W = 320, H = 150;
  const X = i => 14 + i * (W - 28) / (ws.length - 1), Y = v => 10 + (mx - v) / (mx - mn) * (H - 28);
  const pts = ws.map((w, i) => `${X(i).toFixed(1)},${Y(w.kg).toFixed(1)}`).join(' ');
  return `<svg class="chart" viewBox="0 0 ${W} ${H}"><defs><linearGradient id="wa" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--a1)" stop-opacity=".45"/><stop offset="1" stop-color="var(--a1)" stop-opacity="0"/></linearGradient></defs>
  <line x1="14" x2="${W - 14}" y1="${Y(tg)}" y2="${Y(tg)}" stroke="var(--a3)" stroke-dasharray="4 5" stroke-width="1.5"/><text x="${W - 14}" y="${Y(tg) - 5}" text-anchor="end" style="fill:var(--a3)">meta ${tg} kg</text>
  <polygon points="${X(0)},${H - 18} ${pts} ${X(ws.length - 1)},${H - 18}" fill="url(#wa)"/><polyline points="${pts}" fill="none" stroke="var(--a2)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/>
  ${ws.map((w, i) => `<circle cx="${X(i)}" cy="${Y(w.kg)}" r="4.5" fill="#1a0b2e" stroke="var(--a2)" stroke-width="2.5"/>`).join('')}
  <text x="14" y="${H - 3}">${ws[0].d.slice(5)}</text><text x="${W - 14}" y="${H - 3}" text-anchor="end">${ws[ws.length - 1].d.slice(5)}</text></svg>`;
}
function etaInfo() {
  const cur = lastWeight(), tg = S.p.target, start = S.p.startWeight || S.p.weight, diff = tg - cur;
  if (Math.abs(diff) < .3) return { msg: '¡Estás en tu meta! Ahora toca mantenerla 🎉', pct: 100 };
  const rate = diff < 0 ? Math.max(.25, cur * .005) : .25, wks = Math.ceil(Math.abs(diff) / rate), date = addDays(new Date(), wks * 7);
  const tot = Math.abs(tg - start) || 1, pct = clamp((1 - Math.abs(diff) / tot) * 100, 0, 100);
  return { msg: `Faltan <b>${Math.abs(diff).toFixed(1)} kg</b>. A un ritmo sano (~${rate.toFixed(2)} kg/semana) serían unas <b>${wks} semanas</b> · ${date.toLocaleDateString('es', { day: 'numeric', month: 'long' })}.`, pct };
}
function heatHTML() {
  const mon = addDays(monday(), -77), t = dstr(), by = {};
  S.log.forEach(l => by[l.d] = (by[l.d] || 0) + (l.mins || 1));
  let cols = '';
  for (let c = 0; c < 12; c++) { let col = ''; for (let r = 0; r < 7; r++) { const d = dstr(addDays(mon, c * 7 + r)), m = by[d] || 0; col += `<i class="${m ? (m < 15 ? 'l1' : m < 35 ? 'l2' : 'l3') : ''} ${d === t ? 'now' : ''}" title="${d}"></i>`; } cols += `<div>${col}</div>`; }
  return `<div class="heat">${cols}</div>`;
}
const BODYTXT = { tonificado: 'Más repeticiones, cardio que disfrutas y mucho abdomen para un cuerpo firme y ligero.', atletico: 'Un equilibrio de fuerza, cardio y movilidad para verte y sentirte capaz.', curvas: 'Más trabajo de glúteos y piernas, con tren superior para equilibrar.', fuerte: 'Más peso en hombros, espalda, pecho y brazos para construir volumen.' };
function vProgreso() {
  const t = totals(), li = levelInfo(S.xp), cur = lastWeight(), eta = etaInfo(), p = S.p, st = streak();
  return `<div class="stack">
  <div><div class="eyebrow">Tu evolución</div><h1 class="h-big">Mira <em class="fx">cuánto</em> has hecho</h1></div>
  <div class="grid2"><div class="stat"><b>${t.wo}</b><span>misiones completadas</span></div><div class="stat"><b>${t.mins}</b><span>minutos en movimiento</span></div>
    <div class="stat"><b>${st.n}🔥</b><span>días de racha</span></div><div class="stat"><b>${S.xp}</b><span>XP · nivel ${li.n}</span></div></div>
  ${typeof runCardProg === 'function' ? runCardProg() : ''}
  <div class="card"><div class="row between" style="margin-bottom:6px"><b>⚖️ Mi peso</b><span class="pill">${cur} kg → ${p.target} kg</span></div>
    ${weightChart()}<div class="bar teal" style="margin:10px 0 8px"><b style="width:${eta.pct}%"></b></div><p class="sm mut" style="margin-bottom:14px">${eta.msg}</p>
    <div class="row" style="gap:10px"><div class="num grow"><button data-a="wAdj" data-d="-0.1">−</button><input id="wIn" type="number" step="0.1" inputmode="decimal" value="${cur}"><span>kg</span><button data-a="wAdj" data-d="0.1">＋</button></div><button class="btn" data-a="saveW">Guardar</button></div></div>
  <div class="card"><div class="row between" style="margin-bottom:12px"><b>📅 Constancia (12 semanas)</b></div>${heatHTML()}<div class="row xs mut" style="margin-top:10px;gap:8px"><i style="width:12px;height:12px;border-radius:4px;background:rgba(255,181,71,.35)"></i>poco<i style="width:12px;height:12px;border-radius:4px;background:var(--a1)"></i>mucho</div></div>
  <div class="card"><b>${BODIES[p.body].e} Tu cuerpo meta: ${BODIES[p.body].t}</b><p class="mut sm" style="margin-top:8px">${BODYTXT[p.body]}</p><p class="xs dim" style="margin-top:10px">Los cambios reales llegan con constancia + buen descanso + alimentación. No hay prisa: la báscula es solo un dato, no un juicio.</p></div></div>`;
}
ACT.wAdj = d => { const i = $('#wIn'); i.value = (Math.round((+i.value + +d.d) * 10) / 10).toFixed(1); };
ACT.saveW = () => {
  const kg = parseFloat($('#wIn').value); if (!(kg >= 25 && kg <= 300)) return toast('Revisa ese número 🤔');
  const t = dstr(), had = S.weights.some(w => diffDays(w.d, t) < 5 && w.d !== t);
  S.weights = S.weights.filter(w => w.d !== t); S.weights.push({ d: t, kg }); S.weights.sort((a, b) => a.d.localeCompare(b.d)); save();
  if (!had) addXP(15); toast('⚖️ Peso guardado'); checkBadges(); render();
};

/* ============ YO / AJUSTES ============ */
const REMNAMES = { workout: ['🏋️', 'Hora de entrenar', 'Solo los días de tu rutina'], water: ['💧', 'Beber agua', 'Durante el día'], move: ['🚶', 'Pausa activa', 'Para no pasar horas sentado/a'], sleep: ['🌙', 'Hora de dormir', 'Dormir bien = mejores resultados'], weigh: ['⚖️', 'Pesarme', 'Una vez por semana'] };
function remRow(k) {
  const r = S.rem[k], [e, t, s] = REMNAMES[k];
  let ctl = '';
  if (r.on) {
    if (k === 'water' || k === 'move') ctl = `<div class="row wrap" style="gap:8px;margin-top:10px"><span class="xs mut">De</span><input class="timein" type="time" value="${r.from}" data-c="remT" data-k="${k}" data-f="from"><span class="xs mut">a</span><input class="timein" type="time" value="${r.to}" data-c="remT" data-k="${k}" data-f="to"><span class="xs mut">cada</span><select class="timein" data-c="remT" data-k="${k}" data-f="every">${[1, 2, 3, 4].map(n => `<option ${r.every === n ? 'selected' : ''} value="${n}">${n} h</option>`).join('')}</select></div>`;
    else if (k === 'weigh') ctl = `<div class="row wrap" style="gap:8px;margin-top:10px"><select class="timein" data-c="remT" data-k="${k}" data-f="dow">${WORDER.map(w => `<option ${r.dow === w ? 'selected' : ''} value="${w}">${DNL[w]}</option>`).join('')}</select><input class="timein" type="time" value="${r.time}" data-c="remT" data-k="${k}" data-f="time"></div>`;
    else ctl = `<div class="row" style="gap:8px;margin-top:10px"><span class="xs mut">A las</span><input class="timein" type="time" value="${r.time}" data-c="remT" data-k="${k}" data-f="time"></div>`;
  }
  return `<div class="rem"><div class="row"><span style="font-size:1.6rem">${e}</span><div class="grow"><b>${t}</b><div class="xs mut">${s}</div></div><button class="sw ${r.on ? 'on' : ''}" data-a="remToggle" data-k="${k}" aria-label="${t}"></button></div>${ctl}</div>`;
}
function notifState() { if (!('Notification' in window)) return 'no'; return Notification.permission; }
function vYo() {
  const p = S.p, li = levelInfo(S.xp), ns = notifState();
  return `<div class="stack">
  <div class="row" style="gap:16px"><div style="width:84px;flex:none">${mascot(stageOf(li.n), moodNow(), 84)}</div><div><div class="eyebrow">Perfil</div><h1 class="h-mid" style="font-size:1.6rem">${esc(p.name)}</h1><div class="mut sm">Nivel ${li.n} · ${lvlTitle(li.n)}</div></div></div>
  <div class="card"><div class="row between"><div class="sm"><b>${GOALS[p.goal].e} ${GOALS[p.goal].t}</b><div class="mut xs">${p.days} días · ${p.mins} min · ${{ home: 'en casa', db: 'con mancuernas', gym: 'en el gym' }[p.place]}</div></div><button class="btn ghost sm" data-a="editProfile">Editar</button></div></div>
  ${typeof cloudCard === 'function' ? cloudCard() : ''}
  <div class="sec"><h2>🔔 Recordatorios</h2></div>
  <div class="card">
    ${ns === 'granted' ? '<div class="pill" style="margin-bottom:6px">✅ Avisos del navegador activados</div>' : ns === 'denied' ? '<div class="pill" style="margin-bottom:6px">🚫 Avisos bloqueados en el navegador</div>' : ns === 'no' ? '' : '<button class="btn sm block" data-a="notifOn" style="margin-bottom:6px">🔔 Activar avisos en este dispositivo</button>'}
    ${['workout', 'water', 'move', 'sleep', 'weigh'].map(remRow).join('')}
    <div class="tipbox sm" style="margin-top:12px">💡 Los avisos suenan mientras la app esté abierta o instalada. Para que te avisen <b>siempre</b>, incluso con la app cerrada, descarga tus recordatorios como calendario y se convertirán en alarmas de tu teléfono.</div>
    <button class="btn block" style="margin-top:12px" data-a="exportICS">📅 Descargar alarmas para mi calendario</button></div>
  <div class="sec"><h2>🎨 Estilo</h2></div>
  <div class="card"><div class="themes" style="margin-bottom:14px">${[['fuego', '#ff6a4d,#34136f'], ['oceano', '#2cc8ff,#0b5a82'], ['bosque', '#7fe35a,#16573f'], ['neon', '#ff4fd8,#560f7d']].map(([k, g]) => `<button class="${S.theme === k ? 'on' : ''}" style="background:linear-gradient(135deg,${g})" data-a="theme" data-k="${k}" aria-label="${k}"></button>`).join('')}</div>
    <div class="row between"><span>Sonidos y vibración</span><button class="sw ${S.sound ? 'on' : ''}" data-a="soundToggle"></button></div>
    <hr style="margin:14px 0"><div class="row between"><span>Descanso entre series</span><div class="num" style="width:150px"><button data-a="restAdj" data-d="-5">−</button><input value="${p.rest}s" readonly style="font-size:1.1rem"><button data-a="restAdj" data-d="5">＋</button></div></div></div>
  <div class="sec"><h2>💾 Tus datos</h2></div>
  <div class="card stack" style="gap:10px"><p class="xs mut">Todo se guarda en este dispositivo. Haz copia de seguridad de vez en cuando.</p>
    <div class="grid2"><button class="btn ghost sm" data-a="exportJSON">⬇ Exportar</button><label class="btn ghost sm" style="cursor:pointer">⬆ Importar<input type="file" accept="application/json" class="hide" data-c="importJSON"></label></div>
    <button class="btn danger sm" data-a="resetAll">Borrar todo y empezar de nuevo</button></div>
  <p class="xs dim center">Chispa es una guía motivacional y no reemplaza a un profesional de la salud. Si tienes lesiones o condiciones médicas, consulta antes de empezar. Si algo duele (dolor, no esfuerzo), para.</p></div>`;
}
CHG.remT = (d, el) => { const r = S.rem[d.k]; r[d.f] = ['every', 'dow'].includes(d.f) ? +el.value : el.value; save(); };
ACT.remToggle = d => { S.rem[d.k].on = !S.rem[d.k].on; save(); render(); if (S.rem[d.k].on && notifState() === 'default') toast('Activa los avisos para recibirlos 🔔'); };
ACT.notifOn = async () => { try { const r = await Notification.requestPermission(); toast(r === 'granted' ? '🔔 ¡Avisos activados!' : 'No se activaron los avisos'); } catch (e) { } render(); };
ACT.theme = d => { S.theme = d.k; save(); document.body.dataset.theme = d.k; render(); };
ACT.soundToggle = () => { S.sound = !S.sound; save(); render(); };
ACT.restAdj = d => { S.p.rest = clamp(S.p.rest + +d.d, 15, 120); save(); render(); };
ACT.editProfile = () => startOB(true);
const dl = (name, text, type) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
ACT.exportJSON = () => dl(`chispa-${dstr()}.json`, JSON.stringify(S), 'application/json');
CHG.importJSON = (d, el) => { const f = el.files[0]; if (!f) return; f.text().then(t => { try { const o = JSON.parse(t); if (!o.p || !o.plan) throw 0; S = o; migrate(); save(); toast('✅ Datos importados'); boot(); } catch (e) { toast('Ese archivo no parece válido'); } }); };
ACT.resetAll = () => sheet(`<h2 class="h-mid">¿Borrar todo?</h2><p class="mut sm" style="margin:8px 0 16px">Se eliminará tu rutina, progreso e insignias de este dispositivo. No se puede deshacer.</p><div class="stack" style="gap:10px"><button class="btn danger block" data-a="resetOK">Sí, borrar todo</button><button class="btn ghost block" data-a="closeSheet">Cancelar</button></div>`);
ACT.resetOK = async () => { if (typeof cloudWipe === 'function') await cloudWipe(); ls.removeItem(KEY); S = null; closeSheet(); boot(); };
function buildICS() {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chispa//ES', 'CALSCALE:GREGORIAN'], now = new Date(), stamp = `${dstr(now).replace(/-/g, '')}T${pad(now.getHours())}${pad(now.getMinutes())}00`;
  const BY = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'], day0 = dstr().replace(/-/g, '');
  const ev = (title, time, rrule, desc) => { const [h, m] = time.split(':'); L.push('BEGIN:VEVENT', `UID:${uid()}@chispa`, `DTSTAMP:${stamp}`, `DTSTART:${day0}T${h}${m}00`, `DTEND:${day0}T${h}${pad(Math.min(59, +m + 10))}00`, `RRULE:${rrule}`, `SUMMARY:${title}`, `DESCRIPTION:${desc}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:PT0S', 'END:VALARM', 'END:VEVENT'); };
  const r = S.rem, dows = [...new Set(S.plan.filter(d => d.dow != null).map(d => BY[d.dow]))].join(',') || 'MO,WE,FR';
  if (r.workout.on) ev('🔥 Hora de tu misión (Chispa)', r.workout.time, `FREQ=WEEKLY;BYDAY=${dows}`, 'Solo 5 minutos cuentan. ¡Abre Chispa!');
  ['water', 'move'].forEach(k => { if (!r[k].on) return; const [h1, m1] = r[k].from.split(':').map(Number), [h2, m2] = r[k].to.split(':').map(Number); for (let c = h1 * 60 + m1; c <= h2 * 60 + m2; c += r[k].every * 60) ev(k === 'water' ? '💧 Toma agua' : '🚶 Pausa activa: muévete 2 minutos', `${pad(Math.floor(c / 60))}:${pad(c % 60)}`, 'FREQ=DAILY', 'Recordatorio de Chispa'); });
  if (r.sleep.on) ev('🌙 Hora de bajar el ritmo y dormir', r.sleep.time, 'FREQ=DAILY', 'Dormir también es entrenar');
  if (r.weigh.on) ev('⚖️ Día de pesaje (sin drama)', r.weigh.time, `FREQ=WEEKLY;BYDAY=${BY[r.weigh.dow]}`, 'Solo datos, no juicios');
  L.push('END:VCALENDAR'); return L.join('\r\n');
}
ACT.exportICS = () => { if (!Object.values(S.rem).some(r => r.on)) return toast('Activa al menos un recordatorio primero'); dl('chispa-recordatorios.ics', buildICS(), 'text/calendar'); toast('📅 Ábrelo y añádelo a tu calendario'); };

/* ============ NAVEGACIÓN ============ */
const VIEWS = { home: vHome, plan: vPlan, retos: vRetos, progreso: vProgreso, yo: vYo };
function render() {
  if (!S || UI.ob) return;
  document.body.dataset.theme = S.theme;
  $('#view').innerHTML = VIEWS[UI.tab]();
  $$('nav.tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === UI.tab));
  buddyRefresh();
}
function go(t) { if (t !== UI.tab) buddyTab(t); UI.tab = t; const v = $('#view'); v.style.animation = 'none'; void v.offsetWidth; v.style.animation = ''; render(); scrollTo({ top: 0 }); }

/* ============ ONBOARDING ============ */
let OB = null;
const OBN = 8;
function startOB(edit = false) {
  UI.ob = true;
  const base = { name: '', goal: 'tonif', body: 'tonificado', weight: 70, target: 65, height: 165, level: 1, place: 'home', days: 3, mins: 20, when: 'noche', nojump: false, fun: 'baile', pain: [], why: '' };
  OB = { step: edit ? 1 : 0, edit, d: edit ? Object.assign(base, JSON.parse(JSON.stringify(S.p))) : base };
  closeSheet(); $('#editor').classList.add('hide'); $('#ob').classList.remove('hide'); $('#app').classList.add('hide'); renderOB();
}
const opt = (k, v, e, t, d) => `<button class="opt ${OB.d[k] === v ? 'on' : ''}" data-a="obSet" data-k="${k}" data-v="${v}"><span class="e">${e}</span><span><b>${t}</b><small>${d}</small></span></button>`;
const chipSel = (k, v, label) => `<button class="chip ${OB.d[k] === v ? 'on' : ''}" data-a="obSet" data-k="${k}" data-v="${v}">${label}</button>`;
const numF = (k, label, unit, step = 1) => `<div class="field"><label>${label}</label><div class="num"><button data-a="obNum" data-k="${k}" data-d="${-step}">−</button><input type="number" inputmode="decimal" step="${step}" value="${OB.d[k]}" data-c="obIn" data-k="${k}"><span>${unit}</span><button data-a="obNum" data-k="${k}" data-d="${step}">＋</button></div></div>`;
function renderOB() {
  const d = OB.d, s = OB.step, el = $('#ob'); let body = '', title = '', sub = '', next = 'Siguiente';
  const dots = `<div class="dots">${Array.from({ length: OBN - 1 }, (_, i) => `<i class="${i <= s - 1 ? 'on' : ''}"></i>`).join('')}</div>`;
  if (s === 0) {
    el.innerHTML = `<div class="in mid center"><div class="hero">${mascot(2, 'excited', 190)}</div><div><h1 class="h-big" style="font-size:2.4rem">Hola, soy <em class="fx">Chispa</em></h1><p class="mut" style="margin-top:12px;line-height:1.5">Sé que el ejercicio no es lo tuyo… y está bien.<br>Vamos a hacerlo diferente: <b>poquito, divertido y a tu manera</b>. Yo armo tu rutina, tú la editas como quieras, y juntos la convertimos en un juego.</p></div>
    <div class="field" style="text-align:left"><label>¿CÓMO TE LLAMO?</label><input class="inp" id="obName" maxlength="20" placeholder="Tu nombre" value="${esc(d.name)}" data-i="obName" autocomplete="given-name"></div>
    <button class="btn block" data-a="obNext">Empezar ✨</button>${typeof cCfg === 'function' && cCfg() ? '<button class="btn ghost sm" data-a="cOpen">☁️ Ya tengo cuenta</button>' : ''}</div>`; return;
  }
  if (s === 1) { title = `¿Qué quieres lograr${d.name ? ', ' + esc(d.name) : ''}?`; sub = 'Elige lo que más te mueva.'; body = Object.entries(GOALS).map(([k, g]) => opt('goal', k, g.e, g.t, g.d)).join(''); }
  if (s === 2) { title = '¿Qué cuerpo te imaginas?'; sub = 'Esto decide qué músculos trabajamos más.'; body = Object.entries(BODIES).map(([k, g]) => opt('body', k, g.e, g.t, g.d)).join(''); }
  if (s === 3) {
    title = 'Tus números'; sub = 'Solo para calcular tu camino. Nadie más los ve.';
    const diff = d.target - d.weight, bmi = d.height ? d.target / Math.pow(d.height / 100, 2) : 22;
    body = `<div class="grid2">${numF('weight', 'PESO ACTUAL', 'kg', 0.5)}${numF('target', 'PESO META', 'kg', 0.5)}</div>${numF('height', 'ESTATURA', 'cm', 1)}
    <div class="tipbox">${Math.abs(diff) < .3 ? '🎯 Meta de mantenimiento: ¡perfecto!' : diff < 0 ? `📉 Bajar <b>${Math.abs(diff).toFixed(1)} kg</b>. A un ritmo sano tardarías unas <b>${Math.ceil(Math.abs(diff) / Math.max(.25, d.weight * .005))} semanas</b>.` : `📈 Subir <b>${diff.toFixed(1)} kg</b> con calma: unas <b>${Math.ceil(diff / .25)} semanas</b>.`}${bmi < 18.5 ? '<br><br>⚠️ Esa meta queda por debajo de un peso saludable para tu estatura. Habla con un profesional de salud antes de decidirla.' : ''}</div>`;
  }
  if (s === 4) {
    title = 'Tu punto de partida'; sub = 'Sin juicios: así adapto la dificultad.';
    body = `<div class="eyebrow">Experiencia</div>${opt('level', 1, '🌱', 'Casi nada', 'Empiezo de cero o hace mucho que no me muevo')}${opt('level', 2, '🌿', 'Algo', 'He entrenado antes, aunque no con constancia')}${opt('level', 3, '🌳', 'Bastante', 'Entreno con frecuencia y quiero un reto')}
    <div class="eyebrow" style="margin-top:6px">¿Dónde entrenarás?</div>${opt('place', 'home', '🏠', 'En casa, sin equipo', 'Solo mi cuerpo y una silla')}${opt('place', 'db', '🏋️', 'En casa con mancuernas', 'Mancuernas o pesas ligeras')}${opt('place', 'gym', '🏢', 'En el gimnasio', 'Máquinas, poleas y todo el equipo')}`;
  }
  if (s === 5) {
    title = 'Tu tiempo'; sub = 'Mejor poco y constante que mucho y nunca.';
    body = `<div class="eyebrow">Días por semana</div><div class="row wrap" style="gap:8px">${[2, 3, 4, 5, 6].map(n => chipSel('days', n, n + ' días' + (n === 3 ? ' ⭐' : ''))).join('')}</div>
    <div class="eyebrow" style="margin-top:8px">Minutos por sesión</div><div class="row wrap" style="gap:8px">${[15, 20, 30, 45, 60].map(n => chipSel('mins', n, n + ' min')).join('')}</div>
    <div class="eyebrow" style="margin-top:8px">¿Cuándo te viene mejor?</div><div class="row wrap" style="gap:8px">${[['manana', '🌅 Mañana'], ['mediodia', '☀️ Mediodía'], ['tarde', '🌇 Tarde'], ['noche', '🌙 Noche']].map(([k, l]) => chipSel('when', k, l)).join('')}</div>
    <div class="tipbox">${d.level === 1 && d.days > 3 ? '💡 Para empezar, 3 días suelen ser ideales. Puedes subir luego.' : '💡 Recomendación de Chispa: 3 días y 20 minutos para arrancar sin agobiarte.'}</div>`;
  }
  if (s === 6) {
    title = 'Hagámoslo tuyo'; sub = 'Esto es lo que hace que de verdad lo hagas.';
    body = `<div class="eyebrow">¿Qué es lo más difícil del ejercicio para ti?</div><div class="row wrap" style="gap:8px">${Object.entries(PAINS).map(([k, l]) => `<button class="chip ${d.pain.includes(k) ? 'on' : ''}" data-a="obPain" data-k="${k}">${l}</button>`).join('')}</div>
    <div class="eyebrow" style="margin-top:8px">¿Qué cardio te cae mejor?</div><div class="row wrap" style="gap:8px">${[['baile', '💃 Bailar'], ['boxeo', '🥊 Boxear'], ['caminar', '🚶 Caminar']].map(([k, l]) => chipSel('fun', k, l)).join('')}</div>
    <button class="opt ${d.nojump ? 'on' : ''}" data-a="obToggle" data-k="nojump"><span class="e">🤫</span><span><b>Sin saltos</b><small>Ideal para rodillas, vecinos o departamentos</small></span></button>
    <div class="field"><label>TU PORQUÉ (OPCIONAL, TE LO RECORDARÉ)</label><input class="inp" maxlength="80" placeholder="Ej: tener energía para jugar con mis hijos" value="${esc(d.why)}" data-i="obWhy"></div>`;
  }
  if (s === 7) {
    el.innerHTML = `<div class="in mid center"><div class="hero">${mascot(2, 'excited', 170)}</div><h1 class="h-mid" id="forgeT">Chispa está armando tu rutina…</h1><div class="bar" style="max-width:260px;margin:0 auto"><b id="forgeB" style="width:5%"></b></div></div>`;
    let pct = 5; const iv = setInterval(() => { pct += 9; const b = $('#forgeB'); if (b) b.style.width = Math.min(100, pct) + '%'; }, 200);
    setTimeout(() => { clearInterval(iv); finishOB(); }, 2300); return;
  }
  el.innerHTML = `<div class="in"><div class="topbar"><button class="icon-btn" data-a="obBack">←</button>${dots}${OB.edit ? '<button class="icon-btn" data-a="obCancel">✕</button>' : ''}</div>
    <div><h1 class="h-big" style="font-size:1.85rem">${title}</h1><p class="mut sm" style="margin-top:6px">${sub}</p></div><div class="stack" style="gap:12px">${body}</div>
    <div style="flex:1"></div><button class="btn block" data-a="obNext">${s === 6 ? (OB.edit ? 'Rehacer mi rutina 🎲' : 'Crear mi rutina 🔥') : next}</button></div>`;
}
ACT.obSet = d => { OB.d[d.k] = isNaN(d.v) ? d.v : +d.v; renderOB(); };
ACT.obToggle = d => { OB.d[d.k] = !OB.d[d.k]; renderOB(); };
ACT.obPain = d => { const a = OB.d.pain, i = a.indexOf(d.k); i < 0 ? a.push(d.k) : a.splice(i, 1); renderOB(); };
ACT.obNum = d => { OB.d[d.k] = Math.round((+OB.d[d.k] + +d.d) * 10) / 10; renderOB(); };
CHG.obIn = (d, el) => { OB.d[d.k] = parseFloat(el.value) || OB.d[d.k]; renderOB(); };
const INP = { obName: el => { OB.d.name = el.value; }, obWhy: el => { OB.d.why = el.value; } };
ACT.obBack = () => { OB.step = Math.max(OB.edit ? 1 : 0, OB.step - 1); renderOB(); };
ACT.obCancel = () => { UI.ob = false; $('#ob').classList.add('hide'); $('#app').classList.remove('hide'); render(); };
ACT.obNext = () => {
  const d = OB.d;
  if (OB.step === 0 && !d.name.trim()) { $('#obName').focus(); return toast('Dime cómo te llamo 🙂'); }
  if (OB.step === 3 && !(d.weight >= 30 && d.weight <= 250 && d.target >= 30 && d.target <= 250 && d.height >= 120 && d.height <= 230)) return toast('Revisa los números (peso 30–250 kg, estatura 120–230 cm)');
  OB.step++; renderOB(); scrollTo(0, 0); $('#ob').scrollTop = 0;
};
function finishOB() {
  const d = OB.d; d.name = d.name.trim() || 'Campeón/a'; d.why = d.why.trim();
  if (d.pain.includes('tiempo') && !OB.edit && d.mins > 20) d.mins = 20;
  if (OB.edit) { S.p = Object.assign(S.p, d); S.plan = genPlan(S.p); S.rem.workout.time = defaultRem(d.when).workout.time; }
  else {
    const p = { ...d, startWeight: d.weight, waterGoal: 8, rest: 45 };
    S = { v: 1, pv: 2, p, plan: [], log: [], weights: [{ d: dstr(), kg: d.weight }], xp: 0, badges: {}, qset: {}, qdone: {}, water: {}, claim: {}, fired: {}, spin: {}, rem: defaultRem(d.when), theme: 'fuego', sound: true, created: dstr() };
    S.plan = genPlan(p);
  }
  save(); UI.ob = false; UI.tab = OB.edit ? 'plan' : 'home';
  const preview = S.plan.map(x => `<div class="exrow" style="cursor:default"><span class="e">${x.e}</span><span><div class="n">${esc(x.name)}</div><div class="s">${dayLabel(x)} · ≈ ${estMins(x)} min</div></span></div>`).join('');
  $('#ob').innerHTML = `<div class="in center"><div class="hero">${mascot(2, 'excited', 140)}</div><div><h1 class="h-big" style="font-size:1.9rem">¡Tu rutina está <em class="fx">lista</em>!</h1><p class="mut sm" style="margin-top:6px">Puedes cambiar lo que quieras desde la pestaña “Rutina”.</p></div><div class="stack" style="gap:8px;text-align:left">${preview}</div><div style="flex:1"></div><button class="btn block pulse" data-a="obDone">¡Vamos! 🔥</button></div>`;
  confetti(100); sfx('win');
}
ACT.obDone = () => { $('#ob').classList.add('hide'); $('#app').classList.remove('hide'); document.body.dataset.theme = S.theme; render(); scrollTo(0, 0); initReminders(); buddyInit(); };

/* ============ REPRODUCTOR DE ENTRENAMIENTO ============ */
let P = null, CD = null, wake = null;
const RC = 2 * Math.PI * 108;
const ringHTML = (pct, big, small) => `<div class="ringwrap"><svg viewBox="0 0 240 240"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="var(--a2)"/><stop offset="1" stop-color="var(--a1)"/></linearGradient></defs><circle class="tr" cx="120" cy="120" r="108" fill="none" stroke-width="14"/><circle class="pr" id="pr" cx="120" cy="120" r="108" fill="none" stroke-width="14" stroke-dasharray="${RC}" stroke-dashoffset="${RC * (1 - pct)}"/></svg><div class="mid"><div class="tm" id="tm">${big}</div><div class="xs mut" id="tsub">${small || ''}</div></div></div>`;
function cdStart(secs, onEnd) {
  cdStop(); CD = { total: secs, end: Date.now() + secs * 1000, paused: false, left: secs, onEnd, last: 99, iv: setInterval(cdTick, 150) };
}
function cdStop() { if (CD) { clearInterval(CD.iv); CD = null; } }
function cdTick() {
  if (!CD || CD.paused) return;
  const left = Math.max(0, (CD.end - Date.now()) / 1000); CD.left = left;
  const tm = $('#tm'), pr = $('#pr'); if (tm) tm.textContent = fmtT(Math.ceil(left)); if (pr) pr.style.strokeDashoffset = RC * (1 - (CD.total - left) / CD.total);
  const c = Math.ceil(left); if (c <= 3 && c > 0 && c !== CD.last) { CD.last = c; sfx('tick'); }
  if (left <= 0) { const f = CD.onEnd; cdStop(); f(); }
}
async function lockOn() { try { wake = await navigator.wakeLock?.request('screen'); } catch (e) { } }
function lockOff() { try { wake?.release(); } catch (e) { } wake = null; }
function minimalItems(day) {
  const w = day.items.find(i => i.k === 'w'), ms = day.items.filter(i => i.k === 'm').slice(0, 2), c = day.items.find(i => i.k === 'c');
  return [w, ...ms, c].filter(Boolean).map(i => ({ ...i, sets: 1, v: EX[i.ex].kind === 'time' ? Math.min(i.v, 40) : i.v }));
}
function startWorkout(dayId, mode) {
  closeSheet(); $('#editor').classList.add('hide');
  const day = S.plan.find(d => d.id === dayId) || nextDay();
  let items = day.items.map(x => ({ ...x, v: effV(x) }));
  if (mode === 'soft') items = items.map(it => it.k === 'm' ? { ...it, sets: Math.max(1, it.sets - 1) } : it);
  if (mode === 'min') items = minimalItems({ items });
  const steps = []; items.forEach((it, i) => { for (let s = 1; s <= it.sets; s++) steps.push({ i, s, it }); });
  P = { day, mode, items, steps, i: 0, ph: 'ready', t0: Date.now(), done: 0, mainDone: 0 };
  $('#player').classList.remove('hide'); lockOn(); renderP();
}
const stepDots = st => `<div class="setdots">${Array.from({ length: st.it.sets }, (_, i) => `<i class="${i < st.s ? 'on' : ''}"></i>`).join('')}</div>`;
function renderP() {
  const el = $('#player'); if (!P) { el.classList.add('hide'); return; }
  const st = P.steps[P.i]; if (!st) return;
  const e = EX[st.it.ex], time = e.kind === 'time', nxt = P.steps[P.i + 1];
  const top = `<div class="topbar"><div class="dots">${P.steps.map((_, i) => `<i class="${i < P.i ? 'on' : ''}" style="${i === P.i ? 'background:rgba(255,255,255,.45)' : ''}"></i>`).join('')}</div><button class="icon-btn" data-a="pExit" aria-label="Salir">✕</button></div>`;
  if (P.ph === 'ready') {
    el.innerHTML = `<div class="in">${top}<div class="center"><span class="pill">${secName(st.it.k)}${P.mode === 'min' ? ' · mini-misión' : ''}</span></div>
    ${eMedia(e)}<div class="center"><h1 class="h-big" style="font-size:1.9rem;margin-bottom:10px">${e.n}</h1>${stepDots(st)}</div>
    <div class="bigtarget">${time ? (st.it.v >= 90 ? fmtT(st.it.v) : st.it.v + ' s') : st.it.v + ' <span class="mut" style="font-size:1.1rem;font-family:var(--fb)">repeticiones</span>'}</div>
    <div class="tipbox">${e.tip}</div><div style="flex:1"></div>
    ${time ? `<button class="btn block pulse" data-a="pGo">▶ ¡Empezar!</button>` : `<button class="btn block pulse" data-a="pSet">✓ ¡Serie hecha!</button>`}
    <div class="row" style="gap:10px"><button class="btn ghost sm grow" data-a="pSwap">⇄ Cambiar</button><button class="btn ghost sm grow" data-a="pSkip">⏭ Saltar</button></div></div>`;
  } else if (P.ph === 'work') {
    el.innerHTML = `<div class="in">${top}<div class="center"><span class="pill">${secName(st.it.k)}</span></div>${eMedia(e,'sm')}<div class="center"><h1 class="h-mid">${e.n}</h1></div>
    ${ringHTML(0, fmtT(st.it.v), 'serie ' + st.s + ' de ' + st.it.sets)}<div class="tipbox sm">${e.tip}</div><div style="flex:1"></div>
    <div class="row" style="gap:10px"><button class="btn ghost grow" data-a="pPause" id="pPauseB">⏸ Pausa</button><button class="btn grow" data-a="pEndNow">✓ Terminé</button></div></div>`;
  } else if (P.ph === 'rest') {
    const ne = EX[nxt.it.ex];
    el.innerHTML = `<div class="in">${top}<div class="center"><span class="pill">😮‍💨 Descanso</span></div>${ringHTML(0, fmtT(P.rest), 'respira hondo')}
    <div class="card center"><div class="eyebrow" style="margin-bottom:6px">Sigue</div>${eMedia(ne,'sm')}<b>${ne.n}</b><div class="mut sm">${nxt.it.k === 'w' || nxt.it.k === 'c' ? '' : 'Serie ' + nxt.s + ' de ' + nxt.it.sets + ' · '}${ne.kind === 'time' ? nxt.it.v + ' s' : nxt.it.v + ' reps'}</div></div><div style="flex:1"></div>
    <div class="row" style="gap:10px"><button class="btn ghost grow" data-a="pPlus">＋15 s</button><button class="btn grow" data-a="pSkipRest">Saltar descanso ⏭</button></div></div>`;
  }
  el.scrollTop = 0;
}
ACT.pGo = () => { P.ph = 'work'; renderP(); sfx('go'); cdStart(P.steps[P.i].it.v, afterSet); };
ACT.pSet = () => { sfx('done'); afterSet(); };
ACT.pEndNow = () => { cdStop(); afterSet(); };
ACT.pPause = () => { if (!CD) return; CD.paused = !CD.paused; if (CD.paused) CD.left = (CD.end - Date.now()) / 1000; else CD.end = Date.now() + CD.left * 1000; $('#pPauseB').textContent = CD.paused ? '▶ Seguir' : '⏸ Pausa'; };
ACT.pPlus = () => { if (CD) { CD.end += 15000; CD.total += 15; P.rest += 15; } };
ACT.pSkipRest = () => { cdStop(); nextStep(); };
ACT.pSkip = () => { cdStop(); const it = P.steps[P.i].it; while (P.steps[P.i] && P.steps[P.i].it === it) P.i++; P.ph = 'ready'; P.i >= P.steps.length ? finishWorkout() : renderP(); };
ACT.pSwap = () => {
  const st = P.steps[P.i], tmp = { items: P.items }, idx = st.i, opts = swapOptions(tmp, idx);
  sheet(`<h2 class="h-mid" style="margin-bottom:10px">Cambiar por…</h2><div class="stack" style="gap:8px">${opts.length ? opts.map(e => `<button class="exrow" data-a="pSwapOK" data-id="${e.id}">${eIcon(e)}<span><div class="n">${e.n}</div><div class="s">${e.tip.slice(0, 55)}…</div></span></button>`).join('') : '<p class="mut">No hay alternativas con tu equipo.</p>'}</div>`);
};
ACT.pSwapOK = d => { const st = P.steps[P.i], e = EX[d.id]; P.steps.forEach(s => { if (s.it === st.it) { } }); st.it.ex = e.id; st.it.v = defVal(e, S.p); closeSheet(); renderP(); };
function afterSet() {
  const st = P.steps[P.i]; P.done++; if (st.it.k === 'm' || st.it.k === 'f') P.mainDone++;
  const nxt = P.steps[P.i + 1]; if (!nxt) { P.i++; return finishWorkout(); }
  let rest = (st.it.k === 'w' || st.it.k === 'c') ? 0 : restOf(st.it);
  if (nxt.it.k === 'c' || (nxt.it.k === 'w')) rest = Math.min(rest, 10);
  if (nxt.it !== st.it && st.it.k === 'w') rest = 0;
  if (rest < 6) { P.i++; P.ph = 'ready'; return renderP(); }
  P.rest = rest; P.i++; P.ph = 'rest'; sfx('rest'); renderP(); cdStart(rest, nextStep);
}
function nextStep() { P.ph = 'ready'; sfx('go'); renderP(); }
ACT.pExit = () => sheet(`<h2 class="h-mid">¿Terminar por hoy?</h2><p class="mut sm" style="margin:8px 0 16px">${P.done >= 3 ? 'Lo que hiciste cuenta. Puedes guardarlo y listo.' : 'Si sales ahora no se guardará. ¡Pero puedes pasar a la versión de 5 minutos!'}</p><div class="stack" style="gap:10px"><button class="btn block" data-a="closeSheet">Seguir 💪</button>${P.done >= 3 ? '<button class="btn ghost block" data-a="pSave">Terminar y guardar ✓</button>' : ''}<button class="btn danger block" data-a="pQuit">Salir sin guardar</button></div>`);
ACT.pSave = () => { closeSheet(); P.i = P.steps.length; finishWorkout(); };
ACT.pQuit = () => { closeSheet(); cdStop(); lockOff(); P = null; $('#player').classList.add('hide'); render(); };
function finishWorkout() {
  cdStop(); lockOff();
  if (!P.done) { toast('No hiciste ninguna serie, no se guardó nada 🙂'); return ACT.pQuit(); }
  const mins = Math.max(1, Math.round((Date.now() - P.t0) / 60000)), mn = P.mode === 'min';
  const xp = mn ? 40 : 100 + 8 * P.mainDone + (P.mode === 'turbo' ? 25 : 0);
  const entry = { d: dstr(), h: new Date().getHours(), day: P.day.id, name: P.day.name, kind: mn ? 'minimal' : 'workout', mins, xp };
  S.log.push(entry); save(); P.entry = entry; P.ph = 'end';
  const lvlBefore = lvlOf(S.xp); addXP(xp); const w = weeklyChallenges().filter(c => c.ready && !c.got);
  checkBadges(); confetti(140); sfx('win');
  const msg = mn ? '¡Lo más difícil es empezar y ya lo hiciste!' : '¡Increíble trabajo! Tu yo del futuro te lo agradece.';
  $('#player').innerHTML = `<div class="in mid center"><div class="hero">${mascot(stageOf(lvlOf(S.xp)), 'excited', 170)}</div><div><div class="eyebrow">${mn ? 'Mini-misión' : 'Misión'} cumplida</div><h1 class="h-big" style="margin-top:4px">¡Lo lograste, <em class="fx">${esc(S.p.name)}</em>!</h1><p class="mut" style="margin-top:8px">${msg}</p></div>
  <div class="grid3"><div class="stat"><b>${mins}</b><span>minutos</span></div><div class="stat"><b>${P.done}</b><span>series</span></div><div class="stat"><b>+${xp}</b><span>XP</span></div></div>
  ${w.length ? `<div class="pill" style="align-self:center">🎁 ¡Tienes un reto semanal por reclamar!</div>` : ''}
  <div><div class="eyebrow" style="margin-bottom:10px">¿Cómo te sentiste?</div><div class="row" style="justify-content:center;gap:12px">${[['😫', 'duro'], ['😐', 'normal'], ['😄', 'genial']].map(([e, k]) => `<button class="chip" style="font-size:1.8rem;padding:10px 18px" data-a="feel" data-k="${k}">${e}</button>`).join('')}</div><p id="feelMsg" class="mut sm" style="margin-top:12px;min-height:2.6em"></p></div>
  <button class="btn block" data-a="pClose">Listo 🔥</button></div>`;
}
ACT.feel = (d, el) => {
  P.entry.feel = d.k; save(); $$('[data-a=feel]').forEach(b => b.classList.remove('on')); el.classList.add('on');
  $('#feelMsg').textContent = { duro: 'Fue difícil, pero lo hiciste. La próxima te va a costar menos. Te dejo más descanso 💜', normal: 'Constancia > intensidad. Así se construyen los hábitos.', genial: '¡Eso! Guarda esa sensación: es lo que vamos a buscar cada vez 🔥' }[d.k];
};
ACT.pClose = () => { P = null; $('#player').classList.add('hide'); UI.tab = 'home'; render(); scrollTo(0, 0); };
ACT.startDay = d => {
  if (d.id) { closeSheet(); }
  sheet(`<h2 class="h-mid" style="margin-bottom:4px">¿Cuánta energía traes hoy?</h2><p class="mut sm" style="margin-bottom:14px">Sé sincero/a: adapto la misión a ti, sin culpas.</p><div class="stack" style="gap:10px">
  <button class="opt" data-a="startMode" data-id="${d.id}" data-m="turbo"><span class="e">⚡</span><span><b>Con muchas ganas</b><small>Misión completa + bono turbo de +25 XP</small></span></button>
  <button class="opt" data-a="startMode" data-id="${d.id}" data-m="full"><span class="e">🙂</span><span><b>Normal</b><small>La misión de siempre</small></span></button>
  <button class="opt" data-a="startMode" data-id="${d.id}" data-m="soft"><span class="e">🪫</span><span><b>Sin pilas</b><small>Versión suave: una serie menos por ejercicio</small></span></button>
  <button class="opt" data-a="startMode" data-id="${d.id}" data-m="min"><span class="e">🤏</span><span><b>Solo 5 minutos</b><small>Mini-misión: cuenta para tu racha y da XP</small></span></button></div>`);
};
ACT.startMode = d => startWorkout(d.id, d.m);
ACT.startMin = d => startWorkout(d.id, 'min');

/* --- mini-retos (ruleta) --- */
let M = null;
ACT.doMini = d => {
  closeSheet(); const it = SPIN[+d.i]; M = { it, ph: 'ready' }; $('#player').classList.remove('hide'); lockOn(); renderMini();
};
function renderMini() {
  const el = $('#player'), it = M.it, top = `<div class="topbar"><div class="grow"></div><button class="icon-btn" data-a="mQuit">✕</button></div>`;
  if (M.ph === 'ready') el.innerHTML = `<div class="in mid center">${top}<div class="exhero">${it.e}</div><div><h1 class="h-big">${it.t}</h1><p class="mut" style="margin-top:8px">${it.d}</p></div><div class="bigtarget">${fmtT(it.s)}</div><button class="btn block pulse" data-a="mGo">▶ ¡Vamos!</button></div>`;
  else if (M.ph === 'work') el.innerHTML = `<div class="in mid center">${top}<div class="exhero" style="width:96px;height:96px;font-size:3rem">${it.e}</div><h1 class="h-mid">${it.t}</h1>${ringHTML(0, fmtT(it.s), '')}<button class="btn ghost block" data-a="mDone">Terminar ya ✓</button></div>`;
}
ACT.mGo = () => { M.ph = 'work'; renderMini(); sfx('go'); cdStart(M.it.s, mFinish); };
ACT.mDone = () => { cdStop(); mFinish(); };
ACT.mQuit = () => { cdStop(); lockOff(); M = null; $('#player').classList.add('hide'); };
function mFinish() {
  lockOff(); const it = M.it, n = S.spin.n || 0, xp = n < 3 ? 30 : 10; S.spin.n = n + 1;
  S.log.push({ d: dstr(), h: new Date().getHours(), day: 'spin', name: it.t, kind: 'surprise', mins: Math.max(1, Math.ceil(it.s / 60)), xp }); save(); addXP(xp); checkBadges(); confetti(100); sfx('win');
  $('#player').innerHTML = `<div class="in mid center"><div class="hero">${mascot(stageOf(lvlOf(S.xp)), 'excited', 150)}</div><h1 class="h-big">¡Reto <em class="fx">superado</em>!</h1><p class="mut">${it.e} ${it.t} · +${xp} XP${n >= 3 ? ' (el bono diario ya se agotó, ¡pero sigue siendo movimiento!)' : ''}</p><button class="btn block" data-a="mClose">Genial</button></div>`;
}
ACT.mClose = () => { M = null; $('#player').classList.add('hide'); render(); };

/* ============ modal de subida de nivel ============ */
function levelUpModal(n) {
  const evo = stageOf(n) > stageOf(n - 1), m = modal(`${mascot(stageOf(n), 'excited', 150)}<div class="eyebrow" style="margin-top:8px">¡Subiste de nivel!</div><h1 class="h-big" style="margin:4px 0">Nivel ${n}<br><em class="fx">${lvlTitle(n)}</em></h1><p class="mut sm" style="margin-bottom:18px">${evo ? '✨ ¡Chispa evolucionó! Mira su nuevo look.' : 'Cada nivel te acerca a tu mejor versión.'}</p><button class="btn block" data-a="closeModal">¡Genial! 🔥</button>`);
  confetti(160); sfx('win');
}
ACT.closeModal = (d, el) => { el.closest('.modal').remove(); render(); };

/* ============ recordatorios ============ */
function slotsFor(k) {
  const r = S.rem[k]; if (!r || !r.on) return []; const dow = todayDow();
  if (k === 'workout') return S.plan.some(d => d.dow === dow) ? [r.time] : [];
  if (k === 'sleep') return [r.time];
  if (k === 'weigh') return dow === r.dow ? [r.time] : [];
  const out = [], [h, m] = r.from.split(':').map(Number), [h2, m2] = r.to.split(':').map(Number);
  for (let c = h * 60 + m; c <= h2 * 60 + m2; c += r.every * 60) out.push(`${pad(Math.floor(c / 60))}:${pad(c % 60)}`);
  return out;
}
const REMMSG = {
  workout: ['¡Hora de tu misión! Chispa te espera 🔥', 'Solo 5 minutos cuentan. ¿Empezamos?', 'Tu yo del futuro te lo va a agradecer 💪'],
  water: ['💧 Un vasito de agua y seguimos', 'Hidrátate: tu cuerpo lo nota'], move: ['🚶 Levántate y muévete 2 minutos', 'Estira las piernas, ¡te toca!'],
  sleep: ['🌙 Hora de bajar el ritmo. Dormir también es entrenar'], weigh: ['⚖️ Día de pesaje: solo datos, sin drama']
};
async function notify(title, body, tag) {
  toast(`<b>${title}</b><br><span class="sm">${body}</span>`);
  if (notifState() !== 'granted') return;
  try { const reg = await navigator.serviceWorker?.getRegistration(); if (reg) return reg.showNotification(title, { body, tag, icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [80, 40, 80] }); new Notification(title, { body, tag }); } catch (e) { try { new Notification(title, { body }); } catch (e2) { } }
}
function checkReminders(catchup) {
  if (!S) return; const now = new Date(), nm = now.getHours() * 60 + now.getMinutes(), t = dstr();
  Object.keys(S.fired).forEach(k => { if (!k.startsWith(t)) delete S.fired[k]; });
  for (const k of Object.keys(S.rem)) {
    if (k === 'workout' && doneToday()) continue; if (k === 'water' && (S.water[t] || 0) >= S.p.waterGoal) continue;
    for (const slot of slotsFor(k)) {
      const [h, m] = slot.split(':').map(Number), diff = nm - (h * 60 + m), key = `${t}|${k}|${slot}`;
      if (S.fired[key]) continue;
      if (diff >= 0 && diff <= (catchup ? (k === 'workout' || k === 'weigh' ? 150 : 0) : 3)) {
        S.fired[key] = 1; save(); const [e, ti] = REMNAMES[k];
        notify(`${e} ${ti}`, sample(REMMSG[k])); break;
      }
    }
  }
}
let remIv = null;
function initReminders() { clearInterval(remIv); setTimeout(() => checkReminders(true), 1500); remIv = setInterval(() => checkReminders(false), 30000); }

/* ============ el compa que anda suelto por la pantalla ============ */
const BD = { x: 30, dir: 1, st: 'walk', pose: '', target: 200, until: 0, run: false, want: null, quipAt: 0, idleAt: Date.now(), on: false, taps: 0, bubOff: 0, t: 0 };
const J_ALL = ['Mi dieta: 90% memes, 10% proteína 🍗', 'Dicen que no hay piernas débiles, solo días de pierna pendientes 🦵', 'Hago cardio huyendo de mis responsabilidades 🏃', 'Las hormigas cargan decenas de veces su peso. Yo cargo mi ego 🐜', 'Pssst… el sofá te está hablando. ¡No le hagas caso! 🛋️', 'Hoy sí, mañana también… pero primero hoy 😎', 'Mi superpoder: pedirte 10 sentadillas más 😈', '¿Eso es una rutina o una siesta con ganas? 😴', 'Si me ves caminar así es que estoy calentando. O perdido 🧭', '¿Sabías que reír cuenta como abdominales? …no, mentira. Pero ríete igual 😂', 'Estoy al 3% de carga de bíceps… cargando 🔋'];
const J_S1 = ['Estoy flaquito, pero mi ego pesa 80 kilos 😤', 'Mis brazos son dos fideos con aspiraciones 🍜', 'Un día me verás levantando el sofá. Un día…'];
const J_S4 = ['¿Sentiste eso? Fue mi bíceps saludándote 💪', 'Ya no entro por las puertas de lado 😎', 'Mis abdominales tienen más gente que mi agenda 🍫'];
const J_TAP = ['¡Ay! Eso fue mi costilla 😂', '¡No me hagas cosquillas! 🤣', 'Cuidado, soy frágil… todavía 🥲', '¿Otra vez? Cobro por toque 💸', '¡Mira, un mortal hacia atrás! Ta-dá 🤸', 'Eso fue un toque o un saludo? Igual te quiero 🫶'];
const TAB_Q = { home: '¡Casa dulce casa! 🏠', plan: 'Aquí editas la rutina. Quita lo que odies 😈', retos: '¡A girar la ruleta! 🎡', progreso: 'La báscula miente… ¡un poquito! ⚖️', yo: 'Aquí ajustas todo. Menos mi sentido del humor 😎' };
function bJoke() {
  const st = stageOf(levelInfo(S.xp).n), p = [...J_ALL]; if (st === 1) p.push(...J_S1, ...J_S1); if (st >= 4) p.push(...J_S4, ...J_S4);
  if (!doneToday() && todayDay()) p.push('Psst… tu misión de hoy sigue esperando 👀', 'Entrena hoy y mañana te cuento un chiste peor 🤡', '¿Y el entreno de hoy? No me hagas bailar otra vez 🕺');
  if (doneToday()) p.push('¡Hoy ya cumpliste! Yo vengo a presumir por ti 🏆');
  if (moodNow() === 'sleepy') p.push('Casi me duermo esperándote 😴', '¡Volviste! Yo ya estaba hablando solo 🗣️');
  if ((S.water[dstr()] || 0) < 3 && new Date().getHours() >= 12) p.push('Oye… ¿y ese vaso de agua? 💧');
  return sample(p);
}
function bPose(pose) {
  if (!S) return; BD.pose = pose;
  const li = levelInfo(S.xp), m = pose === 'droop' ? 'sleepy' : (['flex', 'cheer', 'jump'].includes(pose) ? 'excited' : 'happy');
  const bi = $('#bi'); if (!bi) return; bi.innerHTML = mascot(stageOf(li.n), m, 104, pose); bi.classList.toggle('walk', pose === 'walk');
}
function bSay(t, ms = 4300) {
  const b = $('#bb'); if (!b) return; b.textContent = t; b.classList.remove('hide'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  BD.quipAt = Date.now(); clearTimeout(BD.bt); BD.bt = setTimeout(() => b.classList.add('hide'), ms);
}
const bRange = () => Math.max(0, innerWidth - 104);
function bGo(x, run = false) { BD.target = clamp(x, 0, bRange()); BD.run = run; BD.st = 'walk'; if (BD.pose !== 'walk') bPose('walk'); }
function bFx(cls, ms) { const w = $('#bw'); if (!w) return; w.classList.remove('flip', 'trip'); void w.offsetWidth; w.classList.add(cls); setTimeout(() => w.classList.remove(cls), ms); }
function bArrive(now) {
  BD.st = 'pose'; const pose = BD.want || sample(POSES.happy); bPose(pose);
  BD.until = now + 2800 + Math.random() * 2600;
  if (BD.want && BD.wantQ) bSay(BD.wantQ); else if (now - BD.quipAt > 9000 && Math.random() < .55) bSay(bJoke());
  BD.want = BD.wantQ = null;
}
function bNext(now) {
  const idle = now - BD.idleAt > 50000, r = Math.random();
  if (idle && r < .6) { BD.st = 'pose'; bPose('droop'); BD.until = now + 9000 + Math.random() * 5000; bSay('Zzz… zzz… 💤', 3000); BD.slept = true; return; }
  if (BD.slept) { BD.slept = false; bSay('¡No dormía! Estaba… meditando 🧘'); BD.st = 'pose'; bPose('cheer'); BD.until = now + 3000; return; }
  if (r < .55) { BD.want = null; let x; do { x = Math.random() * bRange(); } while (Math.abs(x - BD.x) < 110 && bRange() > 260); bGo(x, Math.random() < .15); }
  else if (r < .8) { BD.st = 'pose'; bPose(sample(POSES.happy)); BD.until = now + 2500 + Math.random() * 2500; if (now - BD.quipAt > 9000 && Math.random() < .5) bSay(bJoke()); }
  else if (r < .9) { BD.st = 'pose'; bFx('trip', 2200); BD.until = now + 2600; bSay('¡Estoy bien! Lo hice a propósito 😅'); }
  else { BD.st = 'pose'; bPose('jump'); BD.until = now + 2600; if (now - BD.quipAt > 9000) bSay(bJoke()); }
}
function bLoop(t) {
  requestAnimationFrame(bLoop); const dt = Math.min(.05, (t - BD.t) / 1000 || 0); BD.t = t;
  const el = $('#buddy'); if (!el) return;
  const vis = S && !UI.ob && ['#player', '#editor', '#ob'].every(s => $(s).classList.contains('hide'));
  el.classList.toggle('hide', !vis); if (!vis || document.hidden) return;
  const now = Date.now();
  if (BD.st === 'walk') { const dx = BD.target - BD.x; if (Math.abs(dx) < 4) bArrive(now); else { BD.dir = dx > 0 ? 1 : -1; BD.x += BD.dir * Math.min(Math.abs(dx), (BD.run ? 150 : 52) * dt); } }
  else if (now > BD.until) bNext(now);
  BD.x = clamp(BD.x, 0, bRange());
  el.style.transform = `translateX(${BD.x.toFixed(1)}px)`; $('#bi').style.transform = `scaleX(${BD.dir})`;
  const bb = $('#bb'); if (!bb.classList.contains('hide')) { const c = BD.x + 52, off = clamp(c, 100, innerWidth - 100) - c; bb.style.transform = `translateX(calc(-50% + ${off}px))`; }
}
ACT.buddyTap = () => {
  BD.taps++; BD.idleAt = Date.now(); BD.slept = false; BD.st = 'pose'; BD.until = Date.now() + 2400; bPose(sample(['cheer', 'flex', 'jump']));
  bFx('flip', 850); bSay(BD.taps % 7 === 0 ? `¡${BD.taps} toques! ¿Eres mi fan número uno? 🥹` : sample(J_TAP)); sfx('tick');
};
function buddyTab(t) {
  if (!BD.on) return; const b = $(`nav [data-t=${t}]`); if (!b) return; const r = b.getBoundingClientRect();
  BD.want = 'wave'; BD.wantQ = TAB_Q[t]; bGo(r.left + r.width / 2 - 52, true);
}
function buddyCheer() { if (!BD.on) return; BD.st = 'react'; BD.until = Date.now() + 3200; bPose(sample(['jump', 'cheer', 'flex'])); bSay(sample(['¡SIIIII! 🎉', '¡Esoooo! ¡Eres una máquina! 🔥', '¡Mira esos puntos! 🤩'])); }
function buddyRefresh() { if (BD.on && BD.pose) bPose(BD.pose); }
function buddyInit() {
  if (BD.on || !S) return; BD.on = true;
  const d = document.createElement('div'); d.id = 'buddy'; d.innerHTML = '<div class="bb hide" id="bb"></div><div class="bw" id="bw"><div class="bi" id="bi" data-a="buddyTap"></div></div>'; document.body.appendChild(d);
  BD.x = innerWidth * .25; bPose('wave'); BD.st = 'pose'; BD.until = Date.now() + 1500;
  setTimeout(() => bSay(`¡Ey ${S.p.name}! Yo me encargo de que no te aburras 😎`), 800);
  requestAnimationFrame(bLoop);
}
document.addEventListener('pointerdown', () => { BD.idleAt = Date.now(); });
document.addEventListener('click', e => {
  if (!BD.on || e.target.closest('[data-a],button,input,select,textarea,label,a,nav,.sheet,.scrim,.modal,.full,#buddy')) return;
  BD.want = null; BD.slept = false; bGo(e.clientX - 52, true); if (Date.now() - BD.quipAt > 6000) bSay(sample(['¡Voy volando! 💨', '¡Ya llegué! ¿Me extrañaste? 😏', '¡Allá voy, jefe! 🫡']));
});

/* ============ arranque ============ */
document.addEventListener('click', e => { const el = e.target.closest('[data-a]'); if (!el) return; const f = ACT[el.dataset.a]; if (f) { e.preventDefault(); f(el.dataset, el, e); } });
document.addEventListener('change', e => { const el = e.target.closest('[data-c]'); if (el && CHG[el.dataset.c]) CHG[el.dataset.c](el.dataset, el, e); });
document.addEventListener('input', e => { const el = e.target.closest('[data-i]'); if (el && INP[el.dataset.i]) INP[el.dataset.i](el, e); });
function boot() {
  load(); closeSheet();
  ['#player', '#editor'].forEach(s => $(s).classList.add('hide'));
  if (!S) { startOB(false); if (typeof cloudStart === 'function') cloudStart(); return; }
  UI.ob = false; $('#ob').classList.add('hide'); $('#app').classList.remove('hide'); render(); initReminders(); buddyInit(); if (typeof cloudStart === 'function') cloudStart();
}
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => { });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && !UI.ob) { checkReminders(true); if (!P && !M) render(); } });
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
