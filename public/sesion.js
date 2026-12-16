/* Sesión del Arestora Hub.
   Mismo método y mismas cuentas que Radar Arestora: Supabase (proyecto captacion-arestora),
   usuario y contraseña, sin correos. Aquí solo va la clave PÚBLICA (anon): lo que cada
   cuenta puede ver lo decide la base de datos (hub_usuarios y hub_accesos; los paneles se leen con
   hub_panel(), que recorta las partes sin permiso), no esta página. Lo que aquí se oculta es solo
   comodidad: la seguridad está en Supabase.
   Los datos privados nunca pasan por el service worker ni se guardan en localStorage. */
(function(){
  const URL_SB = "https://delrtxytlntzpwobycad.supabase.co";
  const CLAVE_PUBLICA = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRlbHJ0eHl0bG50enB3b2J5Y2FkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODgzNDkzMTksImV4cCI6MjEwMzkyNTMxOX0.Us56HyAjrDWI2e6BzmlXGHbP51ovKc4Ww5ekO6t4lsY";
  const CDN = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
  const LLAVE = "sb-delrtxytlntzpwobycad-auth-token";
  let cli = null, cargando = null;

  function cargarLib(){
    if(window.supabase && window.supabase.createClient) return Promise.resolve();
    if(cargando) return cargando;
    cargando = new Promise((ok, mal) => {
      const s = document.createElement("script");
      s.src = CDN; s.async = true; s.crossOrigin = "anonymous";
      s.onload = () => ok(); s.onerror = () => { cargando = null; mal(new Error("No se pudo cargar el inicio de sesión")); };
      document.head.appendChild(s);
    });
    return cargando;
  }
  async function cliente(){
    if(cli) return cli;
    await cargarLib();
    cli = window.supabase.createClient(URL_SB, CLAVE_PUBLICA, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: LLAVE }
    });
    return cli;
  }
  // Pista barata, sin red: ¿hay una sesión guardada en este navegador? No prueba que sea válida.
  function quizaConSesion(){ try{ return !!localStorage.getItem(LLAVE); }catch(e){ return false; } }
  async function sesion(){
    const c = await cliente();
    const { data } = await c.auth.getSession();
    return data && data.session ? data.session : null;
  }
  function irAEntrar(){
    const volver = location.pathname.replace(/^\//, "") + location.search;
    location.replace("entrar.html?volver=" + encodeURIComponent(volver || "hub.html"));
  }
  // Para las páginas privadas: sin sesión, a entrar.html; con sesión, devuelve el cliente.
  async function exigir(){
    const s = await sesion();
    if(!s){ irAEntrar(); return null; }
    return cliente();
  }
  // Lee un panel. Devuelve {datos, actualizado, origen} con solo las partes que esta cuenta puede
  // ver, null si no puede verlo o aún no existe, y lanza error si falla la conexión.
  async function leerPanel(clave){
    const c = await cliente();
    const { data, error } = await c.rpc("hub_panel", { p_clave: clave });
    if(error) throw error;
    return data || null;
  }
  // Permisos de la cuenta que ha entrado: {acceso, admin, nombre, email, apps:{app: "todas" | [secciones]}}.
  // Se piden una vez por página y se guardan solo en memoria.
  let permisosP = null;
  function permisos(){
    if(!permisosP) permisosP = (async () => {
      const c = await cliente();
      const { data, error } = await c.rpc("hub_mis_permisos");
      if(error){ permisosP = null; throw error; }
      return data || { acceso: false };
    })();
    return permisosP;
  }
  // ¿Puede esta cuenta usar esa herramienta (y, si se indica, esa parte)? Necesita permisos() cargado antes.
  function puedeCon(p, app, seccion){
    if(!p || !p.acceso) return false;
    if(p.admin) return true;
    const a = p.apps && p.apps[app];
    if(!a) return false;
    if(!seccion || a === "todas") return true;
    return Array.isArray(a) && a.includes(seccion);
  }
  async function puede(app, seccion){ return puedeCon(await permisos(), app, seccion); }
  function esc(t){ return String(t == null ? "" : t).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])); }
  // Pantalla de «sin acceso» para las páginas privadas.
  function sinAcceso(p, que){
    document.body.innerHTML = `<main style="max-width:520px;margin:12vh auto;padding:0 20px;font:16px/1.5 Poppins,system-ui,sans-serif;color:#0E192F">
      <p style="font-size:13px;color:#5B6478;margin:0 0 6px">Arestora Hub</p>
      <h1 style="font-size:26px;margin:0 0 10px">No tienes acceso ${que ? "a " + esc(que) : "al Hub"}</h1>
      <p style="color:#5B6478">${p && p.acceso ? "Tu cuenta entra en el Hub, pero no tiene permiso para esta herramienta." : "Has entrado como " + esc(p && p.email || "esta cuenta") + ", que no está dada de alta en el Hub."}
      Si lo necesitas, pídeselo a Juancho o a María José.</p>
      <p style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px">
        <a href="hub.html" style="background:#0E192F;color:#fff;border-radius:999px;padding:12px 20px;text-decoration:none;font-weight:600">Volver al Hub</a>
        <a href="#" id="hsSalir" style="border:1px solid #0E192F;color:#0E192F;border-radius:999px;padding:12px 20px;text-decoration:none;font-weight:600">Entrar con otra cuenta</a></p></main>`;
    document.getElementById("hsSalir").onclick = e => { e.preventDefault(); salir(); };
  }
  // Para las páginas de una herramienta: exige sesión y permiso para esa herramienta.
  async function exigirApp(app, nombre){
    const c = await exigir(); if(!c) return null;
    let p;
    try{ p = await permisos(); }catch(e){ throw e; }
    if(!puedeCon(p, app)){ sinAcceso(p, nombre); return null; }
    return c;
  }
  async function entrar(usuario, clave){
    const id = String(usuario || "").trim().toLowerCase();
    const email = id.includes("@") ? id : id + "@grupoarestora.com";
    const c = await cliente();
    const { error } = await c.auth.signInWithPassword({ email, password: clave });
    if(error) throw error;
  }
  // Abrir el Hub en otro dispositivo sin contraseña (16/12/2026): desde un dispositivo con sesión se pide
  // un acceso de un solo uso para la misma cuenta (enlace para QR y código de 6 cifras).
  async function accesoOtroDispositivo(){
    const s = await sesion();
    if(!s) throw new Error("Tu sesión ha caducado: vuelve a entrar.");
    const r = await fetch(URL_SB + "/functions/v1/hub-entrar-movil", {method:"POST",
      headers:{Authorization:"Bearer " + s.access_token, apikey: CLAVE_PUBLICA, "Content-Type":"application/json"}, body:"{}"});
    const j = await r.json().catch(() => ({}));
    if(!r.ok) throw new Error(j.error || ("Error " + r.status));
    return j;
  }
  async function entrarConEnlace(tokenHash){
    const c = await cliente();
    const { error } = await c.auth.verifyOtp({ token_hash: tokenHash, type: "magiclink" });
    if(error) throw error;
  }
  async function entrarConCodigo(usuario, codigo){
    const id = String(usuario || "").trim().toLowerCase();
    const email = id.includes("@") ? id : id + "@grupoarestora.com";
    const token = String(codigo || "").replace(/\D/g, "");
    const c = await cliente();
    let r = await c.auth.verifyOtp({ email, token, type: "email" });
    if(r.error) r = await c.auth.verifyOtp({ email, token, type: "magiclink" });
    if(r.error) throw r.error;
  }
  async function salir(){
    try{ const c = await cliente(); await c.auth.signOut(); }catch(e){}
    try{ localStorage.removeItem(LLAVE); localStorage.removeItem("hub_tareas"); }catch(e){}
    location.href = "hub.html";
  }
  window.HubSesion = { cliente, sesion, exigir, exigirApp, leerPanel, permisos, puede, puedeCon, sinAcceso, entrar, entrarConEnlace, entrarConCodigo, accesoOtroDispositivo, salir, quizaConSesion, irAEntrar };
})();
