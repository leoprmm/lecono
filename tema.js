(function () {
  if (window.__temaCargado) { return; } // si tema.js está dos veces en la página, la segunda no hace nada
  window.__temaCargado = true;
  // Las animaciones de ENTRADA solo corren al abrir la página (1.2 s). Así, cuando una lista se vuelve a dibujar (borrar, buscar, refrescar) no "parpadea".
  document.documentElement.classList.add("entrada");
  // Si ya habías entrado antes, el menú se muestra desde el primer instante (sin pantalla de "Cargando...")
  try { if (localStorage.getItem("lecono-sesion") === "1") { document.documentElement.classList.add("sesion"); } } catch (e) { /* nada */ }
  setTimeout(function () { document.documentElement.classList.remove("entrada"); }, 1200);

  // [valor interno, nombre que ves, color de la barra del celular]
  // Temas base / gratuitos (disponibles desde el inicio)
  var TEMAS_GRATIS = [
    ["negro", "Negro", "#0a0a0a"],        // default
    ["og", "OG", "#1c1c1c"],              // diseño clásico gris
    ["dracula", "Dracula", "#050505"],    // antes Corz: negro con rojos intensos
    ["panda", "Panda", "#000000"],
    ["blanco", "Blanco", "#ffffff"],
    ["obsidiana", "Obsidiana", "#161616"],
    ["matrix", "Matrix", "#000000"],
    ["mena", "Mena", "#fff1f7"]
  ];

  // Temas especiales de la Tienda: [id, nombre, colorBarra, gratisTemporal]
  var TEMAS_ESPECIALES = [
    ["dune", "Dune", "#0f0906", true]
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

  // ----- VISTA DEL MENÚ: "cuadricula" (2 columnas de cuadros) o "lista" (1 columna, botones alargados) -----
  function aplicarVista(v) {
    var vista = v === "lista" ? "lista" : "cuadricula"; // cualquier otra cosa = cuadrícula (default)
    document.documentElement.setAttribute("data-vista", vista);
    return vista;
  }
  var vistaGuardada = null;
  try { vistaGuardada = localStorage.getItem("lecono-vista"); } catch (e) { /* sin guardar */ }
  var vistaActual = aplicarVista(vistaGuardada);

  var guardado = null;
  try { guardado = localStorage.getItem("lecono-tema"); } catch (e) { /* modo privado: sin guardar */ }
  var temaInicial = aplicar(guardado, false);
  // Si el tema guardado era "corz" o uno eliminado, actualiza la copia local al nuevo id válido
  if (guardado && guardado !== temaInicial) {
    try { localStorage.setItem("lecono-tema", temaInicial); } catch (e) { /* nada */ }
  }

  // API sencilla para tienda.js, config.js y perfil.js
  window.LeconoTema = {
    TEMAS_GRATIS: TEMAS_GRATIS,
    TEMAS_ESPECIALES: TEMAS_ESPECIALES,
    aplicar: aplicar,
    actual: function () { return document.documentElement.getAttribute("data-tema") || TEMA_DEFAULT; },
    llenarSelector: llenarSelector
  };

  // Cuando la página termine de cargar: conectamos botones de vista y <select id="selector-tema">
  document.addEventListener("DOMContentLoaded", function () {
    aplicar(document.documentElement.getAttribute("data-tema") || guardado, false); // ahora sí existe el <meta theme-color>
    // Botones de vista (en config.html): <button data-vista-boton="cuadricula|lista">
    var botonesVista = document.querySelectorAll("[data-vista-boton]");
    function marcarVista() {
      botonesVista.forEach(function (b) {
        b.classList.toggle("activo", b.getAttribute("data-vista-boton") === vistaActual);
      });
    }
    botonesVista.forEach(function (b) {
      b.addEventListener("click", function () {
        vistaActual = aplicarVista(b.getAttribute("data-vista-boton"));
        try { localStorage.setItem("lecono-vista", vistaActual); } catch (e) { /* sin guardar */ }
        marcarVista();
      });
    });
    marcarVista();

    var selector = document.getElementById("selector-tema");
    if (!selector) { return; }
    llenarSelector();
    selector.addEventListener("change", function () {
      aplicar(selector.value, true);
    });
  });
})();
