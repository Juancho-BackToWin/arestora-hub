// hub-usuarios · altas y contraseñas de las cuentas del Arestora Hub. Solo administradores del Hub.
// POST {accion:"crear", usuario, nombre, clave, rol}  → crea la cuenta (o añade al Hub una que ya existe en Radar).
// POST {accion:"clave", id, clave}                      → pone una contraseña nueva a una cuenta del Hub.
// POST {accion:"correo", id, correo}                    → cambia el correo (que es también el usuario para entrar);
//                                                         se cambia igual en el perfil de Radar para que no se descuadre.
// La contraseña la escribe el administrador en el panel; aquí no se guarda ni se registra.
// Las cuentas nuevas no tienen acceso a Radar (su perfil de Radar se crea inactivo).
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

const claveValida = (c: unknown) => typeof c === "string" && c.length >= 10 && c.length <= 72;

async function registrar(quien: string, usuario: string, accion: string, detalle: unknown) {
  await sb.from("hub_registro").insert({ quien, usuario, accion, detalle });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(req) });
  if (req.method !== "POST") return json(req, { error: "Método no permitido." }, 405);
  try {
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const { data: u } = await sb.auth.getUser(jwt);
    if (!u?.user) return json(req, { error: "Inicia sesión en el Hub." }, 401);
    const { data: yo } = await sb.from("hub_usuarios").select("nombre,rol,activo").eq("id", u.user.id).maybeSingle();
    if (!yo?.activo || yo.rol !== "admin") return json(req, { error: "Solo los administradores del Hub pueden hacer esto." }, 403);
    const quien = yo.nombre || u.user.email || u.user.id;

    const b = await req.json().catch(() => ({}));

    if (b.accion === "crear") {
      const id = String(b.usuario || "").trim().toLowerCase();
      if (!/^[a-z0-9._-]+(@[a-z0-9.-]+\.[a-z]{2,})?$/.test(id)) return json(req, { error: "Escribe un usuario válido (sin espacios ni tildes) o un correo." }, 400);
      const email = id.includes("@") ? id : id + "@grupoarestora.com";
      const nombre = String(b.nombre || "").trim().slice(0, 80);
      const rol = b.rol === "admin" ? "admin" : "usuario";
      if (!nombre) return json(req, { error: "Falta el nombre." }, 400);

      // ¿Ya existe la cuenta (por ejemplo, de Radar)?
      const { data: lista, error: eL } = await sb.auth.admin.listUsers({ page: 1, perPage: 1000 });
      if (eL) throw eL;
      const existe = lista.users.find((x) => (x.email || "").toLowerCase() === email);
      let uid: string;
      let nueva = false;
      if (existe) {
        uid = existe.id;
        const { data: ya } = await sb.from("hub_usuarios").select("id").eq("id", uid).maybeSingle();
        if (ya) return json(req, { error: "Esa cuenta ya está en el Hub." }, 409);
        if (b.clave) {
          if (!claveValida(b.clave)) return json(req, { error: "La contraseña tiene que tener al menos 10 caracteres." }, 400);
          const { error } = await sb.auth.admin.updateUserById(uid, { password: b.clave });
          if (error) throw error;
        }
      } else {
        if (!claveValida(b.clave)) return json(req, { error: "La contraseña tiene que tener al menos 10 caracteres." }, 400);
        const { data: c, error } = await sb.auth.admin.createUser({ email, password: b.clave, email_confirm: true, user_metadata: { nombre } });
        if (error) throw error;
        uid = c.user!.id;
        nueva = true;
      }
      const { error: eI } = await sb.from("hub_usuarios").insert({ id: uid, nombre, rol, activo: true, creado_por: quien });
      if (eI) throw eI;
      await registrar(quien, email, "alta", { nombre, rol, cuenta_nueva: nueva, contrasena_cambiada: !!(b.clave && !nueva) });
      return json(req, { ok: true, id: uid, email, nueva });
    }

    if (b.accion === "clave") {
      const id = String(b.id || "");
      if (!claveValida(b.clave)) return json(req, { error: "La contraseña tiene que tener al menos 10 caracteres." }, 400);
      const { data: f } = await sb.from("hub_usuarios").select("id").eq("id", id).maybeSingle();
      if (!f) return json(req, { error: "Esa cuenta no está en el Hub." }, 404);
      const { data: au, error } = await sb.auth.admin.updateUserById(id, { password: b.clave });
      if (error) throw error;
      await registrar(quien, au.user?.email || id, "contrasena_nueva", null);
      return json(req, { ok: true });
    }

    if (b.accion === "correo") {
      const id = String(b.id || "");
      let correo = String(b.correo || "").trim().toLowerCase();
      if (correo && !correo.includes("@")) correo += "@grupoarestora.com";
      if (!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(correo)) return json(req, { error: "Escribe un correo válido." }, 400);
      const { data: f } = await sb.from("hub_usuarios").select("id").eq("id", id).maybeSingle();
      if (!f) return json(req, { error: "Esa cuenta no está en el Hub." }, 404);
      const { data: antes } = await sb.auth.admin.getUserById(id);
      const anterior = antes?.user?.email || "";
      if (anterior.toLowerCase() === correo) return json(req, { ok: true, sin_cambios: true });
      const { error } = await sb.auth.admin.updateUserById(id, { email: correo, email_confirm: true });
      if (error) throw error;
      const { error: eP } = await sb.from("perfiles").update({ email: correo }).eq("id", id);
      if (eP) {
        // Si el perfil de Radar no acepta el cambio, se deshace para no dejar las dos cuentas descuadradas.
        await sb.auth.admin.updateUserById(id, { email: anterior, email_confirm: true });
        throw eP;
      }
      await registrar(quien, correo, "cambiar_correo", { antes: anterior, despues: correo });
      return json(req, { ok: true });
    }

    return json(req, { error: "Acción desconocida." }, 400);
  } catch (e) {
    const m = String((e as Error)?.message || e);
    return json(req, { error: /already|registered|exists/i.test(m) ? "Ya existe una cuenta con ese correo." : "No se ha podido: " + m }, 500);
  }
});
