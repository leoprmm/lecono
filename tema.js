// ===== tema.js: aplica y guarda el TEMA de color y la VISTA del menú (cuadrícula / lista) =====
// Se carga en el <head> de CADA página, SIN "defer" ni "module", para que el tema se ponga
// antes de que se dibuje la página (así no ves un parpadeo con los colores equivocados).
// El tema se guarda en el navegador de cada aparato (celular y laptop pueden tener temas distintos).

(function () {
  if (window.__temaCargado) { return; } // si tema.js está dos veces en la página, la segunda no hace nada
  window.__temaCargado = true;
  // [valor interno, nombre que ves, color de la barra del celular]
  var TEMAS = [
    ["negro", "Negro elegante", "#0a0a0a"],   // el default
    ["og", "OG (gris clásico)", "#1c1c1c"],   // tu diseño anterior
    ["blanco", "Blanco", "#ffffff"],
    ["obsidiana", "Obsidiana", "#161616"],
    ["matrix", "Matrix", "#000000"],
    ["dracula", "Dracula", "#282a36"],
    ["monokai", "Monokai", "#272822"],
    ["solarized", "Solarized", "#002b36"],
    ["corz", "Corz", "#050505"]
  ];

  function buscar(valor) {
    for (var i = 0; i < TEMAS.length; i++) {
      if (TEMAS[i][0] === valor) { return TEMAS[i]; }
    }
    return TEMAS[0]; // si el valor guardado no existe, usamos el default
  }

  // Pone el tema en <html data-tema="..."> y pinta la barra superior del celular del mismo color
  function aplicar(valor) {
    var tema = buscar(valor);
    document.documentElement.setAttribute("data-tema", tema[0]);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) { meta.setAttribute("content", tema[2]); }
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
  aplicar(guardado);

  // Cuando la página termine de cargar: si hay un <select id="selector-tema">, lo llenamos y lo conectamos
  document.addEventListener("DOMContentLoaded", function () {
    aplicar(guardado); // ahora sí existe el <meta theme-color>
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
    selector.innerHTML = ""; // vaciamos primero: así, aunque este código corra dos veces, no se duplican las opciones
    TEMAS.forEach(function (t) {
      var o = document.createElement("option");
      o.value = t[0];
      o.textContent = t[1];
      selector.appendChild(o);
    });
    selector.value = buscar(guardado)[0];
    selector.addEventListener("change", function () {
      aplicar(selector.value);
      try { localStorage.setItem("lecono-tema", selector.value); } catch (e) { /* sin guardar */ }
    });
  });
})();