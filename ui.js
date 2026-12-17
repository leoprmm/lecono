// ===== ui.js: piezas de interfaz que comparten todos los módulos =====
// Botón de borrar: un círculo rojo minimalista con un bote de basura (igual de sencillo que el botón de Claude).
const ICONO_BORRAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l.8 12.2h9.4L17.5 7"/><path d="M10 11v5.2M14 11v5.2"/></svg>';

// Convierte un botón normal en el círculo rojo de borrar. "etiqueta" es lo que leen los lectores de pantalla y sale al mantener el dedo.
export function marcarBorrar(boton, etiqueta) {
  boton.classList.add("btn-borrar");
  boton.innerHTML = ICONO_BORRAR;
  boton.setAttribute("aria-label", etiqueta || "Borrar");
  boton.title = etiqueta || "Borrar";
  return boton;
}
