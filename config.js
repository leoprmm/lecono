// ===== config.js: banner (en la página de Configuración) =====
// Ya no se importan fotos: los banners se compran en la Tienda con monedas (y "Amanecer" es gratis).
import { auth, onAuthStateChanged } from "./firebase.js";
import { leerPerfil, usarBanner, pintarBanner } from "./perfil.js";

const vista = document.getElementById("vista-banner");           // vista previa
const botonQuitar = document.getElementById("boton-quitar-banner");
const mensaje = document.getElementById("mensaje-banner");

onAuthStateChanged(auth, function (usuario) {
  if (usuario) { refrescar(); }
});

// Lee tu perfil y dibuja la vista previa (y sincroniza temas desbloqueados en el selector)
async function refrescar() {
  try {
    const perfil = await leerPerfil();
    if (window.LeconoTema) { window.LeconoTema.llenarSelector(perfil.comprados); }
    await pintarBanner(vista, perfil);
    // si no hay banner, la vista previa queda oculta; el botón cambia de texto
    botonQuitar.querySelector("span").textContent = (perfil.banner && perfil.banner.tipo === "ninguno") ? "Poner banner" : "Quitar banner";
    botonQuitar.dataset.quitado = (perfil.banner && perfil.banner.tipo === "ninguno") ? "1" : "0";
  } catch (error) {
    mensaje.textContent = "No se pudo leer tu perfil: " + (error.code || error.message);
  }
}

// Quitar / volver a poner el banner (si lo pones, vuelve a salir "Amanecer"; para otro ve a la Tienda)
botonQuitar.addEventListener("click", async function () {
  try {
    if (botonQuitar.dataset.quitado === "1") { await usarBanner({ tipo: "tienda", id: "amanecer" }); mensaje.textContent = "Banner puesto."; }
    else { await usarBanner({ tipo: "ninguno" }); mensaje.textContent = "Banner quitado."; }
    await refrescar();
  } catch (error) { mensaje.textContent = "No se pudo: " + (error.code || error.message); }
});
