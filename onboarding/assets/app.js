/* Onboarding Arestora · aplicación de una sola página (rutas con #). */
(function () {
  const K = window.CONTENIDO, D = window.Datos;
  const $ = (s, el = document) => el.querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const FLOR = (cls = "", estilo = "") => `<div class="flor ${cls}" style="${estilo}"><svg viewBox="0 0 1488 1280"><path fill-rule="evenodd" fill="currentColor" d="${window.FLOR_PATH}"/></svg></div>`;
  const APROBADO = 0.8, COMPLETA = 0.9;
  const CARTA = () => (K.bienvenida && K.bienvenida.publicada) ? K.bienvenida : null;
  const cartaPendiente = () => CARTA() && perfil.rol === "persona" && !(prog.vistas.BIENVENIDA || {}).completada;

  let perfil = null, prog = null;
  let consulta = null; // itinerario que un administrador está consultando sin ser el suyo
  const app = $("#app");

  /* ---------- Utilidades de contenido ---------- */
  // Un bloque puede servir a varios itinerarios (itinerarios: [...]) y una cápsula puede reutilizar otra ({ ref: "C16" }).
  (function resolverReferencias() {
    const orig = {}; K.bloques.forEach(b => b.capsulas.forEach(c => { if (!c.ref) orig[c.id] = c; }));
    K.bloques.forEach(b => { b.capsulas = b.capsulas.map(c => { if (!c.ref) return c; if (!orig[c.ref]) return null; const { ref, ...propio } = c; return { ...orig[c.ref], ...propio }; }).filter(Boolean); }); // la referencia puede cambiar resumen, claves o preguntas para ese itinerario
  })();
  const itsDeBloque = b => b.itinerarios || [b.itinerario];
  const bloquesDeIt = it => K.bloques.filter(b => itsDeBloque(b).includes(it));
  // Una cápsula puede ser solo para algunos tipos de la red (para: ["consultor"] o ["delegado"]); la matriz y la consulta las ven todas.
  const tipoDe = p => (p && p.tipo) || "matriz";
  const filtrarPara = (b, t) => t === "matriz" ? b : { ...b, capsulas: b.capsulas.filter(c => !c.para || c.para.includes(t)) };
  const bloquesDe = p => K.bloques.filter(b => itsDeBloque(b).some(it => (p.itinerarios || ["comun"]).includes(it))).map(b => filtrarPara(b, tipoDe(p)));
  const capsDe = p => bloquesDe(p).flatMap(b => b.capsulas.map(c => ({ ...c, bloque: b })));
  const publicadas = caps => caps.filter(c => c.estado === "publicada");
  const buscarEn = (bls, id) => { for (const b of bls) for (const c of b.capsulas) if (c.id === id) return { ...c, bloque: b }; return null; };
  const buscarCap = id => buscarEn(consulta ? bloquesDeIt(consulta) : [], id) || buscarEn(perfil ? bloquesDe(perfil) : [], id) || buscarEn(K.bloques, id);
  // Bloques que se están viendo: los propios o, si un administrador consulta otro itinerario, los de ese itinerario
  const bloquesVer = () => consulta ? bloquesDeIt(consulta) : bloquesDe(perfil);
  const cuentaParaMi = id => !!buscarEn(bloquesDe(perfil), id); // en consulta, lo que no es de tu itinerario no se guarda
  const esRed = (p = perfil) => !!p && (p.tipo || "matriz") !== "matriz";
  const TIPOS = { matriz: "Equipo de matriz", delegado: "Delegado/a", consultor: "Consultor/a homologado/a" };
  const vista = id => (prog.vistas[id] || {});
  const hecha = id => !!vista(id).completada;
  const esGestor = () => perfil && (perfil.rol === "admin" || perfil.rol === "responsable");
  function avance(p = perfil, pr = prog) {
    const pubs = publicadas(capsDe(p)); const h = pubs.filter(c => (pr.vistas[c.id] || {}).completada).length;
    return { hechas: h, total: pubs.length, previstas: capsDe(p).length, pct: pubs.length ? h / pubs.length : 0 };
  }
  function siguiente() {
    const pubs = publicadas(capsDe(perfil));
    return pubs.find(c => vista(c.id).repetir) || pubs.find(c => !hecha(c.id)) || null;
  }
  function estadoTest(it, pr = prog, p = perfil) {
    const caps = publicadas(bloquesDe(p).filter(b => itsDeBloque(b).includes(it)).flatMap(b => b.capsulas));
    const intentos = pr.intentos.filter(i => i.itinerario === it);
    const aprobado = intentos.some(i => i.aprobado);
    const conv = (pr.conversaciones || []).filter(c => c.itinerario === it);
    const desde = conv.length ? conv[conv.length - 1].fecha : "";
    const fallosDesde = intentos.filter(i => !i.aprobado && i.fecha > desde).length;
    const bloqueado = !aprobado && fallosDesde >= 2;
    const pendientes = caps.filter(c => !(pr.vistas[c.id] || {}).completada);
    return { caps, intentos, aprobado, bloqueado, pendientes, disponible: caps.length > 0 && !pendientes.length && !aprobado && !bloqueado, sinContenido: !caps.length };
  }
  // Consultores homologados: tras aprobar, firman el compromiso (vista COMPROMISO) y su certificado es el de homologación.
  const esConsultor = (p = perfil) => tipoDe(p) === "consultor" && !!K.homologacion;
  const testsAprobados = (p = perfil, pr = prog) => (p.itinerarios || ["comun"]).every(it => estadoTest(it, pr, p).aprobado);
  const compromisoOk = (p = perfil, pr = prog) => !esConsultor(p) || !!(pr.vistas.COMPROMISO || {}).completada;
  // Homologación: los ya homologados (homologado_previo) tienen el certificado sin repetir nada; los nuevos lo reciben cuando Recursos Humanos lo valida.
  const homologadoPrevio = (p = perfil) => esConsultor(p) && !!p.homologado_previo;
  const pendienteValidar = (p = perfil, pr = prog) => esConsultor(p) && !p.homologado_previo && testsAprobados(p, pr) && compromisoOk(p, pr) && !p.homologacion_validada;
  const certificadoListo = () => esConsultor() ? (homologadoPrevio() || (testsAprobados() && compromisoOk() && !!perfil.homologacion_validada)) : testsAprobados();
  const fecha = f => f ? new Date(f).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }) : "";
  const mezclar = a => { const r = a.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };

  /* ---------- Trámites: datos ---------- */
  let TRAM = { lista: [], estados: [] };
  const cargarTramites = async () => { try { TRAM = await D.tramites(); } catch (e) {} };
  const leToca = (p, para) => para.includes(p.tipo || "matriz") || (para.includes("seleccion") && (p.itinerarios || []).includes("seleccion"));
  // Los trámites activos de una persona. Un documento aceptado vuelve a quedar pendiente si se sustituye el archivo.
  const tramitesDe = p => TRAM.lista.filter(t => t.activo && leToca(p, t.para)).map(t => {
    const suyos = TRAM.estados.filter(e => e.tramite_id === t.id && e.user_id === p.id);
    const hecho = suyos.find(e => t.tipo === "externo" || (t.documento && e.documento_ruta === t.documento.ruta)) || null;
    return { ...t, hecho, antes: !hecho && suyos.length > 0 };
  });

  /* ---------- Marco ---------- */
  function marco(html, ruta) {
    const items = [["inicio", "Inicio"], ["recorrido", "Recorrido"], ["organigrama", "Organigrama"], ["personas", "Personas"], ["documentos", "Documentos"], ["evaluacion", "Evaluación"]];
    const pend = tramitesDe(perfil), faltan = pend.filter(t => !t.hecho).length;
    if (pend.length || (perfil.rol === "admin" && !esRed())) items.splice(5, 0, ["tramites", `Trámites${faltan ? ` <b style="background:var(--acento);color:var(--noche);border-radius:99px;padding:1px 7px;font-size:12px" aria-label="${faltan} pendientes">${faltan}</b>` : ""}`]);
    if (esGestor()) items.push(["panel", "Panel"]);
    app.innerHTML = `
      <header class="cabecera"><div class="envoltura">
        <a class="logo" href="#/inicio" style="flex:none"><img src="assets/img/logo-blanco.png" alt="Grupo Arestora"></a>
        <nav class="nav" id="nav"${items.length > 7 ? ` style="gap:0"` : ""}>${items.map(([r, t]) => `<a href="#/${r}" class="${ruta === r ? "activo" : ""}" style="white-space:nowrap${items.length > 7 ? ";padding-left:clamp(5px,.75vw,14px);padding-right:clamp(5px,.75vw,14px)" : ""}">${t}</a>`).join("")}</nav>
        <div class="usuario"><a href="#/cuenta" style="color:#C9D3E6;text-decoration:none"><span>${esc(perfil.nombre)}</span></a><button id="salir">Salir</button></div>
        <button class="menu-movil" id="menu" aria-label="Menú">≡</button>
      </div></header>
      <main>${html}</main>
      ${D.modo === "prueba" ? `<div class="envoltura"><p class="aviso-int">Modo prueba: los datos se guardan solo en este navegador. Usuarios de ejemplo: «nuevo» y «responsable», contraseña «prueba».</p></div>` : ""}
      <footer class="pie-web"><div class="envoltura">Grupo Arestora · Onboarding · Uso interno</div></footer>`;
    $("#salir").onclick = async () => { await D.salir(); perfil = null; location.hash = "#/"; arrancar(); };
    $("#menu").onclick = () => $("#nav").classList.toggle("abierto");
    window.scrollTo(0, 0);
  }

  /* ---------- Entrar ---------- */
  function vistaEntrar() {
    app.innerHTML = `
      <div class="login">
        <div class="izq"><img src="assets/img/ARE-01.webp" alt=""><div class="frase"><p class="kicker" style="color:var(--acento)">Onboarding</p><h2>Bienvenido/a a <span style="color:var(--acento)">Grupo Arestora.</span></h2></div></div>
        <div class="der">${FLOR("claro-flor", "width:620px;right:-220px;bottom:-160px")}
          <form id="f" autocomplete="on">
            <img class="logo" src="assets/img/logo-color.png" alt="Grupo Arestora">
            <div><p class="kicker">Acceso privado</p><h2 style="margin:0">Entra en tu <span class="acento">onboarding.</span></h2></div>
            <label style="display:grid;gap:6px;font-size:13px;font-weight:600;color:var(--gris)">Usuario o correo<input type="text" id="u" autocomplete="username" required></label>
            <label style="display:grid;gap:6px;font-size:13px;font-weight:600;color:var(--gris)">Contraseña<input type="password" id="c" autocomplete="current-password" required></label>
            <div class="error" id="e"></div>
            <button class="btn btn-pri" type="submit">Entrar</button>
            <p style="font-size:13px;color:var(--gris);margin:0">¿No tienes acceso? Pídeselo a tu responsable.</p>
          </form>
        </div>
      </div>`;
    $("#f").onsubmit = async ev => {
      ev.preventDefault(); $("#e").textContent = "";
      const b = ev.target.querySelector("button"); b.disabled = true;
      try { await D.entrar($("#u").value, $("#c").value); await arrancar(); }
      catch (er) { $("#e").textContent = er.message || "No se ha podido entrar"; b.disabled = false; }
    };
  }

  /* ---------- Felicitación de Navidad 2026 (visible hasta el 04/01/2027 incluido) ---------- */
  const NAVIDAD = {
    hasta: new Date("2027-01-05T00:00:00+01:00"),
    video: "https://grupoarestora.com/wp-content/uploads/2026/12/arestora-navidad-2026-4x5-1.mp4",
    portada: "https://grupoarestora.com/wp-content/uploads/2026/12/arestora-navidad-2026-portada.jpg"
  };
  function bloqueNavidad() {
    if (new Date() >= NAVIDAD.hasta) return "";
    return `
      <section class="seccion" style="padding-bottom:0"><div class="envoltura">
        <div style="background:#fff;border-radius:var(--r);padding:clamp(22px,4vw,44px);display:flex;flex-wrap:wrap;gap:clamp(24px,4vw,56px);align-items:center;position:relative;overflow:hidden">
          ${FLOR("claro-flor", "width:700px;right:-240px;top:-200px")}
          <div style="flex:1 1 300px;position:relative">
            <p class="kicker">Navidad 2026</p>
            <h2>Feliz Navidad. <span class="acento">Bo Nadal.</span></h2>
            <p style="color:var(--gris);max-width:460px;margin:0">Es la felicitación que Grupo Arestora envía este año a clientes, delegados y colaboradores: frases reales de las opiniones que nos dejan en Google que, copo a copo, forman nuestra flor. Detrás de cada una, una persona.</p>
          </div>
          <div style="flex:0 1 320px;width:100%;max-width:320px;margin:0 auto;position:relative">
            <video controls playsinline preload="none" poster="${esc(NAVIDAD.portada)}" style="width:100%;aspect-ratio:4/5;display:block;border-radius:14px;background:var(--noche)"><source src="${esc(NAVIDAD.video)}" type="video/mp4"></video>
          </div>
        </div>
      </div></section>`;
  }

  /* ---------- Inicio ---------- */
  function vistaInicio() {
    const a = avance(), sig = siguiente(), nombre = (perfil.nombre || "").split(" ")[0];
    const its = (perfil.itinerarios || ["comun"]).map(i => K.itinerarios[i].nombre).join(" + ");
    marco(`
      <section class="hero oscuro">${FLOR("", "width:900px;right:-280px;top:-200px")}
        <div class="envoltura">
          <div class="aparece">
            <p class="kicker">Onboarding · ${esc(its)}</p>
            <h1>Hola, ${esc(nombre)}. Esto es <span class="acento">Arestora.</span></h1>
            <p class="lead">Aquí tienes, en orden, todo lo que necesitas para empezar: quiénes somos, cómo nos organizamos, qué hacemos y cómo trabajamos.</p>
            <div class="progreso"><div class="progreso-barra"><i id="pb"></i></div>
              <div class="progreso-datos"><span>${a.hechas} de ${a.total} cápsulas disponibles vistas</span><span>${a.previstas} en total</span></div></div>
            <div style="display:flex;gap:12px;flex-wrap:wrap">
              ${sig ? `<a class="btn btn-pri" href="#/c/${sig.id}">${vista(sig.id).repetir ? "Repasar" : (vista(sig.id).porcentaje ? "Continuar" : "Empezar")}: ${esc(sig.titulo)} →</a>` : `<a class="btn btn-pri" href="#/evaluacion">Ir a la evaluación →</a>`}
              <a class="btn btn-sec" href="#/seguido/todo">Ver todo seguido</a>
              ${CARTA() ? `<a class="btn btn-sec" href="#/bienvenida">Carta de bienvenida</a>` : ""}
            </div>
          </div>
          <div class="hero-foto aparece" style="animation-delay:.15s"><img src="assets/img/ARW-12.webp" alt=""></div>
        </div>
      </section>
      ${(() => { const n = tramitesDe(perfil).filter(t => !t.hecho && t.tipo === "aceptar" && t.documento && t.documento.archivo).length; return n ? `<section style="padding:24px 0 0"><div class="envoltura"><div class="formu" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between"><b>Tienes ${n} documento${n > 1 ? "s" : ""} por leer y aceptar.</b><a class="btn btn-pri" href="#/tramites">Ver mis trámites</a></div></div></section>` : ""; })()}
      ${bloqueNavidad()}
      <section class="seccion"><div class="envoltura">
        <p class="kicker">Tu recorrido</p><h2>De lo general a lo <span class="acento">concreto.</span></h2>
        <div class="rejilla" style="margin-top:26px">
          ${bloquesDe(perfil).map((b, i) => {
            const pubs = publicadas(b.capsulas), h = pubs.filter(c => hecha(c.id)).length;
            return `<a class="tarjeta ${i === 0 ? "destacada" : ""}" href="#/recorrido#${b.id}"><span class="num">${esc(b.kicker.toUpperCase())}</span><h3>${esc(b.titulo)}</h3>
              <div class="pie"><span>${b.capsulas.length} cápsula${b.capsulas.length > 1 ? "s" : ""}</span><span class="estado ${pubs.length && h === pubs.length ? "hecha" : ""}">${pubs.length ? `${h}/${pubs.length} vistas` : "En preparación"}</span></div></a>`;
          }).join("")}
        </div>
      </div></section>`, "inicio");
    requestAnimationFrame(() => setTimeout(() => { const pb = $("#pb"); if (pb) pb.style.width = Math.round(a.pct * 100) + "%"; }, 120));
  }

  /* ---------- Recorrido ---------- */
  function tarjetaCap(c, n) {
    const v = vista(c.id), pub = c.estado === "publicada";
    const est = !pub ? `<span class="estado">${c.estado === "produccion" ? "En producción" : "Próximamente"}</span>`
      : v.repetir ? `<span class="estado repetir">Repasar</span>`
      : v.completada ? `<span class="estado hecha">Vista ✓</span>`
      : v.porcentaje ? `<span class="estado nueva">${v.porcentaje} %</span>` : `<span class="estado nueva">Nueva</span>`;
    const inner = `<span class="num">${esc(c.id)}</span><h3>${esc(c.titulo)}</h3><div class="pie"><span>${esc(c.duracion || "")}</span>${est}</div>`;
    return pub ? `<a class="tarjeta" href="#/c/${c.id}">${inner}</a>` : `<div class="tarjeta bloqueada">${inner}</div>`;
  }
  function vistaRecorrido(ancla, it) {
    // Administradores y responsables de matriz: pueden consultar cualquier itinerario sin que cuente en el suyo
    const puede = esGestor() && !esRed();
    consulta = puede && it && K.itinerarios[it] && !(perfil.itinerarios || []).includes(it) ? it : null;
    const pestanas = puede ? `<div class="pestanas">${[["", "Tu recorrido"], ...Object.entries(K.itinerarios).filter(([k]) => !(perfil.itinerarios || []).includes(k)).map(([k, v]) => [k, v.nombre])].map(([k, t]) => `<a href="#/recorrido${k ? "/" + k : ""}" class="${(consulta || "") === k ? "activa" : ""}">${esc(t)}</a>`).join("")}</div>` : "";
    marco(`
      <section class="oscuro sec-compacta" style="position:relative;overflow:hidden">${FLOR("", "width:600px;right:-160px;top:-180px")}
        <div class="envoltura" style="position:relative"><p class="kicker">Recorrido${consulta ? " · Consulta" : ""}</p><h1 style="margin-bottom:12px">${consulta ? `${esc(K.itinerarios[consulta].nombre)}: <span class="acento">así lo ven.</span>` : `Bloque a bloque, <span class="acento">en orden.</span>`}</h1>
        <p style="max-width:620px">${consulta ? `Estás consultando el itinerario «${esc(K.itinerarios[consulta].nombre)}» (${esc(K.itinerarios[consulta].descripcion || "")}). Lo que veas aquí no cuenta en tu progreso.` : "Cada cápsula dura entre 1 y 3 minutos. Puedes verlas una a una o seguidas: el progreso se guarda solo."}</p>
        ${pestanas}</div>
      </section>
      <section class="seccion"><div class="envoltura">
        ${bloquesVer().map(b => `
          <div class="bloque" id="${b.id}">
            <div class="bloque-cab"><div><p class="kicker">${esc(b.kicker)}</p><h2>${esc(b.titulo)}</h2></div>
              ${publicadas(b.capsulas).length ? `<a class="btn btn-sec" href="#/seguido/${b.id}">Ver el bloque seguido</a>` : ""}</div>
            <div class="rejilla">${b.capsulas.map((c, i) => tarjetaCap(c, i)).join("")}</div>
          </div>`).join("")}
      </div></section>`, "recorrido");
    if (ancla) setTimeout(() => { const el = document.getElementById(ancla); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60);
  }

  /* ---------- Reproductor con seguimiento ---------- */
  async function montarVideo(cont, c, opciones = {}) {
    if (c.estado !== "publicada") {
      cont.innerHTML = `<div class="vacio"><strong>${c.estado === "produccion" ? "En producción" : "Próximamente"}</strong>Esta cápsula estará aquí en cuanto se termine.</div>`; return null;
    }
    if (!c.video) return montarLectura(cont, c, opciones);
    cont.classList.remove("sin-video");
    let url;
    try { url = await D.urlVideo(c.video); } catch (e) { url = null; }
    cont.innerHTML = `<video controls playsinline preload="metadata" ${opciones.autoplay ? "autoplay" : ""}><source src="${esc(url || "")}" type="video/mp4">${c.subtitulos ? `<track kind="subtitles" srclang="es" label="Español" src="">` : ""}</video>
      <div class="vacio oculto" id="sinvideo"><strong>Vídeo pendiente de subir</strong>La cápsula ya está creada; falta subir el archivo al almacenamiento privado.</div>`;
    const v = $("video", cont);
    // Los subtítulos están en otro dominio y el navegador no los admite como pista directa: se descargan y se añaden desde la propia página
    if (c.subtitulos) D.urlVideo(c.subtitulos).then(u => fetch(u)).then(x => { if (!x.ok) throw 0; return x.text(); }).then(txt => { const t = $("track", cont); if (t) t.src = URL.createObjectURL(new Blob([txt], { type: "text/vtt" })); }).catch(() => { const t = $("track", cont); if (t) t.remove(); });
    // Si el vídeo aún no está subido, la cápsula sigue funcionando en modo lectura
    const sinVideo = () => { if (cont.querySelector(".lectura")) return; montarLectura(cont, c, opciones); };
    v.addEventListener("error", sinVideo); // sin captura: un fallo de los subtítulos no debe quitar el vídeo
    $("source", v).addEventListener("error", sinVideo);
    let maxVisto = 0, ultimo = 0, guardado = vista(c.id).porcentaje || 0, completada = !!vista(c.id).completada && !vista(c.id).repetir;
    v.addEventListener("loadedmetadata", () => { if (opciones.saltarEntrada && v.duration > 20) v.currentTime = K.marca.entrada; });
    v.addEventListener("timeupdate", () => {
      const t = v.currentTime, d = v.duration || 0;
      if (t - ultimo < 2.5 && t > maxVisto) maxVisto = t; ultimo = t;
      if (!d) return;
      if (opciones.saltarCierre && d > 20 && t >= d - K.marca.cierre) { maxVisto = d; v.pause(); v.dispatchEvent(new Event("ended")); return; }
      const pct = Math.min(100, Math.round(maxVisto / d * 100));
      if (pct >= guardado + 10 || (!completada && pct >= COMPLETA * 100)) {
        guardado = pct; const fin = pct >= COMPLETA * 100;
        if (fin) completada = true;
        (cuentaParaMi(c.id) ? D.guardarVista(c.id, pct, fin) : Promise.resolve()).then(() => { const pv = prog.vistas[c.id] = prog.vistas[c.id] || {}; pv.porcentaje = Math.max(pv.porcentaje || 0, pct); if (fin) { pv.completada = true; pv.repetir = false; opciones.alCompletar && opciones.alCompletar(); } }).catch(() => {});
      }
    });
    if (opciones.alTerminar) v.addEventListener("ended", opciones.alTerminar);
    return v;
  }

  // Cápsula publicada sin vídeo todavía: tarjeta de lectura con las claves que se construyen en pantalla; se da por vista al confirmarlo.
  function montarLectura(cont, c, opciones = {}) {
    const ya = !!vista(c.id).completada && !vista(c.id).repetir;
    cont.classList.add("sin-video");
    cont.innerHTML = `<div class="lectura">${FLOR("", "width:420px;right:-140px;bottom:-160px;opacity:.10")}
      <p class="kicker">Cápsula ${esc(c.id)} · Vídeo en preparación</p><h2>${esc(c.titulo)}</h2>
      <ol>${(c.claves || []).map((k, i) => `<li style="transition-delay:${200 + i * 260}ms"><b>${String(i + 1).padStart(2, "0")}</b>${esc(k)}</li>`).join("")}</ol>
      <p class="nota">Lee el resumen de abajo y, cuando lo tengas, márcala como vista.</p>
      <button class="btn btn-pri" id="leida">${ya ? "Vista ✓ · Continuar" : "La he leído"}</button></div>`;
    requestAnimationFrame(() => setTimeout(() => cont.querySelector(".lectura").classList.add("visible"), 60));
    $("#leida", cont).onclick = async () => {
      const b = $("#leida", cont); b.disabled = true;
      if (!ya && cuentaParaMi(c.id)) { try { await D.guardarVista(c.id, 100, true); } catch (e) { b.disabled = false; b.textContent = "No se pudo guardar. Reintenta"; return; } }
      const pv = prog.vistas[c.id] = prog.vistas[c.id] || {}; pv.porcentaje = 100; pv.completada = true; pv.repetir = false;
      b.textContent = "Vista ✓"; opciones.alCompletar && opciones.alCompletar(); opciones.alTerminar && opciones.alTerminar();
      if (!opciones.alTerminar) { const t = document.querySelector("#ae") || document.querySelector(".seccion"); if (t) window.scrollTo({ top: t.getBoundingClientRect().top + scrollY - 90, behavior: "smooth" }); }
    };
    return null;
  }

  /* ---------- Infografías ---------- */
  function infografia(c) {
    const inf = c.infografia; if (!inf) return "";
    if (inf.tipo === "linea") return `<div class="linea" data-anim="linea"><span class="trazo"></span>${inf.hitos.map(h => `<div class="hito">${h.anio ? `<span class="anio">${esc(h.anio)}</span>` : ""}<h4>${esc(h.titulo)}</h4><p>${esc(h.texto)}</p></div>`).join("")}</div>`;
    if (inf.tipo === "flujo") return `<div data-anim="pasos"><div class="flujo">
        <div class="paso"><b>1</b>Ves la cápsula</div><div class="paso"><b>2</b>Autoevaluación</div><div class="paso"><b>3</b>Test final</div><div class="paso oscura"><b>80 %</b>Aprobado y certificado</div></div>
        <div class="ramal"><div class="paso"><b>×1</b>¿No llegas al 80 %? Repasas solo las cápsulas falladas y repites.</div><div class="paso"><b>×2</b>¿Segundo suspenso? Lo hablas con tu responsable.</div></div></div>`;
    if (inf.tipo === "organigrama") return organigramaHTML();
    return "";
  }
  function animarAlVer(raiz = document) {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; io.unobserve(e.target); const t = e.target;
      if (t.dataset.anim === "linea") { const hs = [...t.querySelectorAll(".hito")]; $(".trazo", t).style.height = "calc(100% - 12px)"; hs.forEach((h, i) => setTimeout(() => h.classList.add("visible"), 200 + i * 320)); }
      if (t.dataset.anim === "pasos") [...t.querySelectorAll(".paso")].forEach((p, i) => setTimeout(() => p.classList.add("visible"), 150 + i * 260));
      if (t.dataset.anim === "org") [...t.querySelectorAll(".nodo")].forEach((p, i) => setTimeout(() => p.classList.add("visible"), 100 + i * 140));
    }), { threshold: .2 });
    raiz.querySelectorAll("[data-anim]").forEach(el => io.observe(el));
  }

  /* ---------- Preguntas ---------- */
  function preguntasHTML(lista, prefijo) {
    return `<div class="preguntas">${lista.map((q, i) => `<div class="preg" data-i="${i}"><h4>${i + 1}. ${esc(q.p)}</h4>${q.orden.map(oi => `<label class="opcion"><input type="radio" name="${prefijo}${i}" value="${oi}"><span>${esc(q.o[oi])}</span></label>`).join("")}</div>`).join("")}</div>`;
  }
  function corregir(raiz, lista, prefijo) {
    let aciertos = 0; const resp = [], fallos = [];
    lista.forEach((q, i) => {
      const sel = raiz.querySelector(`input[name="${prefijo}${i}"]:checked`); const v = sel ? Number(sel.value) : -1;
      resp.push(v); if (v === q.c) aciertos++; else fallos.push(q);
      raiz.querySelectorAll(`input[name="${prefijo}${i}"]`).forEach(inp => { inp.disabled = true; const l = inp.closest(".opcion"); if (Number(inp.value) === q.c) l.classList.add("bien"); else if (inp.checked) l.classList.add("mal"); });
    });
    return { aciertos, total: lista.length, resp, fallos };
  }
  const todasRespondidas = (raiz, n, prefijo) => [...Array(n).keys()].every(i => raiz.querySelector(`input[name="${prefijo}${i}"]:checked`));

  /* ---------- Cápsula ---------- */
  async function vistaCapsula(id) {
    const c = buscarCap(id);
    if (!c) return vistaNoEncontrada();
    if (!bloquesVer().some(b => b.id === c.bloque.id)) {
      if (bloquesDe(perfil).some(b => b.id === c.bloque.id)) { consulta = null; return vistaCapsula(id); }
      if (esGestor() && !esRed()) { consulta = itsDeBloque(c.bloque)[0]; return vistaCapsula(id); }
      return vistaNoEncontrada();
    }
    const caps = bloquesVer().flatMap(b => b.capsulas.map(x => ({ ...x, bloque: b }))), idx = caps.findIndex(x => x.id === id), ant = caps[idx - 1], sig = caps[idx + 1];
    const qs = (c.preguntas || []).map(q => ({ ...q, orden: mezclar(q.o.map((_, i) => i)) }));
    const ae = prog.autoeval[c.id];
    const docsCap = (await D.documentos().catch(() => [])).filter(d => !d.oculto && disponible(d) && d.capsulas.includes(c.id));
    marco(`
      <section class="oscuro capsula-cab" style="position:relative;overflow:hidden">${FLOR("", "width:700px;right:-240px;top:-260px")}
        <div class="envoltura" style="position:relative">
          <div class="migas"><a href="#/recorrido">Recorrido</a> · <a href="#/recorrido#${c.bloque.id}">${esc(c.bloque.titulo)}</a></div>
          <p class="kicker">${esc(c.bloque.kicker)} · Cápsula ${esc(c.id)} · ${esc(c.duracion || "")}</p>
          <h1>${esc(c.titulo)}</h1>
          <div class="reproductor" id="rep" style="margin-top:24px"></div>
          <div class="nav-caps">
            ${ant ? `<a class="btn btn-sec" href="#/c/${ant.id}">← ${esc(ant.titulo)}</a>` : "<span></span>"}
            ${sig ? `<a class="btn btn-sec" href="#/c/${sig.id}">${esc(sig.titulo)} →</a>` : `<a class="btn btn-sec" href="#/evaluacion">Evaluación →</a>`}
          </div>
        </div>
      </section>
      <section class="seccion"><div class="envoltura cols">
        <div class="texto"><p class="kicker">En resumen</p>${(c.resumen || ["Esta cápsula está en preparación."]).map(p => `<p>${esc(p)}</p>`).join("")}
          ${c.infografia ? `<div style="margin-top:40px"><p class="kicker">Infografía</p>${infografia(c)}</div>` : ""}
        </div>
        <aside>
          ${CARTA() && (CARTA().capsulas || []).includes(c.id) ? `<a class="carta-enlace" href="#/bienvenida"><img src="${esc(CARTA().foto)}" alt=""><span><b>Carta de bienvenida</b>de la dirección</span></a>` : ""}
          ${c.claves ? `<p class="kicker">Lo importante</p><ul class="claves">${c.claves.map(k => `<li>${esc(k)}</li>`).join("")}</ul>` : ""}
          <p class="kicker" style="margin-top:34px">Documentos</p>
          ${docsCap.length ? `<div class="docs">${docsCap.map(d => filaDoc(d)).join("")}</div>` : `<div class="nada">Esta cápsula no tiene documentos para descargar.</div>`}
        </aside>
      </div></section>
      ${qs.length && c.estado === "publicada" ? `
      <section class="seccion" style="background:var(--claro2)"><div class="envoltura" style="max-width:820px">
        <p class="kicker">Autoevaluación</p><h2>¿Te has quedado con <span class="acento">lo importante?</span></h2>
        <p style="color:var(--gris)">${ae ? `Última vez: ${ae.aciertos} de ${ae.total} (${fecha(ae.fecha)}). Puedes repetirla cuando quieras.` : "Son unas pocas preguntas. No cuentan para la nota: sirven para que compruebes si lo has entendido."}</p>
        <div id="ae">${preguntasHTML(qs, "ae")}</div>
        <div style="margin-top:20px"><button class="btn btn-pri" id="corr">Comprobar</button></div>
        <div id="aer"></div>
      </div></section>` : ""}`, "recorrido");
    const v = await montarVideo($("#rep"), c, { alCompletar: () => {} });
    if (v && sig && sig.estado === "publicada") v.addEventListener("ended", () => {});
    animarAlVer();
    activarDescargas();
    const b = $("#corr");
    if (b) b.onclick = async () => {
      const raiz = $("#ae");
      if (!todasRespondidas(raiz, qs.length, "ae")) { $("#aer").innerHTML = `<p class="error" style="margin-top:14px">Responde todas las preguntas.</p>`; return; }
      const r = corregir(raiz, qs, "ae"); b.disabled = true;
      if (cuentaParaMi(c.id)) await D.guardarAutoeval(c.id, r.aciertos, r.total, r.resp).catch(() => {});
      prog.autoeval[c.id] = { aciertos: r.aciertos, total: r.total, fecha: new Date().toISOString() };
      const bien = r.aciertos / r.total >= APROBADO;
      $("#aer").innerHTML = `<div class="resultado ${bien ? "ok" : "ko"} aparece"><div class="cifra">${r.aciertos}/${r.total}</div>
        <p style="margin:.6em 0 1em">${bien ? "Bien. Puedes seguir con la siguiente cápsula." : "Repasa las respuestas marcadas: en el test final contarán."}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap">${sig ? `<a class="btn btn-pri" href="#/c/${sig.id}">Siguiente: ${esc(sig.titulo)} →</a>` : `<a class="btn btn-pri" href="#/evaluacion">Ir a la evaluación →</a>`}<button class="btn btn-sec" onclick="location.reload()">Repetir</button></div></div>`;
    };
  }

  /* ---------- Todo seguido ---------- */
  async function vistaSeguido(que) {
    const bloques = que === "todo" ? bloquesVer() : bloquesVer().filter(b => b.id === que);
    if (!bloques.length) return vistaNoEncontrada();
    const caps = bloques.flatMap(b => b.capsulas.map(c => ({ ...c, bloque: b })));
    const pubs = publicadas(caps);
    let actual = Math.max(0, pubs.findIndex(c => !hecha(c.id)));
    const titulo = que === "todo" ? "Todo el onboarding" : bloques[0].titulo;
    marco(`
      <section class="oscuro"><div class="envoltura">
        <div style="padding-top:34px"><div class="migas"><a href="#/recorrido">Recorrido</a></div><p class="kicker">Todo seguido</p><h1 style="margin-bottom:0">${esc(titulo)}</h1></div>
        <div class="seguido">
          <div><div class="reproductor" id="rep"></div><p id="info" style="margin-top:14px"></p></div>
          <div class="lista" id="lista"></div>
        </div>
      </div></section>`, "recorrido");
    function lista() {
      $("#lista").innerHTML = caps.map(c => {
        const i = pubs.indexOf(c), pub = i >= 0;
        return `<button ${pub ? `data-i="${i}"` : "disabled"} class="${pub && i === actual ? "actual" : ""}"><span class="n">${esc(c.id)}</span><span style="flex:1">${esc(c.titulo)}</span><span>${!pub ? "·" : hecha(c.id) ? "✓" : ""}</span></button>`;
      }).join("");
      $("#lista").querySelectorAll("[data-i]").forEach(b => b.onclick = () => { actual = Number(b.dataset.i); poner(true); });
    }
    async function poner(auto) {
      lista();
      if (!pubs.length) { $("#rep").innerHTML = `<div class="vacio"><strong>Aún no hay cápsulas publicadas</strong>Este bloque está en preparación.</div>`; return; }
      const c = pubs[actual], ultimo = actual === pubs.length - 1;
      $("#info").innerHTML = `<b>${esc(c.id)} · ${esc(c.titulo)}</b> · <span style="color:#C9D3E6">${actual + 1} de ${pubs.length} disponibles</span>`;
      await montarVideo($("#rep"), c, {
        autoplay: auto, saltarEntrada: actual > 0, saltarCierre: !ultimo,
        alTerminar: () => { if (!ultimo) { actual++; poner(true); } else { $("#info").innerHTML = `Has llegado al final. <a href="#/evaluacion" style="color:var(--acento)">Ir a la evaluación →</a>`; lista(); } }
      });
    }
    poner(false);
  }

  /* ---------- Organigrama ---------- */
  function organigramaHTML() {
    const o = K.organigrama;
    const correo = c => c ? `<a href="mailto:${esc(c)}">${esc(c)}</a>` : "";
    const nodo = (cls, kicker, titulo, sub, mail) => `<div class="nodo ${cls}">${kicker ? `<div class="kick">${esc(kicker)}</div>` : ""}<b>${esc(titulo)}</b>${sub ? `<div class="cargo">${sub}</div>` : ""}${mail ? correo(mail) : ""}</div>`;
    const area = a => {
      let h = nodo("media", "Área", a.titulo.replace(/^Área (de )?/, ""), `${esc(a.rol)}: ${esc(a.nombre)}${a.nota ? `<br><span class="nota">${esc(a.nota)}</span>` : ""}`, a.correo);
      if (a.coordinaciones) {
        h += `<div class="rama">${a.coordinaciones.map(c => `<div class="sub">${nodo("", "Coordinación", c.titulo, c.coord.map(p => `${esc(p.nombre)}<br>${correo(p.correo)}`).join("<br>"), "")}</div>`).join("")}</div>`;
        if (a.tecnicos) h += `<div class="rama"><div class="sub">${nodo("suave", "Técnicos del área", "Equipo técnico", a.tecnicos.map(p => `${esc(p.nombre)}<br>${correo(p.correo)}`).join("<br>"), "")}</div></div>`;
      }
      if (a.cadena) h += `<div class="rama">${a.cadena.map((c, i) => `<div class="sub" style="margin-left:${i * 22}px">${nodo(i ? "suave" : "", "", c.titulo, esc(c.texto), "")}</div>`).join("")}</div>`;
      return `<div class="col">${h}</div>`;
    };
    return `<div class="org" data-anim="org">
      <div class="cabeza"><div></div>${nodo("top", "", o.direccion.titulo, esc(o.direccion.nombre), "")}
        <div class="adj">${nodo("", "", o.adjunta.titulo, esc(o.adjunta.nombre), o.adjunta.correo)}</div></div>
      <div class="vline"></div>
      <div class="fila cuatro">${o.areas.map(area).join("")}</div>
    </div>`;
  }
  function vistaOrganigrama() {
    const o = K.organigrama;
    marco(`
      <section class="oscuro sec-compacta" style="position:relative;overflow:hidden">${FLOR("", "width:600px;right:-160px;top:-180px")}
        <div class="envoltura" style="position:relative"><p class="kicker">Organización</p><h1 style="margin-bottom:12px">Quién es <span class="acento">quién.</span></h1>
        <p style="max-width:620px">Las personas a las que vas a acudir y cómo contactar con cada área.</p></div>
      </section>
      <section class="seccion"><div class="envoltura">
        ${organigramaHTML()}
        <p class="kicker" style="margin-top:56px">Fuera de la oficina</p><h2>Nuestra <span class="acento">red.</span></h2>
        <div class="red">${o.red.map((r, i) => `<div class="tarjeta ${i ? "" : "destacada"}" style="min-height:0"><h3>${esc(r.titulo)}</h3><p style="margin:0">${esc(r.texto)}</p></div>`).join("")}</div>
      </div></section>`, "organigrama");
    animarAlVer();
  }

  /* ---------- Documentos ---------- */
  // El catálogo vive en la base de datos (tabla documentos): ella decide qué ve cada persona. Un administrador recibe todos, también los ocultos.
  const CATEGORIAS = ["Conoce Arestora", "Normativa y protocolos", "Selección · Guías", "Selección · Plantillas y listas", "PAMEE"];
  const PUBLICOS = { matriz: "Equipo de matriz", seleccion: "Equipo de selección", delegado: "Delegados/as", consultor: "Consultores/as homologados/as" };
  const EXT_DOC = ["pdf", "docx", "xlsx", "pptx", "png", "jpg", "jpeg"];
  let verComo = ""; // solo administradores: ver la página como la ve un tipo de persona
  // Un documento puede ser un archivo subido o, si no lo hay, un enlace oficial (p. ej. el BOE)
  const url = u => /^https:\/\//.test(u || "") ? u : "";
  const disponible = d => d.archivo || !!url(d.enlace);
  const filaDoc = (d, pie = "") => `<a class="doc" ${d.archivo ? `href="#" data-doc="${esc(d.ruta)}" data-nombre="${esc(d.nombre)}"` : url(d.enlace) ? `href="${esc(url(d.enlace))}" target="_blank" rel="noopener"` : `style="opacity:.6;cursor:default"`}><span class="ico">${esc(d.tipo)}</span><span style="flex:1;min-width:0">${esc(d.nombre)}${pie ? `<span style="display:block;font-size:12px;font-weight:400;color:var(--gris)">${pie}</span>` : ""}</span>${d.archivo ? "" : `<span style="font-size:12px;color:var(--gris)">${url(d.enlace) ? "Abrir ↗" : "Falta el archivo"}</span>`}</a>${url(d.comprobar) ? `<a href="${esc(url(d.comprobar))}" target="_blank" rel="noopener" style="display:block;padding:0 16px 12px 66px;margin-top:-6px;font-size:13px">Comprobar si sigue vigente ↗</a>` : ""}`;
  function activarDescargas(raiz = document) {
    raiz.querySelectorAll("[data-doc]").forEach(a => a.onclick = async e => { e.preventDefault(); try { location.href = await D.urlDocumento(a.dataset.doc, a.dataset.nombre); } catch (er) { alert("No se pudo descargar"); } });
  }
  async function vistaDocumentos(aviso) {
    const admin = perfil.rol === "admin" && !esRed();
    let todos = null; try { todos = await D.documentos(); } catch (e) {}
    const gestiona = admin && !verComo;
    // Lo que aún no tiene archivo ni enlace solo lo ve quien gestiona
    const docs = (todos || []).filter(d => (gestiona || disponible(d)) && (!(admin && verComo) || (!d.oculto && (d.para.includes(verComo) || (verComo === "seleccion" && d.para.includes("matriz"))))));
    const mias = new Set(capsDe(perfil).map(c => c.id));
    const cats = [...new Set(docs.map(d => d.categoria))].sort((x, y) => { const i = CATEGORIAS.indexOf(x), j = CATEGORIAS.indexOf(y); return (i < 0 ? 99 : i) - (j < 0 ? 99 : j) || x.localeCompare(y, "es"); });
    const pie = d => { const cs = d.capsulas.filter(x => admin || mias.has(x)); return [cs.length ? `Se explica en ${esc(cs.join(", "))}` : "", gestiona ? `Lo ven: ${esc(d.para.map(k => PUBLICOS[k] || k).join(", "))}` : ""].filter(Boolean).join(" · "); };
    const mini = "padding:6px 12px;font-size:12px";
    const tarjeta = d => !gestiona ? `<div style="background:#fff;border-radius:14px">${filaDoc(d, pie(d))}</div>` : `<div style="background:#fff;border-radius:14px;padding-bottom:12px${d.oculto ? ";outline:1.5px dashed var(--gris)" : ""}">${filaDoc(d, pie(d))}
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:0 16px">${d.oculto ? `<span class="estado repetir">Oculto</span>` : ""}<button class="btn btn-sec" style="${mini}" data-ed="${esc(d.id)}">${disponible(d) ? "Editar" : "Editar · subir archivo"}</button><button class="btn btn-sec" style="${mini}" data-oc="${esc(d.id)}">${d.oculto ? "Mostrar" : "Ocultar"}</button><button class="btn btn-sec" style="${mini}" data-el="${esc(d.id)}">Eliminar</button><span class="error" role="alert"></span></div></div>`;
    marco(`
      <section class="oscuro sec-compacta"><div class="envoltura"><p class="kicker">Biblioteca</p><h1 style="margin-bottom:12px">Todo lo que vas a <span class="acento">usar.</span></h1>
        <p style="max-width:620px">Manuales, plantillas y guías, por categorías. Cada documento también aparece debajo de la cápsula que lo explica.</p></div></section>
      <section class="seccion"><div class="envoltura">
        ${aviso ? `<div class="resultado ok aparece" role="status" style="margin:0 0 24px">${esc(aviso)}</div>` : ""}
        ${admin ? `<div style="display:flex;gap:14px;flex-wrap:wrap;align-items:end;margin-bottom:30px">${verComo ? "" : `<button class="btn btn-pri" id="nuevo">Subir documento</button>`}
          <label style="font-size:13px;font-weight:600;color:var(--gris)">Ver como<select id="vercomo" style="margin-top:6px"><option value="">Administrador (gestionar)</option>${Object.entries(PUBLICOS).map(([k, t]) => `<option value="${k}" ${verComo === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label></div><div id="fdoc"></div>` : ""}
        ${!todos ? `<p class="error">No se pudieron cargar los documentos. Recarga la página.</p>` : cats.length ? cats.map((g, i) => { const ds = docs.filter(d => d.categoria === g); return `<section aria-labelledby="cat${i}" style="margin-bottom:40px"><h2 class="kicker" id="cat${i}">${esc(g)} (${ds.length})</h2>
          <div class="docs" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,340px),1fr))">${ds.map(tarjeta).join("")}</div></section>`; }).join("")
          : `<div class="nada">Todavía no hay documentos para ti.</div>`}
      </div></section>`, "documentos");
    activarDescargas();
    if (!admin) return;
    $("#vercomo").onchange = e => { verComo = e.target.value; vistaDocumentos(); };
    if ($("#nuevo")) $("#nuevo").onclick = () => formDocumento(null, todos || []);
    const doc = id => todos.find(d => d.id === id);
    document.querySelectorAll("[data-ed]").forEach(b => b.onclick = () => formDocumento(doc(b.dataset.ed), todos));
    const falla = (b, e) => { b.disabled = false; b.parentElement.querySelector(".error").textContent = e.message || "No se pudo guardar"; };
    document.querySelectorAll("[data-oc]").forEach(b => b.onclick = async () => {
      const d = doc(b.dataset.oc); b.disabled = true;
      try { await D.guardarDocumento({ id: d.id, oculto: !d.oculto }); await vistaDocumentos(d.oculto ? `«${d.nombre}» vuelve a estar visible.` : `«${d.nombre}» está oculto: solo lo ven los administradores.`); } catch (e) { falla(b, e); }
    });
    // Eliminar pide un segundo clic: borra también el archivo y no se puede deshacer
    document.querySelectorAll("[data-el]").forEach(b => b.onclick = async () => {
      const d = doc(b.dataset.el);
      if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.textContent = "Sí, eliminar para siempre"; b.style.cssText += ";background:var(--aviso);border-color:var(--aviso);color:#fff"; setTimeout(() => { if (b.isConnected && !b.disabled) { delete b.dataset.seguro; b.textContent = "Eliminar"; b.style.cssText = mini; } }, 6000); return; }
      b.disabled = true;
      try { await D.borrarDocumento(d); await vistaDocumentos(`«${d.nombre}» se ha eliminado.`); } catch (e) { falla(b, e); }
    });
  }
  function formDocumento(d, todos) {
    const c = $("#fdoc"), cats = [...new Set([...CATEGORIAS, ...todos.map(x => x.categoria)])], ids = new Set(K.bloques.flatMap(b => b.capsulas.map(x => x.id)));
    c.innerHTML = `<p class="kicker">${d ? `Editar · ${esc(d.nombre)}` : "Subir documento"}</p><form class="formu" style="margin-bottom:36px">
        <label style="grid-column:1/-1">${d ? (d.archivo ? "Sustituir el archivo (opcional)" : "Archivo (aún no está subido)") : "Archivo"} · PDF, Word, Excel, PowerPoint o imagen<input type="file" name="archivo" accept="${EXT_DOC.map(x => "." + x).join(",")}" ></label>
        <label>Nombre<input type="text" name="nombre" maxlength="140" required value="${esc(d ? d.nombre : "")}"></label>
        <label>Categoría<select name="categoria">${cats.map(x => `<option ${d && d.categoria === x ? "selected" : ""}>${esc(x)}</option>`).join("")}<option value="__nueva">Nueva categoría…</option></select><input type="text" name="nueva" maxlength="60" placeholder="Nombre de la categoría" aria-label="Nombre de la categoría nueva" class="oculto"></label>
        <label>Cápsulas donde aparece (opcional)<input type="text" name="capsulas" placeholder="C3, C16" value="${esc(d ? d.capsulas.join(", ") : "")}"></label>
        <label>Enlace oficial, si no hay archivo (opcional)<input type="text" name="enlace" inputmode="url" placeholder="https://www.boe.es/…" value="${esc((d && d.enlace) || "")}"></label>
        <label>Página para comprobar si sigue vigente (opcional)<input type="text" name="comprobar" inputmode="url" placeholder="https://…" value="${esc((d && d.comprobar) || "")}"></label>
        <div style="grid-column:1/-1;font-size:13px;font-weight:600;color:var(--gris)">¿Quién lo ve?<span class="checks" style="margin-top:10px">${Object.entries(PUBLICOS).map(([k, t]) => `<label><input type="checkbox" name="para" value="${k}" ${(d ? d.para.includes(k) : k === "matriz") ? "checked" : ""}> ${esc(t)}</label>`).join("")}</span></div>
        <div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" type="submit">${d ? "Guardar" : "Subir"}</button><button class="btn btn-sec" type="button" data-cancelar>Cancelar</button></div>
        <div class="error" style="grid-column:1/-1" role="alert"></div></form>`;
    const f = c.querySelector("form"), err = f.querySelector(".error");
    f.categoria.onchange = () => { const n = f.categoria.value === "__nueva"; f.nueva.classList.toggle("oculto", !n); f.nueva.required = n; if (n) f.nueva.focus(); };
    f.archivo.onchange = () => { const fi = f.archivo.files[0]; if (fi && !f.nombre.value) f.nombre.value = fi.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "); };
    f.querySelector("[data-cancelar]").onclick = () => { c.innerHTML = ""; };
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      const archivo = f.archivo.files[0] || null, para = [...f.querySelectorAll("[name=para]:checked")].map(x => x.value);
      const capsulas = [...new Set(f.capsulas.value.toUpperCase().split(/[\s,;]+/).filter(Boolean))], malas = capsulas.filter(x => !ids.has(x));
      const nombre = f.nombre.value.trim(), categoria = (f.categoria.value === "__nueva" ? f.nueva.value : f.categoria.value).trim();
      if (!nombre || !categoria) { err.textContent = "Pon un nombre y una categoría."; return; }
      if (!para.length) { err.textContent = "Marca quién lo ve. Si no debe verlo nadie todavía, súbelo y pulsa «Ocultar»."; return; }
      const enlace = f.enlace.value.trim() || null, comprobar = f.comprobar.value.trim() || null;
      if ([enlace, comprobar].some(u => u && !url(u))) { err.textContent = "Los enlaces tienen que empezar por https://"; return; }
      if (!d && !archivo && !enlace) { err.textContent = "Elige un archivo o pon un enlace."; return; }
      if (malas.length) { err.textContent = `No existe la cápsula ${malas.join(", ")}.`; return; }
      if (archivo && !EXT_DOC.includes(archivo.name.split(".").pop().toLowerCase())) { err.textContent = "Ese tipo de archivo no se admite. Usa PDF, Word, Excel, PowerPoint o imagen."; return; }
      const b = f.querySelector("button[type=submit]"); b.disabled = true; b.textContent = archivo ? "Subiendo…" : "Guardando…";
      try { await D.guardarDocumento({ ...(d ? { id: d.id } : {}), nombre, categoria, para, capsulas, enlace, comprobar, ...(!d && !archivo ? { archivo: false, tipo: /boe\.es\//.test(enlace) ? "BOE" : "WEB", ruta: `docs/enlace-${Date.now().toString(36)}` } : {}) }, archivo, d); await vistaDocumentos(d ? `«${nombre}» se ha guardado.` : `«${nombre}» ya está disponible.`); scrollTo({ top: 0, behavior: "smooth" }); }
      catch (e) { err.textContent = e.message || "No se pudo guardar"; b.disabled = false; b.textContent = d ? "Guardar" : "Subir"; }
    };
    c.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- Trámites ---------- */
  function vistaTramites(aviso) {
    const admin = perfil.rol === "admin" && !esRed(), mios = tramitesDe(perfil);
    const mini = "padding:6px 12px;font-size:12px";
    const tarjeta = t => {
      const d = t.documento, listo = d && d.archivo && !d.oculto;
      const cuerpo = t.tipo === "externo"
        ? (t.hecho ? `<div><span class="estado hecha">Gestionado ✓</span></div>` : `<div><span class="estado">Pendiente</span></div>`)
        : t.hecho ? `<p style="margin:0"><span class="estado hecha">Aceptado el ${fecha(t.hecho.fecha)} ✓</span></p>${listo ? filaDoc(d) : ""}`
        : !listo ? `<div><span class="estado">El documento se añadirá en breve</span></div>`
        : `${t.antes ? `<p style="margin:0;font-size:14px"><b>El documento ha cambiado.</b> Léelo y acéptalo otra vez.</p>` : ""}${filaDoc(d, "1. Ábrelo y léelo")}
          <label style="flex-direction:row;gap:10px;align-items:flex-start;font-size:14px;font-weight:500;color:var(--noche)"><input type="checkbox" data-lei="${esc(t.id)}" disabled style="width:18px;height:18px;margin-top:2px;flex:none"> <span>2. Yo, <b>${esc(perfil.nombre)}</b>, ${t.compromiso === false ? `he recibido y leído «${esc(d.nombre)}».` : `he leído «${esc(d.nombre)}», lo entiendo y me comprometo a cumplirlo.`}</span></label>
          <div><button class="btn btn-pri" data-acepta="${esc(t.id)}" disabled>Aceptar</button></div><div class="error" role="alert"></div>`;
      return `<article class="formu" style="grid-template-columns:1fr;align-content:start" data-tram="${esc(t.id)}"><h3 style="margin:0">${esc(t.nombre)}</h3>${t.descripcion ? `<p style="margin:0;font-size:14px;color:var(--gris)">${esc(t.descripcion)}</p>` : ""}${cuerpo}</article>`;
    };
    const grupo = (tit, l) => l.length ? `<section style="margin-bottom:40px"><h2 class="kicker">${tit} (${l.filter(t => t.hecho).length} de ${l.length})</h2><div style="display:grid;gap:14px;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr))">${l.map(tarjeta).join("")}</div></section>` : "";
    marco(`
      <section class="oscuro sec-compacta"><div class="envoltura"><p class="kicker">Trámites</p><h1 style="margin-bottom:12px">Lo que hay que <span class="acento">dejar hecho.</span></h1>
        <p style="max-width:620px">Unos documentos se leen y se aceptan aquí. Otros trámites se hacen fuera y tu responsable los marca cuando están gestionados.</p></div></section>
      <section class="seccion"><div class="envoltura">
        ${aviso ? `<div class="resultado ok aparece" role="status" style="margin:0 0 24px">${esc(aviso)}</div>` : ""}
        ${mios.length ? grupo("Leer y aceptar", mios.filter(t => t.tipo === "aceptar")) + grupo("Se hacen fuera de esta web", mios.filter(t => t.tipo === "externo")) : `<div class="nada" style="margin-bottom:40px">No tienes ningún trámite.</div>`}
        ${admin ? `<h2 class="kicker">Gestionar trámites (solo administradores)</h2><p style="font-size:14px;color:var(--gris)">Los borradores no los ve nadie más. Para activar uno de «Leer y aceptar», elige antes su documento.</p>
          <div style="margin-bottom:18px"><button class="btn btn-pri" id="tnuevo">Nuevo trámite</button></div><div id="ftram"></div>
          <div class="docs">${TRAM.lista.map(t => `<div style="background:#fff;border-radius:14px;padding:14px 16px;display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span style="flex:1;min-width:220px"><b>${esc(t.nombre)}</b><span style="display:block;font-size:12px;color:var(--gris)">${t.tipo === "aceptar" ? `Leer y aceptar · ${t.documento ? `Documento: ${esc(t.documento.nombre)}${t.documento.archivo ? "" : " (falta subir el archivo)"}` : "Falta elegir el documento"}` : "Se hace fuera"} · Para: ${esc(t.para.map(k => PUBLICOS[k]).join(", "))}</span></span>
            <span class="estado ${t.activo ? "hecha" : "repetir"}">${t.activo ? "Activo" : "Borrador"}</span><button class="btn btn-sec" style="${mini}" data-tact="${esc(t.id)}">${t.activo ? "Desactivar" : "Activar"}</button><button class="btn btn-sec" style="${mini}" data-ted="${esc(t.id)}">Editar</button><button class="btn btn-sec" style="${mini}" data-tel="${esc(t.id)}">Eliminar</button><span class="error" role="alert"></span></div>`).join("")}</div>` : ""}
      </div></section>`, "tramites");
    activarDescargas();
    document.querySelectorAll("[data-tram]").forEach(a => {
      const doc = a.querySelector("[data-doc]"), ch = a.querySelector("[data-lei]"), b = a.querySelector("[data-acepta]"); if (!ch) return;
      // La casilla se activa al abrir el documento
      doc.addEventListener("click", () => { ch.disabled = false; });
      ch.onchange = () => { b.disabled = !ch.checked; };
      b.onclick = async () => {
        b.disabled = true;
        try { await D.aceptarTramite(b.dataset.acepta); await cargarTramites(); vistaTramites("Aceptado. Queda guardado con la fecha de hoy."); }
        catch (e) { a.querySelector(".error").textContent = e.message || "No se pudo guardar"; b.disabled = false; }
      };
    });
    if (!admin) return;
    const tr = id => TRAM.lista.find(t => t.id === id), falla = (b, e) => { b.disabled = false; b.parentElement.querySelector(".error").textContent = e.message || "No se pudo guardar"; };
    $("#tnuevo").onclick = () => formTramite(null);
    document.querySelectorAll("[data-ted]").forEach(b => b.onclick = () => formTramite(tr(b.dataset.ted)));
    document.querySelectorAll("[data-tact]").forEach(b => b.onclick = async () => {
      const t = tr(b.dataset.tact), mal = !t.activo && problemaTramite(t); if (mal) return falla(b, new Error(mal));
      b.disabled = true;
      try { await D.guardarTramite({ id: t.id, activo: !t.activo }); await cargarTramites(); vistaTramites(t.activo ? `«${t.nombre}» está desactivado. Lo ya aceptado se conserva.` : `«${t.nombre}» está activo.`); } catch (e) { falla(b, e); }
    });
    document.querySelectorAll("[data-tel]").forEach(b => b.onclick = async () => {
      if (!b.dataset.seguro) { b.dataset.seguro = "1"; b.textContent = "Sí, eliminar"; return; }
      b.disabled = true; const t = tr(b.dataset.tel);
      try { await D.borrarTramite(t.id); await cargarTramites(); vistaTramites(`«${t.nombre}» se ha eliminado.`); } catch (e) { falla(b, e); }
    });
  }
  // Un trámite de «Leer y aceptar» necesita un documento subido, visible y que puedan abrir todos sus destinatarios
  function problemaTramite(t) {
    if (t.tipo !== "aceptar") return "";
    const d = t.documento; if (!d) return "Antes de activarlo, pulsa «Editar» y elige su documento.";
    if (!d.archivo) return "Antes de activarlo, sube el archivo en Documentos.";
    if (d.oculto) return "Su documento está oculto: muéstralo antes en Documentos.";
    const fuera = t.para.filter(k => !d.para.includes(k) && !(k === "seleccion" && d.para.includes("matriz")));
    return fuera.length ? `«${d.nombre}» no lo ven: ${fuera.map(k => PUBLICOS[k]).join(", ")}. Cámbialo en Documentos.` : "";
  }
  async function formTramite(t) {
    const c = $("#ftram"), docs = await D.documentos().catch(() => []);
    c.innerHTML = `<form class="formu" style="margin-bottom:24px">
        <label>Nombre<input type="text" name="nombre" maxlength="140" required value="${esc(t ? t.nombre : "")}"></label>
        <label>Cómo se hace<select name="tipo" ${t ? "disabled" : ""}><option value="aceptar">Leer y aceptar aquí</option><option value="externo" ${t && t.tipo === "externo" ? "selected" : ""}>Se hace fuera (solo se marca)</option></select></label>
        <label data-doc-campo>Documento<select name="doc"><option value="">Elegir…</option>${docs.map(d => `<option value="${esc(d.id)}" ${t && t.documento_id === d.id ? "selected" : ""}>${esc(d.nombre)}${d.archivo ? "" : " (sin archivo subido)"}</option>`).join("")}</select></label>
        <label data-doc-campo2>Qué declara la persona<select name="compromiso"><option value="1">Lo ha leído y se compromete a cumplirlo</option><option value="" ${t && t.compromiso === false ? "selected" : ""}>Lo ha recibido y leído</option></select></label>
        <label style="grid-column:1/-1">Explicación para la persona<textarea name="descripcion" rows="2" maxlength="400">${esc(t ? t.descripcion : "")}</textarea></label>
        <div style="grid-column:1/-1;font-size:13px;font-weight:600;color:var(--gris)">¿A quién le toca?<span class="checks" style="margin-top:10px">${Object.entries(PUBLICOS).map(([k, x]) => `<label><input type="checkbox" name="para" value="${k}" ${(t ? t.para.includes(k) : k === "matriz") ? "checked" : ""}> ${esc(x)}</label>`).join("")}</span></div>
        <div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" type="submit">Guardar</button><button class="btn btn-sec" type="button" data-cancelar>Cancelar</button></div><div class="error" style="grid-column:1/-1" role="alert"></div></form>`;
    const f = c.querySelector("form"), err = f.querySelector(".error"), ver = () => c.querySelectorAll("[data-doc-campo],[data-doc-campo2]").forEach(e => e.classList.toggle("oculto", f.tipo.value !== "aceptar"));
    f.tipo.onchange = ver; ver(); f.querySelector("[data-cancelar]").onclick = () => { c.innerHTML = ""; };
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      const para = [...f.querySelectorAll("[name=para]:checked")].map(x => x.value); if (!para.length) { err.textContent = "Marca a quién le toca."; return; }
      const datos = { nombre: f.nombre.value.trim(), tipo: f.tipo.value, descripcion: f.descripcion.value.trim(), documento_id: f.tipo.value === "aceptar" ? (f.doc.value || null) : null, para, compromiso: !!f.compromiso.value };
      const mal = t && t.activo && problemaTramite({ ...datos, documento: docs.find(d => d.id === datos.documento_id) }); if (mal) { err.textContent = mal; return; }
      const b = f.querySelector("[type=submit]"); b.disabled = true;
      try { await D.guardarTramite({ ...(t ? { id: t.id } : {}), ...datos }); await cargarTramites(); vistaTramites(t ? `«${datos.nombre}» se ha guardado.` : `«${datos.nombre}» se ha creado como borrador.`); }
      catch (e) { err.textContent = e.message || "No se pudo guardar"; b.disabled = false; }
    };
    c.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ---------- Evaluación ---------- */
  function vistaEvaluacion() {
    const its = perfil.itinerarios || ["comun"];
    const av = prog.autovaloracion;
    marco(`
      <section class="oscuro sec-compacta" style="position:relative;overflow:hidden">${FLOR("", "width:600px;right:-160px;top:-180px")}
        <div class="envoltura" style="position:relative"><p class="kicker">Evaluación</p><h1 style="margin-bottom:12px">Comprueba lo que <span class="acento">has aprendido.</span></h1>
        <p style="max-width:640px">Un test por itinerario, con preguntas al azar de cada cápsula. Se aprueba con un 80 %. Si fallas, repasas solo las cápsulas de las preguntas falladas.</p></div>
      </section>
      <section class="seccion"><div class="envoltura">
        <div class="rejilla">
          ${its.map(it => {
            const e = estadoTest(it), ult = e.intentos[e.intentos.length - 1];
            const txt = e.sinContenido ? "Este itinerario aún está en preparación."
              : e.aprobado ? `Aprobado con un ${Math.round(e.intentos.find(i => i.aprobado).nota * 100)} %.`
              : e.bloqueado ? "Has suspendido dos veces. Tu responsable ya lo sabe: hablad y te desbloqueará el test."
              : e.pendientes.length ? `Te faltan por ver: ${e.pendientes.map(c => c.id).join(", ")}.`
              : ult ? `Último intento: ${Math.round(ult.nota * 100)} %. Ya puedes repetirlo.` : "Ya puedes hacer el test.";
            return `<div class="tarjeta ${e.disponible ? "destacada" : ""}"><span class="num">TEST</span><h3>${esc(K.itinerarios[it].nombre)}</h3><p style="margin:0;font-size:15px">${esc(txt)}</p>
              <div class="pie">${e.disponible ? `<a class="btn btn-pri" href="#/test/${it}">Empezar el test</a>` : e.aprobado ? `<span class="estado hecha">Aprobado ✓</span>` : `<span class="estado ${e.bloqueado ? "repetir" : ""}">${e.bloqueado ? "Bloqueado" : "No disponible"}</span>`}</div></div>`;
          }).join("")}
          <div class="tarjeta"><span class="num">AUTOVALORACIÓN</span><h3>¿Cómo te ves?</h3><p style="margin:0;font-size:15px">${av ? `Enviada el ${fecha(av.fecha)}.` : "Aparte del test: cuéntanos qué tienes claro y qué no."}</p><div class="pie"><a class="btn btn-sec" href="#/autovaloracion">${av ? "Revisar" : "Hacerla"}</a></div></div>
          ${esConsultor() && !homologadoPrevio() ? `<div class="tarjeta ${testsAprobados() && !compromisoOk() ? "destacada" : ""}"><span class="num">COMPROMISO</span><h3>Tu compromiso con el PAMEE</h3><p style="margin:0;font-size:15px">${compromisoOk() ? `Firmado el ${fecha((prog.vistas.COMPROMISO || {}).actualizado)}.` : testsAprobados() ? "Último paso antes de tu homologación." : "Se desbloquea al aprobar el test."}</p><div class="pie">${compromisoOk() ? `<span class="estado hecha">Firmado ✓</span>` : testsAprobados() ? `<a class="btn btn-pri" href="#/compromiso">Leer y firmar</a>` : `<span class="estado">Pendiente</span>`}</div></div>` : ""}
          <div class="tarjeta"><span class="num">CERTIFICADO</span><h3>${esConsultor() ? "Certificado de homologación" : "Onboarding completado"}</h3><p style="margin:0;font-size:15px">${homologadoPrevio() ? "Ya estabas homologado/a: no repites la homologación. Los vídeos te quedan como consulta." : certificadoListo() ? "Ya lo tienes." : pendienteValidar() ? "Has firmado el compromiso. Recursos Humanos está validando tu homologación; te avisaremos." : esConsultor() ? "Se desbloquea al aprobar el test, firmar el compromiso y recibir el OK de Recursos Humanos." : "Se desbloquea al aprobar todos tus tests."}</p><div class="pie">${certificadoListo() ? `<a class="btn btn-pri" href="#/certificado">Ver certificado</a>` : `<span class="estado ${pendienteValidar() ? "nueva" : ""}">${pendienteValidar() ? "En validación" : "Pendiente"}</span>`}</div></div>
        </div>
      </div></section>`, "evaluacion");
  }

  async function vistaTest(it) {
    const e = estadoTest(it);
    if (!e.disponible) return vistaEvaluacion();
    // Hasta 2 preguntas al azar por cápsula; orden y opciones al azar.
    const qs = mezclar(e.caps.flatMap(c => mezclar((c.preguntas || []).map(q => ({ ...q, cap: c.id }))).slice(0, 2))).map(q => ({ ...q, orden: mezclar(q.o.map((_, i) => i)) }));
    marco(`
      <section class="oscuro sec-compacta"><div class="envoltura"><div class="migas"><a href="#/evaluacion">Evaluación</a></div><p class="kicker">Test · ${esc(K.itinerarios[it].nombre)}</p>
        <h1 style="margin-bottom:8px">${qs.length} preguntas. <span class="acento">80 % para aprobar.</span></h1><p>Intento nº ${e.intentos.length + 1}.</p></div></section>
      <section class="seccion"><div class="envoltura" style="max-width:820px"><div id="t">${preguntasHTML(qs, "t")}</div>
        <div style="margin-top:22px"><button class="btn btn-pri" id="env">Entregar el test</button></div><div id="tr"></div></div></section>`, "evaluacion");
    $("#env").onclick = async () => {
      const raiz = $("#t");
      if (!todasRespondidas(raiz, qs.length, "t")) { $("#tr").innerHTML = `<p class="error" style="margin-top:14px">Responde todas las preguntas antes de entregar.</p>`; return; }
      $("#env").disabled = true;
      const r = corregir(raiz, qs, "t"), nota = r.aciertos / r.total, ok = nota >= APROBADO;
      const falladas = [...new Set(r.fallos.map(q => q.cap))];
      const detalle = qs.map((q, i) => ({ c: q.cap, p: q.p, ok: r.resp[i] === q.c }));
      try { await D.guardarIntento(Number(nota.toFixed(4)), ok, ok ? [] : falladas, it, detalle); } catch (er) { $("#tr").innerHTML = `<p class="error">No se pudo guardar el resultado. Revisa la conexión y vuelve a intentarlo.</p>`; $("#env").disabled = false; return; }
      prog = await D.progreso();
      const e2 = estadoTest(it);
      $("#tr").innerHTML = `<div class="resultado ${ok ? "ok" : "ko"} aparece"><div class="cifra">${Math.round(nota * 100)} %</div>
        <p style="margin:.6em 0 1em">${ok ? "Aprobado. Enhorabuena." : e2.bloqueado ? "No has llegado al 80 % por segunda vez. Tu responsable lo verá en su panel: hablad y te desbloqueará el test." : `No has llegado al 80 %. Repasa estas cápsulas y vuelve a intentarlo: ${falladas.join(", ")}.`}</p>
        <div style="display:flex;gap:12px;flex-wrap:wrap">${ok ? (certificadoListo() ? `<a class="btn btn-pri" href="#/certificado">Ver mi certificado</a>` : testsAprobados() && !compromisoOk() ? `<a class="btn btn-pri" href="#/compromiso">Firmar el compromiso →</a>` : `<a class="btn btn-pri" href="#/evaluacion">Volver a la evaluación</a>`) : falladas.length && !e2.bloqueado ? `<a class="btn btn-pri" href="#/c/${falladas[0]}">Repasar ${esc(falladas[0])} →</a>` : `<a class="btn btn-pri" href="#/evaluacion">Volver</a>`}<a class="btn btn-sec" href="#/autovaloracion">Autovaloración</a></div></div>`;
      window.scrollTo({ top: $("#tr").offsetTop - 90, behavior: "smooth" });
    };
  }

  function vistaAutovaloracion() {
    const bl = bloquesDe(perfil), prev = (prog.autovaloracion || {}).datos || {};
    marco(`
      <section class="oscuro sec-compacta"><div class="envoltura"><div class="migas"><a href="#/evaluacion">Evaluación</a></div><p class="kicker">Autovaloración</p>
        <h1 style="margin-bottom:8px">¿Cómo te <span class="acento">ves?</span></h1><p style="max-width:640px">No cuenta para la nota. Nos ayuda a saber qué reforzar contigo.</p></div></section>
      <section class="seccion"><div class="envoltura" style="max-width:820px"><form id="f" class="preguntas">
        ${bl.map(b => `<div class="preg"><h4>${esc(b.titulo)}: ¿lo tienes claro?</h4><div class="escala">${[1, 2, 3, 4, 5].map(n => `<label><input type="radio" name="${b.id}" value="${n}" ${prev[b.id] == n ? "checked" : ""}>${n}</label>`).join("")}</div>
          <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--gris);margin-top:6px"><span>Nada claro</span><span>Muy claro</span></div></div>`).join("")}
        <div class="preg"><h4>¿Qué te gustaría que te explicaran mejor?</h4><textarea name="mejor" rows="3">${esc(prev.mejor || "")}</textarea></div>
        <div class="preg"><h4>¿Qué te ha resultado más útil?</h4><textarea name="util" rows="3">${esc(prev.util || "")}</textarea></div>
        <div><button class="btn btn-pri" type="submit">Enviar</button> <span id="ok" style="margin-left:12px;color:var(--ok);font-weight:600"></span></div>
      </form></div></section>`, "evaluacion");
    $("#f").onsubmit = async ev => {
      ev.preventDefault(); const fd = new FormData(ev.target), d = {}; for (const [k, v] of fd.entries()) d[k] = v;
      await D.guardarAutovaloracion(d); prog.autovaloracion = { datos: d, fecha: new Date().toISOString() };
      $("#ok").textContent = "Gracias. Guardada.";
    };
  }

  function vistaCompromiso() {
    if (homologadoPrevio()) return vistaCertificado();
    if (!esConsultor() || !testsAprobados()) return vistaEvaluacion();
    const h = K.homologacion, hecho = compromisoOk();
    marco(`
      <section class="oscuro sec-compacta"><div class="envoltura"><div class="migas"><a href="#/evaluacion">Evaluación</a></div><p class="kicker">Homologación · Último paso</p>
        <h1 style="margin-bottom:8px">Tu compromiso con <span class="acento">el PAMEE.</span></h1><p style="max-width:640px">Has aprobado. Lee y firma el compromiso de colaboración. Después, Recursos Humanos valida tu homologación y recibes el certificado.</p></div></section>
      <section class="seccion"><div class="envoltura" style="max-width:820px"><div class="compromiso">
        <p class="kicker">Compromiso de colaboración</p>
        ${h.compromiso.map(t => `<blockquote>${esc(t)}</blockquote>`).join("")}
        ${hecho ? `<p><span class="estado hecha">Firmado el ${fecha((prog.vistas.COMPROMISO || {}).actualizado)} ✓</span></p>${certificadoListo() ? `<a class="btn btn-pri" href="#/certificado">Ver mi certificado</a>` : `<p style="margin:0">Recursos Humanos está validando tu homologación. Cuando dé el OK, tu certificado aparecerá en Evaluación.</p>`}`
          : `<label style="display:flex;gap:12px;align-items:flex-start;margin:20px 0;font-size:16px"><input type="checkbox" id="acepto" style="width:20px;height:20px;margin-top:3px"> <span>Yo, <b>${esc(perfil.nombre)}</b>, he leído el marco de trabajo del programa PAMEE y firmo este compromiso.</span></label>
          <button class="btn btn-pri" id="firmar" disabled>Firmar el compromiso</button> <span id="fe" class="error" style="margin-left:12px"></span>`}
      </div></div></section>`, "evaluacion");
    const ch = $("#acepto"), b = $("#firmar");
    if (!ch) return;
    ch.onchange = () => { b.disabled = !ch.checked; };
    b.onclick = async () => {
      b.disabled = true;
      try { await D.guardarVista("COMPROMISO", 100, true); } catch (e) { $("#fe").textContent = "No se pudo guardar. Revisa la conexión y reintenta."; b.disabled = false; return; }
      prog.vistas.COMPROMISO = { completada: true, porcentaje: 100, actualizado: new Date().toISOString() };
      vistaCompromiso();
    };
  }

  function vistaCertificado() {
    if (!certificadoListo()) return testsAprobados() ? vistaCompromiso() : vistaEvaluacion();
    if (esConsultor()) return certificadoHomologacion();
    const ap = prog.intentos.filter(i => i.aprobado), ult = ap[ap.length - 1];
    marco(`
      <div class="envoltura"><div class="certificado">${FLOR("claro-flor", "width:560px;right:-180px;bottom:-140px;opacity:.07")}
        <img src="assets/img/logo-color.png" alt="Grupo Arestora" style="height:40px;margin-bottom:56px">
        <p class="kicker">Certificado</p><h1>Onboarding <span class="acento">completado.</span></h1>
        <p style="margin:26px 0 0;color:var(--gris)">Grupo Arestora certifica que</p>
        <div class="nombre">${esc(perfil.nombre)}</div>
        <p style="max-width:560px">ha completado el onboarding de Grupo Arestora (${esc((perfil.itinerarios || ["comun"]).map(i => K.itinerarios[i].nombre).join(" e "))}) y ha superado su evaluación.</p>
        <div class="firma"><div><b>Grupo Arestora</b>Dirección General</div><div style="text-align:right"><b>${fecha(ult.fecha)}</b>Boiro</div></div>
      </div>
      <div class="no-imprimir" style="text-align:center;margin-bottom:40px"><button class="btn btn-pri" onclick="window.print()">Descargar en PDF</button></div></div>`, "evaluacion");
  }

  function certificadoHomologacion() {
    const h = K.homologacion, f = perfil.homologacion_validada || (prog.vistas.COMPROMISO || {}).actualizado;
    marco(`
      <div class="envoltura"><div class="certificado">${FLOR("claro-flor", "width:560px;right:-180px;bottom:-140px;opacity:.07")}
        <img src="assets/img/logo-color.png" alt="Grupo Arestora" style="height:40px;margin-bottom:56px">
        <p class="kicker">Certificado de homologación</p><h1>${esc(h.titulo)} <span class="acento">${esc(h.acento)}</span></h1>
        <p style="margin:26px 0 0;color:var(--gris)">Grupo Arestora certifica que</p>
        <div class="nombre">${esc(perfil.nombre)}</div>
        <p style="max-width:600px">${esc(h.texto)}</p>
        <ul class="claves" style="max-width:600px">${h.capacidades.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
        <div class="firma"><div><b>Juancho Armental</b>Director Técnico · Grupo Arestora</div><div style="text-align:right"><b>${fecha(f)}</b>Boiro</div></div>
      </div>
      <div class="no-imprimir" style="max-width:820px;margin:0 auto 40px"><p class="kicker">Cómo usar tu homologación</p>
        <p>En LinkedIn, en tu currículum o en tus propuestas, indícalo así:</p>
        <div class="linkedin"><code>${esc(h.formula)}</code><button class="btn btn-sec" data-copiar="${esc(h.formula)}">Copiar</button><span></span></div>
        <div style="text-align:center;margin-top:30px"><button class="btn btn-pri" onclick="window.print()">Descargar en PDF</button></div></div></div>`, "evaluacion");
    activarCopiar();
  }

  /* ---------- Panel de responsables ---------- */
  const ENLACE = "https://arestora-hub.vercel.app/onboarding.html";
  const claveAlAzar = () => { const a = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789"; const r = crypto.getRandomValues(new Uint32Array(12)); return [...r].map(x => a[x % a.length]).join(""); };
  const hace = f => { if (!f) return "Nunca"; const m = (Date.now() - new Date(f)) / 60000; if (m < 60) return "Hace " + Math.max(1, Math.round(m)) + " min"; if (m < 1440) return "Hace " + Math.round(m / 60) + " h"; const d = Math.round(m / 1440); return d === 1 ? "Ayer" : d < 30 ? `Hace ${d} días` : fecha(f); };
  function seguimiento(p, pr) {
    const caps = publicadas(capsDe(p)), its = p.itinerarios || ["comun"];
    const ests = its.map(it => ({ it, nombre: K.itinerarios[it].nombre, e: estadoTest(it, pr, p) }));
    const vistas = caps.filter(c => (pr.vistas[c.id] || {}).completada);
    const repasar = caps.filter(c => (pr.vistas[c.id] || {}).repetir);
    const pendientes = caps.filter(c => !(pr.vistas[c.id] || {}).completada);
    const fechas = [...Object.values(pr.vistas).map(v => v.actualizado), ...Object.values(pr.autoeval).map(a => a.fecha), ...pr.intentos.map(i => i.fecha), pr.autovaloracion && pr.autovaloracion.fecha].filter(Boolean).sort();
    const ultima = fechas[fechas.length - 1] || null;
    let estado, clase = "", falta;
    const aprobados = ests.filter(x => x.e.aprobado), bloq = ests.filter(x => x.e.bloqueado);
    if (!p.activo) { estado = "Acceso desactivado"; falta = "Reactivar el acceso si debe continuar."; }
    else if (homologadoPrevio(p)) { estado = "Homologado/a"; clase = "hecha"; falta = "Ya estaba homologado/a: no repite la homologación. Ve los vídeos como consulta. Pídele los datos de su ficha si aún no la ha enviado."; }
    else if (pendienteValidar(p, pr)) { estado = "Pendiente de validar"; clase = "nueva"; falta = `Aprobó y firmó el compromiso el ${fecha((pr.vistas.COMPROMISO || {}).actualizado)}. Falta el OK de Recursos Humanos: «Validar homologación».`; }
    else if (ests.length && aprobados.length === ests.length && !compromisoOk(p, pr)) { estado = "Compromiso pendiente"; clase = "nueva"; falta = "Ha aprobado el test. Falta que firme el compromiso para homologarse."; }
    else if (ests.length && aprobados.length === ests.length && esConsultor(p)) { estado = "Homologado/a"; clase = "hecha"; falta = `Nada. Homologación validada el ${fecha(p.homologacion_validada || (pr.vistas.COMPROMISO || {}).actualizado)}${pr.autovaloracion ? "" : " (sin autovaloración)"}.`; }
    else if (ests.length && aprobados.length === ests.length) { estado = "Completado"; clase = "hecha"; const f = pr.intentos.filter(i => i.aprobado).map(i => i.fecha).sort().pop(); falta = `Nada. Terminó el ${fecha(f)}${pr.autovaloracion ? "" : " (sin autovaloración)"}.`; }
    else if (bloq.length) { estado = "Conversación pendiente"; clase = "repetir"; falta = `Ha suspendido dos veces el test de ${bloq.map(x => x.nombre).join(" y ")}. Hablad y desbloquéalo.`; }
    else if (!fechas.length) { estado = "Sin empezar"; falta = `Empezar por ${caps[0] ? caps[0].id + " · " + caps[0].titulo : "la primera cápsula"}.`; }
    else if (repasar.length) { estado = "Repasando tras suspender"; clase = "repetir"; falta = `Repasar ${repasar.map(c => c.id).join(", ")} y repetir el test.`; }
    else if (pendientes.length) { estado = "Viendo cápsulas"; clase = "nueva"; falta = `${pendientes.length} cápsula${pendientes.length > 1 ? "s" : ""} por ver. Sigue en ${pendientes[0].id} · ${pendientes[0].titulo}.`; }
    else { const t = ests.filter(x => !x.e.aprobado); estado = "Test pendiente"; clase = "nueva"; falta = `Hacer el test de ${t.map(x => x.nombre).join(" y ")}.`; }
    // Dónde tiene más dudas: fallos en autoevaluaciones y en el test, por cápsula y por pregunta
    const dudas = {};
    const sumar = (cid, preg) => { const c = buscarCap(cid); if (!c) return; const d = dudas[cid] = dudas[cid] || { c, n: 0, preguntas: {} }; d.n++; if (preg) d.preguntas[preg] = (d.preguntas[preg] || 0) + 1; };
    for (const [cid, a] of Object.entries(pr.autoeval)) { const c = buscarCap(cid); if (!c) continue; (a.respuestas || []).forEach((r, i) => { const q = (c.preguntas || [])[i]; if (q && r !== q.c) sumar(cid, q.p); }); }
    pr.intentos.forEach(i => { if (Array.isArray(i.detalle)) i.detalle.forEach(x => { if (!x.ok) sumar(x.c, x.p); }); else (i.falladas || []).forEach(cid => sumar(cid, null)); });
    const listaDudas = Object.values(dudas).sort((a, b) => b.n - a.n);
    const flojos = pr.autovaloracion ? bloquesDe(p).filter(b => Number(pr.autovaloracion.datos[b.id]) && Number(pr.autovaloracion.datos[b.id]) <= 3) : [];
    const mejor = its.map(it => { const n = pr.intentos.filter(i => i.itinerario === it).map(i => i.nota); return n.length ? Math.round(Math.max(...n) * 100) : null; });
    return { caps, ests, vistas, pendientes, repasar, ultima, estado, clase, falta, listaDudas, flojos, mejor, pct: caps.length ? vistas.length / caps.length : 0 };
  }
  function credencialesHTML(usuario, clave) {
    const txt = `Onboarding Grupo Arestora\nEnlace: ${ENLACE}\nUsuario: ${usuario}\nContraseña: ${clave}`;
    return `<div class="resultado ok aparece" style="margin-top:18px"><p class="kicker" style="margin:0 0 8px">Datos de acceso para enviar</p>
      <pre style="white-space:pre-wrap;font:inherit;margin:0 0 14px">${esc(txt)}</pre>
      <button class="btn btn-pri" type="button" data-copiar="${esc(txt)}">Copiar</button> <span class="copiado" style="margin-left:10px;color:var(--ok);font-weight:600"></span>
      <p style="font-size:13px;color:var(--gris);margin:12px 0 0">La contraseña no se vuelve a mostrar. Si se pierde, asigna otra desde la ficha de la persona.</p></div>`;
  }
  function activarCopiar(raiz = document) { raiz.querySelectorAll("[data-copiar]").forEach(b => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copiar); b.nextElementSibling.textContent = "Copiado"; } catch (e) { b.nextElementSibling.textContent = "Selecciónalo y cópialo a mano"; } }); }

  // Editar el tipo de acceso de una persona ya dada de alta (solo administradores; lo impide también la base de datos).
  const ROLES = { persona: "Persona nueva", responsable: "Responsable de acogida", admin: "Administrador" };
  const nombreAcceso = p => esRed(p) ? TIPOS[p.tipo] : (ROLES[p.rol] || p.rol);
  const puedeEditarAcceso = p => perfil.rol === "admin" && !esRed() && p.id !== perfil.id;
  function formAccesoHTML(p) {
    const its = (p.itinerarios || []).filter(k => k !== "red");
    return `<form class="formu" data-acceso style="padding:18px;white-space:normal">
        <label>Tipo de acceso<select name="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${(p.tipo || "matriz") === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        <label class="solo-matriz">Rol<select name="rol">${Object.entries(ROLES).map(([k, t]) => `<option value="${k}" ${p.rol === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        <div class="solo-matriz" style="font-size:13px;font-weight:600;color:var(--gris)">Itinerarios<span class="checks" style="margin-top:12px">${Object.entries(K.itinerarios).filter(([k]) => k !== "red").map(([k, v]) => `<label><input type="checkbox" name="it" value="${k}" ${(its.length ? its.includes(k) : k === "comun") ? "checked" : ""}> ${esc(v.nombre)}</label>`).join("")}</span></div>
        <label class="solo-consultor" style="grid-column:1/-1;flex-direction:row;gap:10px;align-items:center"><input type="checkbox" name="previo" style="width:auto" ${p.homologado_previo ? "checked" : ""}> Ya homologado/a: no repite la homologación</label>
        <p data-nota style="grid-column:1/-1;margin:0;font-size:13px;color:var(--gris)"></p>
        <div style="grid-column:1/-1;display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-pri" type="submit">Guardar acceso</button><button class="btn btn-sec" type="button" data-cancelar>Cancelar</button></div>
        <div class="error" style="grid-column:1/-1" role="alert"></div></form>`;
  }
  function activarFormAcceso(f, p, alGuardar, alCancelar) {
    const err = f.querySelector(".error"), nota = f.querySelector("[data-nota]");
    const ver = () => {
      const tipo = f.tipo.value, red = tipo !== "matriz";
      f.querySelectorAll(".solo-matriz").forEach(e => e.classList.toggle("oculto", red));
      f.querySelectorAll(".solo-consultor").forEach(e => e.classList.toggle("oculto", tipo !== "consultor"));
      nota.textContent = (red ? `Recibe el itinerario «${(K.itinerarios.red || {}).nombre || "Red"}» y deja de ver lo reservado al equipo de matriz.`
        : f.rol.value === "admin" ? "Ve y gestiona todo: personas, accesos, documentos y fichas."
        : f.rol.value === "responsable" ? "Ve el Panel, da altas y asigna contraseñas, pero no cambia tipos de acceso."
        : "Solo ve su propio recorrido.") + " Su progreso y sus tests se conservan.";
    };
    f.tipo.onchange = ver; f.rol.onchange = ver; ver();
    f.querySelector("[data-cancelar]").onclick = alCancelar;
    f.onsubmit = async ev => {
      ev.preventDefault(); err.textContent = "";
      const tipo = f.tipo.value, matriz = tipo === "matriz";
      const cambios = { tipo, rol: matriz ? f.rol.value : "persona", itinerarios: matriz ? [...f.querySelectorAll("[name=it]:checked")].map(x => x.value) : ["red"] };
      if (!cambios.itinerarios.length) { err.textContent = "Marca al menos un itinerario."; return; }
      if (tipo === "consultor" && f.previo.checked !== !!p.homologado_previo) Object.assign(cambios, f.previo.checked
        ? { homologado_previo: true, homologacion_validada: p.homologacion_validada || new Date().toISOString(), homologacion_validada_por: perfil.id }
        : { homologado_previo: false, homologacion_validada: null, homologacion_validada_por: null });
      const b = f.querySelector("button[type=submit]"); b.disabled = true;
      try { await D.cambiarTipoAcceso(p.id, cambios); await alGuardar(`Guardado: ${p.nombre} entra ahora como «${nombreAcceso({ ...p, ...cambios })}». Lo verá al volver a cargar la página.`); }
      catch (e) { err.textContent = e.message || "No se pudo guardar"; b.disabled = false; }
    };
  }

  async function vistaPanel(aviso) {
    if (!esGestor()) return vistaNoEncontrada();
    marco(`<section class="oscuro sec-compacta"><div class="envoltura"><p class="kicker">Panel</p><h1 style="margin-bottom:0">Acogida de <span class="acento">nuevas incorporaciones.</span></h1></div></section>
      <section class="seccion"><div class="envoltura"><div id="pp"><p>Cargando…</p></div></div></section>`, "panel");
    let ps;
    try { ps = await D.personas(); } catch (e) { $("#pp").innerHTML = `<p class="error">No se pudo cargar el panel.</p>`; return; }
    const lista = ps.filter(x => x.perfil.id !== perfil.id).map(x => ({ ...x, s: seguimiento(x.perfil, x.progreso) }));
    const orden = { "Pendiente de validar": 0, "Conversación pendiente": 0, "Compromiso pendiente": 1, "Repasando tras suspender": 1, "Test pendiente": 2, "Viendo cápsulas": 3, "Sin empezar": 4, "Completado": 5, "Homologado/a": 5, "Acceso desactivado": 6 };
    lista.sort((a, b) => ((orden[a.s.estado] ?? 9) - (orden[b.s.estado] ?? 9)) || String(b.s.ultima || "").localeCompare(String(a.s.ultima || "")));
    const filas = lista.map(({ perfil: p, s }) => `<tr>
        <td><b>${esc(p.nombre)}</b><div style="font-size:12px;color:var(--gris)">${esc(p.usuario || "")} · ${esc(nombreAcceso(p))}</div></td>
        <td><div class="mini"><i style="width:${Math.round(s.pct * 100)}%"></i></div><div style="font-size:12px;color:var(--gris);margin-top:4px">${s.vistas.length}/${s.caps.length} cápsulas${(() => { const l = tramitesDe(p); return l.length ? `<br>${l.filter(t => t.hecho).length}/${l.length} trámites` : ""; })()}</div></td>
        <td><span class="estado ${s.clase}">${esc(s.estado)}</span><div style="font-size:12px;color:var(--gris);margin-top:6px;max-width:300px">${esc(s.falta)}</div></td>
        <td style="font-size:13px">${s.ests.map((x, i) => `${esc(x.nombre)}: ${x.e.aprobado ? "<b>aprobado</b>" : x.e.intentos.length ? `${x.e.intentos.length} intento${x.e.intentos.length > 1 ? "s" : ""}, mejor ${s.mejor[i]} %` : "sin hacer"}`).join("<br>")}</td>
        <td style="font-size:13px">${s.listaDudas.length ? s.listaDudas.slice(0, 2).map(d => esc(d.c.id + " · " + d.c.titulo)).join("<br>") : `<span style="color:var(--gris)">—</span>`}</td>
        <td style="font-size:13px;white-space:nowrap">${hace(s.ultima)}</td>
        <td style="white-space:nowrap">${s.estado === "Pendiente de validar" && perfil.rol === "admin" ? `<button class="btn btn-pri" style="padding:8px 14px;font-size:13px" data-validar="${esc(p.id)}">Validar homologación</button> ` : ""}${s.ests.filter(x => x.e.bloqueado).map(x => `<button class="btn btn-pri" style="padding:8px 14px;font-size:13px" data-desb="${esc(p.id)}" data-it="${x.it}">Hablado · desbloquear</button>`).join(" ")}
          <a class="btn btn-sec" style="padding:8px 14px;font-size:13px" href="#/panel/${esc(p.id)}">Ver ficha</a>${puedeEditarAcceso(p) ? ` <button class="btn btn-sec" type="button" style="padding:8px 14px;font-size:13px" data-editar="${esc(p.id)}" aria-expanded="false">Editar acceso</button>` : ""}</td></tr>`).join("");
    // Dónde cuesta más, sumando a todas las personas
    const glob = {};
    lista.forEach(x => x.s.listaDudas.forEach(d => { const g = glob[d.c.id] = glob[d.c.id] || { c: d.c, n: 0, personas: 0 }; g.n += d.n; g.personas++; }));
    const top = Object.values(glob).sort((a, b) => b.n - a.n).slice(0, 5);
    const cuenta = e => lista.filter(x => x.s.estado === e).length;
    $("#pp").innerHTML = `
      ${aviso ? `<div class="resultado ok aparece" role="status" style="margin-bottom:24px">${esc(aviso)}</div>` : ""}
      <div class="rejilla" style="margin-bottom:34px">${[["En curso", lista.filter(x => ["Viendo cápsulas", "Test pendiente", "Repasando tras suspender", "Compromiso pendiente"].includes(x.s.estado)).length], ["Sin empezar", cuenta("Sin empezar")], ["Necesitan conversación o validación", cuenta("Conversación pendiente") + cuenta("Pendiente de validar")], ["Completados u homologados", cuenta("Completado") + cuenta("Homologado/a")]].map(([t, n], i) => `<div class="tarjeta ${i === 2 && n ? "destacada" : ""}" style="min-height:0"><span class="num">${esc(t.toUpperCase())}</span><h3 style="font-size:40px;margin:6px 0 0">${n}</h3></div>`).join("")}</div>
      <div style="overflow:auto"><table class="tabla"><thead><tr><th>Persona</th><th>Avance</th><th>Estado y qué le falta</th><th>Tests</th><th>Más dudas en</th><th>Última actividad</th><th></th></tr></thead><tbody>${filas || `<tr><td colspan="7">Todavía no hay nadie dado de alta.</td></tr>`}</tbody></table></div><div id="edacceso"></div>
      ${top.length ? `<p class="kicker" style="margin-top:44px">Dónde cuesta más (todas las personas)</p><div style="overflow:auto"><table class="tabla"><tbody>${top.map(g => `<tr><td><b>${esc(g.c.id)}</b> ${esc(g.c.titulo)}</td><td>${g.n} fallo${g.n > 1 ? "s" : ""}</td><td>${g.personas} persona${g.personas > 1 ? "s" : ""}</td><td><a class="btn btn-sec" style="padding:8px 14px;font-size:13px" href="#/c/${esc(g.c.id)}">Ver cápsula</a></td></tr>`).join("")}</tbody></table></div>
        <p style="font-size:13px;color:var(--gris)">Cuenta las respuestas falladas en autoevaluaciones y tests. Si una cápsula se repite aquí, quizá haya que explicarla mejor.</p>` : ""}
      ${perfil.rol === "admin" ? `<p class="kicker" style="margin-top:48px">Documentos y vídeos</p>
      <div class="formu" style="grid-template-columns:1fr;margin-bottom:22px"><label>Subida en bloque: vídeos y subtítulos de las cápsulas (R1.mp4, R1.vtt…) y documentos con su nombre de archivo
        <span style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><input type="file" id="bloque" multiple accept=".mp4,.vtt,.pdf,.docx"><span id="bloque-ok" style="font-weight:600"></span></span></label><div id="bloque-lista" style="font-size:13px;color:var(--gris)"></div></div>
      <a class="btn btn-sec" href="#/documentos">Subir, ocultar o eliminar documentos</a>` : ""}
      <p class="kicker" style="margin-top:48px">Alta de una persona</p>
      <form class="formu" id="alta">
        <label>Nombre y apellidos<input type="text" name="nombre" required></label>
        <label>Usuario (se entra con él o con el correo)<input type="text" name="usuario" placeholder="nombre o correo completo" required></label>
        <label>Contraseña<span style="display:flex;gap:8px"><input type="text" name="clave" minlength="8" required style="flex:1"><button class="btn btn-sec" type="button" id="gen" style="padding:8px 12px;font-size:13px">Generar</button></span></label>
        <label>Tipo de acceso<select name="tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join("")}</select></label>
        <label class="solo-matriz">Rol<select name="rol"><option value="persona">Persona nueva</option><option value="responsable">Responsable de acogida</option>${perfil.rol === "admin" ? `<option value="admin">Administrador</option>` : ""}</select></label>
        <label class="solo-matriz">Itinerarios<span class="checks">${Object.entries(K.itinerarios).filter(([k]) => k !== "red").map(([k, v]) => `<label><input type="checkbox" name="it" value="${k}" ${k === "comun" ? "checked" : ""}> ${esc(v.nombre)}</label>`).join("")}</span></label>
        <label class="solo-consultor" style="grid-column:1/-1;flex-direction:row;display:flex;gap:10px;align-items:center"><input type="checkbox" name="previo" style="width:auto"> Ya homologado/a: no repite la homologación; recibe el certificado al entrar y ve los vídeos como consulta</label>
        <p class="solo-red" style="grid-column:1/-1;margin:0;font-size:14px;color:var(--gris)">Recibe el itinerario «${esc((K.itinerarios.red || {}).nombre || "Red")}»: el tronco común de la red y su bloque propio. Como usuario puedes usar su correo completo.</p>
        <div style="display:flex;align-items:end"><button class="btn btn-pri" type="submit">Dar de alta</button></div>
        <div class="error" id="ae" style="grid-column:1/-1"></div>
      </form><div id="cred"></div>`;
    // Editar acceso: el formulario se abre justo debajo de la tabla, para que en el móvil no quede cortado por el desplazamiento lateral
    const cerrarEd = () => { $("#edacceso").innerHTML = ""; document.querySelectorAll("[data-editar]").forEach(b => b.setAttribute("aria-expanded", "false")); };
    document.querySelectorAll("[data-editar]").forEach(b => b.onclick = () => {
      const abierto = b.getAttribute("aria-expanded") === "true"; cerrarEd(); if (abierto) return;
      const p = lista.find(x => x.perfil.id === b.dataset.editar).perfil, c = $("#edacceso");
      c.innerHTML = `<p class="kicker" style="margin-top:24px">Editar acceso · ${esc(p.nombre)}</p>${formAccesoHTML(p)}`; b.setAttribute("aria-expanded", "true");
      activarFormAcceso(c.querySelector("form"), p, async m => { await vistaPanel(m); scrollTo({ top: 0, behavior: "smooth" }); }, () => { cerrarEd(); b.focus(); });
      c.scrollIntoView({ behavior: "smooth", block: "center" }); c.querySelector("select").focus({ preventScroll: true });
    });
    document.querySelectorAll("[data-validar]").forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await D.homologacion(b.dataset.validar, { homologacion_validada: new Date().toISOString(), homologacion_validada_por: perfil.id }); vistaPanel(); } catch (e) { alert(e.message || "No se pudo validar"); b.disabled = false; }
    });
    document.querySelectorAll("[data-desb]").forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await D.registrarConversacion(b.dataset.desb, b.dataset.it); vistaPanel(); } catch (e) { alert("No se pudo desbloquear"); b.disabled = false; }
    });
    // Subida en bloque: cada archivo va a su sitio por el nombre (CN.mp4 / CN.vtt → videos/; PDF o DOCX → la ruta del documento con ese nombre)
    const bq = $("#bloque");
    if (bq) bq.onchange = async () => {
      const ok = $("#bloque-ok"), lista = $("#bloque-lista"), docs = await D.documentos().catch(() => []), ids = new Set(K.bloques.flatMap(b => b.capsulas.map(c => c.id)));
      const plan = [...bq.files].map(f => {
        const m = f.name.match(/^([A-Z]+\d+)\.(mp4|vtt)$/i);
        if (m && ids.has(m[1].toUpperCase())) return { f, ruta: `videos/${m[1].toUpperCase()}.${m[2].toLowerCase()}` };
        const d = docs.find(x => x.ruta.split("/").pop().toLowerCase() === f.name.toLowerCase());
        return { f, ruta: d ? d.ruta : null };
      });
      lista.innerHTML = plan.map((x, i) => `<div id="bq${i}">${esc(x.f.name)} → ${x.ruta ? esc(x.ruta) : "<b>no sé dónde va (se salta)</b>"}</div>`).join("");
      let hechos = 0, fallos = 0; ok.style.color = "var(--gris)";
      for (const [i, x] of plan.entries()) {
        if (!x.ruta) continue; ok.textContent = `Subiendo ${hechos + fallos + 1} de ${plan.filter(y => y.ruta).length}…`;
        try { const dd = docs.find(y => y.ruta === x.ruta); if (dd) await D.guardarDocumento({ id: dd.id, nombre: dd.nombre }, x.f, dd); else await D.subirDocumento(x.ruta, x.f); hechos++; $("#bq" + i).insertAdjacentHTML("beforeend", ` <span style="color:var(--ok)">✓</span>`); }
        catch (e) { fallos++; $("#bq" + i).insertAdjacentHTML("beforeend", ` <span style="color:var(--aviso)">✗ ${esc(e.message || "error")}</span>`); }
      }
      ok.style.color = fallos ? "var(--aviso)" : "var(--ok)"; ok.textContent = `${hechos} subidos${fallos ? `, ${fallos} con error` : ""}.`;
    };
    const f = $("#alta");
    $("#gen").onclick = () => { f.clave.value = claveAlAzar(); };
    const verTipo = () => { const red = f.tipo.value !== "matriz"; f.querySelectorAll(".solo-matriz").forEach(e => e.classList.toggle("oculto", red)); f.querySelectorAll(".solo-red").forEach(e => e.classList.toggle("oculto", !red)); f.querySelectorAll(".solo-consultor").forEach(e => e.classList.toggle("oculto", f.tipo.value !== "consultor")); };
    f.tipo.onchange = verTipo; verTipo();
    f.onsubmit = async ev => {
      ev.preventDefault(); const fd = new FormData(f); $("#ae").textContent = "";
      const tipo = fd.get("tipo") || "matriz";
      const datos = { nombre: fd.get("nombre"), usuario: fd.get("usuario"), clave: fd.get("clave"), tipo, rol: tipo === "matriz" ? fd.get("rol") : "persona", itinerarios: tipo === "matriz" ? fd.getAll("it") : ["red"] };
      if (!datos.itinerarios.length) { $("#ae").textContent = "Marca al menos un itinerario."; return; }
      const b = f.querySelector('button[type=submit]'); b.disabled = true;
      try {
        await D.alta(datos);
        let aviso = "";
        if (tipo === "consultor" && fd.get("previo")) {
          try { const id = await D.idDeUsuario(datos.usuario); if (!id) throw 0; await D.homologacion(id, { homologado_previo: true, homologacion_validada: new Date().toISOString(), homologacion_validada_por: perfil.id }); aviso = " Queda como ya homologado/a."; }
          catch (e) { aviso = " No se pudo marcar como ya homologado/a: hazlo desde su ficha."; }
        }
        const html = `<p style="margin-top:18px"><b>${esc(datos.nombre)}</b> ya tiene acceso.${esc(aviso)}</p>${credencialesHTML(datos.usuario.trim().toLowerCase(), datos.clave)}`;
        await vistaPanel(); $("#cred").innerHTML = html; activarCopiar($("#cred")); $("#cred").scrollIntoView({ behavior: "smooth", block: "center" });
      } catch (e) { $("#ae").textContent = e.message; b.disabled = false; }
    };
  }

  async function vistaPersona(id, aviso) {
    if (!esGestor()) return vistaNoEncontrada();
    const ps = await D.personas(); const x = ps.find(q => q.perfil.id === id); if (!x) return vistaNoEncontrada();
    const p = x.perfil, pr = x.progreso, caps = capsDe(p), s = seguimiento(p, pr);
    const av = pr.autovaloracion;
    const puedeGestionar = p.id !== perfil.id && (p.rol !== "admin" || perfil.rol === "admin");
    const dato = (t, v, sub) => `<div class="tarjeta" style="min-height:0"><span class="num">${esc(t)}</span><h3 style="margin:6px 0 0">${v}</h3>${sub ? `<p style="margin:6px 0 0;font-size:13px;color:var(--gris)">${sub}</p>` : ""}</div>`;
    marco(`<section class="oscuro sec-compacta"><div class="envoltura"><div class="migas"><a href="#/panel">Panel</a></div><p class="kicker">${esc(nombreAcceso(p))} · ${esc((p.itinerarios || ["comun"]).map(i => K.itinerarios[i].nombre).join(" + "))}</p><h1 style="margin-bottom:0">${esc(p.nombre)}</h1><p>Usuario: ${esc(p.usuario || "")} · Alta: ${fecha(p.alta)}</p></div></section>
      <section class="seccion"><div class="envoltura">
        <div class="rejilla" style="margin-bottom:34px">
          ${dato("ESTADO", `<span class="estado ${s.clase}" style="font-size:14px">${esc(s.estado)}</span>`, esc(s.falta))}
          ${dato("AVANCE", `${Math.round(s.pct * 100)} %`, `${s.vistas.length} de ${s.caps.length} cápsulas vistas`)}
          ${dato("TESTS", s.ests.map((t, i) => t.e.aprobado ? "Aprobado" : t.e.intentos.length ? `${s.mejor[i]} %` : "Sin hacer").join(" · "), s.ests.map(t => `${esc(t.nombre)}: ${t.e.intentos.length} intento${t.e.intentos.length === 1 ? "" : "s"}`).join("<br>"))}
          ${dato("ÚLTIMA ACTIVIDAD", esc(hace(s.ultima)), s.ultima ? fecha(s.ultima) : "Aún no ha entrado")}
        </div>
        <div class="cols">
          <div>
            <p class="kicker">Dónde ha tenido más dudas</p>
            ${s.listaDudas.length ? `<div style="display:grid;gap:12px">${s.listaDudas.map(d => `<div class="tarjeta" style="min-height:0"><span class="num">${esc(d.c.id)} · ${d.n} fallo${d.n > 1 ? "s" : ""}</span><h3 style="margin:4px 0 8px">${esc(d.c.titulo)}</h3>
              ${Object.keys(d.preguntas).length ? `<ul class="claves" style="margin:0">${Object.entries(d.preguntas).sort((a, b) => b[1] - a[1]).map(([q, n]) => `<li>${esc(q)}${n > 1 ? ` <b>(×${n})</b>` : ""}</li>`).join("")}</ul>` : `<p style="margin:0;font-size:13px;color:var(--gris)">Fallada en el test.</p>`}</div>`).join("")}</div>`
              : `<div class="nada">${Object.keys(pr.autoeval).length || pr.intentos.length ? "Sin fallos hasta ahora." : "Aún no ha respondido ninguna pregunta."}</div>`}
            ${s.flojos.length ? `<p style="margin-top:14px"><b>En su autovaloración se ve menos claro en:</b> ${s.flojos.map(b => esc(b.titulo) + " (" + esc(av.datos[b.id]) + "/5)").join(", ")}.</p>` : ""}
            <p class="kicker" style="margin-top:40px">Cápsula a cápsula</p><table class="tabla"><tbody>${caps.map(c => { const v = pr.vistas[c.id] || {}, a = pr.autoeval[c.id];
              return `<tr><td><b>${esc(c.id)}</b> ${esc(c.titulo)}</td><td>${c.estado !== "publicada" ? `<span class="estado">Sin publicar</span>` : v.repetir ? `<span class="estado repetir">Repasar</span>` : v.completada ? `<span class="estado hecha">Vista</span>` : v.porcentaje ? `${v.porcentaje} %` : `<span class="estado">Pendiente</span>`}</td><td>${a ? `Autoev. ${a.aciertos}/${a.total}` : `<span style="color:var(--gris)">Sin autoev.</span>`}</td><td style="font-size:12px;color:var(--gris)">${v.actualizado ? fecha(v.actualizado) : ""}</td></tr>`; }).join("")}</tbody></table>
          </div>
          <aside><p class="kicker">Tests</p>${pr.intentos.length ? `<table class="tabla"><tbody>${pr.intentos.map(i => `<tr><td>${fecha(i.fecha)}</td><td>${esc(K.itinerarios[i.itinerario] ? K.itinerarios[i.itinerario].nombre : i.itinerario)}</td><td><b>${Math.round(i.nota * 100)} %</b></td><td>${i.aprobado ? "✓" : esc((i.falladas || []).join(", "))}</td></tr>`).join("")}</tbody></table>` : `<div class="nada">Aún no ha hecho ningún test.</div>`}
            <p class="kicker" style="margin-top:30px">Autovaloración</p>${av ? `<div class="nada" style="color:var(--noche)">${bloquesDe(p).map(b => `${esc(b.titulo)}: <b>${esc(av.datos[b.id] || "–")}</b>/5`).join("<br>")}${av.datos.mejor ? `<p><b>Explicar mejor:</b> ${esc(av.datos.mejor)}</p>` : ""}${av.datos.util ? `<p><b>Más útil:</b> ${esc(av.datos.util)}</p>` : ""}</div>` : `<div class="nada">Pendiente.</div>`}
            ${tramitesDe(p).length ? `<p class="kicker" style="margin-top:30px">Trámites</p><div class="docs" id="tpers">${tramitesDe(p).map(t => `<div style="background:#fff;border-radius:14px;padding:12px 16px;font-size:14px"><b>${esc(t.nombre)}</b><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:8px"><span class="estado ${t.hecho ? "hecha" : ""}">${t.hecho ? `${t.tipo === "aceptar" ? "Aceptado" : "Gestionado"} el ${fecha(t.hecho.fecha)}` : t.antes ? "Debe aceptar la versión nueva" : "Pendiente"}</span>${t.tipo === "externo" && !esRed() ? `<button class="btn btn-sec" style="padding:6px 12px;font-size:12px" data-marca="${esc(t.id)}" data-v="${t.hecho ? "" : "1"}">${t.hecho ? "Volver a pendiente" : "Marcar gestionado"}</button>` : ""}</div></div>`).join("")}</div><span class="error" id="te" role="alert"></span>` : ""}
            ${esConsultor(p) ? `<p class="kicker" style="margin-top:30px">Homologación</p><div class="nada" style="color:var(--noche)">${p.homologado_previo ? "Ya estaba homologado/a antes de la web: tiene el certificado y ve los vídeos como consulta." : p.homologacion_validada ? `Validada el ${fecha(p.homologacion_validada)}.` : pendienteValidar(p, pr) ? "Ha aprobado y firmado el compromiso. Falta tu OK." : "Aún no ha terminado el test y el compromiso."}
              ${perfil.rol === "admin" ? `<div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:14px">${pendienteValidar(p, pr) ? `<button class="btn btn-pri" id="validar">Validar homologación</button>` : ""}<button class="btn btn-sec" id="previo">${p.homologado_previo ? "Quitar «ya homologado/a»" : "Marcar como ya homologado/a"}</button></div><span class="error" id="he"></span>` : ""}</div>` : ""}
            ${puedeEditarAcceso(p) ? `<p class="kicker" style="margin-top:30px">Tipo de acceso</p>${aviso ? `<div class="resultado ok" role="status" style="margin-bottom:14px">${esc(aviso)}</div>` : ""}<div id="edacceso">${formAccesoHTML(p)}</div>` : ""}
            ${puedeGestionar ? `<p class="kicker" style="margin-top:30px">Acceso</p>
              <form class="formu" id="fclave" style="grid-template-columns:1fr;padding:18px">
                <label>Nueva contraseña<span style="display:flex;gap:8px"><input type="text" name="clave" minlength="8" required style="flex:1"><button class="btn btn-sec" type="button" id="gen" style="padding:8px 12px;font-size:13px">Generar</button></span></label>
                <div><button class="btn btn-pri" type="submit">Asignar contraseña</button></div><div class="error" id="ce"></div></form><div id="cred"></div>
              <div style="margin-top:18px"><button class="btn btn-sec" id="act">${p.activo ? "Desactivar acceso" : "Reactivar acceso"}</button></div>` : ""}
          </aside></div></div></section>`, "panel");
    document.querySelectorAll("[data-marca]").forEach(b => b.onclick = async () => {
      b.disabled = true;
      try { await D.marcarTramite(b.dataset.marca, p.id, !!b.dataset.v); await cargarTramites(); const y = scrollY; await vistaPersona(id); scrollTo(0, y); } catch (e) { $("#te").textContent = e.message || "No se pudo guardar"; b.disabled = false; }
    });
    const fa = $("#edacceso form"); if (fa) activarFormAcceso(fa, p, m => vistaPersona(id, m), () => vistaPersona(id));
    const b = $("#act"); if (b) b.onclick = async () => { await D.activar(p.id, !p.activo); vistaPersona(id); };
    const hom = async cambios => { try { await D.homologacion(p.id, cambios); vistaPersona(id); } catch (e) { $("#he").textContent = e.message; } };
    if ($("#validar")) $("#validar").onclick = () => hom({ homologacion_validada: new Date().toISOString(), homologacion_validada_por: perfil.id });
    if ($("#previo")) $("#previo").onclick = () => hom(p.homologado_previo ? { homologado_previo: false, homologacion_validada: null, homologacion_validada_por: null } : { homologado_previo: true, homologacion_validada: p.homologacion_validada || new Date().toISOString(), homologacion_validada_por: perfil.id });
    const fc = $("#fclave");
    if (fc) {
      $("#gen").onclick = () => { fc.clave.value = claveAlAzar(); };
      fc.onsubmit = async ev => {
        ev.preventDefault(); $("#ce").textContent = ""; const bt = fc.querySelector('button[type=submit]'); bt.disabled = true;
        try { await D.asignarClave(p.id, fc.clave.value); $("#cred").innerHTML = credencialesHTML(p.usuario, fc.clave.value); activarCopiar($("#cred")); fc.reset(); }
        catch (e) { $("#ce").textContent = e.message; }
        bt.disabled = false;
      };
    }
  }

  function vistaCuenta() {
    marco(`<section class="oscuro sec-compacta"><div class="envoltura"><p class="kicker">Tu cuenta</p><h1 style="margin-bottom:0">${esc(perfil.nombre)}</h1></div></section>
      <section class="seccion"><div class="envoltura" style="max-width:560px"><form class="formu" id="f" style="grid-template-columns:1fr">
        <label>Nueva contraseña<input type="password" name="a" minlength="8" autocomplete="new-password" required></label>
        <label>Repítela<input type="password" name="b" minlength="8" autocomplete="new-password" required></label>
        <div><button class="btn btn-pri" type="submit">Cambiar contraseña</button></div><div class="error" id="e"></div></form></div></section>`, "");
    $("#f").onsubmit = async ev => {
      ev.preventDefault(); const f = ev.target;
      if (f.a.value !== f.b.value) { $("#e").textContent = "No coinciden."; return; }
      try { await D.cambiarClave(f.a.value); $("#e").style.color = "var(--ok)"; $("#e").textContent = "Contraseña cambiada."; f.reset(); } catch (er) { $("#e").style.color = ""; $("#e").textContent = er.message; }
    };
  }

  function vistaNoEncontrada() { marco(`<section class="seccion"><div class="envoltura"><h2>No encontramos esta página.</h2><a class="btn btn-pri" href="#/inicio">Volver al inicio</a></div></section>`, ""); }

  /* ---------- Personas: fichas del equipo, delegados y consultores ---------- */
  // Quién ve qué lo decide la base de datos: la red solo recibe las fichas del equipo de matriz.
  const GRUPOS = { matriz: "Equipo", delegado: "Delegados", consultor: "Consultores homologados" };
  const AREAS = ["Dirección", "Selección", "PAMEE y consultoría", "Formación", "AMS", "Arestora Seguro®", "Back to Win", "Peritaje", "Administración", "Comercial y marketing"];
  let fichasCache = null, filtroGrupo = "", filtroTexto = "";
  async function fotoDe(f) { if (!f.foto) return ""; try { return await D.urlFoto(f.foto); } catch (e) { return ""; } }
  const iniciales = n => String(n || "").split(" ").filter(Boolean).slice(0, 2).map(x => x[0]).join("").toUpperCase();
  function tarjetaFicha(f, i) {
    return `<button class="ficha" data-ficha="${i}">
      <span class="ficha-foto" data-foto="${i}"><span>${esc(iniciales(f.nombre))}</span></span>
      <span class="ficha-txt"><b>${esc(f.nombre)}</b><span>${esc(f.cargo || "")}</span>
        <span class="ficha-chips">${f.grupo !== "matriz" ? `<i>${esc(TIPOS[f.grupo])}</i>` : ""}${(f.areas || []).slice(0, 2).map(a => `<i>${esc(a)}</i>`).join("")}${f.zona ? `<i>${esc(f.zona)}</i>` : ""}</span>
        ${!f.publicada ? `<span class="estado ${f.enviada ? "nueva" : "repetir"}" style="margin-top:8px;align-self:flex-start">${f.enviada ? "Enviada · revisar y publicar" : "Borrador · no visible"}</span>` : ""}</span></button>`;
  }
  async function vistaPersonas() {
    const admin = perfil.rol === "admin" && !esRed();
    marco(`
      <section class="oscuro sec-compacta" style="position:relative;overflow:hidden">${FLOR("", "width:600px;right:-160px;top:-180px")}
        <div class="envoltura" style="position:relative"><p class="kicker">Personas</p><h1 style="margin-bottom:12px">Con quién vas a <span class="acento">trabajar.</span></h1>
        <p style="max-width:640px">${esRed() ? "El equipo de la oficina: qué hace cada persona y para qué puedes acudir a ella." : "Quién es quién en la oficina, en la red de delegaciones y entre los consultores homologados, y para qué acudir a cada persona."}</p></div>
      </section>
      <section class="seccion"><div class="envoltura">
        <div class="filtros">
          ${esRed() ? "" : `<div class="pestanas claro">${[["", "Todas"], ...Object.entries(GRUPOS)].map(([k, t]) => `<a href="#" data-grupo="${k}" class="${filtroGrupo === k ? "activa" : ""}">${esc(t)}</a>`).join("")}</div>`}
          <input type="search" id="buscar" placeholder="Buscar por nombre, área o zona" value="${esc(filtroTexto)}">
          <a class="btn btn-sec" href="#/ficha" style="padding:10px 18px;font-size:14px">Tu ficha</a>
          ${admin ? `<button class="btn btn-pri" id="nueva" style="padding:10px 18px;font-size:14px">Añadir ficha</button>` : ""}
        </div>
        <div id="fichas"><p>Cargando…</p></div>
      </div></section>
      <div class="modal oculto" id="modal"><div class="modal-caja" role="dialog" aria-modal="true"><button class="modal-x" id="cerrar" aria-label="Cerrar">×</button><div id="modal-c"></div></div></div>`, "personas");
    try { fichasCache = (await D.fichas()).filter(f => admin || f.publicada); } catch (e) { $("#fichas").innerHTML = `<p class="error">No se pudieron cargar las fichas.</p>`; return; }
    const pintar = () => {
      const t = filtroTexto.trim().toLowerCase();
      const lista = fichasCache.map((f, i) => ({ f, i })).filter(({ f }) => (!filtroGrupo || f.grupo === filtroGrupo) && (!t || [f.nombre, f.cargo, f.zona, ...(f.areas || [])].join(" ").toLowerCase().includes(t)));
      if (!fichasCache.length) { $("#fichas").innerHTML = `<div class="nada">Las fichas se están preparando. Muy pronto podrás ver aquí a cada persona.</div>`; return; }
      const porGrupo = Object.keys(GRUPOS).map(g => ({ g, items: lista.filter(x => x.f.grupo === g) })).filter(x => x.items.length);
      $("#fichas").innerHTML = porGrupo.length ? porGrupo.map(({ g, items }) => `<p class="kicker" style="margin-top:8px">${esc(GRUPOS[g])} · ${items.length}</p><div class="fichas">${items.map(({ f, i }) => tarjetaFicha(f, i)).join("")}</div>`).join("") : `<div class="nada">No hay nadie que coincida con la búsqueda.</div>`;
      document.querySelectorAll("[data-foto]").forEach(async el => { const u = await fotoDe(fichasCache[el.dataset.foto]); if (u) el.innerHTML = `<img src="${esc(u)}" alt="" loading="lazy">`; });
      document.querySelectorAll("[data-ficha]").forEach(b => b.onclick = () => abrirFicha(Number(b.dataset.ficha)));
    };
    pintar();
    document.querySelectorAll("[data-grupo]").forEach(a => a.onclick = e => { e.preventDefault(); filtroGrupo = a.dataset.grupo; document.querySelectorAll("[data-grupo]").forEach(x => x.classList.toggle("activa", x === a)); pintar(); });
    $("#buscar").oninput = e => { filtroTexto = e.target.value; pintar(); };
    $("#cerrar").onclick = cerrarModal; $("#modal").onclick = e => { if (e.target.id === "modal") cerrarModal(); };
    document.onkeydown = e => { if (e.key === "Escape") cerrarModal(); };
    if ($("#nueva")) $("#nueva").onclick = () => editarFicha(null);
  }
  function abrirModal(html) { $("#modal-c").innerHTML = html; $("#modal").classList.remove("oculto"); document.body.style.overflow = "hidden"; }
  function cerrarModal() { const m = $("#modal"); if (m) m.classList.add("oculto"); document.body.style.overflow = ""; }
  async function abrirFicha(i) {
    const f = fichasCache[i], admin = perfil.rol === "admin" && !esRed();
    const sec = (t, h) => h ? `<p class="kicker" style="margin:22px 0 8px">${t}</p>${h}` : "";
    abrirModal(`<div class="ficha-det">
      <div class="ficha-det-foto" id="detfoto"><span>${esc(iniciales(f.nombre))}</span></div>
      <div><p class="kicker" style="margin-bottom:6px">${esc(TIPOS[f.grupo])}${f.desde ? ` · Desde ${esc(f.desde)}` : ""}</p>
        <h2 style="margin:0 0 4px">${esc(f.nombre)}</h2><p style="margin:0;color:var(--gris);font-weight:500">${esc(f.cargo || "")}</p>
        <div class="ficha-chips" style="margin-top:10px">${(f.areas || []).map(a => `<i>${esc(a)}</i>`).join("")}${f.zona ? `<i>${esc(f.zona)}</i>` : ""}</div>
        ${f.correo ? `<p style="margin:12px 0 0"><a href="mailto:${esc(f.correo)}">${esc(f.correo)}</a></p>` : ""}</div></div>
      ${f.cv ? `<p style="font-size:16px;margin:22px 0 0">${esc(f.cv)}</p>` : ""}
      ${sec("Funciones en Arestora", (f.funciones || []).length ? `<ul class="claves">${f.funciones.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "")}
      ${sec("Formación", f.formacion ? `<p style="margin:0">${esc(f.formacion)}</p>` : "")}
      ${sec("Trayectoria", (f.trayectoria || []).length ? `<ul style="margin:0;padding-left:18px">${f.trayectoria.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : "")}
      ${sec("Idiomas", f.idiomas ? `<p style="margin:0">${esc(f.idiomas)}</p>` : "")}
      ${f.pregunta_por ? `<div class="pregunta-por"><b>Pregúntale por</b>${esc(f.pregunta_por)}</div>` : ""}
      ${admin ? `<div style="margin-top:24px"><button class="btn btn-sec" id="editar">Editar ficha</button></div>` : ""}`);
    const u = await fotoDe(f); if (u && $("#detfoto")) $("#detfoto").innerHTML = `<img src="${esc(u)}" alt="${esc(f.nombre)}">`;
    if ($("#editar")) $("#editar").onclick = () => editarFicha(i);
  }
  function editarFicha(i) {
    const f = i == null ? { grupo: "matriz", areas: [], funciones: [], trayectoria: [], publicada: false, orden: 100 } : fichasCache[i];
    const lineas = a => esc((a || []).join("\n"));
    abrirModal(`<p class="kicker">${i == null ? "Nueva ficha" : "Editar ficha"}</p><h2 style="margin:0 0 18px">${esc(f.nombre || "Persona")}</h2>
      <form class="formu" id="ff" style="grid-template-columns:1fr 1fr;padding:0;background:none">
        <label>Nombre y apellidos<input name="nombre" required value="${esc(f.nombre || "")}"></label>
        <label>Grupo<select name="grupo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${f.grupo === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        <label>Cargo o papel<input name="cargo" value="${esc(f.cargo || "")}"></label>
        <label>Zona (delegados y consultores)<input name="zona" value="${esc(f.zona || "")}"></label>
        <label style="grid-column:1/-1">Áreas<span class="checks">${[...new Set([...AREAS, ...(f.areas || [])])].map(a => `<label><input type="checkbox" name="areas" value="${esc(a)}" ${(f.areas || []).includes(a) ? "checked" : ""}> ${esc(a)}</label>`).join("")}</span></label>
        <label>En Arestora desde (año)<input name="desde" type="number" min="1990" max="2100" value="${esc(f.desde || "")}"></label>
        <label>Correo corporativo<input name="correo" type="email" value="${esc(f.correo || "")}"></label>
        <label style="grid-column:1/-1">CV breve (50 a 80 palabras, en tercera persona)<textarea name="cv" rows="4">${esc(f.cv || "")}</textarea></label>
        <label>Funciones en Arestora (una por línea)<textarea name="funciones" rows="5">${lineas(f.funciones)}</textarea></label>
        <label>Trayectoria (un hito por línea)<textarea name="trayectoria" rows="5">${lineas(f.trayectoria)}</textarea></label>
        <label>Formación<input name="formacion" value="${esc(f.formacion || "")}"></label>
        <label>Idiomas<input name="idiomas" value="${esc(f.idiomas || "")}"></label>
        <label style="grid-column:1/-1">Pregúntale por…<input name="pregunta_por" value="${esc(f.pregunta_por || "")}"></label>
        <label>Foto (vertical; sustituye a la actual)<input type="file" name="foto" accept="image/jpeg,image/png,image/webp"></label>
        <label>Orden en la lista (menor, antes)<input name="orden" type="number" value="${esc(f.orden ?? 100)}"></label>
        ${f.user_id ? `<p style="grid-column:1/-1;margin:0;font-size:14px">${f.consentimiento ? `La rellenó la propia persona y dio su consentimiento el ${fecha(f.consentimiento)}.` : "La está rellenando la propia persona: aún no ha dado su consentimiento."}</p>` : ""}
        <label style="grid-column:1/-1;flex-direction:row;display:flex;gap:10px;align-items:center"><input type="checkbox" name="publicada" ${f.publicada ? "checked" : ""} style="width:auto"> Publicada: con el consentimiento firmado y la ficha revisada por la persona</label>
        <div style="grid-column:1/-1;display:flex;gap:12px;flex-wrap:wrap;align-items:center"><button class="btn btn-pri" type="submit">Guardar</button>${i != null ? `<button class="btn btn-sec" type="button" id="borrar">Borrar ficha</button>` : ""}<span class="error" id="fe"></span></div>
      </form>`);
    const form = $("#ff");
    form.onsubmit = async ev => {
      ev.preventDefault(); const fd = new FormData(form), b = form.querySelector("button[type=submit]"); b.disabled = true; $("#fe").textContent = "";
      const lis = k => String(fd.get(k) || "").split("\n").map(x => x.trim()).filter(Boolean);
      const datos = { id: f.id, grupo: fd.get("grupo"), nombre: String(fd.get("nombre")).trim(), cargo: fd.get("cargo") || null, zona: fd.get("zona") || null, areas: fd.getAll("areas"),
        desde: fd.get("desde") ? Number(fd.get("desde")) : null, correo: fd.get("correo") || null, cv: fd.get("cv") || null, funciones: lis("funciones"), trayectoria: lis("trayectoria"),
        formacion: fd.get("formacion") || null, idiomas: fd.get("idiomas") || null, pregunta_por: fd.get("pregunta_por") || null, orden: Number(fd.get("orden") || 100), publicada: !!fd.get("publicada"), foto: f.foto || null };
      if (datos.publicada && f.user_id && !f.consentimiento) { $("#fe").textContent = "No se puede publicar: la persona aún no ha dado su consentimiento."; b.disabled = false; return; }
      try { await D.guardarFicha(datos, fd.get("foto") && fd.get("foto").size ? fd.get("foto") : null); cerrarModal(); vistaPersonas(); }
      catch (e) { $("#fe").textContent = e.message || "No se pudo guardar"; b.disabled = false; }
    };
    if ($("#borrar")) $("#borrar").onclick = async () => { if (!confirm(`¿Borrar la ficha de ${f.nombre}? No se puede deshacer.`)) return; try { await D.borrarFicha(f); cerrarModal(); vistaPersonas(); } catch (e) { $("#fe").textContent = e.message || "No se pudo borrar"; } };
  }

  /* ---------- Tu ficha: cada persona rellena la suya y la envía a Recursos Humanos ---------- */
  async function vistaMiFicha() {
    marco(`<section class="oscuro sec-compacta"><div class="envoltura"><div class="migas"><a href="#/personas">Personas</a></div><p class="kicker">Tu ficha</p>
      <h1 style="margin-bottom:8px">Preséntate al <span class="acento">equipo.</span></h1><p style="max-width:660px">Tu ficha aparece en «Personas» para que los demás sepan quién eres, qué haces y para qué acudir a ti. Rellénala y envíala: Recursos Humanos la revisa antes de publicarla.</p></div></section>
      <section class="seccion"><div class="envoltura" style="max-width:860px"><div id="mf"><p>Cargando…</p></div></div></section>`, "personas");
    let f; try { f = await D.miFicha(); } catch (e) { $("#mf").innerHTML = `<p class="error">No se pudo cargar tu ficha.</p>`; return; }
    f = f || { areas: [], funciones: [], trayectoria: [] };
    if (f.publicada) { $("#mf").innerHTML = `<div class="nada" style="color:var(--noche)">Tu ficha ya está publicada. Si quieres cambiar algo, escribe a Recursos Humanos.</div><p style="margin-top:18px"><a class="btn btn-pri" href="#/personas">Ver Personas</a></p>`; return; }
    const red = esRed(), lineas = a => esc((a || []).join("\n"));
    $("#mf").innerHTML = `
      ${f.enviada ? `<div class="resultado ok" style="margin-bottom:22px"><p style="margin:0">La enviaste el ${fecha(f.enviada)}. Recursos Humanos la está revisando. Puedes seguir corrigiéndola hasta que la publiquen.</p></div>` : ""}
      <form class="formu" id="mff" style="grid-template-columns:1fr 1fr">
        <div style="grid-column:1/-1;display:flex;gap:20px;align-items:center;flex-wrap:wrap">
          <div class="ficha-det-foto" id="mffoto" style="width:140px"><span>${esc(iniciales(perfil.nombre))}</span></div>
          <label style="flex:1;min-width:240px">Foto (vertical, de cara, con buena luz y fondo neutro)<input type="file" name="foto" accept="image/jpeg,image/png,image/webp"></label>
        </div>
        <label>Nombre<input value="${esc(perfil.nombre)}" disabled></label>
        <label>${red ? "Papel en la red (p. ej. «Consultora PAMEE»)" : "Puesto"}<input name="cargo" value="${esc(f.cargo || "")}"></label>
        ${red ? `<label>Zona en la que trabajas<input name="zona" value="${esc(f.zona || "")}"></label>` : ""}
        <label>En Grupo Arestora desde (año)<input name="desde" type="number" min="1990" max="2100" value="${esc(f.desde || "")}"></label>
        <label>Correo de contacto<input name="correo" type="email" value="${esc(f.correo || "")}"></label>
        <label style="grid-column:1/-1">Áreas en las que trabajas<span class="checks">${AREAS.map(a => `<label><input type="checkbox" name="areas" value="${esc(a)}" ${(f.areas || []).includes(a) ? "checked" : ""}> ${esc(a)}</label>`).join("")}</span></label>
        <label style="grid-column:1/-1">CV breve: quién eres profesionalmente (50 a 80 palabras, en tercera persona)<textarea name="cv" rows="4">${esc(f.cv || "")}</textarea></label>
        <label>Qué haces en Arestora (una función por línea)<textarea name="funciones" rows="5">${lineas(f.funciones)}</textarea></label>
        <label>Trayectoria (un hito por línea)<textarea name="trayectoria" rows="5">${lineas(f.trayectoria)}</textarea></label>
        <label>Formación<input name="formacion" value="${esc(f.formacion || "")}"></label>
        <label>Idiomas<input name="idiomas" value="${esc(f.idiomas || "")}"></label>
        <label style="grid-column:1/-1">Pregúntame por… (en qué puedes ayudar a los demás)<input name="pregunta_por" value="${esc(f.pregunta_por || "")}"></label>
        <label style="grid-column:1/-1;flex-direction:row;display:flex;gap:10px;align-items:flex-start"><input type="checkbox" name="consiento" ${f.consentimiento ? "checked" : ""} style="width:auto;margin-top:4px"> <span>Autorizo a Grupo Arestora a mostrar esta ficha y mi foto en su onboarding interno, solo a personas con acceso a él (equipo de la oficina${red ? "" : ", delegados y consultores homologados"}). Puedo pedir que se retire en cualquier momento.</span></label>
        <div style="grid-column:1/-1;display:flex;gap:12px;flex-wrap:wrap;align-items:center"><button class="btn btn-sec" type="submit" value="guardar">Guardar borrador</button><button class="btn btn-pri" type="submit" value="enviar">Enviar a Recursos Humanos</button><span class="error" id="mfe"></span></div>
      </form>`;
    if (f.foto) { try { const u = await D.urlFoto(f.foto); if (u) $("#mffoto").innerHTML = `<img src="${esc(u)}" alt="">`; } catch (e) {} }
    const form = $("#mff");
    form.foto.onchange = () => { const fi = form.foto.files[0]; if (fi) $("#mffoto").innerHTML = `<img src="${esc(URL.createObjectURL(fi))}" alt="">`; };
    form.onsubmit = async ev => {
      ev.preventDefault(); const enviar = ev.submitter && ev.submitter.value === "enviar", fd = new FormData(form), msg = $("#mfe"); msg.style.color = ""; msg.textContent = "";
      const lis = k => String(fd.get(k) || "").split("\n").map(x => x.trim()).filter(Boolean), foto = fd.get("foto") && fd.get("foto").size ? fd.get("foto") : null;
      if (enviar) {
        if (!fd.get("consiento")) { msg.textContent = "Para enviarla, marca la autorización."; return; }
        if (!String(fd.get("cv") || "").trim()) { msg.textContent = "Para enviarla, escribe tu CV breve."; return; }
        if (!foto && !f.foto) { msg.textContent = "Para enviarla, añade tu foto."; return; }
      }
      const datos = { nombre: perfil.nombre, cargo: fd.get("cargo") || null, zona: red ? (fd.get("zona") || null) : null, areas: fd.getAll("areas"), desde: fd.get("desde") ? Number(fd.get("desde")) : null,
        correo: fd.get("correo") || null, cv: fd.get("cv") || null, funciones: lis("funciones"), trayectoria: lis("trayectoria"), formacion: fd.get("formacion") || null, idiomas: fd.get("idiomas") || null,
        pregunta_por: fd.get("pregunta_por") || null, consentimiento: fd.get("consiento") ? (f.consentimiento || new Date().toISOString()) : null, enviada: enviar ? new Date().toISOString() : (f.enviada || null) };
      form.querySelectorAll("button").forEach(x => x.disabled = true);
      try { await D.guardarMiFicha(datos, foto); msg.style.color = "var(--ok)"; msg.textContent = enviar ? "Enviada. Gracias: Recursos Humanos la revisará antes de publicarla." : "Borrador guardado."; if (enviar) setTimeout(vistaMiFicha, 1800); }
      catch (e) { msg.textContent = e.message || "No se pudo guardar"; }
      form.querySelectorAll("button").forEach(x => x.disabled = false);
    };
  }

  /* ---------- Estilos de las secciones añadidas (red, consulta y personas) ---------- */
  (function estilosExtra() {
    const css = `
.formu input:not([type]),.formu input[type=number]{font-family:inherit;font-size:15px;padding:12px 14px;border-radius:12px;border:1.5px solid var(--claro2);background:#fff;color:var(--noche);width:100%;box-sizing:border-box}
.formu input:disabled{background:var(--claro);color:var(--gris)}
.pestanas{display:flex;gap:6px;flex-wrap:wrap;margin-top:18px}
.pestanas a{color:#C9D3E6;text-decoration:none;font-size:14px;font-weight:500;padding:8px 16px;border-radius:999px;box-shadow:inset 0 0 0 1.5px #ffffff33}
.pestanas a.activa{background:var(--acento);color:var(--noche);box-shadow:none}
.pestanas.claro{margin:0}.pestanas.claro a{color:var(--corp);box-shadow:inset 0 0 0 1.5px var(--claro2);background:#fff}.pestanas.claro a.activa{background:var(--noche);color:#fff}
.filtros{display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin-bottom:28px}
.filtros input[type=search]{flex:1;min-width:220px;max-width:360px;border:1.5px solid var(--claro2);border-radius:999px;padding:10px 18px;font:inherit;font-size:14px;background:#fff}
.fichas{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:18px;margin-bottom:40px}
.ficha{all:unset;cursor:pointer;background:#fff;border-radius:var(--r);overflow:hidden;display:flex;flex-direction:column;transition:transform .18s,box-shadow .18s}
.ficha:hover,.ficha:focus-visible{transform:translateY(-3px);box-shadow:0 14px 34px rgba(14,25,47,.10)}
.ficha-foto{aspect-ratio:4/5;background:var(--profundo);display:grid;place-items:center;color:var(--acento);font-size:38px;font-weight:700;overflow:hidden}
.ficha-foto img{width:100%;height:100%;object-fit:cover}
.ficha-txt{padding:16px 18px 18px;display:flex;flex-direction:column;gap:4px}
.ficha-txt b{font-size:16px;line-height:1.25}.ficha-txt>span{font-size:13px;color:var(--gris)}
.ficha-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
.ficha-chips i{font-style:normal;font-size:11px;font-weight:600;padding:3px 9px;border-radius:99px;background:var(--claro);color:var(--corp)}
.modal{position:fixed;inset:0;z-index:50;background:rgba(14,25,47,.6);display:flex;align-items:flex-start;justify-content:center;padding:40px 16px;overflow:auto}
.modal-caja{background:var(--claro);border-radius:var(--r);max-width:820px;width:100%;padding:clamp(22px,4vw,40px);position:relative}
.modal-x{position:absolute;top:12px;right:14px;border:0;background:none;font-size:30px;line-height:1;color:var(--gris)}
.ficha-det{display:grid;grid-template-columns:200px 1fr;gap:26px;align-items:center}
.ficha-det-foto{aspect-ratio:4/5;border-radius:14px;overflow:hidden;background:var(--profundo);display:grid;place-items:center;color:var(--acento);font-size:44px;font-weight:700}
.ficha-det-foto img{width:100%;height:100%;object-fit:cover}
.pregunta-por{margin-top:24px;background:var(--noche);color:#fff;border-radius:14px;padding:16px 20px}.pregunta-por b{display:block;font-size:11px;letter-spacing:3px;text-transform:uppercase;color:var(--acento);margin-bottom:4px}
.reproductor.sin-video{aspect-ratio:auto;background:none;overflow:visible}
.lectura{position:relative;overflow:hidden;background:var(--profundo);border-radius:var(--r);padding:clamp(24px,4vw,44px);color:#fff;min-height:320px}
.lectura h2{color:#fff;margin:.2em 0 .7em;max-width:640px}
.lectura ol{list-style:none;padding:0;margin:0 0 22px;display:grid;gap:10px;max-width:640px;position:relative}
.lectura li{display:flex;gap:14px;align-items:baseline;font-size:clamp(16px,2vw,19px);opacity:0;transform:translateY(12px);transition:opacity .5s,transform .5s}
.lectura li b{color:var(--acento);font-size:13px;letter-spacing:2px}
.lectura.visible li{opacity:1;transform:none}
.lectura .nota{color:#C9D3E6;font-size:14px;margin:0 0 16px}
.compromiso{background:#fff;border-radius:var(--r);padding:clamp(22px,4vw,40px)}
.compromiso blockquote{margin:18px 0;padding:18px 22px;border-radius:14px;background:var(--claro);font-size:17px;line-height:1.6}
.linkedin{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:var(--claro);border-radius:14px;padding:14px 18px;margin-top:14px}
.linkedin code{font:inherit;font-weight:600;color:var(--noche)}
@media(max-width:620px){.ficha-det{grid-template-columns:1fr}.ficha-det-foto{max-width:220px}.modal{padding:0}.modal-caja{border-radius:0;min-height:100%}}
@media(max-width:1120px){.nav{display:none;position:absolute;top:68px;left:0;right:0;background:var(--noche);flex-direction:column;padding:10px 20px 18px}.nav.abierto{display:flex}.menu-movil{display:block;margin-left:auto}}`;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  })();

  // Botón «Ver» en todos los campos de contraseña (acceso, cuenta y panel): muestra u oculta lo que se escribe.
  (function verClaves() {
    const poner = raiz => raiz.querySelectorAll('input[type="password"]:not([data-ver])').forEach(inp => {
      inp.dataset.ver = "1";
      const caja = document.createElement("span"); caja.className = "clave-caja";
      inp.parentNode.insertBefore(caja, inp); caja.appendChild(inp);
      const b = document.createElement("button"); b.type = "button"; b.className = "clave-ver"; b.textContent = "Ver"; b.setAttribute("aria-label", "Mostrar la contraseña");
      b.onclick = () => { const v = inp.type === "password"; inp.type = v ? "text" : "password"; b.textContent = v ? "Ocultar" : "Ver"; b.setAttribute("aria-label", v ? "Ocultar la contraseña" : "Mostrar la contraseña"); inp.focus(); };
      caja.appendChild(b);
    });
    new MutationObserver(() => poner(document)).observe(document.documentElement, { childList: true, subtree: true });
    const st = document.createElement("style");
    st.textContent = `.clave-caja{position:relative;display:block}.clave-caja input{width:100%;padding-right:84px;box-sizing:border-box}
.clave-ver{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:var(--claro2,#DCE2EF);color:var(--noche,#0E192F);font:600 12px/1 Poppins,sans-serif;padding:7px 12px;border-radius:999px;cursor:pointer}`;
    document.head.appendChild(st);
  })();

  /* ---------- Carta de bienvenida ---------- */
  function vistaBienvenida() {
    const b = CARTA(); if (!b) return vistaNoEncontrada();
    const nombre = (perfil.nombre || "").split(" ")[0], primera = !(prog.vistas.BIENVENIDA || {}).completada;
    const sig = siguiente();
    marco(`
      <section class="hero oscuro bienvenida">${FLOR("", "width:900px;right:-300px;top:-240px")}
        <div class="envoltura">
          <div class="bv-foto aparece"><img src="${esc(b.foto)}" alt="${esc(b.firma)}"></div>
          <div class="aparece" style="animation-delay:.15s">
            <p class="kicker">Carta de bienvenida</p>
            <h1>Hola, ${esc(nombre)}. ${esc(b.titulo)} <span class="acento">${esc(b.acento)}</span></h1>
            <p class="lead">Antes de empezar, unas palabras de la dirección.</p>
          </div>
        </div>
      </section>
      <section class="seccion"><div class="envoltura">
        <article class="carta aparece">
          ${b.parrafos.map(p => `<p>${esc(p)}</p>`).join("")}
          <div class="carta-firma"><b>${esc(b.firma)}</b><span>${esc(b.cargo)}</span></div>
        </article>
        <div class="carta-acciones">
          <a class="btn btn-pri" id="bv-seguir" href="${primera ? "#/c/" + ((sig || {}).id || "C1") : "#/inicio"}">${primera ? "Empezar mi onboarding →" : "Volver al inicio"}</a>
        </div>
      </div></section>`, "inicio");
    if (primera) D.guardarVista("BIENVENIDA", 100, true).then(() => { prog.vistas.BIENVENIDA = { porcentaje: 100, completada: true }; }).catch(() => {});
  }

  /* ---------- Rutas ---------- */
  async function ruta() {
    if (!perfil) return vistaEntrar();
    const [_, r, a] = (location.hash.replace(/^#\/?/, "#/").split("#")[1] || "/inicio").split("/");
    const ancla = (location.hash.split("#")[2] || "");
    try { prog = await D.progreso(); } catch (e) { prog = prog || { vistas: {}, autoeval: {}, intentos: [] }; }
    await cargarTramites();
    if (!["c", "seguido", "recorrido"].includes(r)) consulta = null;
    switch (r) {
      case "personas": return vistaPersonas();
      case "ficha": return vistaMiFicha();
      case "": case "inicio": return cartaPendiente() ? (location.hash = "#/bienvenida") : vistaInicio();
      case "bienvenida": return vistaBienvenida();
      case "recorrido": return vistaRecorrido(ancla, a);
      case "c": return vistaCapsula(a);
      case "seguido": return vistaSeguido(a || "todo");
      case "organigrama": return vistaOrganigrama();
      case "documentos": return vistaDocumentos();
      case "tramites": return vistaTramites();
      case "evaluacion": return vistaEvaluacion();
      case "test": return vistaTest(a);
      case "autovaloracion": return vistaAutovaloracion();
      case "certificado": return vistaCertificado();
      case "compromiso": return vistaCompromiso();
      case "cuenta": return vistaCuenta();
      case "panel": return a ? vistaPersona(a) : vistaPanel();
      default: return vistaNoEncontrada();
    }
  }
  async function arrancar() {
    try { await D.iniciar(); perfil = await D.perfil(); } catch (e) { perfil = null; }
    ruta();
  }
  window.addEventListener("hashchange", ruta);
  arrancar();
})();
