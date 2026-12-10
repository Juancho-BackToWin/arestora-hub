/* Onboarding Arestora · acceso a datos.
   Toda la lógica que decide (qué cápsulas te tocan, si puedes hacer el test, la nota,
   el repaso, el bloqueo) vive en Supabase (supabase/onboarding/*.sql). Esta capa solo
   llama a esas funciones. El navegador nunca recibe la respuesta correcta de una pregunta.

   ?demo=1 sustituye Supabase por datos de ejemplo en memoria, para ver y probar las
   páginas antes de ejecutar la migración. En demo nada se guarda. */
(function(){
  const DEMO = new URLSearchParams(location.search).get("demo") === "1";
  const BUCKET = "onboarding";
  const FIRMA_S = 3 * 3600;

  /* ---------- Real (Supabase, con la sesión del Hub) ---------- */
  async function rpc(nombre, args){
    const c = await HubSesion.cliente();
    const { data, error } = await c.rpc(nombre, args || {});
    if(error){ const e = new Error(error.message || "Error"); e.code = error.code; throw e; }
    return data;
  }
  const Real = {
    demo: false,
    async exigirSesion(){ return !!(await HubSesion.exigir()); },
    estado: () => rpc("onb_mi_estado"),
    avance: (capsula, segundo, duracion, terminada) =>
      rpc("onb_avance", { p_capsula: capsula, p_segundo: segundo, p_duracion: duracion, p_terminada: !!terminada }),
    empezarTest: () => rpc("onb_empezar_test"),
    entregarTest: (intento, respuestas) => rpc("onb_entregar_test", { p_intento: intento, p_respuestas: respuestas }),
    guardarAutovaloracion: r => rpc("onb_guardar_autovaloracion", { p_respuestas: r }),
    async url(ruta){
      if(!ruta) return null;
      const c = await HubSesion.cliente();
      const { data, error } = await c.storage.from(BUCKET).createSignedUrl(ruta, FIRMA_S);
      if(error) throw error;
      return data.signedUrl;
    },
    seguimiento: () => rpc("onb_seguimiento"),
    alta: (email, nombre, perfil, rn, re) => rpc("onb_alta_participante",
      { p_email: email, p_nombre: nombre, p_perfil: perfil, p_responsable_nombre: rn || null, p_responsable_email: re || null }),
    baja: uid => rpc("onb_baja_participante", { p_user: uid }),
    desbloquear: (uid, nota) => rpc("onb_desbloquear", { p_user: uid, p_nota: nota }),
    verificar: codigo => rpc("onb_verificar_certificado", { p_codigo: codigo }),
    salir: () => HubSesion.salir()
  };

  /* ---------- Demo (en memoria; misma forma de datos que las funciones SQL) ---------- */
  // Vídeo de ejemplo de dominio público (CC0, MDN), solo para la demo.
  const VIDEO_DEMO = "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";
  const D = {
    participante: { nombre: "Persona de ejemplo", perfil: "oficina", responsable_nombre: "Laura (responsable de ejemplo)", alta: new Date().toISOString() },
    capsulas: [
      ["C01", 1, "De dónde venimos", 1, "Cómo funciona este onboarding", "Qué vas a ver, cómo se evalúa y qué pasa al terminar.", 0],
      ["C02", 1, "De dónde venimos", 2, "Historia e hitos", "De Boiro en 2009 a hoy: cómo hemos crecido y por qué.", 2],
      ["C03", 2, "Quiénes somos", 1, "ADN, método y cómo hablamos", "Alto rendimiento aplicado a personas y organizaciones.", 1],
      ["C12", 5, "Cómo trabajamos aquí", 1, "Herramientas y circuitos", "Odoo, presupuestos@, teléfono, de lead a proyecto.", 1]
    ].map(([clave, bloque, bloque_titulo, orden, titulo, resumen, n]) => ({
      clave, bloque, bloque_titulo, orden, titulo, resumen, n, video_path: "demo", vtt_path: null, poster_path: null,
      duracion_s: null, contenido_desde_s: null, contenido_hasta_s: null, max_s: 0, completada: false, ultima_completada_at: null })),
    banco: [
      { id: "p1", capsula: "C02", enunciado: "¿Dónde y cuándo nace Grupo Arestora?", opciones: ["En Madrid, en 2015", "En Boiro (Galicia), en 2009, en plena crisis", "En Vigo, en 2012"], correcta: 1, explicacion: "Grupo Arestora nace en Boiro en 2009, en plena crisis." },
      { id: "p2", capsula: "C02", enunciado: "¿Cuándo sale Arestora de Galicia por primera vez?", opciones: ["En 2010, a Málaga, Valencia y Madrid", "En 2020, a Portugal", "En 2026, con Back to Win"], correcta: 0, explicacion: "En 2010, con Málaga, Valencia y Madrid." },
      { id: "p3", capsula: "C02", enunciado: "¿Qué dos marcas nuevas llegan en 2026?", opciones: ["PAMEE y Arestora Formación", "Arestora Seguro y Back to Win", "Maritime y Peritaje"], correcta: 1, explicacion: "Arestora Seguro y Back to Win." },
      { id: "p4", capsula: "C03", enunciado: "(Pregunta de ejemplo) ¿Qué lema resume la actitud Arestora?", opciones: ["Si no mejoras, empeoras", "El cliente siempre tiene razón", "Rápido y barato"], correcta: 0, explicacion: "«Si no mejoras, empeoras»." },
      { id: "p5", capsula: "C12", enunciado: "(Pregunta de ejemplo) ¿Dónde se registra una oportunidad comercial?", opciones: ["En una hoja de cálculo personal", "En Odoo", "En el correo"], correcta: 1, explicacion: "Todo lo comercial vive en Odoo." }
    ],
    intentos: [], enCurso: null, bloqueado: false, certificado: null, autov: false
  };
  const espera = v => new Promise(r => setTimeout(() => r(JSON.parse(JSON.stringify(v))), 120));
  const baraja = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  function estadoDemo(){
    const caps = D.capsulas, pend = caps.filter(c => !c.completada).length;
    const ult = D.intentos[D.intentos.length - 1] || null;
    let repaso = [], repasoPend = [];
    if(ult && !ult.aprobado){
      repaso = ult.capsulas_falladas;
      repasoPend = repaso.filter(k => { const c = caps.find(x => x.clave === k); return !(c && c.ultima_completada_at && c.ultima_completada_at > ult.entregado); });
    }
    const fase = D.certificado && D.autov ? "certificado" : D.certificado ? "autovaloracion" : D.bloqueado ? "bloqueado"
      : D.enCurso ? "test_en_curso" : !caps.length ? "sin_capsulas" : pend ? "viendo" : repasoPend.length ? "repaso" : "test_disponible";
    return { participante: D.participante, fase, capsulas: caps.map(({ n, ...c }) => c), pendientes: pend, repaso, repaso_pendiente: repasoPend,
      suspensos: D.intentos.filter(i => !i.aprobado).length, intento_en_curso: D.enCurso && D.enCurso.id,
      ultimo_intento: ult, certificado: D.certificado, autovaloracion_hecha: D.autov, bloqueado_desde: null };
  }
  function vistaTest(it){
    return { intento: it.id, numero: it.numero, preguntas: it.preguntas.map(p => {
      const q = D.banco.find(b => b.id === p.id);
      return { id: q.id, enunciado: q.enunciado, opciones: p.orden.map(i => ({ i, texto: q.opciones[i] })) };
    }) };
  }
  const Demo = {
    demo: true,
    async exigirSesion(){ return true; },
    estado: () => espera(estadoDemo()),
    avance(capsula, segundo, duracion, terminada){
      const c = D.capsulas.find(x => x.clave === capsula);
      c.max_s = Math.max(c.max_s, segundo || 0);
      if(terminada && duracion && segundo >= 0.9 * duracion){ c.completada = true; c.ultima_completada_at = new Date().toISOString(); }
      return espera({ max_s: c.max_s, completada: c.completada });
    },
    empezarTest(){
      if(!D.enCurso){
        if(estadoDemo().fase !== "test_disponible") return Promise.reject(new Error("El test no está disponible todavía"));
        const sel = [];
        D.capsulas.forEach(c => baraja(D.banco.filter(b => b.capsula === c.clave)).slice(0, c.n).forEach(b => sel.push(b)));
        D.enCurso = { id: "i" + (D.intentos.length + 1), numero: D.intentos.length + 1,
          preguntas: baraja(sel).map(b => ({ id: b.id, capsula: b.capsula, orden: baraja(b.opciones.map((_, i) => i)) })) };
      }
      return espera(vistaTest(D.enCurso));
    },
    entregarTest(id, resp){
      const it = D.enCurso; if(!it || it.id !== id) return Promise.reject(new Error("Intento desconocido"));
      const r = it.preguntas.map(p => { const q = D.banco.find(b => b.id === p.id); return { q, ok: resp[p.id] === q.correcta }; });
      const ac = r.filter(x => x.ok).length, tot = r.length, nota = Math.round(10000 * ac / tot) / 100, ok = nota >= 80;
      const fall = ok ? [] : [...new Set(r.filter(x => !x.ok).map(x => x.q.capsula))];
      const ent = { numero: it.numero, nota, aprobado: ok, entregado: new Date().toISOString(), capsulas_falladas: fall };
      D.intentos.push(ent); D.enCurso = null;
      if(ok) D.certificado = { codigo: "ARE-DEMO0001", nombre: D.participante.nombre, nota, emitido: ent.entregado };
      else if(D.intentos.filter(i => !i.aprobado).length >= 2) D.bloqueado = true;
      return espera({ nota, aciertos: ac, total: tot, aprobado: ok, capsulas_falladas: fall,
        explicaciones: ok ? r.map(x => ({ enunciado: x.q.enunciado, correcta: x.q.opciones[x.q.correcta], explicacion: x.q.explicacion, acertada: x.ok })) : null,
        estado: estadoDemo() });
    },
    guardarAutovaloracion(){ D.autov = true; return espera(estadoDemo()); },
    async url(ruta){ return ruta ? VIDEO_DEMO : null; },
    // Solo en demo: desbloquear sin responsable, para poder recorrer el flujo entero.
    desbloquearDemo(){ D.bloqueado = false; },
    seguimiento: () => espera([
      { user_id: "u1", nombre: "Ana Pérez", email: "ana@ejemplo.com", perfil: "oficina", responsable_nombre: "Responsable A", alta: "2026-12-01T09:00:00Z", activo: true, bloqueado: false, fase: "certificado", capsulas_total: 12, capsulas_vistas: 12,
        intentos: [{ numero: 1, nota: 86.96, aprobado: true, entregado: "2026-12-04T11:20:00Z", capsulas_falladas: [] }],
        certificado: { codigo: "ARE-1A2B3C4D", nota: 86.96, emitido: "2026-12-04T11:20:00Z" }, autovaloracion: { b1: 5, b2: 4, b3: 3, b4: 4, b5: 3, menos_claro: "Los circuitos de presupuestos", necesito: "Acompañamiento en la primera propuesta" }, desbloqueos: [], ultima_actividad: "2026-12-04T11:25:00Z" },
      { user_id: "u2", nombre: "Luis Gómez", email: "luis@ejemplo.com", perfil: "consultor", responsable_nombre: "Responsable B", alta: "2026-12-03T09:00:00Z", activo: true, bloqueado: true, bloqueado_desde: "2026-12-09T17:00:00Z", fase: "bloqueado", capsulas_total: 12, capsulas_vistas: 12,
        intentos: [{ numero: 1, nota: 65.22, aprobado: false, entregado: "2026-12-08T10:00:00Z", capsulas_falladas: ["C04", "C06"] }, { numero: 2, nota: 73.91, aprobado: false, entregado: "2026-12-09T17:00:00Z", capsulas_falladas: ["C06"] }],
        certificado: null, autovaloracion: null, desbloqueos: [], ultima_actividad: "2026-12-09T17:00:00Z" },
      { user_id: "u3", nombre: "Marta Ruiz", email: "marta@ejemplo.com", perfil: "delegado", responsable_nombre: null, alta: "2026-12-09T09:00:00Z", activo: true, bloqueado: false, fase: "viendo", capsulas_total: 12, capsulas_vistas: 5,
        intentos: [], certificado: null, autovaloracion: null, desbloqueos: [], ultima_actividad: "2026-12-10T08:40:00Z" }
    ]),
    alta: () => Promise.reject(new Error("En la demo no se da de alta a nadie.")),
    baja: () => Promise.reject(new Error("En la demo no se da de baja a nadie.")),
    desbloquear: () => Promise.reject(new Error("En la demo no se desbloquea a nadie.")),
    verificar: c => espera(String(c).toUpperCase() === "ARE-DEMO0001" || String(c).toUpperCase() === "ARE-1A2B3C4D"
      ? { valido: true, nombre: "Persona de ejemplo", emitido: new Date().toISOString(), curso: "Onboarding Grupo Arestora" } : null),
    salir(){ location.href = "hub.html"; }
  };

  window.Onb = DEMO ? Demo : Real;
})();
