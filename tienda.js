// ===== tienda.js: comprar y usar banners y mascotas (con apartados) =====
let apartado = "banners";   // cuál apartado se ve: banners | mascotas | pronto
// Botones de los apartados (Banners / Mascotas / Pronto)
document.querySelectorAll("#apartados button").forEach(function (b) {
  b.addEventListener("click", function () {
    apartado = b.dataset.apartado;
    document.querySelectorAll("#apartados button").forEach(function (o) { o.classList.toggle("activo", o === b); });
    dibujar();
  });
});
// (continúa: comprar y usar banners) =====
import { auth, onAuthStateChanged } from "./firebase.js";
import { BANNERS, leerPerfil, comprarBanner, usarBanner, comprarMascota, usarMascota, pintarBarraXP, aviso } from "./perfil.js";
import { MASCOTAS, LUGARES, mascotaDe } from "./mascotas.js";

const vitrina = document.getElementById("vitrina");
const barra = document.getElementById("barra-xp");

onAuthStateChanged(auth, function (usuario) {
  if (!usuario) { window.location.href = "index.html"; return; }
  dibujar();
});

// NUEVO: escribe un mensaje en la propia página. En el iPhone un alert() se pierde fácil
// y, si algo falla al cargar, antes la tienda se quedaba en blanco sin decir nada.
function mensaje(texto) {
  vitrina.innerHTML = "";
  const p = document.createElement("p");
  p.textContent = texto;
  vitrina.appendChild(p);
}

async function dibujar() {
  let perfil;
  try {
    perfil = await leerPerfil();
  } catch (error) {
    mensaje("No se pudo cargar tu perfil: " + (error.code || error.message));
    return;
  }
  pintarBarraXP(barra, perfil);
  vitrina.innerHTML = "";

  if (apartado === "mascotas") { dibujarMascotas(perfil); return; }
  if (apartado === "pronto") { dibujarPronto(); return; }
  dibujarBanners(perfil);
}

// ----- Apartado: MASCOTAS -----
function dibujarMascotas(perfil) {
  const actual = mascotaDe(perfil);                    // { def, lugares } o null si la quitaste
  MASCOTAS.forEach(function (m) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo");

    const vista = document.createElement("div");       // vista previa: la pose "tumbado"
    vista.classList.add("banner", "banner-mini", "mascota-vista");
    vista.innerHTML = m.poses.tumbado;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");
    const nombre = document.createElement("strong");
    nombre.textContent = m.nombre;
    fila.appendChild(nombre);

    const tengo = m.precio === 0 || perfil.comprados.indexOf(m.id) !== -1;
    const enUso = actual !== null && actual.def.id === m.id;
    const boton = document.createElement("button");
    boton.type = "button";
    if (enUso) {
      boton.textContent = "Quitar";
      boton.addEventListener("click", async function () {
        boton.disabled = true;
        try { await usarMascota({ id: "ninguna" }); await dibujar(); } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        boton.disabled = true;
        try { await usarMascota({ id: m.id, lugares: LUGARES.map(function (l) { return l.id; }) }); await dibujar(); } catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    } else {
      boton.textContent = m.precio + " monedas";
      boton.disabled = perfil.monedas < m.precio;
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar a " + m.nombre + " por " + m.precio + " monedas?")) { return; }
        boton.disabled = true;
        try { await comprarMascota(m.id); await usarMascota({ id: m.id, lugares: LUGARES.map(function (l) { return l.id; }) }); aviso("¡" + m.nombre + " desbloqueada!", true); await dibujar(); }
        catch (e) { boton.disabled = false; alert("No se pudo: " + (e.code || e.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);

    // Cuando está en uso: dónde aparece (chips que se prenden y apagan)
    if (enUso) {
      const pista = document.createElement("small");
      pista.classList.add("secundario-texto");
      pista.textContent = "Cada vez que abras el inicio sale en UN lugar al azar de los que estén prendidos.";
      tarjeta.appendChild(pista);
      const donde = document.createElement("div");
      donde.classList.add("filtros", "mascota-donde");
      LUGARES.forEach(function (l) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.classList.add("chip");
        chip.textContent = l.texto;
        if (actual.lugares.indexOf(l.id) !== -1) { chip.classList.add("activo"); }
        chip.addEventListener("click", async function () {
          const nuevos = actual.lugares.indexOf(l.id) !== -1
            ? actual.lugares.filter(function (x) { return x !== l.id; })
            : actual.lugares.concat([l.id]);
          actual.lugares = nuevos;                       // se ve el cambio al instante...
          chip.classList.toggle("activo");
          try { await usarMascota({ id: m.id, lugares: nuevos }); } catch (e) { alert("No se pudo guardar: " + (e.code || e.message)); }
        });
        donde.appendChild(chip);
      });
      tarjeta.appendChild(donde);
    }
    vitrina.appendChild(tarjeta);
  });
}

// ----- Apartado: PRONTO -----
function dibujarPronto() {
  ["Más mascotas", "Marcos de perfil", "Fondos animados", "Sonidos"].forEach(function (nombre) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo", "pronto");
    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");
    const n = document.createElement("strong");
    n.textContent = nombre;
    const b = document.createElement("button");
    b.type = "button"; b.disabled = true; b.textContent = "Pronto";
    fila.appendChild(n); fila.appendChild(b);
    tarjeta.appendChild(fila);
    vitrina.appendChild(tarjeta);
  });
}

// ----- Apartado: BANNERS -----
function dibujarBanners(perfil) {
  BANNERS.forEach(function (b) {
    const tarjeta = document.createElement("div");
    tarjeta.classList.add("articulo");

    const vista = document.createElement("div");   // vista previa del dibujo
    vista.classList.add("banner", "banner-mini");
    vista.innerHTML = b.svg;
    tarjeta.appendChild(vista);

    const fila = document.createElement("div");
    fila.classList.add("articulo-fila");
    const nombre = document.createElement("strong");
    nombre.textContent = b.nombre;
    fila.appendChild(nombre);

    const tengo = b.precio === 0 || perfil.comprados.indexOf(b.id) !== -1; // precio 0 = gratis, ya es tuyo
    const enUso = perfil.banner && perfil.banner.tipo === "tienda" ? perfil.banner.id === b.id : (!perfil.banner || perfil.banner.tipo !== "ninguno") && b.id === "amanecer"; // sin elegir = Amanecer
    const boton = document.createElement("button");
    boton.type = "button";
    let textoFaltan = ""; // NUEVO: aviso visible de cuántas monedas faltan (el "title" no se ve en el iPhone)

    if (enUso) {
      boton.textContent = "En uso ✓";
      boton.disabled = true;
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        boton.disabled = true; // evita doble toque mientras guarda
        try { await usarBanner({ tipo: "tienda", id: b.id }); await dibujar(); }
        catch (error) { boton.disabled = false; alert("No se pudo: " + (error.code || error.message)); }
      });
    } else {
      boton.textContent = b.precio + " monedas";
      if (perfil.monedas < b.precio) {
        boton.disabled = true;
        textoFaltan = "Te faltan " + (b.precio - perfil.monedas) + " monedas";
      }
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar «" + b.nombre + "» por " + b.precio + " monedas?")) { return; }
        boton.disabled = true; // evita doble compra
        try {
          await comprarBanner(b.id);
          await usarBanner({ tipo: "tienda", id: b.id }); // al comprarlo se pone de una vez
          aviso("¡Banner «" + b.nombre + "» desbloqueado!", true);
          await dibujar();
        } catch (error) { boton.disabled = false; alert("No se pudo: " + (error.code || error.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);

    if (textoFaltan !== "") {
      const faltan = document.createElement("div");
      faltan.classList.add("secundario-texto");
      faltan.textContent = textoFaltan;
      tarjeta.appendChild(faltan);
    }
    vitrina.appendChild(tarjeta);
  });
}