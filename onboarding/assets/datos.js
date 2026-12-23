/* Capa de datos del Onboarding Arestora.
   Con Supabase configurado (config.js) usa la base de datos y el almacenamiento privado.
   Sin configuración arranca en MODO PRUEBA: guarda todo en este navegador, con dos
   usuarios de ejemplo. Solo sirve para revisar el diseño; no protege nada. */
(function () {
  const CFG = window.ONB_CONFIG || {};
  const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const PRUEBA = !CFG.supabaseUrl || !CFG.supabaseAnonKey;

  /* ---------- MODO PRUEBA ---------- */
  const LS = "onb_prueba_v1";
  function leerLS() {
    try { const d = JSON.parse(localStorage.getItem(LS)); if (d) return d; } catch (e) {}
    const d = {
      usuarios: {
        "nuevo": { id: "u1", clave: "prueba", nombre: "Persona Nueva", usuario: "nuevo", rol: "persona", itinerarios: ["comun", "seleccion"], alta: new Date().toISOString(), activo: true },
        "responsable": { id: "u0", clave: "prueba", nombre: "Responsable de Prueba", usuario: "responsable", rol: "admin", itinerarios: ["comun"], alta: new Date().toISOString(), activo: true },
        "red": { id: "u2", clave: "prueba", nombre: "Delegada de Prueba", usuario: "red", rol: "persona", tipo: "delegado", itinerarios: ["red"], alta: new Date().toISOString(), activo: true },
        "consultor": { id: "u3", clave: "prueba", nombre: "Consultora de Prueba", usuario: "consultor", rol: "persona", tipo: "consultor", itinerarios: ["red"], alta: new Date().toISOString(), activo: true }
      },
      sesion: null, progreso: {}, fichas: []
    };
    localStorage.setItem(LS, JSON.stringify(d)); return d;
  }
  function guardarLS(d) { localStorage.setItem(LS, JSON.stringify(d)); }
  function progresoVacio() { return { vistas: {}, autoeval: {}, intentos: [], conversaciones: [], autovaloracion: null }; }

  const prueba = {
    modo: "prueba",
    async iniciar() {},
    async perfil() {
      const d = leerLS(); if (!d.sesion) return null;
      const u = Object.values(d.usuarios).find(x => x.id === d.sesion); if (!u) return null;
      const { clave, ...p } = u; return p;
    },
    async entrar(usuario, clave) {
      const d = leerLS(); const u = d.usuarios[String(usuario).trim().toLowerCase().split("@")[0]];
      if (!u || u.clave !== clave) throw new Error("Usuario o contraseña incorrectos");
      if (!u.activo) throw new Error("Este acceso está desactivado");
      d.sesion = u.id; guardarLS(d);
    },
    async salir() { const d = leerLS(); d.sesion = null; guardarLS(d); },
    async progreso(id) {
      const d = leerLS(); const uid = id || d.sesion;
      return d.progreso[uid] || progresoVacio();
    },
    async guardarVista(capsula, porcentaje, completada) {
      const d = leerLS(); const p = d.progreso[d.sesion] = d.progreso[d.sesion] || progresoVacio();
      const v = p.vistas[capsula] || { porcentaje: 0, completada: false, repetir: false };
      v.porcentaje = Math.max(v.porcentaje, porcentaje);
      if (completada) { v.completada = true; v.repetir = false; }
      v.actualizado = new Date().toISOString(); p.vistas[capsula] = v; guardarLS(d);
    },
    async guardarAutoeval(capsula, aciertos, total, respuestas) {
      const d = leerLS(); const p = d.progreso[d.sesion] = d.progreso[d.sesion] || progresoVacio();
      p.autoeval[capsula] = { aciertos, total, respuestas, fecha: new Date().toISOString() }; guardarLS(d);
    },
    async guardarIntento(nota, aprobado, falladas, itinerario, detalle) {
      const d = leerLS(); const p = d.progreso[d.sesion] = d.progreso[d.sesion] || progresoVacio();
      p.intentos.push({ nota, aprobado, falladas, itinerario, detalle: detalle || null, fecha: new Date().toISOString() });
      if (!aprobado) falladas.forEach(c => { p.vistas[c] = { porcentaje: 0, completada: false, repetir: true }; });
      guardarLS(d);
    },
    async guardarAutovaloracion(datos) {
      const d = leerLS(); const p = d.progreso[d.sesion] = d.progreso[d.sesion] || progresoVacio();
      p.autovaloracion = { datos, fecha: new Date().toISOString() }; guardarLS(d);
    },
    async registrarConversacion(userId, itinerario) {
      const d = leerLS(); const p = d.progreso[userId] = d.progreso[userId] || progresoVacio();
      (p.conversaciones = p.conversaciones || []).push({ itinerario, fecha: new Date().toISOString() }); guardarLS(d);
    },
    async urlVideo(ruta) { return "assets/prueba/" + ruta.split("/").pop(); },
    async urlDocumento(ruta) { return location.hash; },
    async documentos() {
      const d = leerLS(), yo = Object.values(d.usuarios).find(x => x.id === d.sesion) || {};
      if (!d.documentos) {
        const K = window.CONTENIDO, base = x => ({ id: x.ruta, nombre: x.nombre, ruta: x.ruta, tipo: x.tipo, oculto: false, archivo: true });
        d.documentos = [...K.documentosGenerales.map(x => ({ ...base(x), categoria: x.para ? "PAMEE" : "Conoce Arestora", para: x.para || (x.soloMatriz ? ["matriz"] : ["matriz", "delegado", "consultor"]), capsulas: x.capsulas || [] })),
          ...K.bloques.flatMap(b => b.capsulas).flatMap(c => (c.documentos || []).map(x => ({ ...base(x), categoria: "Selección · Guías", para: ["seleccion"], capsulas: [c.id] })))];
        guardarLS(d);
      }
      const tipo = yo.tipo || "matriz";
      return d.documentos.filter(x => yo.rol === "admin" || (!x.oculto && (x.para.includes(tipo) || (x.para.includes("seleccion") && yo.itinerarios.includes("seleccion")) || (tipo === "matriz" && yo.rol === "responsable"))));
    },
    async guardarDocumento(cambios, archivo) {
      await prueba.documentos(); const d = leerLS();
      const extra = archivo ? { archivo: true, tipo: archivo.name.split(".").pop().toUpperCase() } : {};
      if (cambios.id) d.documentos = d.documentos.map(x => x.id === cambios.id ? { ...x, ...cambios, ...extra } : x);
      else d.documentos.push({ ...cambios, ...extra, ruta: "docs/" + (archivo ? archivo.name : ""), ...cambios, id: "d" + Date.now(), oculto: false });
      guardarLS(d);
    },
    async tramites() {
      const docs = await prueba.documentos(), d = leerLS(), yo = Object.values(d.usuarios).find(x => x.id === d.sesion) || {};
      if (!d.tramites) { d.tramites = [["Protocolo de prevención del acoso", "aceptar", "docs/Protocolo-acoso.pdf", true], ["Uso del correo, los equipos y las contraseñas", "aceptar", null, false], ["Formación en prevención de riesgos laborales", "externo", null, true]].map(([nombre, tipo, documento_id, activo], i) => ({ id: "t" + i, nombre, tipo, documento_id, activo, descripcion: "Texto de ejemplo.", para: ["matriz"] })); d.testados = []; guardarLS(d); }
      return { lista: d.tramites.filter(t => t.activo || yo.rol === "admin").map(t => ({ ...t, documento: docs.find(x => x.id === t.documento_id) || null })), estados: d.testados.filter(e => e.user_id === d.sesion || yo.rol !== "persona") };
    },
    async guardarTramite(t) { const d = leerLS(); if (t.id) d.tramites = d.tramites.map(x => x.id === t.id ? { ...x, ...t } : x); else d.tramites.push({ activo: false, ...t, id: "t" + Date.now() }); guardarLS(d); },
    async borrarTramite(id) { const d = leerLS(); if (d.testados.some(e => e.tramite_id === id)) throw new Error("Ya lo ha hecho alguien: desactívalo en lugar de eliminarlo."); d.tramites = d.tramites.filter(x => x.id !== id); guardarLS(d); },
    async aceptarTramite(id) { const d = leerLS(), t = d.tramites.find(x => x.id === id), doc = d.documentos.find(x => x.id === t.documento_id); d.testados.push({ tramite_id: id, user_id: d.sesion, documento_ruta: doc.ruta, fecha: new Date().toISOString() }); guardarLS(d); },
    async marcarTramite(id, user, hecho) { const d = leerLS(); d.testados = d.testados.filter(e => !(e.tramite_id === id && e.user_id === user)); if (hecho) d.testados.push({ tramite_id: id, user_id: user, fecha: new Date().toISOString() }); guardarLS(d); },
    async borrarDocumento(x) { const d = leerLS(); d.documentos = d.documentos.filter(y => y.id !== x.id); guardarLS(d); },
    async personas() {
      const d = leerLS();
      return Object.values(d.usuarios).map(({ clave, ...u }) => ({ perfil: u, progreso: d.progreso[u.id] || progresoVacio() }));
    },
    async alta(datos) {
      const d = leerLS(); const usuario = datos.usuario.trim().toLowerCase();
      if (d.usuarios[usuario]) throw new Error("Ese usuario ya existe");
      d.usuarios[usuario] = { id: "u" + Date.now(), clave: datos.clave, nombre: datos.nombre, usuario, rol: datos.rol, tipo: datos.tipo || "matriz", itinerarios: datos.itinerarios, alta: new Date().toISOString(), activo: true };
      guardarLS(d);
    },
    async cambiarClave(nueva) {
      const d = leerLS(); const u = Object.values(d.usuarios).find(x => x.id === d.sesion); if (u) { u.clave = nueva; guardarLS(d); }
    },
    async subirDocumento() { throw new Error("En modo prueba no se suben archivos"); },
    async asignarClave(id, clave) {
      if (String(clave || "").length < 8) throw new Error("La contraseña debe tener al menos 8 caracteres");
      const d = leerLS(); const u = Object.values(d.usuarios).find(x => x.id === id); if (!u) throw new Error("No existe esa persona"); u.clave = clave; guardarLS(d);
    },
    async activar(id, activo) {
      const d = leerLS(); const u = Object.values(d.usuarios).find(x => x.id === id); if (u) { u.activo = activo; guardarLS(d); }
    },
    async fichas() {
      const d = leerLS(), yo = Object.values(d.usuarios).find(x => x.id === d.sesion) || {};
      const red = (yo.tipo || "matriz") !== "matriz", admin = yo.rol === "admin";
      return (d.fichas || []).filter(f => admin || (f.publicada && (f.grupo === "matriz" || !red))).sort((a, b) => a.orden - b.orden || a.nombre.localeCompare(b.nombre));
    },
    async guardarFicha(f, foto) {
      const d = leerLS(); d.fichas = d.fichas || [];
      if (foto) f.foto = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(foto); });
      if (f.id) d.fichas = d.fichas.map(x => x.id === f.id ? { ...x, ...f } : x); else d.fichas.push({ ...f, id: "f" + Date.now() });
      guardarLS(d);
    },
    async borrarFicha(f) { const d = leerLS(); d.fichas = (d.fichas || []).filter(x => x.id !== f.id); guardarLS(d); },
    async urlFoto(ruta) { return ruta; },
    async homologacion(id, cambios) {
      const d = leerLS(); const u = Object.values(d.usuarios).find(x => x.id === id); if (!u) throw new Error("No existe esa persona");
      Object.assign(u, cambios); guardarLS(d);
    },
    async cambiarTipoAcceso(id, cambios) {
      await prueba.homologacion(id, cambios); const d = leerLS();
      (d.fichas || []).filter(f => f.user_id === id).forEach(f => { f.grupo = cambios.tipo; }); guardarLS(d);
    },
    async idDeUsuario(usuario) { const d = leerLS(); const u = d.usuarios[String(usuario).trim().toLowerCase()]; return u ? u.id : null; },
    async miFicha() { const d = leerLS(); return (d.fichas || []).find(f => f.user_id === d.sesion) || null; },
    async guardarMiFicha(f, foto) {
      const d = leerLS(); d.fichas = d.fichas || []; const yo = Object.values(d.usuarios).find(x => x.id === d.sesion);
      if (foto) f.foto = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(r.result); r.readAsDataURL(foto); });
      const prev = d.fichas.find(x => x.user_id === d.sesion);
      if (prev && prev.publicada) throw new Error("Tu ficha ya está publicada. Para cambiarla, escribe a Recursos Humanos.");
      const fila = { ...(prev || { id: "f" + Date.now(), orden: 100 }), ...f, user_id: d.sesion, grupo: yo.tipo || "matriz", publicada: false };
      d.fichas = prev ? d.fichas.map(x => x === prev ? fila : x) : [...d.fichas, fila]; guardarLS(d);
    }
  };

  /* ---------- SUPABASE ---------- */
  let cli = null, cargando = null;
  function cargarLib() {
    if (window.supabase && window.supabase.createClient) return Promise.resolve();
    if (cargando) return cargando;
    cargando = new Promise((ok, mal) => {
      const s = document.createElement("script"); s.src = CDN; s.async = true; s.crossOrigin = "anonymous";
      s.onload = () => ok(); s.onerror = () => { cargando = null; mal(new Error("No se pudo cargar el inicio de sesión")); };
      document.head.appendChild(s);
    });
    return cargando;
  }
  async function c() {
    if (cli) return cli; await cargarLib();
    cli = window.supabase.createClient(CFG.supabaseUrl, CFG.supabaseAnonKey, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "onb-auth" } });
    return cli;
  }
  async function uid() { const { data } = await (await c()).auth.getSession(); return data.session ? data.session.user.id : null; }
  function ok(r) { if (r.error) throw r.error; return r.data; }
  function correoDe(usuario) { const u = String(usuario || "").trim().toLowerCase(); return u.includes("@") ? u : u + "@" + (CFG.dominio || "grupoarestora.com"); }

  const nube = {
    modo: "nube",
    async iniciar() { await c(); },
    async perfil() {
      const id = await uid(); if (!id) return null;
      return ok(await (await c()).from("perfiles").select("*").eq("id", id).maybeSingle());
    },
    async entrar(usuario, clave) {
      const r = await (await c()).auth.signInWithPassword({ email: correoDe(usuario), password: clave });
      if (r.error) throw new Error("Usuario o contraseña incorrectos");
      const p = await nube.perfil();
      if (!p || !p.activo) { await nube.salir(); throw new Error("Este acceso no está activo. Habla con tu responsable."); }
    },
    async salir() { try { await (await c()).auth.signOut(); } catch (e) {} },
    async progreso(id) {
      const cl = await c(); const u = id || await uid();
      const [v, a, i, av, cv] = await Promise.all([
        cl.from("vistas").select("*").eq("user_id", u),
        cl.from("autoevaluaciones").select("*").eq("user_id", u),
        cl.from("intentos_test").select("*").eq("user_id", u).order("fecha"),
        cl.from("autovaloraciones").select("*").eq("user_id", u).maybeSingle(),
        cl.from("conversaciones").select("*").eq("user_id", u).order("fecha")
      ]);
      const p = progresoVacio();
      ok(v).forEach(x => p.vistas[x.capsula] = { porcentaje: x.porcentaje, completada: x.completada, repetir: x.repetir, actualizado: x.actualizado });
      ok(a).forEach(x => p.autoeval[x.capsula] = { aciertos: x.aciertos, total: x.total, respuestas: x.respuestas, fecha: x.fecha });
      p.intentos = ok(i).map(x => ({ nota: Number(x.nota), aprobado: x.aprobado, falladas: x.falladas || [], itinerario: x.itinerario, detalle: x.detalle || null, fecha: x.fecha }));
      const avd = ok(av); if (avd) p.autovaloracion = { datos: avd.datos, fecha: avd.fecha };
      p.conversaciones = ok(cv).map(x => ({ itinerario: x.itinerario, fecha: x.fecha }));
      return p;
    },
    async guardarVista(capsula, porcentaje, completada) {
      ok(await (await c()).rpc("registrar_vista", { p_capsula: capsula, p_porcentaje: Math.round(porcentaje), p_completada: !!completada }));
    },
    async guardarAutoeval(capsula, aciertos, total, respuestas) {
      const u = await uid();
      ok(await (await c()).from("autoevaluaciones").upsert({ user_id: u, capsula, aciertos, total, respuestas, fecha: new Date().toISOString() }));
    },
    async guardarIntento(nota, aprobado, falladas, itinerario, detalle) {
      ok(await (await c()).rpc("registrar_intento", { p_nota: nota, p_aprobado: aprobado, p_falladas: falladas, p_itinerario: itinerario, p_detalle: detalle || null }));
    },
    async guardarAutovaloracion(datos) {
      const u = await uid();
      ok(await (await c()).from("autovaloraciones").upsert({ user_id: u, datos, fecha: new Date().toISOString() }));
    },
    async registrarConversacion(userId, itinerario) {
      ok(await (await c()).from("conversaciones").insert({ user_id: userId, itinerario }));
    },
    async urlVideo(ruta) {
      const d = ok(await (await c()).storage.from("onboarding").createSignedUrl(ruta, 60 * 60 * 3));
      return d.signedUrl;
    },
    async urlDocumento(ruta, nombre) {
      const d = ok(await (await c()).storage.from("onboarding").createSignedUrl(ruta, 60 * 30, { download: nombre ? nombre.replace(/[\\/:*?"<>|]+/g, "-") + "." + ruta.split(".").pop() : true }));
      return d.signedUrl;
    },
    async personas() {
      const cl = await c();
      const ps = ok(await cl.from("perfiles").select("*").order("alta", { ascending: false }));
      return Promise.all(ps.map(async p => ({ perfil: p, progreso: await nube.progreso(p.id) })));
    },
    async alta(datos) {
      const r = await (await c()).functions.invoke("alta-persona", { body: { ...datos, correo: correoDe(datos.usuario) } });
      if (r.error) { let m = "No se pudo dar de alta"; try { m = (await r.error.context.json()).error || m; } catch (e) {} throw new Error(m); }
    },
    async cambiarClave(nueva) {
      const r = await (await c()).auth.updateUser({ password: nueva });
      if (r.error) throw new Error(r.error.message.includes("different") ? "La nueva contraseña debe ser distinta" : "No se pudo cambiar la contraseña");
    },
    async subirDocumento(ruta, archivo) {
      const ext = ruta.split(".").pop().toLowerCase(), tipos = { mp4: "video/mp4", vtt: "text/vtt", pdf: "application/pdf", docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg" };
      const r = await (await c()).storage.from("onboarding").upload(ruta, archivo, { upsert: true, contentType: tipos[ext] || archivo.type || "application/octet-stream" });
      if (r.error) throw new Error("No se pudo subir: solo un administrador puede hacerlo");
      if (ruta.startsWith("docs/")) await (await c()).from("documentos").update({ archivo: true }).eq("ruta", ruta);
    },
    // Catálogo de documentos (tabla documentos). La base de datos filtra lo que ve cada persona y solo deja escribir a administradores.
    async documentos() { return ok(await (await c()).from("documentos").select("*").order("orden").order("nombre")); },
    async guardarDocumento(cambios, archivo, previo) {
      const cl = await c(), datos = { ...cambios, actualizado: new Date().toISOString() }, id = datos.id; delete datos.id;
      let subida = null, enlazado = false;
      if (archivo) {
        const ext = archivo.name.split(".").pop().toLowerCase();
        // Mismo formato: se sustituye en su sitio. Si no, archivo nuevo y se borra el anterior al final.
        // Si alguien tiene que aceptar este documento (Trámites), el archivo anterior se conserva como prueba y el nuevo se vuelve a aceptar.
        enlazado = !!previo && ok(await cl.from("tramites").select("id").eq("documento_id", previo.id).limit(1)).length > 0;
        const misma = previo && !(enlazado && previo.archivo) && previo.ruta.toLowerCase().endsWith("." + ext);
        const base = datos.nombre.normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").slice(0, 60) || "documento";
        datos.ruta = misma ? previo.ruta : `docs/${base}-${Date.now().toString(36)}.${ext}`;
        await nube.subirDocumento(datos.ruta, archivo); if (!misma) subida = datos.ruta;
        datos.tipo = ext === "jpeg" ? "JPG" : ext.toUpperCase(); datos.archivo = true;
      }
      const r = id ? await cl.from("documentos").update(datos).eq("id", id).select("id") : await cl.from("documentos").insert(datos).select("id");
      if (r.error || !r.data || !r.data.length) { if (subida) await cl.storage.from("onboarding").remove([subida]); throw new Error("No se pudo guardar: solo un administrador puede hacerlo"); }
      if (subida && previo && previo.archivo && !enlazado) await cl.storage.from("onboarding").remove([previo.ruta]);
    },
    // Trámites. Aceptar y marcar pasan por funciones de la base de datos: guardan fecha, documento y huella, y nadie puede editarlos después.
    async tramites() {
      const cl = await c(), [t, e] = await Promise.all([cl.from("tramites").select("*, documento:documentos(id,nombre,ruta,tipo,archivo,oculto,para)").order("orden").order("creado"), cl.from("tramites_estado").select("tramite_id,user_id,documento_ruta,fecha").order("fecha", { ascending: false })]);
      return { lista: ok(t), estados: ok(e) };
    },
    async guardarTramite(datos) {
      const cl = await c(), { id, ...x } = datos; x.actualizado = new Date().toISOString();
      const r = id ? await cl.from("tramites").update(x).eq("id", id).select("id") : await cl.from("tramites").insert(x).select("id");
      if (r.error || !r.data || !r.data.length) throw new Error(r.error && r.error.code === "23514" ? "Para tenerlo activo hace falta un documento." : "No se pudo guardar: solo un administrador puede hacerlo");
    },
    async borrarTramite(id) {
      const r = await (await c()).from("tramites").delete().eq("id", id).select("id");
      if (r.error && r.error.code === "23503") throw new Error("Ya lo ha hecho alguien: desactívalo en lugar de eliminarlo.");
      if (r.error || !r.data || !r.data.length) throw new Error("No se pudo eliminar: solo un administrador puede hacerlo");
    },
    async aceptarTramite(id) { const r = await (await c()).rpc("aceptar_tramite", { p_id: id }); if (r.error) throw new Error("No se pudo guardar: " + r.error.message); },
    async marcarTramite(id, user, hecho) { const r = await (await c()).rpc("marcar_tramite", { p_id: id, p_user: user, p_hecho: hecho }); if (r.error) throw new Error("No se pudo guardar: " + r.error.message); },
    async borrarDocumento(d) {
      const cl = await c(), r = await cl.from("documentos").delete().eq("id", d.id).select("id");
      if (r.error && r.error.code === "23503") throw new Error("Se usa en Trámites: ocúltalo o quítalo antes de su trámite.");
      if (r.error || !r.data || !r.data.length) throw new Error("No se pudo eliminar: solo un administrador puede hacerlo");
      if (d.archivo) { const b = await cl.storage.from("onboarding").remove([d.ruta]); if (b.error) throw new Error("Ya no aparece en la lista, pero el archivo no se pudo borrar del almacén."); }
    },
    async asignarClave(id, clave) {
      const r = await (await c()).functions.invoke("clave-persona", { body: { id, clave } });
      if (r.error) { let m = "No se pudo cambiar la contraseña"; try { m = (await r.error.context.json()).error || m; } catch (e) {} throw new Error(m); }
    },
    async activar(id, activo) { ok(await (await c()).rpc("cambiar_acceso", { p_id: id, p_activo: activo })); },
    // Fichas de personas. La base de datos decide quién ve cada una (la red solo ve las del equipo de matriz).
    async fichas() {
      return ok(await (await c()).from("fichas").select("*").order("orden").order("nombre"));
    },
    async guardarFicha(f, foto) {
      const cl = await c(); const { id, ...datos } = f; datos.actualizado = new Date().toISOString();
      let fila = id ? ok(await cl.from("fichas").update(datos).eq("id", id).select().single()) : ok(await cl.from("fichas").insert(datos).select().single());
      // Las fotos de delegados y consultores van en fichas/red/ (la red no puede abrirlas); las del equipo, en fichas/matriz/
      const carpeta = fila.grupo === "matriz" ? "matriz" : "red";
      let ruta = fila.foto;
      if (foto) {
        const ext = (foto.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z]/g, "") || "jpg";
        ruta = `fichas/${carpeta}/${fila.id}-${Date.now()}.${ext}`;
        const r = await cl.storage.from("onboarding").upload(ruta, foto, { upsert: true, contentType: foto.type || "image/jpeg" });
        if (r.error) throw new Error("La ficha se guardó, pero la foto no se pudo subir");
        if (fila.foto && fila.foto !== ruta) await cl.storage.from("onboarding").remove([fila.foto]);
      } else if (ruta && !ruta.startsWith(`fichas/${carpeta}/`)) {
        const nueva = `fichas/${carpeta}/` + ruta.split("/").pop();
        const r = await cl.storage.from("onboarding").move(ruta, nueva); if (!r.error) ruta = nueva;
      }
      if (ruta !== fila.foto) ok(await cl.from("fichas").update({ foto: ruta }).eq("id", fila.id));
    },
    async borrarFicha(f) {
      const cl = await c();
      ok(await cl.from("fichas").delete().eq("id", f.id));
      if (f.foto) await cl.storage.from("onboarding").remove([f.foto]);
    },
    async urlFoto(ruta) {
      const d = ok(await (await c()).storage.from("onboarding").createSignedUrl(ruta, 60 * 60));
      return d.signedUrl;
    },
    // Homologación: solo un administrador puede validar o marcar como ya homologado (lo impide la base de datos).
    async homologacion(id, cambios) {
      const r = await (await c()).from("perfiles").update(cambios).eq("id", id).select("id");
      if (r.error || !r.data || !r.data.length) throw new Error("No se pudo guardar: solo un administrador puede hacerlo");
    },
    // Tipo de acceso, rol e itinerarios. Su ficha de Personas cambia de grupo a la vez: de él depende quién la ve.
    async cambiarTipoAcceso(id, cambios) {
      await nube.homologacion(id, cambios);
      try {
        const cl = await c(), f = ok(await cl.from("fichas").select("id,grupo,publicada").eq("user_id", id).maybeSingle());
        if (!f || f.grupo === cambios.tipo) return;
        if (f.publicada) await nube.guardarFicha({ id: f.id, grupo: cambios.tipo });
        else ok(await cl.from("fichas").update({ grupo: cambios.tipo }).eq("id", f.id));
      } catch (e) { throw new Error("El acceso se ha cambiado, pero no el grupo de su ficha: cámbialo en Personas."); }
    },
    async idDeUsuario(usuario) {
      const r = ok(await (await c()).from("perfiles").select("id").eq("usuario", String(usuario).trim().toLowerCase()).maybeSingle());
      return r ? r.id : null;
    },
    // Ficha propia: cada persona rellena la suya; queda como borrador hasta que Recursos Humanos la revisa y la publica.
    async miFicha() {
      const u = await uid();
      return ok(await (await c()).from("fichas").select("*").eq("user_id", u).maybeSingle());
    },
    async guardarMiFicha(f, foto) {
      const cl = await c(), u = await uid();
      const prev = ok(await cl.from("fichas").select("id,foto,publicada").eq("user_id", u).maybeSingle());
      if (prev && prev.publicada) throw new Error("Tu ficha ya está publicada. Para cambiarla, escribe a Recursos Humanos.");
      const datos = { ...f, user_id: u, actualizado: new Date().toISOString() };
      if (foto) {
        const ext = (foto.name.split(".").pop() || "jpg").toLowerCase().replace(/[^a-z]/g, "") || "jpg";
        const ruta = `fichas/borradores/${u}-${Date.now()}.${ext}`;
        const r = await cl.storage.from("onboarding").upload(ruta, foto, { contentType: foto.type || "image/jpeg" });
        if (r.error) throw new Error("No se pudo subir la foto. Prueba con otra en JPG o PNG.");
        if (prev && prev.foto && prev.foto.startsWith("fichas/borradores/")) await cl.storage.from("onboarding").remove([prev.foto]);
        datos.foto = ruta;
      }
      if (prev) ok(await cl.from("fichas").update(datos).eq("id", prev.id));
      else ok(await cl.from("fichas").insert(datos));
    }
  };

  window.Datos = PRUEBA ? prueba : nube;
})();
