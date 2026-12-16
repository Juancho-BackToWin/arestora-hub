// hub-entrar-movil · abrir el Hub en otro dispositivo sin escribir la contraseña (16/12/2026).
// POST {} con la sesión de un dispositivo donde ya se ha entrado → devuelve un acceso de un solo uso
// para ESA MISMA cuenta: un enlace (para el QR) y un código de 6 cifras (para escribirlo a mano).
// No envía correos, no cambia la contraseña y no guarda nada del acceso: lo genera Supabase y caduca
// solo (un uso, y el plazo de caducidad de los códigos del proyecto). Solo cuentas activas del Hub.
import { createClient } from "jsr:@supabase/supabase-js@2";

const ORIGENES = ["https://arestora-hub.vercel.app"];
const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

function cors(req: Request) {
  const o = req.headers.get("origin") || "";
  const ok = ORIGENES.includes(o) || /^https:\/\/arestora-hub-[a-z0-9-]+\.vercel\.app$/.test(o) || /^http:\/\/localhost(:\d+)?$/.test(o);
  return {
    "Access-Control-Allow-Origin": ok ? o : ORIGENES[0],
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Vary": "Origin",
  };
}
const json = (req: Request, body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(req), "Content-Type": "application/json", "Cache-Control": "no-store" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Método no permitido." }, 405);
  try {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user?.email) return json(req, { error: "Inicia sesión en el Hub." }, 401);
    const { data: yo } = await sb.from("hub_usuarios").select("nombre,activo").eq("id", u.user.id).maybeSingle();
    if (!yo?.activo) return json(req, { error: "Tu cuenta no está dada de alta en el Hub." }, 403);

    const { data, error } = await sb.auth.admin.generateLink({ type: "magiclink", email: u.user.email });
    if (error) throw error;
    const p = data.properties;
    await sb.from("hub_registro").insert({ quien: yo.nombre || u.user.email, usuario: u.user.email, accion: "acceso_otro_dispositivo", detalle: {} });
    return json(req, { ok: true, email: u.user.email, token_hash: p.hashed_token, codigo: p.email_otp });
  } catch (e) {
    return json(req, { error: "No se pudo preparar el acceso. Inténtalo en un momento." , detalle: String((e as Error)?.message || e) }, 500);
  }
});
