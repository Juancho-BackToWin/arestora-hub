// ci-subida · cuentas del Hub con permiso de «videos» en Comunicación interna.
// POST {nombre}  → URL firmada para subir un archivo al bucket privado ci-videos (vídeo, subtítulos o documento PDF adjunto).
// Devuelve {ruta, url, token}; el panel sube el archivo con PUT a esa URL.
import { CORS, json, servicio, puede } from "./_ci_comun.ts";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  if (!(await puede(req, "videos"))) return json({ error: "sin_permiso" }, 403);
  const b = await req.json().catch(() => ({}));
  const limpio = String(b.nombre || "archivo").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9.\-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80) || "archivo";
  if (!/\.(mp4|webm|mov|vtt|pdf|jpg|jpeg|png|webp)$/.test(limpio)) return json({ error: "tipo_no_permitido" }, 400);
  const ruta = `${new Date().toISOString().slice(0, 7)}/${crypto.randomUUID().slice(0, 8)}-${limpio}`;
  const { data, error } = await servicio().storage.from("ci-videos").createSignedUploadUrl(ruta);
  if (error) return json({ error: "no_se_pudo", detalle: error.message }, 500);
  return json({ ruta, url: data.signedUrl, token: data.token });
});
