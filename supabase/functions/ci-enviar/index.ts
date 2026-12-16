// ci-enviar · cuentas del Hub con permiso de «envios» en Comunicación interna.
// POST {video_id, persona_ids: [], mensaje?, asunto?, con_adjunto?}  → crea un envío por persona y manda el correo con su enlace personal.
// POST {reenviar: envio_id}                            → vuelve a mandar un envío ya creado (mismo enlace).
// POST {probar_smtp: true}                             → solo comprueba la conexión al servidor de correo propio.
// Si el vídeo tiene documento PDF (ci_videos.adjunto) va adjunto al correo salvo con_adjunto:false.
// Correo: por el servidor propio de Grupo Arestora si existen los secretos SMTP_HOST, SMTP_USER y SMTP_PASS
// (SMTP_PORT opcional, 465 por defecto; Supabase no deja salir por 25 ni 587). Si no, por Resend (RESEND_API_KEY).
// Remitente en hub_interno.ci_remitente (debe ser el buzón de SMTP_USER cuando se envía por SMTP).
import nodemailer from "npm:nodemailer@6.9.16";
import { CORS, json, servicio, puede } from "./_ci_comun.ts";

const VISOR = "https://arestora-hub.vercel.app/ver.html?t=";

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}
function fechaLarga(iso: string) {
  return new Date(iso).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Madrid" });
}
function minutos(s: number | null) {
  if (!s) return "";
  const m = Math.round(s / 60);
  return m < 1 ? "menos de 1 min" : `${m} min`;
}

function correo(nombre: string, titulo: string, coleccion: string | null, dur: number | null, mensaje: string | null, enlace: string, caduca: string, pdf: string | null) {
  const pila = esc(nombre.split(" ")[0] || nombre);
  const msg = mensaje ? `<p style="margin:0 0 18px;font-size:16px;line-height:1.55;color:#0E192F">${esc(mensaje).replace(/\n/g, "<br>")}</p>` : "";
  const meta = [coleccion, minutos(dur)].filter(Boolean).map((x) => esc(String(x))).join(" · ");
  const html = `<!doctype html><html lang="es"><body style="margin:0;background:#EAEEF5;font-family:Poppins,Segoe UI,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EAEEF5;padding:28px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:16px;overflow:hidden">
<tr><td style="background:#0E192F;padding:26px 28px 24px">
<p style="margin:0 0 10px;font-size:11px;letter-spacing:.3em;text-transform:uppercase;color:#8FB8EC">Grupo Arestora · Comunicación interna</p>
<p style="margin:0;font-size:24px;line-height:1.2;font-weight:700;color:#FFFFFF">${esc(titulo)}</p>
${meta ? `<p style="margin:8px 0 0;font-size:13px;color:#8FB8EC">${meta}</p>` : ""}
</td></tr>
<tr><td style="padding:26px 28px 8px">
<p style="margin:0 0 14px;font-size:16px;color:#0E192F">Hola, ${pila}:</p>
${msg}
<p style="margin:0 0 22px;font-size:16px;line-height:1.55;color:#0E192F">Te hemos preparado este vídeo. Puedes verlo cuando quieras desde el ordenador o el móvil.${pdf ? ` Te adjuntamos también el documento <b>${esc(pdf)}</b> para trabajar con él; lo tienes además en la página del vídeo.` : ""}</p>
<p style="margin:0 0 26px"><a href="${enlace}" style="display:inline-block;background:#254D9D;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:16px;padding:14px 26px;border-radius:999px">Ver el vídeo</a></p>
<p style="margin:0 0 6px;font-size:13px;line-height:1.5;color:#5B6478">El enlace es personal: no lo reenvíes. Funciona hasta el ${fechaLarga(caduca)}.</p>
<p style="margin:0 0 22px;font-size:13px;line-height:1.5;color:#5B6478;word-break:break-all">Si el botón no funciona, copia esta dirección: ${enlace}</p>
</td></tr>
<tr><td style="padding:18px 28px 24px;border-top:1px solid #DCE2EF">
<p style="margin:0;font-size:14px;font-weight:600;color:#0E192F">Si no mejoras, empeoras.</p>
<p style="margin:4px 0 0;font-size:12px;color:#5B6478">Grupo Arestora · grupoarestora.com</p>
</td></tr></table></td></tr></table></body></html>`;
  const texto = `Hola, ${nombre.split(" ")[0]}:\n\n${mensaje ? mensaje + "\n\n" : ""}Te hemos preparado este vídeo: ${titulo}.${pdf ? ` Te adjuntamos el documento ${pdf}.` : ""}\n\nVer el vídeo: ${enlace}\n\nEl enlace es personal: no lo reenvíes. Funciona hasta el ${fechaLarga(caduca)}.\n\nGrupo Arestora`;
  return { html, texto };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "metodo" }, 405);
  if (!(await puede(req, "envios"))) return json({ error: "sin_permiso" }, 403);
  const sb = servicio();
  const b = await req.json().catch(() => ({}));
  const clave = Deno.env.get("RESEND_API_KEY") || "";
  const smtpHost = Deno.env.get("SMTP_HOST") || "", smtpUser = Deno.env.get("SMTP_USER") || "", smtpPass = Deno.env.get("SMTP_PASS") || "";
  const smtpPort = Number(Deno.env.get("SMTP_PORT") || 465);
  const smtp = smtpHost && smtpUser && smtpPass
    ? nodemailer.createTransport({ host: smtpHost, port: smtpPort, secure: smtpPort === 465, auth: { user: smtpUser, pass: smtpPass } })
    : null;
  // POST {probar_smtp: true} → comprueba servidor, puerto y contraseña sin enviar ningún correo.
  if (b.probar_smtp) {
    if (!smtp) return json({ ok: false, error: "faltan_secretos_smtp" });
    try { await smtp.verify(); return json({ ok: true, host: smtpHost, puerto: smtpPort, usuario: smtpUser }); }
    catch (err) { return json({ ok: false, error: String((err as any)?.message || err).slice(0, 300), codigo: (err as any)?.code || null }); }
  }
  const { data: rem } = await sb.from("hub_interno").select("valor").eq("clave", "ci_remitente").maybeSingle();
  const remitente = rem?.valor || "Grupo Arestora <direccion@grupoarestora.com>";

  // Envíos que hay que mandar
  let ids: string[] = [];
  if (b.reenviar) {
    ids = [String(b.reenviar)];
  } else {
    const personas: string[] = Array.isArray(b.persona_ids) ? b.persona_ids.map(String) : [];
    if (!b.video_id || personas.length === 0) return json({ error: "faltan_datos" }, 400);
    if (personas.length > 200) return json({ error: "demasiadas_personas" }, 400);
    const filas = personas.map((p) => ({ video_id: String(b.video_id), persona_id: p, mensaje: b.mensaje ? String(b.mensaje).slice(0, 2000) : null }));
    const { data, error } = await sb.from("ci_envios").insert(filas).select("id");
    if (error) return json({ error: "no_se_pudo_crear", detalle: error.message }, 500);
    ids = (data || []).map((x: any) => x.id);
  }

  const { data: envios } = await sb.from("ci_envios")
    .select("id, token, mensaje, caduca_at, persona:ci_personas(nombre, correo), video:ci_videos(titulo, duracion_s, adjunto, adjunto_nombre, coleccion:ci_colecciones(nombre))")
    .in("id", ids);

  // Documento adjunto (uno por vídeo; se descarga una sola vez)
  const conAdjunto = b.con_adjunto !== false;
  const adjuntos = new Map<string, { filename: string; content: string } | null>();
  const adjuntoDe = async (v: any) => {
    if (!conAdjunto || !v?.adjunto) return null;
    if (adjuntos.has(v.adjunto)) return adjuntos.get(v.adjunto)!;
    let a: { filename: string; content: string } | null = null;
    const { data } = await sb.storage.from("ci-videos").download(v.adjunto);
    if (data) {
      const bytes = new Uint8Array(await data.arrayBuffer());
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      a = { filename: v.adjunto_nombre || "Documento.pdf", content: btoa(bin) };
    }
    adjuntos.set(v.adjunto, a);
    return a;
  };

  const resultado: { id: string; nombre: string; estado: string; error?: string }[] = [];
  for (const e of envios || []) {
    const p: any = e.persona, v: any = e.video;
    const marcar = async (estado: string, error: string | null) => {
      await sb.from("ci_envios").update({ estado, error, enviado_at: estado === "enviado" ? new Date().toISOString() : null }).eq("id", e.id);
      resultado.push({ id: e.id, nombre: p?.nombre || "", estado, ...(error ? { error } : {}) });
    };
    if (!p?.correo) { await marcar("error", "Esta persona no tiene correo"); continue; }
    if (!clave && !smtp) { await marcar("pendiente", "Falta conectar el correo (clave de Resend)"); continue; }
    const enlace = VISOR + e.token;
    const adj = await adjuntoDe(v);
    if (conAdjunto && v?.adjunto && !adj) { await marcar("error", "No se ha podido leer el documento adjunto"); continue; }
    const c = correo(p.nombre, v.titulo, v.coleccion?.nombre || null, v.duracion_s, e.mensaje, enlace, e.caduca_at, adj?.filename || null);
    const asunto = b.asunto ? String(b.asunto).slice(0, 150) : `Vídeo: ${v.titulo}`;
    try {
      if (smtp) {
        try {
          await smtp.sendMail({ from: remitente, to: p.correo, subject: asunto, html: c.html, text: c.texto,
            attachments: adj ? [{ filename: adj.filename, content: adj.content, encoding: "base64", contentType: "application/pdf" }] : [] });
          await marcar("enviado", null);
          continue;
        } catch (errSmtp) {
          // Si el servidor propio falla, sale por Resend para no perder el envío.
          if (!clave) throw errSmtp;
        }
      }
      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${clave}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: remitente, to: [p.correo], subject: asunto, html: c.html, text: c.texto, ...(adj ? { attachments: [adj] } : {}) }),
      });
      if (r.ok) await marcar("enviado", null);
      else await marcar("error", `Resend ${r.status}: ${(await r.text()).slice(0, 200)}`);
    } catch (err) {
      await marcar("error", String(err).slice(0, 200));
    }
  }
  return json({ ok: true, correo_conectado: !!(clave || smtp), via: smtp ? "smtp" : "resend", resultado });
});
