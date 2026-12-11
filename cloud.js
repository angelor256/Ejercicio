'use strict';
/* ============ Nube (Supabase: Auth + una fila por usuario) ============ */
const CK = 'chispa.cloud';
let CL = null, cTimer = null, cBusy = false;
const cCfg = () => (typeof CLOUD !== 'undefined' && CLOUD.url && CLOUD.key) ? CLOUD : null;
const cOn = () => !!(cCfg() && CL && CL.s);
function cLoad() { try { CL = JSON.parse(ls.getItem(CK)); } catch (e) { CL = null; } }
function cSave() { try { ls.setItem(CK, JSON.stringify(CL)); } catch (e) { } }
cLoad();

async function cFetch(path, { method = 'GET', body, auth = true, headers = {} } = {}) {
  const c = cCfg(), go = () => fetch(c.url.replace(/\/$/, '') + path, {
    method, body: body ? JSON.stringify(body) : undefined,
    headers: { apikey: c.key, 'Content-Type': 'application/json', Authorization: 'Bearer ' + (auth && CL && CL.s ? CL.s.access_token : c.key), ...headers }
  });
  let r = await go();
  if (r.status === 401 && auth && CL && CL.s && await cRefresh()) r = await go();
  return r;
}
function cSession(j) { CL = { ...(CL || {}), s: { access_token: j.access_token, refresh_token: j.refresh_token, uid: j.user.id, email: j.user.email } }; cSave(); }
async function cRefresh() {
  try {
    const r = await fetch(cCfg().url.replace(/\/$/, '') + '/auth/v1/token?grant_type=refresh_token', { method: 'POST', headers: { apikey: cCfg().key, 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: CL.s.refresh_token }) });
    if (!r.ok) return false; cSession(await r.json()); return true;
  } catch (e) { return false; }
}
const cErr = (m = '') => /invalid login/i.test(m) ? 'Correo o contraseña incorrectos' : /already registered|already been registered/i.test(m) ? 'Ese correo ya tiene cuenta: usa “Entrar”' : /password/i.test(m) ? 'La contraseña debe tener al menos 6 caracteres' : /email.*confirm/i.test(m) ? 'Confirma tu correo (revisa tu bandeja) y luego entra' : m || 'No se pudo conectar';
async function cAuth(mode, email, pw) {
  const r = await cFetch(mode === 'signup' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password', { method: 'POST', auth: false, body: { email, password: pw } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(cErr(j.msg || j.error_description || j.message || j.error));
  if (!j.access_token) throw new Error('Te enviamos un correo para confirmar la cuenta. Confírmalo y luego toca “Entrar”.');
  cSession(j);
}
async function cPull() {
  const r = await cFetch(`/rest/v1/chispa_state?select=data,updated_at&user_id=eq.${CL.s.uid}`);
  if (!r.ok) throw new Error('No pude leer tus datos (¿ejecutaste el SQL de supabase/schema.sql?)');
  return (await r.json())[0] || null;
}
async function cPush() {
  if (!cOn() || !S || cBusy) return; cBusy = true;
  try {
    const r = await cFetch('/rest/v1/chispa_state?on_conflict=user_id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { user_id: CL.s.uid, data: S, updated_at: new Date().toISOString() } });
    if (!r.ok) throw new Error('push ' + r.status);
    CL.last = Date.now(); CL.dirty = false; CL.err = false;
  } catch (e) { CL.dirty = true; CL.err = true; }
  cBusy = false; cSave();
}
function cloudQueue() { if (!cOn()) return; CL.dirty = true; clearTimeout(cTimer); cTimer = setTimeout(async () => { await cPush(); if (UI.tab === 'yo' && !UI.ob) render(); }, 2500); }
function cAdopt(remote) {
  S = remote.data; migrate(); try { ls.setItem(KEY, JSON.stringify(S)); } catch (e) { }
  CL.last = Date.now(); CL.dirty = false; cSave(); boot(); toast('☁️ Datos cargados desde tu cuenta');
}
async function cloudStart() {
  if (!cOn()) return;
  try {
    const rem = await cPull();
    if (!rem) { if (S) await cPush(); return; }
    const ru = rem.data._u || 0, lu = S ? (S._u || 0) : -1;
    if (ru > lu) cAdopt(rem); else if (lu > ru) await cPush(); else { CL.last = Date.now(); cSave(); }
    if (UI.tab === 'yo' && !UI.ob) render();
  } catch (e) { CL.err = true; cSave(); }
}
async function cAfterLogin() {
  try {
    const rem = await cPull(), hasLocal = S && S.log && S.log.length > 0;
    if (!rem) { toast('☁️ Cuenta conectada'); if (S) await cPush(); else toast('Crea tu rutina y se guardará en tu cuenta'); render(); return; }
    if (!S || !hasLocal) return cAdopt(rem);
    sheet(`<h2 class="h-mid">Encontré datos en tu cuenta</h2><p class="mut sm" style="margin:8px 0 16px">Tienes progreso en este dispositivo <b>y</b> en la nube. ¿Cuál quieres conservar?</p><div class="stack" style="gap:10px"><button class="btn block" id="cUseCloud">☁️ Usar los de mi cuenta (${rem.data.log ? rem.data.log.length : 0} entrenos)</button><button class="btn ghost block" id="cUseLocal">📱 Usar los de este dispositivo (${S.log.length} entrenos)</button></div>`);
    $('#cUseCloud').onclick = () => { closeSheet(); cAdopt(rem); };
    $('#cUseLocal').onclick = async () => { closeSheet(); S._u = Date.now(); save(); await cPush(); toast('☁️ Sincronizado'); render(); };
  } catch (e) { toast('⚠️ ' + e.message); render(); }
}
async function cloudWipe() { if (!cOn()) return; try { await cFetch(`/rest/v1/chispa_state?user_id=eq.${CL.s.uid}`, { method: 'DELETE' }); } catch (e) { } }

/* ---- UI ---- */
const cAgo = t => { const m = Math.round((Date.now() - t) / 60000); return m < 1 ? 'hace un momento' : m < 60 ? `hace ${m} min` : m < 1440 ? `hace ${Math.round(m / 60)} h` : `hace ${Math.round(m / 1440)} d`; };
function cloudCard() {
  if (!cCfg()) return `<div class="sec"><h2>☁️ Nube</h2></div><div class="card"><p class="sm">Guarda tu progreso en una cuenta para usarlo en cualquier dispositivo y nunca perderlo.</p><div class="tipbox sm" style="margin-top:12px">Falta conectarla a tu base de datos: crea un proyecto gratis en <b>supabase.com</b>, ejecuta <code>supabase/schema.sql</code> y pega la URL y la clave <b>anon</b> en <code>cloud-config.js</code>. (Pasos completos en el README).</div></div>`;
  if (!cOn()) return `<div class="sec"><h2>☁️ Nube</h2></div><div class="card stack" style="gap:12px"><p class="sm">Crea tu cuenta y tu progreso se guarda solo, en cualquier dispositivo.</p><button class="btn block" data-a="cOpen">Entrar / crear cuenta</button></div>`;
  return `<div class="sec"><h2>☁️ Nube</h2></div><div class="card stack" style="gap:12px"><div class="row between"><div class="sm"><b>✅ Conectado</b><div class="xs mut">${esc(CL.s.email)}</div></div><span class="pill">${CL.err ? '⚠️ sin conexión' : CL.dirty ? '⏳ guardando…' : CL.last ? cAgo(CL.last) : '—'}</span></div>
    <div class="grid2"><button class="btn ghost sm" data-a="cSync">🔄 Sincronizar</button><button class="btn ghost sm" data-a="cOut">Salir</button></div></div>`;
}
ACT.cOpen = () => sheet(`<h2 class="h-mid" style="margin-bottom:4px">Tu cuenta</h2><p class="mut sm" style="margin-bottom:14px">Con ella tu progreso viaja contigo.</p><div class="stack" style="gap:12px"><div class="field"><label>CORREO</label><input class="inp" id="cEmail" type="email" autocomplete="email" placeholder="tu@correo.com"></div><div class="field"><label>CONTRASEÑA (mín. 6)</label><input class="inp" id="cPw" type="password" autocomplete="current-password"></div><p class="xs" id="cMsg" style="color:#ffb3bd;min-height:1.2em"></p><button class="btn block" data-a="cDo" data-m="login">Entrar</button><button class="btn ghost block" data-a="cDo" data-m="signup">Crear cuenta nueva</button></div>`);
ACT.cDo = async (d, el) => {
  const email = $('#cEmail').value.trim(), pw = $('#cPw').value, msg = $('#cMsg');
  if (!/^\S+@\S+\.\S+$/.test(email)) return msg.textContent = 'Escribe un correo válido';
  if (pw.length < 6) return msg.textContent = 'La contraseña debe tener al menos 6 caracteres';
  el.disabled = true; msg.style.color = 'var(--mut)'; msg.textContent = 'Conectando…';
  try { await cAuth(d.m, email, pw); closeSheet(); await cAfterLogin(); }
  catch (e) { el.disabled = false; msg.style.color = '#ffb3bd'; msg.textContent = e.message === 'Failed to fetch' ? 'Sin conexión o URL de Supabase incorrecta' : e.message; }
};
ACT.cSync = async () => { toast('🔄 Sincronizando…'); await cloudStart(); await cPush(); render(); toast(CL.err ? '⚠️ No se pudo sincronizar' : '☁️ Todo al día'); };
ACT.cOut = () => { CL = null; cSave(); toast('Sesión cerrada (tus datos siguen en este dispositivo)'); render(); };
window.addEventListener('online', () => { if (cOn() && CL.dirty) cPush(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && cOn()) { if (CL.dirty) cPush(); else cloudStart(); } });
