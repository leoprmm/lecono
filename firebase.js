// ===== firebase.js: la conexión con Firebase (la usan todas las páginas) =====

// "import" trae funciones desde otro lugar (como #include en C++).
// Estas direcciones apuntan a los servidores de Google. El número (13.1.0) es la VERSIÓN.
// Si en el futuro actualizas la versión, cámbiala en las TRES líneas.

// Núcleo de Firebase: siempre se necesita
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";

// Autenticación (login): funciones para entrar, salir y saber si hay sesión iniciada
import {
  getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

// Base de datos Firestore: funciones para guardar, leer, editar y borrar (se usan en el siguiente bloque)
import {
  getFirestore, collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-firestore.js";

// Datos de TU proyecto. No es una contraseña: solo le dice a Firebase "esta página es del proyecto lecono".
// La seguridad real son el login y las reglas de Firestore.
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

// "export" pone estas cosas a disposición de los demás archivos (ellos las traen con "import").
// Así la versión y la configuración viven en UN solo lugar.
export {
  auth, db,
  GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged,
  collection, addDoc, getDocs, doc, updateDoc, deleteDoc, query, orderBy, serverTimestamp
};