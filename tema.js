(function () {
  if (window.__temaCargado) { return; } // si tema.js está dos veces en la página, la segunda no hace nada
  window.__temaCargado = true;
  // Las animaciones de ENTRADA solo corren al abrir la página (1.2 s). Así, cuando una lista se vuelve a dibujar (borrar, buscar, refrescar) no "parpadea".
  document.documentElement.classList.add("entrada");
  // Si ya habías entrado antes, el inicio se muestra desde el primer instante (sin pantalla de "Cargando...")
  var haySesionCache = false;
  try { haySesionCache = localStorage.getItem("lecono-sesion") === "1"; } catch (e) { /* nada */ }
  if (haySesionCache) { document.documentElement.classList.add("sesion"); }
  setTimeout(function () { document.documentElement.classList.remove("entrada"); }, 1200);

  // Detecta la página actual (ej. "index.html", "pendientes.html", etc.)
  var ruta = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (ruta === "" || ruta === "/") { ruta = "index.html"; }
  var esInicio = ruta === "index.html";

  // Reserva espacio para la barra lateral desde el primer cuadro (en inicio solo si hay sesión)
  if (!esInicio || haySesionCache) {
    document.documentElement.classList.add("con-rail");
  }

  // [valor interno, nombre que ves, color de la barra del celular]
  // Temas base / gratuitos (disponibles desde el inicio)
  var TEMAS_GRATIS = [
    ["negro", "Negro", "#070707"],        // default: HUD táctico minimalista
    ["og", "OG", "#12151e"],              // glassmorphism moderno
    ["dracula", "Dracula", "#08040a"],    // oscuro vampírico carmesí-púrpura
    ["pixel", "PIXEL", "#e5e4de"],        // retro Windows 95 / 16 colores
    ["mena", "Mena", "#fff6fa"],          // romántico elegante con corazones
    ["panda", "Panda", "#000000"],
    ["blanco", "Blanco", "#ffffff"],
    ["obsidiana", "Obsidiana", "#161616"],
    ["matrix", "Matrix", "#000000"]
  ];

  // Temas especiales de la Tienda (Paquete completo: UI + Banner + Mascota): [id, nombre, colorBarra, gratisTemporal]
  var TEMAS_ESPECIALES = [
    ["dune", "Dune", "#0f0906", true],
    ["graduation", "Graduation", "#160a24", true]
  ];

  var TODOS = TEMAS_GRATIS.concat(TEMAS_ESPECIALES);
  var TEMA_DEFAULT = "negro";
  var CLAVE_COMPRADOS = "lecono-temas-comprados";

  function normalizar(valor) {
    // Migración suave: quien tenía "corz" pasa directo al nuevo "dracula"
    if (valor === "corz") { return "dracula"; }
    return valor;
  }

  function buscar(valor) {
    var v = normalizar(valor);
    for (var i = 0; i < TODOS.length; i++) {
      if (TODOS[i][0] === v) { return TODOS[i]; }
    }
    return TEMAS_GRATIS[0]; // default: Negro
  }

  function leerCompradosCache() {
    try {
      var arr = JSON.parse(localStorage.getItem(CLAVE_COMPRADOS));
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  // Pone el tema en <html data-tema="..."> y pinta la barra superior del celular del mismo color
  function aplicar(valor, guardar) {
    var tema = buscar(valor);
    document.documentElement.setAttribute("data-tema", tema[0]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute("content", tema[2]); }
    if (guardar) {
      try { localStorage.setItem("lecono-tema", tema[0]); } catch (e) { /* sin guardar */ }
    }
    var selector = document.getElementById("selector-tema");
    if (selector && selector.querySelector('option[value="' + tema[0] + '"]')) {
      selector.value = tema[0];
    }
    try { document.dispatchEvent(new CustomEvent("lecono-tema-cambio", { detail: tema[0] })); } catch (e) { /* nada */ }
    return tema[0];
  }

  // Rellena <select id="selector-tema"> con los temas gratuitos + los especiales ya desbloqueados
  function llenarSelector(comprados) {
    var selector = document.getElementById("selector-tema");
    if (!selector) { return; }
    var listaComprados = Array.isArray(comprados) ? comprados : leerCompradosCache();
    if (Array.isArray(comprados)) {
      try { localStorage.setItem(CLAVE_COMPRADOS, JSON.stringify(comprados)); } catch (e) { /* nada */ }
    }
    var actual = document.documentElement.getAttribute("data-tema") || TEMA_DEFAULT;
    selector.innerHTML = "";
    TEMAS_GRATIS.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t[0];
      o.textContent = t[1];
      selector.appendChild(o);
    });
    TEMAS_ESPECIALES.forEach(function (t) {
      var disponible = t[3] === true || listaComprados.indexOf("tema-" + t[0]) !== -1 || actual === t[0];
      if (!disponible) { return; }
      var o = document.createElement("option");
      o.value = t[0];
      o.textContent = t[1] + " (Especial)";
      selector.appendChild(o);
    });
    selector.value = selector.querySelector('option[value="' + actual + '"]') ? actual : TEMA_DEFAULT;
  }

  // ===== BARRA LATERAL IZQUIERDA (rail fija con iconos en todas las páginas) =====
  var RAIL_ITEMS = [
    {
      href: "index.html", nombre: "Inicio",
      svg: '<path d="M5 11.5L12 5l7 6.5"/><path d="M7.5 10.5V19h9v-8.5"/>'
    },
    {
      href: "blog.html", nombre: "Moi",
      svg: '<path d="M12 5.2C10.4 3.6 7.8 3.9 6.8 5.8C4.8 6.1 3.8 8.1 4.6 9.9C3.1 11.2 3.4 13.7 4.9 14.7C4.9 17 6.9 18.5 8.9 18C9.6 19.2 11 19.7 12 19.4"/><path d="M12 5.2C13.6 3.6 16.2 3.9 17.2 5.8C19.2 6.1 20.2 8.1 19.4 9.9C20.9 11.2 20.6 13.7 19.1 14.7C19.1 17 17.1 18.5 15.1 18C14.4 19.2 13 19.7 12 19.4"/><path d="M12 5.2v14.2" opacity=".6"/>'
    },
    {
      href: "pendientes.html", nombre: "Pendientes",
      svg: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/><path d="M9 14.8l2.1 2.1 4-4"/>'
    },
    {
      href: "peliculas.html", nombre: "Rank",
      svg: '<path d="M6.5 12h11l-1.2 8H7.7Z"/><path d="M10.2 12l.4 8M13.8 12l-.4 8" opacity=".7"/><path d="M7.5 12C5.6 11.7 5.2 9.4 6.8 8.6C6.4 6.9 8.1 5.7 9.5 6.5C10.1 4.9 12.6 4.7 13.6 6.1C15 5.2 17.1 6.2 16.9 8.1C18.5 8.2 19.3 10.5 17.8 11.7"/>'
    },
    {
      href: "weekl.html", nombre: "Weekl",
      svg: '<path d="M12 3.5c.8 0 1.3 1 1.3 2.4v4.4l7.2 4.5v1.8l-7.2-2.2v4l2.1 1.7v1.4L12 20.5l-3.4 1v-1.4l2.1-1.7v-4l-7.2 2.2v-1.8l7.2-4.5V5.9c0-1.4.5-2.4 1.3-2.4Z"/>'
    },
    {
      href: "cuentas.html", nombre: "Cuentas",
      svg: '<path d="M4.5 4.5V19.5H20"/><path d="M6.5 14.5l4-3.8 3.2 2.4L19 7"/><path d="M15.8 7H19v3.2"/>'
    },
    {
      href: "tienda.html", nombre: "Tienda",
      svg: '<path d="M5.5 9h13l-1 11h-11Z"/><path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M12 12.2l.8 1.8 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.3 1.9-.2Z" opacity=".85"/>'
    },
    {
      href: "config.html", nombre: "Configuración", corto: "Config", pie: true, oculto: true, // oculto temporalmente en la barra (código y página intactos para reactivar luego)
      svg: '<circle cx="12" cy="12" r="2.8"/><path d="M19.2 14.8a1.5 1.5 0 0 0 .3 1.7l.1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.5 1.5 0 0 0-1.7-.3 1.5 1.5 0 0 0-.9 1.4v.2a1.8 1.8 0 1 1-3.6 0v-.1a1.5 1.5 0 0 0-1-1.4 1.5 1.5 0 0 0-1.7.3l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.5 1.5 0 0 0 .3-1.7 1.5 1.5 0 0 0-1.4-.9h-.2a1.8 1.8 0 1 1 0-3.6h.1a1.5 1.5 0 0 0 1.4-1 1.5 1.5 0 0 0-.3-1.7l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.5 1.5 0 0 0 1.7.3h.1a1.5 1.5 0 0 0 .9-1.4v-.2a1.8 1.8 0 1 1 3.6 0v.1a1.5 1.5 0 0 0 .9 1.4 1.5 1.5 0 0 0 1.7-.3l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.5 1.5 0 0 0-.3 1.7v.1a1.5 1.5 0 0 0 1.4.9h.2a1.8 1.8 0 1 1 0 3.6h-.1a1.5 1.5 0 0 0-1.4.9Z"/>'
    }
  ];

  function montarRail() {
    if (document.getElementById("barra-lateral")) { return; }
    var nav = document.createElement("nav");
    nav.id = "barra-lateral";
    nav.className = "rail";
    nav.setAttribute("aria-label", "Navegación principal");

    // Pista contenedora: vertical en escritorio, carrusel horizontal deslizable en teléfono
    var pista = document.createElement("div");
    pista.className = "rail-pista";

    var grupoTop = document.createElement("div");
    grupoTop.className = "rail-grupo";
    var grupoPie = document.createElement("div");
    grupoPie.className = "rail-grupo rail-pie";
    var itemActivo = null;

    RAIL_ITEMS.forEach(function (it) {
      if (it.oculto) { return; }
      var a = document.createElement("a");
      a.className = "rail-item";
      a.href = it.href;
      a.setAttribute("aria-label", it.nombre);
      a.setAttribute("data-tip", it.nombre);
      a.title = it.nombre;
      if (ruta === it.href) {
        a.classList.add("activo");
        a.setAttribute("aria-current", "page");
        itemActivo = a;
      }
      a.innerHTML =
        '<span class="rail-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + it.svg + '</svg></span>' +
        '<span class="rail-etiqueta">' + (it.corto || it.nombre) + '</span>';
      (it.pie ? grupoPie : grupoTop).appendChild(a);
    });

    pista.appendChild(grupoTop);
    if (grupoPie.children.length > 0) { pista.appendChild(grupoPie); }
    nav.appendChild(pista);
    document.body.insertBefore(nav, document.body.firstChild);

    // En móvil: centra automáticamente el módulo activo dentro de la barra deslizable
    if (itemActivo && window.innerWidth < 900) {
      requestAnimationFrame(function () {
        try { itemActivo.scrollIntoView({ inline: "center", block: "nearest", behavior: "auto" }); } catch (e) { /* nada */ }
      });
    }
  }

  var guardado = null;
  try { guardado = localStorage.getItem("lecono-tema"); } catch (e) { /* modo privado: sin guardar */ }
  var temaInicial = aplicar(guardado, false);
  // Si el tema guardado era "corz" o uno eliminado, actualiza la copia local al nuevo id válido
  if (guardado && guardado !== temaInicial) {
    try { localStorage.setItem("lecono-tema", temaInicial); } catch (e) { /* nada */ }
  }

  // API sencilla para tienda.js, config.js, inicio.js y perfil.js
  window.LeconoTema = {
    TEMAS_GRATIS: TEMAS_GRATIS,
    TEMAS_ESPECIALES: TEMAS_ESPECIALES,
    aplicar: aplicar,
    actual: function () { return document.documentElement.getAttribute("data-tema") || TEMA_DEFAULT; },
    llenarSelector: llenarSelector,
    mostrarRail: function (si) { document.documentElement.classList.toggle("con-rail", !!si); }
  };

  // Cuando la página termine de cargar: montamos la barra lateral y conectamos <select id="selector-tema">
  document.addEventListener("DOMContentLoaded", function () {
    aplicar(document.documentElement.getAttribute("data-tema") || guardado, false); // ahora sí existe el <meta theme-color>
    montarRail();

    var selector = document.getElementById("selector-tema");
    if (!selector) { return; }
    llenarSelector();
    selector.addEventListener("change", function () {
      aplicar(selector.value, true);
    });
  });
})();
