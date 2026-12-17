// ===== firebase.js: la conexión con Firebase (la usan todas las páginas) =====

// "import" trae funciones desde otro lugar (como #include en C++).
// El número (13.1.0) es la VERSIÓN. Si la actualizas, cámbiala en las TRES líneas.

// Núcleo de Firebase: siempre se necesita
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.1.0/firebase-app.js";

// Autenticación (login). NUEVO: signInWithEmailAndPassword = entrar con correo y contraseña
import {
  getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.1.0/firebase-auth.js";

// Base de datos Firestore: guardar, leer, editar y borrar
import {
  getFirestore, collection, addDoc, updateDoc,  getDocs, getDoc, doc, deleteDoc, query, orderBy, serverTimestamp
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

// "export" pone estas cosas a disposición de los demás archivos
export {
  auth, db,
  signInWithEmailAndPassword, signOut, onAuthStateChanged,
  collection, addDoc, updateDoc, getDocs, getDoc, doc, deleteDoc, query, orderBy, serverTimestamp
};