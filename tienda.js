// ===== tienda.js: comprar y usar banners =====
import { auth, onAuthStateChanged } from "./firebase.js";
import { BANNERS, leerPerfil, comprarBanner, usarBanner, pintarBarraXP, aviso } from "./perfil.js";

const vitrina = document.getElementById("vitrina");
const barra = document.getElementById("barra-xp");

onAuthStateChanged(auth, function (usuario) {
  if (!usuario) { window.location.href = "index.html"; return; }
  dibujar();
});

async function dibujar() {
  let perfil;
  try {
    perfil = await leerPerfil();
  } catch (error) {
    alert("No se pudo cargar tu perfil: " + (error.code || error.message));
    return;
  }
  pintarBarraXP(barra, perfil);
  vitrina.innerHTML = "";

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

    const tengo = perfil.comprados.indexOf(b.id) !== -1;
    const enUso = perfil.banner && perfil.banner.tipo === "tienda" && perfil.banner.id === b.id;
    const boton = document.createElement("button");
    boton.type = "button";

    if (enUso) {
      boton.textContent = "En uso ✓";
      boton.disabled = true;
    } else if (tengo) {
      boton.textContent = "Usar";
      boton.addEventListener("click", async function () {
        try { await usarBanner({ tipo: "tienda", id: b.id }); await dibujar(); }
        catch (error) { alert("No se pudo: " + (error.code || error.message)); }
      });
    } else {
      boton.textContent = b.precio + " monedas";
      if (perfil.monedas < b.precio) { boton.disabled = true; boton.title = "Te faltan " + (b.precio - perfil.monedas); }
      boton.addEventListener("click", async function () {
        if (!confirm("¿Comprar «" + b.nombre + "» por " + b.precio + " monedas?")) { return; }
        try {
          await comprarBanner(b.id);
          await usarBanner({ tipo: "tienda", id: b.id }); // al comprarlo se pone de una vez
          aviso("¡Banner «" + b.nombre + "» desbloqueado!", true);
          await dibujar();
        } catch (error) { alert("No se pudo: " + (error.code || error.message)); }
      });
    }
    fila.appendChild(boton);
    tarjeta.appendChild(fila);
    vitrina.appendChild(tarjeta);
  });
}