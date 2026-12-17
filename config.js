// ===== config.js: banner de foto propia (en la página de Configuración) =====
import { auth, onAuthStateChanged } from "./firebase.js";
import { leerPerfil, guardarFoto, usarBanner, pintarBanner } from "./perfil.js";

const vista = document.getElementById("vista-banner");
const archivo = document.getElementById("archivo-banner");
const botonFoto = document.getElementById("boton-foto");
const botonQuitar = document.getElementById("boton-quitar-banner");
const cajaPosicion = document.getElementById("caja-posicion");
const posicion = document.getElementById("posicion-foto");
const mensaje = document.getElementById("mensaje-banner");

let perfil = null;

onAuthStateChanged(auth, function (usuario) {
  if (usuario) { refrescar(); }
});

async function refrescar() {
  try {
    perfil = await leerPerfil();
    await pintarBanner(vista, perfil);              // vista previa
    const esFoto = perfil.banner && perfil.banner.tipo === "foto";
    cajaPosicion.hidden = !esFoto;
    if (esFoto && typeof perfil.banner.posY === "number") { posicion.value = perfil.banner.posY; }
  } catch (error) {
    mensaje.textContent = "No se pudo leer tu perfil: " + (error.code || error.message);
  }
}

// ----- Achica y comprime la foto para que quepa en la nube sin pagar nada -----
// Se reduce a máx. 1200 px de ancho y 700 de alto, y se guarda como JPEG bajando la calidad hasta que pese poco.
function comprimir(img) {
  const escala = Math.min(1, 1200 / img.naturalWidth, 700 / img.naturalHeight);
  const lienzo = document.createElement("canvas");  // <canvas> = una hoja de dibujo invisible
  lienzo.width = Math.round(img.naturalWidth * escala);
  lienzo.height = Math.round(img.naturalHeight * escala);
  lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
  let calidad = 0.85;
  let texto = lienzo.toDataURL("image/jpeg", calidad);
  while (texto.length > 380000 && calidad > 0.3) {  // ~280 KB de límite
    calidad -= 0.1;
    texto = lienzo.toDataURL("image/jpeg", calidad);
  }
  return texto;
}

botonFoto.addEventListener("click", function () { archivo.click(); });

archivo.addEventListener("change", async function () {
  const f = archivo.files[0];
  if (!f) { return; }
  if (f.type.indexOf("image/") !== 0) { mensaje.textContent = "Ese archivo no es una imagen."; return; }
  if (f.size > 20 * 1024 * 1024) { mensaje.textContent = "La imagen pesa más de 20 MB. Prueba con una más ligera."; return; }
  mensaje.textContent = "Procesando…";
  try {
    const url = URL.createObjectURL(f);
    const img = new Image();
    await new Promise(function (ok, fallo) { img.onload = ok; img.onerror = fallo; img.src = url; });
    const dataUrl = comprimir(img);
    URL.revokeObjectURL(url);
    if (dataUrl.length > 900000) { mensaje.textContent = "La imagen es muy pesada incluso comprimida. Usa otra."; return; }
    await guardarFoto(dataUrl);
    await usarBanner({ tipo: "foto", fotoV: Date.now(), posY: 50 }); // fotoV cambia con cada foto nueva (así se refresca la copia guardada)
    mensaje.textContent = "Listo. Se ve en el inicio.";
    await refrescar();
  } catch (error) {
    mensaje.textContent = "No se pudo: " + (error.code || error.message || "revisa que la imagen sea válida");
  }
  archivo.value = ""; // permite volver a elegir la misma imagen
});

// Mover la foto arriba/abajo (se guarda al soltar el control)
posicion.addEventListener("input", function () { vista.style.backgroundPosition = "center " + posicion.value + "%"; });
posicion.addEventListener("change", async function () {
  try {
    await usarBanner({ tipo: "foto", fotoV: perfil.banner.fotoV, posY: Number(posicion.value) });
    await refrescar();
  } catch (error) { mensaje.textContent = "No se pudo guardar la posición."; }
});

botonQuitar.addEventListener("click", async function () {
  try { await usarBanner(null); mensaje.textContent = "Banner quitado."; await refrescar(); }
  catch (error) { mensaje.textContent = "No se pudo: " + (error.code || error.message); }
});