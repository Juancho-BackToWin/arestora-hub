// ci-ver · visor público de vídeos internos por enlace personal (sin contraseña).
// GET ?t=TOKEN  → datos del vídeo y URL firmada (3 h); registra la apertura.
// POST {t, s, fin} → guarda hasta dónde ha visto (segundos) y si lo terminó.
// No devuelve nunca datos de otras personas ni del resto de envíos.
import { CORS, json, servicio } from "./_ci_comun.ts";

const TOKEN_OK = /^[a-f0-9]{48}$/;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const sb = servicio();
  try {
    if (req.method === "GET") {
      const t = new URL(req.url).searchParams.get("t") || "";
      if (!TOKEN_OK.test(t)) return json({ error: "enlace_no_valido" }, 404);
      const { data: e } = await sb.from("ci_envios")
        .select("id, caduca_at, aperturas, abierto_at, visto_s, completado_at, persona:ci_personas(nombre), video:ci_videos(titulo, descripcion, archivo, subtitulos, adjunto, adjunto_nombre, duracion_s, coleccion:ci_colecciones(nombre))")
        .eq("token", t).maybeSingle();
      if (!e) return json({ error: "enlace_no_valido" }, 404);
      if (new Date(e.caduca_at) < new Date()) return json({ error: "enlace_caducado" }, 410);
      const v: any = e.video;
      if (!v?.archivo) return json({ error: "video_no_disponible" }, 404);
      const firmar = async (ruta: string | null) => {
        if (!ruta) return null;
        const { data } = await sb.storage.from("ci-videos").createSignedUrl(ruta, 3 * 3600);
        return data?.signedUrl || null;
      };
      const [url, vtt, pdf] = await Promise.all([firmar(v.archivo), firmar(v.subtitulos), firmar(v.adjunto)]);
      const ahora = new Date().toISOString();
      await sb.from("ci_envios").update({ aperturas: (e.aperturas || 0) + 1, abierto_at: e.abierto_at || ahora, ultimo_at: ahora }).eq("id", e.id);
      const nombre = String((e.persona as any)?.nombre || "").split(" ")[0];
      return json({ nombre, titulo: v.titulo, descripcion: v.descripcion, coleccion: v.coleccion?.nombre || null,
        duracion_s: v.duracion_s, url, vtt, visto_s: e.visto_s, completado: !!e.completado_at,
        adjunto: pdf, adjunto_nombre: pdf ? (v.adjunto_nombre || "Documento.pdf") : null });
    }
    if (req.method === "POST") {
      const b = await req.json().catch(() => ({}));
      const t = String(b.t || "");
      if (!TOKEN_OK.test(t)) return json({ error: "enlace_no_valido" }, 404);
      const s = Math.max(0, Math.min(36000, Math.round(Number(b.s) || 0)));
      const { data: e } = await sb.from("ci_envios").select("id, visto_s, completado_at, caduca_at, video:ci_videos(duracion_s)").eq("token", t).maybeSingle();
      if (!e || new Date(e.caduca_at) < new Date()) return json({ ok: false }, 404);
      const dur = Number((e.video as any)?.duracion_s) || 0;
      const fin = !!b.fin || (dur > 0 && s >= dur * 0.9);
      const cambio: Record<string, unknown> = { visto_s: Math.max(e.visto_s || 0, s), ultimo_at: new Date().toISOString() };
      if (fin && !e.completado_at) cambio.completado_at = new Date().toISOString();
      await sb.from("ci_envios").update(cambio).eq("id", e.id);
      return json({ ok: true });
    }
    return json({ error: "metodo" }, 405);
  } catch (_err) {
    return json({ error: "interno" }, 500);
  }
});
