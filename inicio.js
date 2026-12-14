// ===== inicio.js: login con correo y contraseña de la página principal =====

// Traemos de firebase.js solo lo que necesitamos aquí
import {
  auth, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "./firebase.js"; // "./" = en esta misma carpeta

// Buscamos las piezas del HTML por su id
const estado = document.getElementById("estado");               // texto "Cargando..."
const zonaLogin = document.getElementById("zona-login");        // lo que se ve SIN sesión
const zonaApp = document.getElementById("zona-app");            // lo que se ve CON sesión
const saludo = document.getElementById("saludo");
const formularioLogin = document.getElementById("formulario-login");
const campoCorreo = document.getElementById("correo");
const campoClave = document.getElementById("clave");
const errorLogin = document.getElementById("error-login");      // aquí se muestran los errores
const botonSalir = document.getElementById("boton-salir");

// onAuthStateChanged: "avísame cada vez que cambie el estado de la sesión".
// Firebase llama a esta función al abrir la página (para decirnos si ya había sesión)
// y cada vez que alguien entra o sale. "usuario" es un objeto con los datos, o null si no hay sesión.
onAuthStateChanged(auth, function (usuario) {
  estado.hidden = true; // ya sabemos el estado: quita el "Cargando..."

  if (usuario) {
    // HAY sesión: muestra el menú y oculta el formulario
    zonaLogin.hidden = true;
    zonaApp.hidden = false;
    saludo.textContent = "Hola, " + usuario.email; // con correo y contraseña no hay nombre, mostramos el correo
  } else {
    // NO hay sesión: muestra el formulario y oculta el menú
    zonaLogin.hidden = false;
    zonaApp.hidden = true;
  }
});

// Al enviar el formulario de login (botón Entrar o tecla Enter)
// "async/await": esperar a Firebase tarda un instante; await espera sin congelar la página.
// try/catch funciona igual que en C++: si algo falla, salta al catch.
formularioLogin.addEventListener("submit", async function (evento) {
  evento.preventDefault();    // evita que el formulario recargue la página
  errorLogin.textContent = ""; // borra el error anterior

  try {
    // La contraseña NO se recorta con trim(): los espacios podrían ser parte de ella
    await signInWithEmailAndPassword(auth, campoCorreo.value.trim(), campoClave.value);
    campoClave.value = ""; // por seguridad, limpia la contraseña de la cajita
  } catch (error) {
    // error.code dice qué pasó. Los más comunes:
    //  auth/invalid-credential = correo o contraseña incorrectos
    //  auth/operation-not-allowed = no activaste Email/Password en Firebase
    //  auth/too-many-requests = demasiados intentos; espera un rato
    errorLogin.textContent = "No se pudo entrar: " + error.code;
  }
});

// Clic en "Salir"
botonSalir.addEventListener("click", function () {
  signOut(auth); // cierra la sesión; onAuthStateChanged se entera y cambia la pantalla
});