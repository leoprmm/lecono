// ===== ui.js: piezas de interfaz que comparten todos los módulos =====
// Botón de borrar: un círculo rojo minimalista con un bote de basura (igual de sencillo que el botón de Claude).
const ICONO_BORRAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 7h15"/><path d="M9.5 7V4.8h5V7"/><path d="M6.5 7l.8 12.2h9.4L17.5 7"/><path d="M10 11v5.2M14 11v5.2"/></svg>';

// Botón de editar: círculo azul clarito con icono de contorno (outline) de lápiz (mismo trazo que borrar)
const ICONO_EDITAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16.86 3.49a2.1 2.1 0 0 1 2.97 2.97L8.4 17.9 4 19.2l1.3-4.4Z"/><path d="M14.2 6.15l3.65 3.65"/></svg>';

// Convierte un botón normal en el círculo rojo de borrar. "etiqueta" es lo que leen los lectores de pantalla y sale al mantener el dedo.
export function marcarBorrar(boton, etiqueta) {
  boton.classList.add("btn-borrar");
  boton.innerHTML = ICONO_BORRAR;
  boton.setAttribute("aria-label", etiqueta || "Borrar");
  boton.title = etiqueta || "Borrar";
  return boton;
}

// Convierte un botón normal en el círculo azul clarito de editar (lápiz outline).
export function marcarEditar(boton, etiqueta) {
  boton.classList.add("btn-editar");
  boton.innerHTML = ICONO_EDITAR;
  boton.setAttribute("aria-label", etiqueta || "Editar");
  boton.title = etiqueta || "Editar";
  return boton;
}

// Convierte un botón normal en el círculo moradito con el texto "XP" al centro.
export function marcarXP(boton, etiqueta, cobrado) {
  boton.classList.add("btn-xp");
  boton.textContent = "XP";
  if (cobrado) {
    boton.classList.add("cobrado");
    boton.disabled = true;
  }
  boton.setAttribute("aria-label", etiqueta || (cobrado ? "XP ya cobrado" : "Cobrar XP"));
  boton.title = etiqueta || (cobrado ? "XP ya cobrado" : "Cobrar XP");
  return boton;
}
