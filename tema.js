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
    ["graduation", "Graduation", "#160a24", true],
    ["namek", "Namek", "#071920", true]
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

  // ===== BARRA DE NAVEGACIÓN (rail lateral en escritorio, píldora flotante Liquid Glass en móvil) =====
  // Etiquetas visibles actualizadas (Home, Moi, Task, Rank, Weekl, Stonks, Store); rutas/IDs internos intactos.
  // Cada ítem tiene icono outline ("svg") para inactivo e icono relleno ("svgFill") para el módulo activo.
  var RAIL_ITEMS = [
    {
      href: "index.html", nombre: "Home",
      svg: '<path d="M4.5 11.5L12 5l7.5 6.5"/><path d="M7 10.5V19h10v-8.5"/>',
      svgFill: '<path fill="currentColor" stroke="none" d="M12 3.8 3.6 11a1 1 0 0 0 .65 1.75H6v6.5A1.25 1.25 0 0 0 7.25 20.5h3.25v-5h3v5h3.25A1.25 1.25 0 0 0 18 19.25v-6.5h1.75a1 1 0 0 0 .65-1.75Z"/>'
    },
    {
      href: "blog.html", nombre: "Moi",
      svg: '<path d="M12 5.2C10.4 3.6 7.8 3.9 6.8 5.8C4.8 6.1 3.8 8.1 4.6 9.9C3.1 11.2 3.4 13.7 4.9 14.7C4.9 17 6.9 18.5 8.9 18C9.6 19.2 11 19.7 12 19.4"/><path d="M12 5.2C13.6 3.6 16.2 3.9 17.2 5.8C19.2 6.1 20.2 8.1 19.4 9.9C20.9 11.2 20.6 13.7 19.1 14.7C19.1 17 17.1 18.5 15.1 18C14.4 19.2 13 19.7 12 19.4"/><path d="M12 5.2v14.2" opacity=".6"/>',
      svgFill: '<path fill="currentColor" stroke="none" d="M11.3 4.8C9.7 3.5 7.4 3.9 6.4 5.6 4.4 6 3.4 8.1 4.2 9.9c-1.5 1.3-1.2 3.9.4 5 .1 2.3 2.1 3.9 4.2 3.3.7 1.1 1.7 1.6 2.5 1.4V4.8Zm1.4 0v14.8c.8.2 1.8-.3 2.5-1.4 2.1.6 4.1-1 4.2-3.3 1.6-1.1 1.9-3.7.4-5 .8-1.8-.2-3.9-2.2-4.3-1-1.7-3.3-2.1-4.9-.8Z"/>'
    },
    {
      href: "pendientes.html", nombre: "Task",
      svg: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/><path d="M9 14.8l2.1 2.1 4-4"/>',
      svgFill: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M8.5 3a1 1 0 0 1 1 1v1h5V4a1 1 0 1 1 2 0v1h.5A3 3 0 0 1 20 8v9.5a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3h.5V4a1 1 0 0 1 1-1Zm7.2 9.7a1 1 0 0 0-1.4-1.4l-3.2 3.2-1.4-1.4a1 1 0 1 0-1.4 1.4l2.1 2.1a1 1 0 0 0 1.4 0Z"/>'
    },
    {
      href: "peliculas.html", nombre: "Rank",
      svg: '<path d="M6.5 12h11l-1.2 8H7.7Z"/><path d="M10.2 12l.4 8M13.8 12l-.4 8" opacity=".7"/><path d="M7.5 12C5.6 11.7 5.2 9.4 6.8 8.6C6.4 6.9 8.1 5.7 9.5 6.5C10.1 4.9 12.6 4.7 13.6 6.1C15 5.2 17.1 6.2 16.9 8.1C18.5 8.2 19.3 10.5 17.8 11.7"/>',
      svgFill: '<path fill="currentColor" stroke="none" d="M11.6 4.6a2.6 2.6 0 0 1 2.3 1.2 2.4 2.4 0 0 1 3.2 2.1 2.3 2.3 0 0 1 1.4 3.2H5.5a2.3 2.3 0 0 1 1.2-3 2.4 2.4 0 0 1 2.9-2 2.6 2.6 0 0 1 2-1.5Zm-5.4 7.7h11.6l-1.2 8.1a.9.9 0 0 1-.9.8H8.3a.9.9 0 0 1-.9-.8Z"/>'
    },
    {
      href: "weekl.html", nombre: "Weekl",
      svg: '<path d="M12 3.5c.8 0 1.3 1 1.3 2.4v4.4l7.2 4.5v1.8l-7.2-2.2v4l2.1 1.7v1.4L12 20.5l-3.4 1v-1.4l2.1-1.7v-4l-7.2 2.2v-1.8l7.2-4.5V5.9c0-1.4.5-2.4 1.3-2.4Z"/>',
      svgFill: '<path fill="currentColor" stroke="none" d="M12 2.8c1 0 1.6 1.2 1.6 2.9v4l7.4 4.6v2.1l-7.4-2.2v3.8l2.2 1.8v1.7L12 20.4l-3.8 1.1v-1.7l2.2-1.8v-3.8L3 16.4v-2.1l7.4-4.6v-4c0-1.7.6-2.9 1.6-2.9Z"/>'
    },
    {
      href: "cuentas.html", nombre: "Stonks",
      svg: '<path d="M4.5 4.5V19.5H20"/><path d="M6.5 14.5l4-3.8 3.2 2.4L19 7"/><path d="M15.8 7H19v3.2"/>',
      svgFill: '<path fill="currentColor" stroke="none" d="M4 4a1 1 0 0 1 1 1v13.5h15a1 1 0 1 1 0 2H4.2A1.2 1.2 0 0 1 3 19.3V5a1 1 0 0 1 1-1Zm15.8 2.2a1 1 0 0 1 .2.6v4a1 1 0 1 1-2 0V9.3l-3.7 4.2a1 1 0 0 1-1.35.14L10.3 11.6l-3.1 3a1 1 0 1 1-1.4-1.42l3.7-3.6a1 1 0 0 1 1.3-.08l2.6 1.95L16.5 8h-1.7a1 1 0 1 1 0-2h4.2a1 1 0 0 1 .8.2Z"/>'
    },
    {
      href: "tienda.html", nombre: "Store",
      svg: '<path d="M5.5 9h13l-1 11h-11Z"/><path d="M9 9V7.5a3 3 0 0 1 6 0V9"/><path d="M12 12.2l.8 1.8 1.9.2-1.4 1.3.4 1.9-1.7-1-1.7 1 .4-1.9-1.4-1.3 1.9-.2Z" opacity=".85"/>',
      svgFill: '<path fill="currentColor" stroke="none" fill-rule="evenodd" d="M8 7.5a4 4 0 0 1 8 0V8h2.5a1 1 0 0 1 1 .9l1 11A1.1 1.1 0 0 1 19.4 21H4.6a1.1 1.1 0 0 1-1.1-1.1l1-11a1 1 0 0 1 1-.9H8v-.5Zm2 0V8h4v-.5a2 2 0 1 0-4 0Zm2 4.3-.9 2-2.1.2 1.6 1.4-.5 2.1L12 16.4l1.9 1.1-.5-2.1 1.6-1.4-2.1-.2Z"/>'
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

    // Pista contenedora: vertical en escritorio, carrusel horizontal deslizable dentro de la píldora en móvil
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
      var esActivo = ruta === it.href;
      if (esActivo) {
        a.classList.add("activo");
        a.setAttribute("aria-current", "page");
        itemActivo = a;
      }
      var icono = (esActivo && it.svgFill) ? it.svgFill : it.svg;
      a.innerHTML =
        '<span class="rail-ico"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icono + '</svg></span>' +
        '<span class="rail-etiqueta">' + (it.corto || it.nombre) + '</span>';
      a.addEventListener("click", function () {
        if (window.innerWidth < 900) {
          try { a.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch (e) { /* nada */ }
        }
      });
      (it.pie ? grupoPie : grupoTop).appendChild(a);
    });

    pista.appendChild(grupoTop);
    if (grupoPie.children.length > 0) { pista.appendChild(grupoPie); }
    nav.appendChild(pista);
    document.body.insertBefore(nav, document.body.firstChild);

    // En móvil: centra suavemente el módulo activo dentro de la píldora deslizable
    if (itemActivo && window.innerWidth < 900) {
      requestAnimationFrame(function () {
        try { itemActivo.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" }); } catch (e) { /* nada */ }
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
