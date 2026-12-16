// Utilidades comunes de Comunicación interna (Arestora Hub). Se copian dentro de cada función al desplegar.
import { createClient, SupabaseClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

export const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-ci-clave",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

export function json(datos: unknown, estado = 200) {
  return new Response(JSON.stringify(datos), { status: estado, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });
}

export function servicio(): SupabaseClient {
  return createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
}

// ¿La cuenta que llama tiene en el Hub permiso para esa parte de Comunicación interna?
// Usa el JWT del usuario y hub_puede() (administradores del Hub: siempre sí).
export async function puede(req: Request, seccion: string): Promise<boolean> {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return false;
  const cli = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    auth: { persistSession: false }, global: { headers: { Authorization: auth } },
  });
  const { data, error } = await cli.rpc("hub_puede", { p_app: "comunicacion-interna", p_seccion: seccion });
  return !error && data === true;
}
