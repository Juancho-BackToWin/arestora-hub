// hub-odoo · Cifras de Odoo para la portada del Arestora Hub (panel «odoo» de hub_paneles).
// Solo lectura. Usuario de Odoo: «App Control Dirección» (rol de solo lectura), con su clave de API
// guardada como secreto ODOO_KEY. Empresas: Arestora Consultores (1) y Arestora Formación (2).
// Seller (4) y Gestión e Inversiones (6) quedan fuera a propósito.
// Lo llama pg_cron (cabecera x-cron) dos veces al día, o un administrador del Hub con su sesión.
// Publica solo agregados: importes y recuentos, nunca nombres de clientes ni de personas.
// Criterios de María José (15/12/2026):
//  - Facturas: solo emitidas (state = posted; fuera borradores y canceladas).
//  - Control de pagos (vencido por cobrar): solo facturas con fecha de 2025 en adelante.
//  - Oportunidades: solo las creadas de 2026 en adelante.
//  - Cambios del 15/12/2026 (16:15):
//      · Oportunidades abiertas: todas las que no están ganadas ni perdidas, sin importar la fecha
//        (se mantiene además la cifra de nuevas del mes).
//      · Presupuestos abiertos: los que esperan el OK del cliente (borrador y enviados), sin importar la fecha (cambio del 15/12 tarde, Juancho).
//      · Presupuestos aceptados: los que pasaron a pedido (confirmados) en el mes en curso, aparte.
//  - Presupuestos y oportunidades se cuentan por separado (un presupuesto puede no tener oportunidad
//    y una oportunidad puede tener varios presupuestos): no se suman ni se cruzan.
import { createClient } from "jsr:@supabase/supabase-js@2";

const ODOO = "https://odoo.grupoarestora.com";
const DB = Deno.env.get("ODOO_DB") || "prod";
const LOGIN = Deno.env.get("ODOO_LOGIN") || "app.control@grupoarestora.com";
const EMPRESAS = [1, 2];
const ORIGEN = "Odoo · lectura automática (7:15 y 14:15)";
const PAGOS_DESDE = "2025-01-01";
const OPORTUNIDADES_DESDE = "2026-01-01";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-cron", "Access-Control-Allow-Methods": "POST, OPTIONS" };
const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { ...cors, "Content-Type": "application/json" } });

async function rpc(service: string, method: string, args: unknown[]) {
  const r = await fetch(ODOO + "/jsonrpc", { method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", method: "call", params: { service, method, args }, id: Date.now() }) });
  const j = await r.json();
  if (j.error) throw new Error("ODOO: " + (j.error.data?.message || j.error.message));
  return j.result;
}

function madrid(d = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(d).map(x => [x.type, x.value]));
  return { y: Number(p.year), m: Number(p.month), d: Number(p.day) };
}
const iso = (y: number, m: number, d = 1) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
const mesSig = (y: number, m: number) => m === 12 ? [y + 1, 1] : [y, m + 1];
const mesAnt = (y: number, m: number) => m === 1 ? [y - 1, 12] : [y, m - 1];
const MESES = ["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
const maxFecha = (a: string, b: string) => a > b ? a : b;

async function leerOdoo() {
  const key = Deno.env.get("ODOO_KEY");
  if (!key) throw new Error("FALTA_CLAVE");
  const uid = await rpc("common", "authenticate", [DB, LOGIN, key, {}]);
  if (!uid) throw new Error("CLAVE_RECHAZADA");
  const ctx = { context: { allowed_company_ids: EMPRESAS } };
  const kw = (model: string, method: string, args: unknown[], kwargs: Record<string, unknown> = {}) =>
    rpc("object", "execute_kw", [DB, uid, key, model, method, args, { ...ctx, ...kwargs }]);

  const h = madrid();
  const [ys, ms] = mesSig(h.y, h.m), [ya, ma] = mesAnt(h.y, h.m);
  const desde = iso(h.y, h.m), hasta = iso(ys, ms), desdeAnt = iso(ya, ma), hoy = iso(h.y, h.m, h.d);
  const emp = ["company_id", "in", EMPRESAS];
  const facturas = (a: string, b: string) => kw("account.move", "read_group",
    [[["move_type", "in", ["out_invoice", "out_refund"]], ["state", "=", "posted"], ["invoice_date", ">=", a], ["invoice_date", "<", b], emp], ["amount_untaxed_signed:sum"], ["company_id"]], { lazy: false });
  const hace90 = new Date(Date.now() - 90 * 864e5).toISOString().slice(0, 10);
  const opDesdeMes = maxFecha(desde, OPORTUNIDADES_DESDE), opDesdeAnt = maxFecha(desdeAnt, OPORTUNIDADES_DESDE);

  const opAbiertasDom = [["type", "=", "opportunity"], ["active", "=", true], ["stage_id.is_won", "=", false]];
  const [fMes, fAnt, prop, vencidas, opMes, opMedios, sinAsignar, acept, opAbiertas, opAbMedios] = await Promise.all([
    facturas(desde, hasta), facturas(desdeAnt, desde),
    kw("sale.order", "read_group", [[["state", "in", ["draft", "sent"]], emp], ["amount_untaxed:sum"], []], { lazy: false }),
    kw("account.move", "read_group", [[["move_type", "=", "out_invoice"], ["state", "=", "posted"], ["invoice_date", ">=", PAGOS_DESDE], ["payment_state", "in", ["not_paid", "partial"]], ["invoice_date_due", "<", hoy], emp], ["amount_residual_signed:sum"], []], { lazy: false }),
    kw("crm.lead", "search_count", [[["create_date", ">=", opDesdeMes], ["type", "=", "opportunity"]]]),
    kw("crm.lead", "read_group", [[["create_date", ">=", opDesdeMes]], ["medium_id"], ["medium_id"]], { lazy: false }),
    kw("crm.lead", "search_count", [[["user_id", "=", false], ["active", "=", true], ["create_date", ">=", opDesdeAnt]]]),
    kw("sale.order", "read_group", [[["state", "in", ["sale", "done"]], ["date_order", ">=", desde], ["date_order", "<", hasta], emp], ["amount_untaxed:sum"], []], { lazy: false }),
    kw("crm.lead", "search_count", [opAbiertasDom]),
    kw("crm.lead", "read_group", [opAbiertasDom, ["medium_id"], ["medium_id"]], { lazy: false }),
  ]);
  const suma = (g: any[], c: string) => Math.round(g.reduce((s, x) => s + (Number(x[c]) || 0), 0) * 100) / 100;
  const porEmpresa = (g: any[]) => g.map(x => ({ empresa: x.company_id?.[1] || "—", importe: Math.round((Number(x.amount_untaxed_signed) || 0) * 100) / 100, facturas: x.__count }));
  const porMedio = (g: any[]) => { let web = 0, meta = 0, otros = 0;
    for (const x of g) { const n = String(x.medium_id?.[1] || "");
      if (/Meta/i.test(n)) meta += x.__count; else if (/Web/i.test(n)) web += x.__count; else otros += x.__count; }
    return { web, meta, otros }; };
  const { web, meta, otros } = porMedio(opMedios as any[]);
  return {
    mes: `${MESES[h.m - 1]} ${h.y}`, dia: h.d, dias_mes: new Date(Date.UTC(ys, ms - 1, 0)).getUTCDate(),
    facturado_mes: suma(fMes, "amount_untaxed_signed"), facturado_mes_detalle: porEmpresa(fMes),
    facturado_mes_anterior: suma(fAnt, "amount_untaxed_signed"), mes_anterior: `${MESES[ma - 1]} ${ya}`,
    propuestas_abiertas: { n: (prop as any[])[0]?.__count || 0, importe: suma(prop as any[], "amount_untaxed"), criterio: "borrador_y_enviado" },
    presupuestos_aceptados_mes: { n: (acept as any[])[0]?.__count || 0, importe: suma(acept as any[], "amount_untaxed") },
    oportunidades_abiertas: { total: opAbiertas, ...porMedio(opAbMedios as any[]) },
    vencido_por_cobrar: { n: (vencidas as any[])[0]?.__count || 0, importe: suma(vencidas as any[], "amount_residual_signed"), desde: PAGOS_DESDE },
    oportunidades_mes: { total: opMes, web, meta, otros, desde: OPORTUNIDADES_DESDE },
    sin_asignar: sinAsignar,
  };
}

async function publicar() {
  const { data: obj } = await sb.from("hub_interno").select("valor").eq("clave", "objetivo_facturacion_mes").maybeSingle();
  const objetivo = obj ? Number(obj.valor) : null;
  let datos: any;
  try {
    datos = await leerOdoo();
    datos.objetivo_mes = objetivo;
    datos.esperan_ok = [];
    if (datos.sin_asignar > 0) datos.esperan_ok.push({ que: `${datos.sin_asignar} ${datos.sin_asignar === 1 ? "oportunidad" : "oportunidades"} de Odoo sin comercial asignado` });
    datos.estado = "ok";
  } catch (e) {
    const m = (e as Error).message;
    const que = m === "FALTA_CLAVE" ? "Conectar Odoo con el Hub: falta guardar la clave de API de «App Control Dirección» en Supabase (ODOO_KEY)"
      : m === "CLAVE_RECHAZADA" ? "Odoo ha rechazado la clave de API del Hub: hay que generar otra para «App Control Dirección»"
      : "El Hub no ha podido leer Odoo: " + m.slice(0, 160);
    datos = { estado: "error", objetivo_mes: objetivo, esperan_ok: [{ que }] };
  }
  datos.generado = new Date().toISOString();
  const { error } = await sb.rpc("hub_publicar", { p_clave: "odoo", p_datos: datos, p_origen: ORIGEN });
  if (error) throw new Error(error.message);
  return datos.estado;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  try {
    const cron = req.headers.get("x-cron");
    if (cron) {
      const { data } = await sb.from("hub_interno").select("valor").eq("clave", "cron_odoo").maybeSingle();
      if (!data || data.valor !== cron) return json({ error: "no autorizado" }, 401);
      return json({ ok: true, estado: await publicar() });
    }
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user) return json({ error: "Inicia sesión en el Hub." }, 401);
    // Relanzar a mano: solo administración del Hub (hub_usuarios, desde el 16/12/2026; antes, perfiles de Radar).
    const { data: yo } = await sb.from("hub_usuarios").select("activo,rol").eq("id", u.user.id).maybeSingle();
    if (!yo?.activo || yo.rol !== "admin") return json({ error: "Solo administración." }, 403);
    return json({ ok: true, estado: await publicar() });
  } catch (e) {
    return json({ error: (e as Error).message }, 502);
  }
});
