'use strict';
/* ============ Correr afuera: GPS + mapa de tu recorrido ============ */
const RK = 'chispa.run';
let R = null, rWatch = null, rTick = null;
const rFmtT = s => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
const rPace = (sec, km) => { if (km < 0.05) return '--:--'; const p = sec / km; return Math.floor(p / 60) + ':' + String(Math.round(p % 60)).padStart(2, '0'); };
const rKm = m => (m / 1000).toFixed(2);
function rDist(a, b) { const t = Math.PI / 180, dl = (b[0] - a[0]) * t, dn = (b[1] - a[1]) * t, x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * t) * Math.cos(b[0] * t) * Math.sin(dn / 2) ** 2; return 12742000 * Math.asin(Math.sqrt(x)); }
const rEl = () => $('#run');
const rElapsed = () => R.acc + (R.paused || !R.t0 ? 0 : (Date.now() - R.t0) / 1000);
const rSaveTmp = () => { try { ls.setItem(RK, JSON.stringify({ pts: R.pts, dist: R.dist, acc: rElapsed(), at: Date.now(), d: R.d })); } catch (e) { } };

/* ---- mapa: teselas de OpenStreetMap + trazo (si no hay red, queda el trazo sobre fondo oscuro) ---- */
function rMapHTML(pts, W, H, tiles, follow) {
  if (!pts.length) return '';
  let la0 = 90, la1 = -90, lo0 = 180, lo1 = -180;
  pts.forEach(([a, o]) => { la0 = Math.min(la0, a); la1 = Math.max(la1, a); lo0 = Math.min(lo0, o); lo1 = Math.max(lo1, o); });
  const pad = 0.18, dla = Math.max(la1 - la0, 0.0008), dlo = Math.max(lo1 - lo0, 0.0008);
  la0 -= dla * pad; la1 += dla * pad; lo0 -= dlo * pad; lo1 += dlo * pad;
  const mx = o => (o + 180) / 360, my = a => { const s = Math.sin(a * Math.PI / 180); return 0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI); };
  let z = 18; for (; z > 3; z--) { const n = 256 * 2 ** z; if ((mx(lo1) - mx(lo0)) * n <= W && (my(la0) - my(la1)) * n <= H) break; }
  if (follow) z = 17; // en vivo: mapa fijo centrado en ti
  const lp = pts[pts.length - 1], n = 256 * 2 ** z, cx = follow ? mx(lp[1]) * n : (mx(lo0) + mx(lo1)) / 2 * n, cy = follow ? my(lp[0]) * n : (my(la0) + my(la1)) / 2 * n, ox = cx - W / 2, oy = cy - H / 2;
  const P = ([a, o]) => [mx(o) * n - ox, my(a) * n - oy];
  let imgs = '';
  if (tiles) { const x0 = Math.floor(ox / 256), x1 = Math.floor((ox + W) / 256), y0 = Math.floor(oy / 256), y1 = Math.floor((oy + H) / 256), m = 2 ** z;
    for (let x = x0; x <= x1; x++)for (let y = y0; y <= y1; y++) if (y >= 0 && y < m) imgs += `<img alt="" loading="lazy" referrerpolicy="no-referrer" src="https://tile.openstreetmap.org/${z}/${((x % m) + m) % m}/${y}.png" style="left:${Math.round(x * 256 - ox)}px;top:${Math.round(y * 256 - oy)}px" onerror="this.remove()">`; }
  const q = pts.map(P), d = q.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(''), s = q[0], e = q[q.length - 1];
  return `<div class="rmap" style="width:${W}px;height:${H}px"><div class="rtiles">${imgs}</div><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${d}" fill="none" stroke="#000" stroke-opacity=".45" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="var(--a1)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${s[0]}" cy="${s[1]}" r="8" fill="#3ddc97" stroke="#fff" stroke-width="3"/><circle cx="${e[0]}" cy="${e[1]}" r="${follow ? 11 : 8}" fill="#ff4d6d" stroke="#fff" stroke-width="3"/></svg>${tiles ? '<span class="rattr">© OpenStreetMap</span>' : ''}</div>`;
}
function rMini(pts) { // trazo solo, sin mapa, para la lista
  if (pts.length < 2) return ''; let a0 = 90, a1 = -90, o0 = 180, o1 = -180; pts.forEach(([a, o]) => { a0 = Math.min(a0, a); a1 = Math.max(a1, a); o0 = Math.min(o0, o); o1 = Math.max(o1, o); });
  const k = Math.cos((a0 + a1) / 2 * Math.PI / 180), w = Math.max((o1 - o0) * k, 1e-5), h = Math.max(a1 - a0, 1e-5), s = 52 / Math.max(w, h);
  const d = pts.map(([a, o], i) => (i ? 'L' : 'M') + (4 + (o - o0) * k * s).toFixed(1) + ' ' + (4 + (a1 - a) * s).toFixed(1)).join('');
  return `<svg width="60" height="60" viewBox="0 0 60 60"><path d="${d}" fill="none" stroke="var(--a1)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
const rSimplify = pts => { const out = []; let last = null; pts.forEach((p, i) => { if (!last || rDist(last, p) >= 8 || i === pts.length - 1) { out.push([+p[0].toFixed(5), +p[1].toFixed(5)]); last = p; } }); while (out.length > 700) for (let i = out.length - 2; i > 0; i -= 2) out.splice(i, 1); return out; };

/* ---- pantallas ---- */
function rShow(html) { const e = rEl(); e.classList.remove('hide'); e.innerHTML = `<div class="in">${html}</div>`; }
function rReady(tmp) {
  rShow(`<div class="row between"><button class="btn ghost sm" data-a="runClose">✕ Cerrar</button><span class="pill" id="rGps">📡 buscando GPS…</span></div>
  <div class="center" style="margin-top:6px"><div style="font-size:3.4rem">🏃</div><h1 class="h-big">Salir a <em class="fx">correr</em></h1><p class="mut sm" style="margin-top:8px">Mide tu distancia, tu ritmo y dibuja tu recorrido en un mapa. Cuenta como misión y da XP.</p></div>
  ${tmp ? `<div class="card glow stack" style="gap:10px"><b>Quedó una carrera sin terminar</b><div class="sm mut">${rKm(tmp.dist)} km · ${rFmtT(tmp.acc)}</div><div class="row" style="gap:10px"><button class="btn sm grow" data-a="runResume">Continuar</button><button class="btn ghost sm grow" data-a="runDiscard">Descartar</button></div></div>` : ''}
  <div class="tipbox sm">📍 Al empezar, el teléfono te pedirá permiso de ubicación: acepta. <b>Mantén la app abierta y la pantalla encendida</b> mientras corres (la pantalla no se apaga sola). Si bloqueas el teléfono, el GPS se pausa.</div>
  <button class="btn block pulse" data-a="runStart" style="margin-top:auto">▶ Empezar a correr</button>`);
  rProbe();
}
function rProbe() { if (!navigator.geolocation) { const g = $('#rGps'); if (g) g.textContent = '🚫 sin GPS'; return; } navigator.geolocation.getCurrentPosition(p => { const g = $('#rGps'); if (g) g.textContent = p.coords.accuracy < 25 ? '🟢 GPS listo' : '🟡 GPS ±' + Math.round(p.coords.accuracy) + ' m'; }, e => { const g = $('#rGps'); if (g) g.textContent = e.code === 1 ? '🚫 permiso denegado' : '📡 sin señal'; }, { enableHighAccuracy: true, timeout: 15000 }); }
function rRun() {
  rShow(`<div class="row between"><span class="pill" id="rGps2">📡 GPS</span><span class="pill" id="rState">🏃 en marcha</span></div>
  <div class="center" style="margin-top:10px"><div class="eyebrow">Distancia</div><div class="rbig"><span id="rD">0.00</span><small> km</small></div></div>
  <div class="grid2"><div class="stat center"><b id="rT">0:00</b><span>tiempo</span></div><div class="stat center"><b id="rP">--:--</b><span>min / km</span></div></div>
  <div id="rLive" style="display:flex;justify-content:center"></div>
  <div class="row" style="gap:10px;margin-top:auto"><button class="btn ghost grow" data-a="runPause" id="rPb">⏸ Pausa</button><button class="btn danger grow" data-a="runStop">⏹ Terminar</button></div>`);
  rUpd();
}
function rUpd() {
  if (!R || !$('#rD')) return; const s = rElapsed(), km = R.dist / 1000;
  $('#rD').textContent = rKm(R.dist); $('#rT').textContent = rFmtT(s); $('#rP').textContent = rPace(s, km);
  const g = $('#rGps2'), a = R.acc2; if (g) g.textContent = a == null ? '📡 buscando…' : a < 25 ? '🟢 GPS bien' : a < 50 ? '🟡 GPS ±' + Math.round(a) + ' m' : '🔴 GPS débil';
  const L = $('#rLive'); if (L && R.pts.length && R.pts.length !== R.drawn) { R.drawn = R.pts.length; L.innerHTML = rMapHTML(R.pts.slice(-400), Math.min(innerWidth - 40, 520), Math.max(200, Math.min(innerHeight - 430, 380)), true, true); }
}
function rOnPos(p) {
  if (!R || R.paused) return; const c = p.coords; R.acc2 = c.accuracy; const pt = [c.latitude, c.longitude];
  if (c.accuracy > 35) return;
  const l = R.pts[R.pts.length - 1];
  if (l) { const d = rDist(l, pt), dt = Math.max(1, (p.timestamp - R.lastT) / 1000); if (d < 4 || d / dt > 12) return; R.dist += d; }
  R.pts.push(pt); R.lastT = p.timestamp; rSaveTmp();
}
function rBegin(resume) {
  if (!navigator.geolocation) { toast('Este dispositivo no tiene GPS 😕'); return; }
  const tmp = resume ? JSON.parse(ls.getItem(RK) || 'null') : null;
  R = { pts: tmp ? tmp.pts : [], dist: tmp ? tmp.dist : 0, acc: tmp ? tmp.acc : 0, t0: Date.now(), paused: false, lastT: Date.now(), d: dstr(), h: new Date().getHours(), drawn: 0 };
  rWatch = navigator.geolocation.watchPosition(rOnPos, e => { if (e.code === 1) { toast('Necesito permiso de ubicación para medir tu carrera 📍'); rStopWatch(); R = null; rReady(); } }, { enableHighAccuracy: true, maximumAge: 1000, timeout: 20000 });
  clearInterval(rTick); rTick = setInterval(rUpd, 1000); lockOn(); sfx('done'); rRun();
}
function rStopWatch() { if (rWatch != null) navigator.geolocation.clearWatch(rWatch); rWatch = null; clearInterval(rTick); lockOff(); }
ACT.runOpen = () => { let tmp = null; try { tmp = JSON.parse(ls.getItem(RK) || 'null'); if (tmp && (Date.now() - tmp.at > 6 * 3600e3 || tmp.dist < 50)) { ls.removeItem(RK); tmp = null; } } catch (e) { } if (R) rRun(); else rReady(tmp); };
ACT.runClose = () => { if (R) return; rEl().classList.add('hide'); render(); };
ACT.runStart = () => { ls.removeItem(RK); rBegin(false); };
ACT.runResume = () => rBegin(true);
ACT.runDiscard = () => { ls.removeItem(RK); rReady(); };
ACT.runPause = () => { if (!R) return; if (R.paused) { R.paused = false; R.t0 = Date.now(); R.lastT = Date.now(); } else { R.acc += (Date.now() - R.t0) / 1000; R.paused = true; R.t0 = 0; } $('#rPb').textContent = R.paused ? '▶ Seguir' : '⏸ Pausa'; $('#rState').textContent = R.paused ? '⏸ en pausa' : '🏃 en marcha'; rSaveTmp(); };
ACT.runStop = () => {
  if (!R) return; const sec = rElapsed(), km = R.dist / 1000;
  if (R.dist < 100) { sheet(`<h2 class="h-mid">Muy poquito aún</h2><p class="mut sm" style="margin:8px 0 16px">Llevas menos de 100 m, así que no se guardaría. ¿Seguimos?</p><div class="stack" style="gap:10px"><button class="btn block" data-a="closeSheet">Seguir corriendo</button><button class="btn ghost block" data-a="runAbort">Salir sin guardar</button></div>`); return; }
  rStopWatch(); ls.removeItem(RK);
  const mins = Math.max(1, Math.round(sec / 60)), xp = 50 + Math.round(km * 40) + (km >= 5 ? 50 : 0), pts = rSimplify(R.pts);
  S.runs ||= []; const id = Date.now(); S.runs.push({ id, d: R.d, km: +km.toFixed(2), sec: Math.round(sec), pts });
  S.log.push({ d: R.d, h: R.h, day: 'run', name: 'Carrera ' + rKm(R.dist) + ' km', kind: 'run', mins, xp, km: +km.toFixed(2), run: id });
  save(); addXP(xp); checkBadges(); confetti(140); sfx('win'); const done = R; R = null;
  rShow(`<div class="center"><div class="eyebrow">Carrera terminada</div><h1 class="h-big" style="margin-top:4px">¡Qué <em class="fx">crack</em>! 🏅</h1></div>
  <div style="display:flex;justify-content:center">${rMapHTML(pts, Math.min(innerWidth - 40, 520), 260, true)}</div>
  <div class="grid3"><div class="stat center"><b>${km.toFixed(2)}</b><span>km</span></div><div class="stat center"><b>${rFmtT(sec)}</b><span>tiempo</span></div><div class="stat center"><b>${rPace(sec, km)}</b><span>min/km</span></div></div>
  <div class="center"><span class="pill">+${xp} XP · ya cuenta para tu racha 🔥</span></div>
  <button class="btn block" data-a="runClose" style="margin-top:auto">Listo 🔥</button>`);
};
ACT.runAbort = () => { closeSheet(); rStopWatch(); ls.removeItem(RK); R = null; rEl().classList.add('hide'); render(); };
ACT.runView = d => {
  const r = (S.runs || []).find(x => x.id == d.id); if (!r) return;
  rShow(`<div class="row between"><button class="btn ghost sm" data-a="runClose">← Volver</button><span class="pill">${r.d}</span></div>
  <div style="display:flex;justify-content:center">${rMapHTML(r.pts, Math.min(innerWidth - 40, 520), 300, true)}</div>
  <div class="grid3"><div class="stat center"><b>${r.km.toFixed(2)}</b><span>km</span></div><div class="stat center"><b>${rFmtT(r.sec)}</b><span>tiempo</span></div><div class="stat center"><b>${rPace(r.sec, r.km)}</b><span>min/km</span></div></div>
  <button class="btn danger sm" data-a="runDel" data-id="${r.id}" style="margin-top:auto">Borrar esta carrera</button>`);
};
ACT.runDel = d => { S.runs = S.runs.filter(x => x.id != d.id); S.log = S.log.filter(l => l.run != d.id); save(); rEl().classList.add('hide'); render(); toast('Carrera borrada'); };

/* ---- tarjetas ---- */
function runCardHome() { const t = (S.runs || []).reduce((a, r) => a + r.km, 0); return `<button class="card row" data-a="runOpen" style="gap:14px;text-align:left;width:100%;align-items:center"><span style="font-size:2rem">🏃</span><div class="grow"><b>Salir a correr</b><div class="xs mut">${t ? t.toFixed(1) + ' km en total · ' : ''}GPS + mapa de tu recorrido</div></div><span class="pill">▶</span></button>`; }
function runCardProg() {
  const rs = (S.runs || []).slice().reverse(), tk = rs.reduce((a, r) => a + r.km, 0), ts = rs.reduce((a, r) => a + r.sec, 0);
  return `<div class="sec"><h2>🏃 Carreras</h2><button class="btn ghost sm" data-a="runOpen">+ Correr</button></div>
  ${rs.length ? `<div class="grid3"><div class="stat center"><b>${tk.toFixed(1)}</b><span>km totales</span></div><div class="stat center"><b>${rs.length}</b><span>carreras</span></div><div class="stat center"><b>${rPace(ts, tk)}</b><span>min/km prom.</span></div></div>
  <div class="card stack" style="gap:6px">${rs.slice(0, 8).map(r => `<button class="row" data-a="runView" data-id="${r.id}" style="gap:12px;text-align:left;padding:6px 0;width:100%;align-items:center">${rMini(r.pts)}<div class="grow"><b>${r.km.toFixed(2)} km</b><div class="xs mut">${r.d} · ${rFmtT(r.sec)} · ${rPace(r.sec, r.km)} /km</div></div><span class="mut">›</span></button>`).join('')}</div>` : `<div class="card"><p class="sm mut">Aún no has salido a correr. Cuando lo hagas, aquí verás tu mapa y tus kilómetros.</p></div>`}`;
}
