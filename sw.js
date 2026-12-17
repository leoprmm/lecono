// ===== sw.js: service worker de Lecono =====
// Un service worker es un programita que el navegador deja corriendo "en medio" entre tu página e internet.
// Aquí hace dos cosas: (1) lo necesita Android/Chrome para dejarte instalar la app,
// (2) guarda una copia de tus archivos para que la app abra aunque no haya internet.

// Nombre de la "caja" donde guardamos las copias. Si algún día quieres limpiar todo, cambia v1 por v2.
const CACHE = "lecono-v11";

// Archivos que se guardan desde la primera vez (el "cascarón" de la app)
const ARCHIVOS = [
  "./",
  "index.html", "blog.html", "pendientes.html", "peliculas.html", "weekl.html", "cuentas.html",
  "style.css", "firebase.js", "inicio.js", "blog.js", "pendientes.js", "peliculas.js", "fechas.js",
  "palabras.js", "weekl.js", "cuentas.js", "porver.js", "buscador.js", "calendario.js", "tema.js", "saludo.js", "config.html", "banners.js", "perfil.js", "tienda.html", "tienda.js", "config.js",
  "icons/icon-192.png", "icons/icon-512.png"
];

// "install" ocurre una sola vez, cuando el navegador descubre este archivo (o una versión nueva)
self.addEventListener("install", function (evento) {
  // waitUntil = "no me des por instalado hasta que termine esto"
  evento.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // ANTES era cache.addAll(ARCHIVOS): si UN solo archivo daba error 404, no se guardaba NINGUNO
      // y el service worker ni siquiera se instalaba. AHORA se guarda uno por uno:
      // si alguno falla, solo ese se salta (y queda anotado en la consola) y los demás sí se guardan.
      return Promise.all(ARCHIVOS.map(function (archivo) {
        return cache.add(new Request(archivo, { cache: "reload" })).catch(function () {
          console.log("sin copia (no se pudo guardar):", archivo);
        });
      }));
    })
  );
  self.skipWaiting(); // la versión nueva toma el control sin esperar a que cierres la app
});

// "activate" ocurre cuando esta versión ya tomó el control: aprovechamos para borrar cajas viejas
self.addEventListener("activate", function (evento) {
  evento.waitUntil(
    caches.keys().then(function (nombres) {
      return Promise.all(
        nombres
          .filter(function (nombre) { return nombre !== CACHE; }) // todas las cajas menos la actual
          .map(function (nombre) { return caches.delete(nombre); })
      );
    }).then(function () {
      return self.clients.claim(); // controla de inmediato las páginas ya abiertas
    })
  );
});

// "fetch" ocurre CADA VEZ que la página pide un archivo.
// Estrategia "primero la red": intenta internet; si funciona, usa lo más nuevo y actualiza la copia;
// si no hay internet, usa la copia guardada. Así, cuando haces push, la app recibe tus cambios
// sin quedarse pegada a una versión vieja.
self.addEventListener("fetch", function (evento) {
  const peticion = evento.request;

  // Solo tocamos peticiones GET de ESTE mismo sitio.
  // Firebase (Google) y la base de datos NO se tocan: siguen yendo directo a internet.
  if (peticion.method !== "GET" || new URL(peticion.url).origin !== self.location.origin) {
    return; // return sin responder = el navegador lo maneja como siempre
  }

  evento.respondWith(
    fetch(peticion, { cache: "no-cache" }) // revalida siempre: GitHub Pages guarda 10 min en cache HTTP
      .then(function (respuesta) {
        // Guardamos una copia (clone() porque una respuesta solo se puede leer una vez)
        const copia = respuesta.clone();
        if (respuesta.ok) {
          caches.open(CACHE).then(function (cache) { cache.put(peticion, copia); });
        }
        return respuesta;
      })
      .catch(function () {
        // Sin internet: buscamos la copia guardada
        return caches.match(peticion, { ignoreSearch: true });
      })
  );
});