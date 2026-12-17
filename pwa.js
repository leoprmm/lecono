// ===== pwa.js: registra el "service worker" (el ayudante que hace que la página funcione como app) =====

// Primero revisamos que este navegador sepa usar service workers
// ("in" pregunta si existe esa propiedad dentro del objeto navigator)
if ("serviceWorker" in navigator) {
  // Esperamos a que la página termine de cargar para no estorbarle
  window.addEventListener("load", function () {
    // register(...) le dice al navegador: "este archivo es mi ayudante".
    // La ruta es relativa a ESTA página, así que funciona dentro de /lecono/
    navigator.serviceWorker.register("sw.js").catch(function (error) {
      // Si falla, la página sigue funcionando normal; solo lo anotamos en la consola
      console.log("No se pudo registrar el service worker:", error);
    });
  });
}

// Cuando sale una versión nueva de la app, el service worker nuevo toma el control: recargamos UNA vez para ver lo nuevo.
// (Solo si ya había una versión antes; en la primera instalación no hace falta.)
if ("serviceWorker" in navigator) {
  const habiaControl = !!navigator.serviceWorker.controller;
  let recargado = false;
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (!habiaControl || recargado) { return; }
    recargado = true;
    window.location.reload();
  });
}
