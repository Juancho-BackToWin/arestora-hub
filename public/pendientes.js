/* Pendientes del Arestora Hub (24/12/2026). Fuente única de lo que espera a Juancho: la usan la portada
   («Te necesita»), resolver.html y los enlaces «Resolver» de cada panel.
   Regla (Juancho, 24/12): todo lo que sale en el Hub y hay que resolver lleva un enlace donde se corrige o
   se decide. Cada punto tiene su dirección: resolver.html?p=<panel>&i=<id>.
   Los textos los escriben tareas automáticas: son datos, siempre pasan por esc(), y solo valen enlaces https. */
(function(){
"use strict";
const SELLER = "https://aresstore-seller-hub.vercel.app/#gestion/cerebro"; // la pantalla con Aprobar y Rechazar
/* limite_h: horas que un panel puede pasar sin actualizarse antes de avisar.
   fuera: se decide en su propia aplicación, no desde el Hub. */
const PANELES = {
  tareas:     {nombre:"Tareas programadas", url:"tareas.html",        limite_h:14},
  publicidad: {nombre:"Publicidad",          url:"publicidad.html",    limite_h:26},
  leads:      {nombre:"Leads de Meta",       url:"publicidad.html",    limite_h:14},
  leads_web:  {nombre:"Leads de la web",     url:"publicidad.html",    limite_h:14, arreglo:{t:"Abrir WordPress", url:"https://grupoarestora.com/wp-admin/"}},
  webs:       {nombre:"Estado de las webs",  url:"hub.html",           limite_h:3},
  red:        {nombre:"Red BTW",             url:"red-btw.html",       limite_h:1, fuera:true},
  lab:        {nombre:"Innovation Lab",      url:"innovation.html",    limite_h:1},
  geo:        {nombre:"Visibilidad IA",      url:"visibilidad-ia.html",limite_h:8*24+2},
  ranking:    {nombre:"Ranking RRHH",        url:"ranking-rrhh.html",  limite_h:26},
  odoo:       {nombre:"Odoo",                url:"https://odoo.grupoarestora.com/", limite_h:26},
  seller:     {nombre:"Aresstore Seller Hub", url:SELLER,              limite_h:1, fuera:true},
  /* Los cerebros no usan límite fijo: dicen cuándo es su próxima pasada y lo calcula semaforoCerebro. */
  cerebro_ds: {nombre:"Cerebro Deporte Seguro", url:"cerebro.html?c=cerebro_ds", limite_h:Infinity},
  cerebro_mkt:{nombre:"Cerebro de marketing", url:"cerebro.html?c=cerebro_mkt", limite_h:Infinity},
  cerebro_myp:{nombre:"Cerebro de Mente y Personas", url:"cerebro.html?c=cerebro_myp", limite_h:Infinity},
  cerebro_rk: {nombre:"Cerebro del Ranking",  url:"cerebro.html?c=cerebro_rk",  limite_h:Infinity},
  cerebro_red:{nombre:"Cerebro de la Red BTW", url:"cerebro.html?c=cerebro_red", limite_h:Infinity},
  cerebro_aut:{nombre:"Cerebro de Autoridad", url:"cerebro.html?c=cerebro_aut", limite_h:Infinity},
  cerebro_idi:{nombre:"Cerebro I+D+i", url:"cerebro.html?c=cerebro_idi", limite_h:Infinity}
};
/* Para añadir un cerebro: una línea aquí, otra en PANELES y otra en CEREBROS de cerebro.html. */
const CEREBROS = {
  cerebro_ds:  {nombre:"Cerebro Deporte Seguro", tarjeta:"deporteseguro"},
  cerebro_mkt: {nombre:"Cerebro de marketing",   tarjeta:"cerebro-marketing"},
  cerebro_myp: {nombre:"Cerebro de Mente y Personas", tarjeta:"mente-y-personas"},
  cerebro_rk:  {nombre:"Cerebro del Ranking",    tarjeta:"ranking-rrhh"},
  cerebro_red: {nombre:"Cerebro de la Red BTW",  tarjeta:"red-btw"},
  cerebro_aut: {nombre:"Cerebro de Autoridad",   tarjeta:"cerebro-autoridad"},
  cerebro_idi: {nombre:"Cerebro I+D+i",          tarjeta:"cerebro-idi"}
};
/* Quién recoge lo contestado. Los paneles sin cerebro propio van al Cerebro de marketing, que lee sus
   respuestas al empezar cada pasada (hub_cerebro_leer_respuestas). */
const ATIENDE = {ranking:"cerebro_rk", red:"cerebro_red"};
const atiende = k => ATIENDE[k] || (CEREBROS[k] ? k : "cerebro_mkt");
/* Un cerebro parado no puede leer que está parado: lo atiende otro. */
const atiendeA = o => o.parado ? (o.panel === "cerebro_mkt" ? "cerebro_rk" : "cerebro_mkt") : atiende(o.panel);

const esc = t => String(t ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const arr = v => Array.isArray(v) ? v : [];
const https = u => /^https:\/\/[^\s<>"']+$/i.test(u || "") ? u : "";
const norma = t => String(t ?? "").trim().toLowerCase().replace(/\s+/g, " ");
function huella(t){ let h = 5381; for(const c of norma(t)) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return "h" + h.toString(36); }
const claveDe = (id, texto) => String(id || "").trim() || huella(texto);
const url = (panel, id, texto) => `resolver.html?p=${encodeURIComponent(panel)}` + (id || texto ? `&i=${encodeURIComponent(claveDe(id, texto))}` : "");

function horasDesde(iso){ const t = Date.parse(iso); return isNaN(t) ? null : (Date.now() - t) / 36e5; }
function hace(h){ return h < 1 ? `${Math.max(1, Math.round(h*60))} min` : h <= 48 ? `${Math.round(h)} h` : `${Math.round(h/24)} días`; }

/* ---------- Semáforo de los cerebros ----------
   Verde: funciona. Amarillo: funciona con algún fallo. Rojo: no funciona. El color lo decide el Hub: si no
   publica a su hora (próxima pasada + 3 h), rojo, porque un cerebro parado no puede avisar. */
const MARGEN_CEREBRO_H = 3;
function semaforoCerebro(p){
  if(!p) return {c:"rojo", t:"No funciona", m:"No hay datos del Cerebro en el Hub: no ha publicado nunca"};
  const d = p.datos || {};
  const prox = Date.parse(d.proxima_pasada || "");
  const ult = d.ultima_pasada || p.actualizado;
  const hUlt = horasDesde(ult);
  const tarde = !isNaN(prox) ? (Date.now() - prox) / 36e5 > MARGEN_CEREBRO_H : (hUlt !== null && hUlt > 75);
  const cuando = hUlt === null ? "" : ` · última pasada hace ${hace(hUlt)}`;
  if(tarde) return {c:"rojo", parado:true, t:"No funciona", m:`No ha hecho la pasada prevista${!isNaN(prox) ? " del " + new Date(prox).toLocaleString("es-ES",{weekday:"short",day:"numeric",month:"numeric",hour:"2-digit",minute:"2-digit"}) : ""}${cuando}`};
  const e = ["verde","amarillo","rojo"].includes(d.estado) ? d.estado : "amarillo";
  const t = {verde:"Funciona", amarillo:"Algún fallo", rojo:"No funciona"}[e];
  return {c:e, t, m:String(d.motivo || (e === "verde" ? "Todo medido y sin fallos pendientes" : "Sin motivo indicado")) + cuando, modo:String(d.modo || "")};
}

/* ---------- Enlaces donde se corrige: los que trae el punto, los que van dentro del texto y los del panel ---------- */
function enlacesDe(k, x, textos){
  const L = [], ya = new Set();
  const mete = (u, t) => { u = https(String(u || "").replace(/[).,;:»]+$/, "")); if(u && !ya.has(u)){ ya.add(u); L.push({url:u, t}); } };
  const nombre = u => { try{ const h = new URL(u).hostname.replace(/^www\./, ""); return "Abrir " + h; }catch(e){ return "Abrir"; } };
  mete(x.enlace, x.enlace_texto || "Abrir donde se resuelve");
  mete(x.sesion_url, "Abrir la conversación");
  const todo = textos.filter(Boolean).join(" \n ");
  for(const m of todo.matchAll(/PR #(\d+) de ([\w-]+)/g)) mete(`https://github.com/Juancho-BackToWin/${m[2]}/pull/${m[1]}`, `Ver el cambio #${m[1]}`);
  for(const m of todo.matchAll(/https:\/\/[^\s<>"'«»]+/g)) mete(m[0], nombre(m[0]));
  if(PANELES[k] && PANELES[k].arreglo) mete(PANELES[k].arreglo.url, PANELES[k].arreglo.t);
  return L;
}
function punto(k, tipo, texto, x, extra){
  x = x || {};
  const o = {panel:k, tipo, t:String(texto || ""), id:String(x.id || "").trim(), de:PANELES[k].nombre,
    por:String(x.por_que || x.porque || ""), coste:String(x.coste || ""), nota:String(x.nota || ""), sino:String(x.si_no_respondes || ""),
    solucion:String(x.solucion || ""), quien:String(x.quien || ""), desde:String(x.desde || ""), tarea:String(x.tarea || ""), fuera:!!PANELES[k].fuera, ...(extra || {})};
  o.enlaces = o.enlaces || enlacesDe(k, x, [o.t, o.por, o.nota, o.solucion]);
  o.clave = claveDe(o.id, o.t);
  o.href = o.fuera ? ((o.enlaces[0] || {}).url || PANELES[k].url) : url(k, o.clave);
  return o;
}

/* Lo que lee el cerebro: si el punto es de otro panel, lleva delante de dónde viene. */
const queDe = o => atiendeA(o) === o.panel ? o.t : `[${PANELES[o.panel].nombre}] ${o.t}`;

/* ---------- Lo contestado ya no se vuelve a pedir ----------
   Decisión: queda contestada. Incidencia: se da por encargada 72 h; si sigue fallando después, vuelve a salir. */
function respuestaDe(o, R){
  const d = Date.parse(o.desde || "");
  const r = arr(R).find(r => (r.panel === atiendeA(o) || r.panel === o.panel) && (isNaN(d) || Date.parse(r.creado) >= d) && ((r.item_id && r.item_id === (o.id || o.clave)) || norma(r.que) === norma(queDe(o)) || (o.bloqueo && o.idBase && r.item_id === o.idBase))
    && (o.tipo === "decidir" ? horasDesde(r.creado) < 24*30 : horasDesde(r.creado) < 72));
  // El cerebro la atendió y después la ha vuelto a publicar: sigue abierta (mismo criterio que cerebro.html).
  if(r && r.que_hizo && o.pub > Date.parse(r.leido || r.creado) + 9e5) return null;
  return r || null;
}

/* Lo que espera una decisión en un panel (también lo usan los globos de las tarjetas). */
function decisiones(k, d){
  d = d || {};
  if(k === "seller"){
    // Rehace el enlace: las decisiones están en la pantalla Cerebro del Seller, no en «En vivo».
    return arr(d.pendientes).filter(p => p && p.texto).map(p => punto(k, "decidir", p.texto, {}, {enlaces:[{t:"Decidir en Seller Hub", url:SELLER}]}));
  }
  if(k === "red")
    return arr(d.pendientes).filter(p => p && p.texto).map(p => punto(k, "decidir", p.texto, {}, {enlaces:[{t:"Resolver en la Red BTW", url:/^https:\/\/red\.grupoarestora\.com\//.test(p.enlace || "") ? p.enlace : PANELES.red.url}]}));
  if(k === "lab")
    return arr(d.pendientes).filter(p => p && p.texto).map(p => punto(k, p.tipo === "arreglar" ? "arreglar" : "decidir", p.texto, {id:p.clave ? "lab-" + p.clave : "", enlace:p.enlace}));
  const webs = arr(d.webs);
  return arr(d.esperan_ok).filter(x => x && (x.que || x.tarea)).map(x => {
    const t = String(x.que || x.tarea);
    if(k === "webs"){ const w = webs.find(w => w && w.nombre && t.startsWith(w.nombre));
      return punto(k, "arreglar", t, {...x, id:x.id || (w ? "INC-web-" + huella(w.nombre) : ""), enlace:w && w.url, enlace_texto:w ? "Abrir la web" : ""}); }
    if(k === "leads_web") return punto(k, "arreglar", t, x);
    return punto(k, "decidir", t, x);
  });
}

/* Todo lo que hay que resolver. P: paneles leídos; R: respuestas (hub_mis_respuestas); ve(k): si la cuenta ve ese cerebro. */
function lista(P, R, ve){
  const L = [];
  for(const k of Object.keys(PANELES)){
    const p = P[k]; if(!p) continue;
    decisiones(k, p.datos).forEach(o => L.push(o));
    const h = horasDesde(p.actualizado);
    if(h !== null && h > PANELES[k].limite_h)
      L.push(punto(k, "arreglar", `${PANELES[k].nombre} no se actualiza desde hace ${hace(h)}: la tarea que lo alimenta puede estar parada`, {id:"INC-vigilancia-" + k}, {de:"Vigilancia del Hub", fuera:false}));
  }
  for(const k of Object.keys(CEREBROS)){
    if(!ve(k)) continue;
    const s = semaforoCerebro(P[k]), bl = arr(P[k] && P[k].datos && P[k].datos.bloqueos).filter(b => b && b.que);
    bl.forEach(b => L.push(punto(k, "arreglar", b.que, {...b, id:"INC-" + (b.id || huella(b.que))}, {bloqueo:true, idBase:String(b.id || ""), pub:Date.parse(P[k].datos.ultima_pasada || "")})));
    // El semáforo solo es un punto propio si nada más lo explica (bloqueos o decisiones pendientes) o si el cerebro está parado.
    if(s.c !== "verde" && (s.parado || !(bl.length || L.some(o => o.panel === k && o.tipo === "decidir"))))
      L.push(punto(k, "arreglar", `${CEREBROS[k].nombre} · ${s.t.toLowerCase()}: ${s.m}`, {id:s.parado ? "INC-parado-" + String(P[k] && P[k].datos.proxima_pasada || "").slice(0, 16) : "INC-semaforo-" + k}, {de:"Vigilancia del Hub", parado:!!s.parado}));
  }
  arr(P.lab && P.lab.datos.salud).filter(s => s && s.estado === "rojo").forEach(s =>
    L.push(punto("lab", "arreglar", `${s.k}: ${s.texto}`, {id:"INC-salud-" + huella(s.k)}, {de:"Salud de las automatizaciones"})));
  arr(P.tareas && P.tareas.datos.fichas).filter(f => f && f.semaforo === "rojo").forEach(f =>
    L.push(punto("tareas", "arreglar", `${f.corto || f.nombre}: ${f.motivo || "en rojo, sin motivo indicado"}`, {id:"INC-" + (f.id || huella(f.nombre)), nota:f.proposito}, {de:"Tareas programadas en rojo", grupo:"tareas"})));
  L.forEach(o => { o.resp = o.fuera ? null : respuestaDe(o, R); });
  return L;
}

/* Contesta un punto. OK / NO / CAMBIA, igual que en la página de cada cerebro. Si el punto es de un panel sin
   cerebro, la respuesta va al cerebro que lo atiende y además se cierra el aviso en su panel. */
async function responder(o, r, comentario){
  const c = await HubSesion.cliente(), quien = atiendeA(o);
  const { error } = await c.rpc("hub_responder_cerebro", {p_panel:quien, p_item_id:o.id || o.clave, p_que:queDe(o), p_respuesta:r, p_comentario:comentario || null});
  if(error) throw error;
  if(quien !== o.panel && o.tipo === "decidir"){
    const x = await c.rpc("hub_cerrar_aviso", {p_panel:o.panel, p_que:o.t, p_motivo:`Respondido ${r} desde el Hub`});
    if(x.error) console.warn("hub_cerrar_aviso", x.error.message);
  }
}
/* Lo contestado en los últimos 30 días, de todos los cerebros que la cuenta puede ver. */
async function respuestas(ve){
  const c = await HubSesion.cliente();
  const L = await Promise.all(Object.keys(CEREBROS).filter(k => !ve || ve(k)).map(async k => {
    try{ const { data, error } = await c.rpc("hub_cerebro_mis_respuestas", {p_panel:k}); return error ? [] : arr(data).map(r => ({...r, panel:k})); }catch(e){ return []; }
  }));
  return L.flat().sort((a, b) => String(b.creado).localeCompare(String(a.creado)));
}
/* Texto con sus direcciones https pulsables. */
function conEnlaces(t){
  return String(t ?? "").split(/(https:\/\/[^\s<>"'«»]+)/g).map((x, i) => {
    if(i % 2 === 0) return esc(x);
    const m = x.match(/^(.*?)([).,;:]*)$/);
    return `<a href="${esc(m[1])}" target="_blank" rel="noopener">${esc(m[1])}</a>${esc(m[2])}`;
  }).join("");
}

window.HubPend = {PANELES, CEREBROS, atiende, atiendeA, semaforoCerebro, decisiones, lista, responder, respuestas, url, claveDe, huella, conEnlaces, horasDesde, hace, esc};
})();
