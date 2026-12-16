// hub-campanas · Control en directo de las campañas de Meta desde el Arestora Hub.
// - GET  (cuenta del Hub con permiso «Manejar campañas» de Publicidad): lista las campañas, gasto de hoy y horarios.
// - POST {accion:"activar"|"pausar", id}            → enciende o para la campaña.
// - POST {accion:"presupuesto", id, euros}           → cambia el presupuesto diario.
// - POST {accion:"horario"} con cabecera x-cron       → aplica los horarios (lo llama pg_cron cada 15 min).
// Solo actúa sobre la cuenta publicitaria de Grupo Arestora. Cada cambio queda en hub_meta_cambios.
import { createClient } from "jsr:@supabase/supabase-js@2";

const CUENTA = "464019085981445";
const GRAPH = "https://graph.facebook.com/v23.0";
const MIN_EUR = 1, MAX_EUR = 100;
const ORIGENES = ["https://arestora-hub.vercel.app"];

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  const ok = ORIGENES.includes(o) || /^https:\/\/arestora-hub-[a-z0-9-]+\.vercel\.app$/.test(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return {
    "Access-Control-Allow-Origin": ok ? o : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-cron",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Vary": "Origin",
  };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

function token() {
  const t = Deno.env.get("META_ADS_TOKEN");
  if (!t) throw new Error("FALTA_TOKEN");
  return t;
}
async function meta(path: string, init?: RequestInit & { params?: Record<string, string> }) {
  const u = new URL(GRAPH + path);
  for (const [k, v] of Object.entries(init?.params || {})) u.searchParams.set(k, v);
  const r = await fetch(u, { method: init?.method || "GET", headers: { Authorization: "Bearer " + token(), ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) }, body: init?.body });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error("META: " + (j.error?.error_user_msg || j.error?.message || r.status));
  return j;
}
async function campana(id: string) {
  const c = await meta("/" + id, { params: { fields: "id,name,account_id,status,effective_status,daily_budget,lifetime_budget,stop_time" } });
  if (String(c.account_id) !== CUENTA) throw new Error("Esa campaña no es de la cuenta de Grupo Arestora.");
  return c;
}
async function registrar(quien: string, c: any, accion: string, antes: unknown, despues: unknown, resultado: string) {
  await sb.from("hub_meta_cambios").insert({ quien, campana_id: c?.id, campana: c?.name, accion, antes, despues, resultado });
}

// Hora de Madrid sin librerías.
function madrid(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", weekday: "short", hourCycle: "h23" })
    .formatToParts(d).map(x => [x.type, x.value]));
  const dias: Record<string, number> = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
  return { fecha: `${p.year}-${p.month}-${p.day}`, hora: Number(p.hour), dia: dias[p.weekday as string] };
}
function tocaEncendida(h: any, m = madrid()) {
  if (h.desde && m.fecha < h.desde) return false;
  if (h.hasta && m.fecha > h.hasta) return false;
  return (h.dias || []).includes(m.dia) && m.hora >= h.hora_inicio && m.hora < h.hora_fin;
}

async function aplicarHorarios() {
  const { data: hs } = await sb.from("hub_meta_horarios").select("*").eq("activo", true);
  const hechos: string[] = [];
  for (const h of hs || []) {
    const deseado = tocaEncendida(h) ? "ACTIVE" : "PAUSED";
    // Solo se actúa al cambiar de tramo: si lo tocas a mano dentro del tramo, se respeta hasta el siguiente cambio.
    if (h.ultimo_aplicado === deseado) continue;
    try {
      const c = await campana(h.campana_id);
      if (c.status !== deseado) {
        await meta("/" + c.id, { method: "POST", body: new URLSearchParams({ status: deseado }).toString() });
        await registrar("Horario del Hub", c, deseado === "ACTIVE" ? "activar" : "pausar", { status: c.status }, { status: deseado }, "ok");
        hechos.push(`${c.name}: ${deseado}`);
      }
      await sb.from("hub_meta_horarios").update({ ultimo_aplicado: deseado, actualizado: new Date().toISOString() }).eq("campana_id", h.campana_id);
    } catch (e) {
      await registrar("Horario del Hub", { id: h.campana_id, name: h.nombre }, "horario", null, { deseado }, "error: " + (e as Error).message);
    }
  }
  return hechos;
}

async function listar() {
  const [cs, ins, hs, cambios] = await Promise.all([
    meta(`/act_${CUENTA}/campaigns`, { params: { fields: "id,name,status,effective_status,daily_budget,lifetime_budget,budget_remaining,start_time,stop_time,objective,updated_time", limit: "100", effective_status: JSON.stringify(["ACTIVE", "PAUSED", "IN_PROCESS", "WITH_ISSUES", "CAMPAIGN_PAUSED", "ADSET_PAUSED", "PENDING_REVIEW", "DISAPPROVED", "PREAPPROVED", "PENDING_BILLING_INFO"]) } }),
    meta(`/act_${CUENTA}/insights`, { params: { level: "campaign", date_preset: "today", fields: "campaign_id,spend,actions", limit: "100" } }).catch(() => ({ data: [] })),
    sb.from("hub_meta_horarios").select("*"),
    sb.from("hub_meta_cambios").select("cuando,quien,campana,accion,despues,resultado").order("cuando", { ascending: false }).limit(15),
  ]);
  const hoy: Record<string, any> = {};
  for (const r of ins.data || []) {
    const leads = (r.actions || []).filter((a: any) => /lead/.test(a.action_type)).reduce((s: number, a: any) => Math.max(s, Number(a.value) || 0), 0);
    hoy[r.campaign_id] = { gasto: Number(r.spend) || 0, leads };
  }
  const horarios: Record<string, any> = {};
  for (const h of hs.data || []) horarios[h.campana_id] = h;
  const campanas = (cs.data || []).map((c: any) => ({
    id: c.id, nombre: c.name, estado: c.status, estado_real: c.effective_status,
    presupuesto_dia: c.daily_budget ? Number(c.daily_budget) / 100 : null,
    presupuesto_total: c.lifetime_budget ? Number(c.lifetime_budget) / 100 : null,
    fin: c.stop_time || null, actualizada: c.updated_time,
    hoy: hoy[c.id] || { gasto: 0, leads: 0 },
    horario: horarios[c.id] || null,
  }));
  return { cuenta: CUENTA, hora: new Date().toISOString(), campanas, cambios: cambios.data || [] };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  try {
    // 1) Reloj de pg_cron.
    const cron = req.headers.get("x-cron");
    if (cron) {
      const { data } = await sb.from("hub_interno").select("valor").eq("clave", "cron_campanas").maybeSingle();
      if (!data || data.valor !== cron) return json(req, { error: "no autorizado" }, 401);
      return json(req, { ok: true, hechos: await aplicarHorarios() });
    }
    // 2) Persona con sesión del Hub: administración o permiso «Manejar campañas» de Publicidad.
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user) return json(req, { error: "Inicia sesión en el Hub." }, 401);
    const { data: puede } = await sb.rpc("hub_puede_de", { p_uid: u.user.id, p_app: "publicidad", p_seccion: "campanas" });
    if (puede !== true) return json(req, { error: "Tu cuenta no tiene permiso para manejar las campañas." }, 403);
    const quien = u.user.email || u.user.id;

    if (req.method === "GET") return json(req, await listar());

    const b = await req.json().catch(() => ({}));
    const c = await campana(String(b.id || ""));
    if (b.accion === "activar" || b.accion === "pausar") {
      const nuevo = b.accion === "activar" ? "ACTIVE" : "PAUSED";
      await meta("/" + c.id, { method: "POST", body: new URLSearchParams({ status: nuevo }).toString() });
      await registrar(quien, c, b.accion, { status: c.status }, { status: nuevo }, "ok");
    } else if (b.accion === "presupuesto") {
      const euros = Math.round(Number(String(b.euros).replace(",", ".")) * 100) / 100;
      if (!(euros >= MIN_EUR && euros <= MAX_EUR)) return json(req, { error: `El presupuesto diario tiene que estar entre ${MIN_EUR} y ${MAX_EUR} €.` }, 400);
      if (!c.daily_budget) return json(req, { error: "Esta campaña no tiene presupuesto diario a nivel de campaña; cámbialo en Ads Manager." }, 400);
      await meta("/" + c.id, { method: "POST", body: new URLSearchParams({ daily_budget: String(Math.round(euros * 100)) }).toString() });
      await registrar(quien, c, "presupuesto", { euros: Number(c.daily_budget) / 100 }, { euros }, "ok");
    } else {
      return json(req, { error: "Acción desconocida." }, 400);
    }
    return json(req, await listar());
  } catch (e) {
    const m = (e as Error).message;
    if (m === "FALTA_TOKEN") return json(req, { error: "Falta conectar Meta: el token de acceso aún no está guardado.", falta_token: true }, 503);
    return json(req, { error: m }, 502);
  }
});
