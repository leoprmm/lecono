// ===== inicio.js: login con Google de la página principal =====

// Traemos de firebase.js solo lo que necesitamos aquí
import {
  auth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "./firebase.js"; // "./" significa "en esta misma carpeta"

// Buscamos las piezas del HTML por su id
const estado = document.getElementById("estado");           // texto "Cargando..."
const zonaLogin = document.getElementById("zona-login");    // lo que se ve SIN sesión
const zonaApp = document.getElementById("zona-app");        // lo que se ve CON sesión
const saludo = document.getElementById("saludo");
const botonEntrar = document.getElementById("boton-entrar");
const botonSalir = document.getElementById("boton-salir");

// onAuthStateChanged: "avísame cada vez que cambie el estado de la sesión".
// Es un evento, como los clics: Firebase llama a esta función al abrir la página
// (para decirnos si ya había sesión) y cada vez que alguien entra o sale.
// "usuario" es un objeto con los datos de la persona, o null si no hay sesión.
onAuthStateChanged(auth, function (usuario) {
  estado.hidden = true; // ya sabemos el estado: quita el "Cargando..."

  if (usuario) {
    // HAY sesión: muestra el menú y oculta el botón de entrar
    zonaLogin.hidden = true;
    zonaApp.hidden = false;
    saludo.textContent = "Hola, " + usuario.displayName; // displayName = tu nombre de Google
  } else {
    // NO hay sesión: muestra el botón de entrar y oculta el menú
    zonaLogin.hidden = false;
    zonaApp.hidden = true;
  }
});

// Clic en "Entrar con Google"
// "async" y "await": esperar a Google tarda un rato. "await" dice "espera aquí el resultado
// sin congelar la página". try/catch funciona igual que en C++: si algo falla, salta al catch.
botonEntrar.addEventListener("click", async function () {
  try {
    await signInWithPopup(auth, new GoogleAuthProvider()); // abre la ventanita de Google
  } catch (error) {
    // error.code dice qué pasó (por ejemplo "auth/unauthorized-domain")
    alert("No se pudo entrar: " + error.code);
  }
});

// Clic en "Salir"
botonSalir.addEventListener("click", function () {
  signOut(auth); // cierra la sesión; onAuthStateChanged se entera solito y cambia la pantalla
});