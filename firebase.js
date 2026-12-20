// ===== firebase.js: la conexión con Firebase (la usan todas las páginas) =====

// "import" trae funciones desde otro lugar (como #include en C++).
// El número (13.1.0) es la VERSIÓN. Si la actualizas, cámbiala en las TRES líneas.

// Núcleo de Firebase: siempre se necesita
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";

// Autenticación (login). NUEVO: signInWithEmailAndPassword = entrar con correo y contraseña
import {
  getAuth, signInWithEmailAndPassword, signOut as signOutNube, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

// Base de datos Firestore: guardar, leer, editar y borrar
import {
  getFirestore, collection, addDoc as addDocNube, updateDoc as updateDocNube, getDocs as getDocsNube, getDoc, doc, deleteDoc as deleteDocNube, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

// Datos de TU proyecto. No es una contraseña: solo identifica a qué proyecto pertenece esta página.
const firebaseConfig = {
  apiKey: "AIzaSyACkJ4BJjyG-_OreynAABpmYBOSMVBu_XQ",
  authDomain: "lecono-de591.firebaseapp.com",
  projectId: "lecono-de591",
  storageBucket: "lecono-de591.firebasestorage.app",
  messagingSenderId: "358038512048",
  appId: "1:358038512048:web:913cc5319c44e80cd6b675"
};

// Arranca Firebase con esos datos
const app = initializeApp(firebaseConfig);

// auth = el control del login | db = la base de datos
const auth = getAuth(app);
const db = getFirestore(app);

// ===== LECTURAS INTELIGENTES (menos consultas a la base de datos, pantallas al instante) =====
// Todos los módulos piden sus datos con getDocs(...). Aquí lo envolvemos para que:
//  1) Si pides lo mismo dos veces a la vez (o en menos de 30 s), se reutiliza la respuesta: UNA sola consulta.
//  2) Si ya abriste esa colección antes, se responde AL INSTANTE con la copia guardada en el teléfono y, por detrás,
//     se pide la versión nueva; si algo cambió, la página se redibuja sola.
//  3) Cada vez que escribes (addDoc/updateDoc/deleteDoc) se borra la copia vieja de esa colección, así nunca ves datos viejos tras un cambio.
const TTL = 30000;                       // 30 s sin volver a preguntar a la nube
const memoria = new Map();               // ruta -> { t, datos: [{id, raw}] }  (copia rápida mientras la página vive)
const enVuelo = new Map();               // ruta -> promesa de una consulta en curso
const PREF = "lecono-cache2:";   // (v2: la v1 guardaba mal las fechas)

function aTexto(datos) {                 // las fechas de Firestore se guardan como {__ts: milisegundos}
  // OJO: JSON.stringify llama primero a toJSON() de las fechas de Firestore y las deforma; por eso miramos el valor ORIGINAL (this[k])
  return JSON.stringify(datos, function (k, v) {
    const original = this[k];
    return original && typeof original === "object" && typeof original.toMillis === "function" ? { __ts: original.toMillis() } : v;
  });
}
function deTexto(raw) {                  // ...y al leerlas se vuelven a convertir en algo con .toMillis() y .toDate()
  return JSON.parse(raw, function (k, v) {
    if (v && typeof v === "object" && typeof v.__ts === "number") {
      const ms = v.__ts;
      return { toMillis: function () { return ms; }, toDate: function () { return new Date(ms); }, seconds: Math.floor(ms / 1000), nanoseconds: 0 };
    }
    return v;
  });
}
function comoSnapshot(datos) {           // imita lo que devuelve getDocs: { docs, size, empty, forEach }
  const docs = datos.map(function (d) {
    return { id: d.id, exists: function () { return true; }, data: function () { return deTexto(d.raw); } };
  });
  return { docs: docs, size: docs.length, empty: docs.length === 0, forEach: function (f) { docs.forEach(f); } };
}
function rutaDe(ref) { return ref && ref.type === "collection" && typeof ref.path === "string" ? ref.path : null; } // las consultas con orden (query) pasan directo
function leerDisco(ruta) { try { return JSON.parse(localStorage.getItem(PREF + ruta)); } catch (e) { return null; } }
function guardarDisco(ruta, datos) { try { localStorage.setItem(PREF + ruta, JSON.stringify(datos)); } catch (e) { /* sin espacio: no pasa nada */ } }

function traerDeLaNube(ruta, ref) {
  if (enVuelo.has(ruta)) { return enVuelo.get(ruta); }
  const p = getDocsNube(ref).then(function (res) {
    const datos = res.docs.map(function (d) { return { id: d.id, raw: aTexto(d.data()) }; });
    const antes = memoria.get(ruta) || leerDisco(ruta);
    const cambio = !antes || JSON.stringify(antes.datos || antes) !== JSON.stringify(datos);
    memoria.set(ruta, { t: Date.now(), datos: datos });
    guardarDisco(ruta, { datos: datos });
    return { datos: datos, cambio: cambio };
  }).finally(function () { enVuelo.delete(ruta); });
  enVuelo.set(ruta, p);
  return p;
}

// getDocs normal: rápido y con poca carga
async function getDocs(ref) {
  const ruta = rutaDe(ref);
  if (ruta === null) { return getDocsNube(ref); }
  const m = memoria.get(ruta);
  if (m && Date.now() - m.t < TTL) { return comoSnapshot(m.datos); }      // reciente: sin consulta
  const disco = leerDisco(ruta);
  if (disco && disco.datos) {                                              // ya la conocíamos: respondemos YA y revisamos por detrás
    memoria.set(ruta, { t: m ? m.t : 0, datos: disco.datos });
    auth.authStateReady().then(function () {       // por detrás: esperamos a que Firebase confirme la sesión y entonces preguntamos
      return auth.currentUser ? traerDeLaNube(ruta, ref) : { cambio: false };
    }).then(function (r) {
      if (r.cambio) { document.dispatchEvent(new Event("visibilitychange")); } // los módulos ya se redibujan cuando la página vuelve a verse: reutilizamos ese aviso
    }).catch(function () { /* sin internet: nos quedamos con la copia */ });
    return comoSnapshot(disco.datos);
  }
  await auth.authStateReady();                                             // primera vez: hay que esperar a la sesión y a la nube
  if (!auth.currentUser) { return comoSnapshot([]); }                      // sin sesión no se pregunta nada (la página te manda al login)
  return comoSnapshot((await traerDeLaNube(ruta, ref)).datos);
}

// getDocs "fresco": siempre pregunta a la nube (para cuando importa el dato exacto, como las monedas)
async function getDocsFresco(ref) { return getDocsNube(ref); }

// Escrituras: después de escribir se borra la copia de esa colección (y de la colección "madre")
function olvidar(ruta) {
  if (!ruta) { return; }
  memoria.delete(ruta);
  try { localStorage.removeItem(PREF + ruta); } catch (e) { /* nada */ }
}
function olvidarDeDoc(ref) { if (ref && ref.parent) { olvidar(ref.parent.path); } }
async function addDoc(col, datos) { const r = await addDocNube(col, datos); olvidar(col.path); return r; }
async function updateDoc(ref, datos) { await updateDocNube(ref, datos); olvidarDeDoc(ref); }
async function deleteDoc(ref) { await deleteDocNube(ref); olvidarDeDoc(ref); }

const CLAVES_DATOS = [
  "lecono-pendientes", "lecono-weekl", "lecono-rank",
  "lecono-perfil-ui", "lecono-sesion", "lecono-cuentas-lista",
  "lecono-temas-comprados"
];
const PREFIJOS_DATOS = [PREF, "lecono-moi-", "lecono-cuenta-"];

// Al salir de la sesión se borran las copias de datos (por si otra persona entra en este teléfono).
// Se conservan preferencias de interfaz como lecono-tema y lecono-vista.
function limpiarCopias() {
  try {
    Object.keys(localStorage).forEach(function (k) {
      const esExacta = CLAVES_DATOS.indexOf(k) !== -1;
      const esPrefijo = PREFIJOS_DATOS.some(function (p) { return k.indexOf(p) === 0; });
      if (esExacta || esPrefijo) { localStorage.removeItem(k); }
    });
  } catch (e) { /* nada */ }
  memoria.clear();
}
// "sesionRecordada": ¿ya habías entrado en este teléfono? Si sí, las páginas pintan sus listas con la copia guardada sin esperar a Firebase.
function sesionRecordada() { try { return localStorage.getItem("lecono-sesion") === "1"; } catch (e) { return false; } }
onAuthStateChanged(auth, function (u) {
  try { if (u) { localStorage.setItem("lecono-sesion", "1"); } else { localStorage.removeItem("lecono-sesion"); } } catch (e) { /* nada */ }
});
async function signOut(a) { limpiarCopias(); return signOutNube(a); }

// "export" pone estas cosas a disposición de los demás archivos
export {
  auth, db, sesionRecordada,
  signInWithEmailAndPassword, signOut, onAuthStateChanged,
  collection, addDoc, updateDoc, getDocs, getDocsFresco, getDoc, doc, deleteDoc, query, orderBy, serverTimestamp
};