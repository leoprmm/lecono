(function () {
  if (window.__temaCargado) { return; } // si tema.js está dos veces en la página, la segunda no hace nada
  window.__temaCargado = true;
  // Las animaciones de ENTRADA solo corren al abrir la página (1.2 s). Así, cuando una lista se vuelve a dibujar (borrar, buscar, refrescar) no "parpadea".
  document.documentElement.classList.add("entrada");
  // Si ya habías entrado antes, el menú se muestra desde el primer instante (sin pantalla de "Cargando...")
  try { if (localStorage.getItem("lecono-sesion") === "1") { document.documentElement.classList.add("sesion"); } } catch (e) { /* nada */ }
  setTimeout(function () { document.documentElement.classList.remove("entrada"); }, 1200);
  // [valor interno, nombre que ves, color de la barra del celular]
  var TEMAS = [
    ["panda", "Panda", "#000000"],
    ["negro", "Negro elegante", "#0a0a0a"],   // el default (ver función buscar)
    ["blanco", "Blanco", "#ffffff"],
    ["og", "OG (gris clásico)", "#1c1c1c"],   // tu diseño anterior
    ["obsidiana", "Obsidiana", "#161616"],
    ["matrix", "Matrix", "#000000"],
    ["dracula", "Dracula", "#282a36"],
    ["monokai", "Monokai", "#272822"],
    ["solarized", "Solarized", "#002b36"],
    ["corz", "Corz", "#050505"],
    ["mena", "Mena", "#fff1f7"]
  ];
  var TEMA_DEFAULT = "negro"; // el tema que se usa si aún no has escogido ninguno

  function buscar(valor) {
    for (var i = 0; i < TEMAS.length; i++) {
      if (TEMAS[i][0] === valor) { return TEMAS[i]; }
    }
        return buscar(TEMA_DEFAULT); // si el valor guardado no existe, usamos el default (Negro elegante)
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