// Chispa · avisos push con la app cerrada.
// Pégalo en Supabase → Edge Functions → chispa-push (con "Verify JWT" DESACTIVADO).
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });

const NAMES: Record<string, string> = { workout: "🏋️ Hora de entrenar", water: "💧 Beber agua", move: "🚶 Pausa activa", sleep: "🌙 Hora de dormir", weigh: "⚖️ Pesarme" };
const MSG: Record<string, string[]> = {
  workout: ["¡Hora de tu misión! Chispa te espera 🔥", "Solo 5 minutos cuentan. ¿Empezamos?", "Tu yo del futuro te lo va a agradecer 💪"],
  water: ["💧 Un vasito de agua y seguimos", "Hidrátate: tu cuerpo lo nota"],
  move: ["🚶 Levántate y muévete 2 minutos", "Estira las piernas, ¡te toca!"],
  sleep: ["🌙 Hora de bajar el ritmo. Dormir también es entrenar"],
  weigh: ["⚖️ Día de pesaje: solo datos, sin drama"],
};
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];
const pad = (n: number) => String(n).padStart(2, "0");

async function vapid() {
  const r1 = await sb.from("chispa_vapid").select("pub,priv").eq("id", 1).maybeSingle();
  if (r1.error) throw new Error("Falta ejecutar supabase/push.sql (tabla chispa_vapid): " + r1.error.message);
  if (r1.data) return r1.data;
  const k = webpush.generateVAPIDKeys();
  const ins = await sb.from("chispa_vapid").upsert({ id: 1, pub: k.publicKey, priv: k.privateKey }, { onConflict: "id", ignoreDuplicates: true });
  if (ins.error) throw new Error("No pude guardar las llaves: " + ins.error.message);
  const r2 = await sb.from("chispa_vapid").select("pub,priv").eq("id", 1).single();
  if (r2.error) throw new Error(r2.error.message);
  return r2.data;
}

// hora local del usuario
function localNow(tz: string, now = new Date()) {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23" });
  const p: Record<string, string> = {}; f.formatToParts(now).forEach((x) => (p[x.type] = x.value));
  const dow = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday);
  return { date: `${p.year}-${p.month}-${p.day}`, nm: +p.hour * 60 + +p.minute, dow };
}
function slotsFor(k: string, r: any, dow: number, planDows: number[]) {
  if (!r || !r.on) return [];
  if (k === "workout") return planDows.includes(dow) ? [r.time] : [];
  if (k === "sleep") return [r.time];
  if (k === "weigh") return dow === r.dow ? [r.time] : [];
  const out: string[] = [], [h, m] = r.from.split(":").map(Number), [h2, m2] = r.to.split(":").map(Number);
  for (let c = h * 60 + m; c <= h2 * 60 + m2; c += r.every * 60) out.push(`${pad(Math.floor(c / 60))}:${pad(c % 60)}`);
  return out;
}
// devuelve los avisos que toca enviar ahora
function due(row: any, st: any, now = new Date()) {
  const { date, nm, dow } = localNow(row.tz || "UTC", now), sent = row.sent || {}, out: { k: string; key: string }[] = [];
  const log = (st && st.log) || [];
  const doneToday = log.some((l: any) => l.d === date && ["workout", "minimal", "run"].includes(l.kind));
  const water = (st && st.water && st.water[date]) || 0, goal = (st && st.p && st.p.waterGoal) || 8;
  for (const k of Object.keys(row.rem || {})) {
    if (k === "workout" && doneToday) continue;
    if (k === "water" && water >= goal) continue;
    for (const slot of slotsFor(k, row.rem[k], dow, row.plan_dows || [])) {
      const [h, m] = slot.split(":").map(Number), diff = nm - (h * 60 + m), key = `${date}|${k}|${slot}`;
      if (sent[key]) continue;
      if (diff >= 0 && diff <= 2) { out.push({ k, key }); break; }
    }
  }
  return { out, date };
}

async function send(sub: any, payload: unknown, v: { pub: string; priv: string }) {
  webpush.setVapidDetails("mailto:chispa@example.com", v.pub, v.priv);
  return webpush.sendNotification(sub, JSON.stringify(payload), { TTL: 3600, urgency: "high" });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  try {
    const body = await req.json().catch(() => ({}));
    if (body.action === "vapid") return json({ pub: (await vapid()).pub });

    if (body.action === "test") { // el usuario se manda un aviso de prueba
      const token = (req.headers.get("x-user-token") || "").replace("Bearer ", "");
      const { data: u } = await sb.auth.getUser(token);
      if (!u?.user) return json({ error: "no auth" }, 401);
      const { data: row } = await sb.from("chispa_push").select("sub").eq("user_id", u.user.id).maybeSingle();
      if (!row) return json({ error: "sin suscripción" }, 404);
      await send(row.sub, { title: "✅ ¡Funciona!", body: "Los avisos de Chispa llegan aunque la app esté cerrada.", tag: "test" }, await vapid());
      return json({ ok: true });
    }

    if (body.action === "tick") {
      const v = await vapid(), { data: rows } = await sb.from("chispa_push").select("*");
      let n = 0;
      for (const row of rows || []) {
        const { data: s } = await sb.from("chispa_state").select("data").eq("user_id", row.user_id).maybeSingle();
        const { out, date } = due(row, s?.data);
        if (!out.length) continue;
        const sent: Record<string, number> = {};
        for (const k of Object.keys(row.sent || {})) if (k.startsWith(date)) sent[k] = 1;
        for (const d of out) {
          sent[d.key] = 1;
          try { await send(row.sub, { title: NAMES[d.k], body: pick(MSG[d.k]), tag: "chispa-" + d.k }, v); n++; }
          catch (e: any) { if (e.statusCode === 404 || e.statusCode === 410) { await sb.from("chispa_push").delete().eq("user_id", row.user_id); break; } console.error("push", e.statusCode, e.body); }
        }
        await sb.from("chispa_push").update({ sent }).eq("user_id", row.user_id);
      }
      return json({ ok: true, sent: n });
    }
    return json({ error: "acción desconocida" }, 400);
  } catch (e) { console.error(e); return json({ error: String(e) }, 500); }
});
