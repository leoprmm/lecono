// ===== saludo.js: "Buenos días / Buenas tardes / Buenas noches, Leo" según la hora =====
// Se carga en index.html. No necesita sesión ni internet.

import { iniciarPerfil } from "./perfil.js"; // NUEVO: banner, barra de nivel y XP diario

const NOMBRE = "Leo"; // cámbialo aquí si quieres otro nombre

function saludoSegunHora(hora) {
  if (hora >= 5 && hora < 12) {
    return "Buenos días";    // 5:00 a 11:59
  }
  if (hora >= 12 && hora < 19) {
    return "Buenas tardes";  // 12:00 a 18:59
  }
  return "Buenas noches";    // 19:00 a 4:59
}

const elemento = document.getElementById("saludo-hora");
if (elemento) {
  elemento.textContent = saludoSegunHora(new Date().getHours()) + ", ";
  const nombre = document.createElement("span"); // el nombre va en otro <span> para pintarlo con el color de acento
  nombre.textContent = NOMBRE;
  elemento.appendChild(nombre);
}

// ===== Tarjeta de la palabra del día: tocar = abrir/cerrar; tocar FUERA = cerrar =====
const tarjeta = document.querySelector(".palabra-tarjeta");
if (tarjeta) {
  // Un toque en la tarjeta alterna la clase "abierta" (el CSS la agranda o la encoge)
  tarjeta.addEventListener("click", function () {
    tarjeta.classList.toggle("abierta");
  });
  // Un toque en cualquier otro lado la cierra. Usamos "pointerdown" porque en iPhone "click"
  // no se dispara al tocar zonas vacías de la página
  document.addEventListener("pointerdown", function (evento) {
    if (!tarjeta.contains(evento.target)) {
      tarjeta.classList.remove("abierta");
    }
  });
}

// NUEVO: carga tu perfil (banner, nivel, monedas) cuando hay sesión
iniciarPerfil();