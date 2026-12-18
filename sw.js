// ===== sw.js: service worker de Lecono =====
// Un service worker es un programita que el navegador deja corriendo "en medio" entre tu página e internet.
// Aquí hace dos cosas: (1) lo necesita Android/Chrome para dejarte instalar la app,
// (2) guarda una copia de tus archivos para que la app abra aunque no haya internet.

// Nombre de la "caja" donde guardamos las copias. Si algún día quieres limpiar todo, cambia v1 por v2.
const CACHE = "lecono-v37";

// Archivos que se guardan desde la primera vez (el "cascarón" de la app)
const ARCHIVOS = [
  "./",
  "index.html", "blog.html", "pendientes.html", "peliculas.html", "weekl.html", "cuentas.html",
  "style.css", "firebase.js", "inicio.js", "blog.js", "pendientes.js", "rank.js", "rank-apis.js", "fuegos.js", "mascotas.js", "fechas.js",
  "palabras.js", "weekl.js", "cuentas.js", "buscador.js", "tema.js", "temas.js", "saludo.js", "config.html", "banners.js", "rarezas.js", "perfil.js", "tienda.html", "tienda.js", "config.js",
  "pwa.js", "ui.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png"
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
        return fetch(new Request(archivo, { cache: "reload" })).then(function (r) { if (!r.ok) { throw new Error(r.status); } return cache.put(llave(new URL(archivo, self.location).href), r); }).catch(function () {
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
// Estrategia "copia primero, y actualizo por detrás" (stale-while-revalidate): la app abre AL INSTANTE con la copia
// guardada en el teléfono y, mientras tanto, baja la versión nueva para la próxima vez. Cuando haces un cambio en
// GitHub, la app lo detecta, se actualiza en segundo plano y se recarga sola una vez (lo hace pwa.js).
function llave(url) { const u = new URL(url); return new Request(u.origin + u.pathname); } // sin "?v=..." ni "?id=...": una sola copia por archivo

self.addEventListener("fetch", function (evento) {
  const peticion = evento.request;

  // Solo tocamos peticiones GET de ESTE mismo sitio.
  // Firebase (Google) y la base de datos NO se tocan: siguen yendo directo a internet.
  if (peticion.method !== "GET" || new URL(peticion.url).origin !== self.location.origin) {
    return; // return sin responder = el navegador lo maneja como siempre
  }

  const clave = llave(peticion.url);
  evento.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(clave).then(function (copia) {
        const red = fetch(peticion, { cache: "no-cache" }).then(function (respuesta) {
          if (respuesta.ok) { cache.put(clave, respuesta.clone()); }
          return respuesta;
        });
        if (copia) {
          red.catch(function () { /* sin internet: ya respondimos con la copia */ });
          evento.waitUntil(red.catch(function () {}));   // deja que termine de actualizar aunque la página ya cargó
          return copia;
        }
        return red;
      });
    })
  );
});
