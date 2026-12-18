// ===== inicio.js: login de la página principal + aviso de pendientes =====

// Traemos de firebase.js lo que necesitamos aquí.
// NUEVO: db, collection y getDocs, para leer los pendientes y mostrar el aviso
import {
  auth, db, signInWithEmailAndPassword, signOut, onAuthStateChanged,
  collection, getDocs
} from "./firebase.js"; // "./" = en esta misma carpeta

// NUEVO: función de fechas para saber si un pendiente está vencido o vence hoy
import { diasHasta } from "./fechas.js";
// NUEVO: la palabra del día (archivo palabras.js)
import { mostrarPalabraDelDia } from "./palabras.js";
// Buscamos las piezas del HTML por su id
const estado = document.getElementById("estado");               // texto "Cargando..."
const zonaLogin = document.getElementById("zona-login");        // lo que se ve SIN sesión
const zonaApp = document.getElementById("zona-app");            // lo que se ve CON sesión
const formularioLogin = document.getElementById("formulario-login");
const campoCorreo = document.getElementById("correo");
const campoClave = document.getElementById("clave");
const errorLogin = document.getElementById("error-login");      // aquí se muestran los errores
const botonSalir = document.getElementById("boton-salir");
const avisoPendientes = document.getElementById("aviso-pendientes"); // NUEVO: el aviso dentro de la tarjeta Pendientes

// NUEVO: dibuja la palabra del día apenas carga la página (no necesita sesión ni internet)
mostrarPalabraDelDia();

// onAuthStateChanged: "avísame cada vez que cambie el estado de la sesión".
// "usuario" es un objeto con los datos de la persona, o null si no hay sesión.
onAuthStateChanged(auth, function (usuario) {
  estado.hidden = true; // ya sabemos el estado: quita el "Cargando..."

  if (usuario) {
    // HAY sesión: muestra el inicio y la barra lateral
    zonaLogin.hidden = true;
    zonaApp.hidden = false;
    try { localStorage.setItem("lecono-sesion", "1"); } catch (e) { /* nada */ }
    if (window.LeconoTema) { window.LeconoTema.mostrarRail(true); }
    mostrarAvisoPendientes(); // revisa si hay pendientes vencidos o para hoy
  } else {
    // NO hay sesión: muestra el login limpio y oculta la barra lateral
    zonaLogin.hidden = false;
    zonaApp.hidden = true;
    try { localStorage.removeItem("lecono-sesion"); localStorage.removeItem("lecono-perfil-ui"); } catch (e) { /* nada */ }
    document.documentElement.classList.remove("sesion");
    if (window.LeconoTema) { window.LeconoTema.mostrarRail(false); }
  }
});

// NUEVO: cuenta los pendientes vencidos y los que vencen hoy, y lo escribe en el menú
async function mostrarAvisoPendientes() {
  try {
    // Leemos todos los pendientes (son pocos; contarlos aquí en JavaScript es lo más simple)
    const resultado = await getDocs(collection(db, "pendientes"));

    let vencidos = 0; // cuántos ya pasaron de fecha
    let paraHoy = 0;  // cuántos vencen hoy

    for (let i = 0; i < resultado.docs.length; i++) {
      const datos = resultado.docs[i].data();

      // "continue" salta al siguiente ciclo del for, igual que en C++
      if (datos.hecha || !datos.fecha) {
        continue; // ya hecho (o sin fecha): no cuenta
      }

      const dias = diasHasta(datos.fecha);
      if (dias < 0) {
        vencidos++;
      } else if (dias === 0) {
        paraHoy++;
      }
    }

    // Armamos el texto con las partes que apliquen: "1 vencido · 2 para hoy"
    const partes = [];
    if (vencidos > 0) {
      // (condición ? a : b) = operador ternario, igual que en C++
      partes.push(vencidos + (vencidos === 1 ? " vencido" : " vencidos"));
    }
    if (paraHoy > 0) {
      partes.push(paraHoy + " para hoy");
    }
    if (avisoPendientes) {
      const texto = partes.join(" · ");
      avisoPendientes.textContent = texto ? "⏰ " + texto : "";
      avisoPendientes.hidden = texto === "";
    }
  } catch (error) {
    // Es un aviso secundario: si falla, no molestamos con una alerta; solo lo anotamos en la consola
    console.log("No se pudo revisar los pendientes:", error.code);
  }
}

// Al enviar el formulario de login (botón Entrar o tecla Enter)
formularioLogin.addEventListener("submit", async function (evento) {
  evento.preventDefault();     // evita que el formulario recargue la página
  errorLogin.textContent = ""; // borra el error anterior

  try {
    // La contraseña NO se recorta con trim(): los espacios podrían ser parte de ella
    await signInWithEmailAndPassword(auth, campoCorreo.value.trim(), campoClave.value);
    campoClave.value = ""; // por seguridad, limpia la contraseña de la cajita
  } catch (error) {
    // error.code dice qué pasó (auth/invalid-credential = correo o contraseña incorrectos)
    errorLogin.textContent = "No se pudo entrar: " + error.code;
  }
});

// Clic en "Salir"
botonSalir.addEventListener("click", function () {
  signOut(auth); // cierra la sesión; onAuthStateChanged se entera y cambia la pantalla
}); 