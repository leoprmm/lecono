// ===== cuentas.js: listas que calculan (Firestore) =====
// En la nube:
//   cuentas/{id}                 -> { titulo, tipo ("dinero" | "promedio"), meta (número o null), creada }
//   cuentas/{id}/renglones/{id}  -> { concepto, monto, extra, signo, creada }
// Significado de los campos según el tipo:
//   dinero:   monto = precio,        extra = cantidad,   signo = +1 ingreso / -1 gasto
//   promedio: monto = calificación,  extra = peso (%),   signo no se usa
// "meta": en dinero = presupuesto que traes; en promedio = calificación que quieres sacar.

import {
  auth, db, onAuthStateChanged,
  collection, addDoc, getDocs, getDoc, doc, updateDoc, deleteDoc, serverTimestamp
} from "./firebase.js";
import { darXP, XP } from "./perfil.js"; // NUEVO: experiencia y monedas
import { marcarBorrar } from "./ui.js";

const cuentaId = new URLSearchParams(window.location.search).get("id"); // null = vista de lista

let cuentas = [];      // lista de cuentas
let cuenta = null;     // la cuenta abierta { id, titulo, tipo, meta }
let renglones = [];    // renglones de la cuenta abierta (ordenados del más viejo al más nuevo)
let editandoId = null; // renglón que se está editando

// ===== ELEMENTOS =====
const vistaLista = document.getElementById("vista-lista");
const vistaCuenta = document.getElementById("vista-cuenta");
const formCuenta = document.getElementById("formulario-cuenta");
const campoTituloCuenta = document.getElementById("titulo-cuenta");
const campoTipo = document.getElementById("tipo-cuenta");
const listaCuentas = document.getElementById("lista-cuentas");
const tituloAbierto = document.getElementById("titulo-abierto");
const subtituloAbierto = document.getElementById("subtitulo-abierto");
const resumen = document.getElementById("resumen");
const formRenglon = document.getElementById("formulario-renglon");
const campoConcepto = document.getElementById("concepto");
const campoSigno = document.getElementById("signo");
const campoMonto = document.getElementById("monto");
const campoExtra = document.getElementById("extra");
const botonAgregar = document.getElementById("boton-agregar");
const botonCancelar = document.getElementById("boton-cancelar");
const listaRenglones = document.getElementById("lista-renglones");
const botonMeta = document.getElementById("boton-meta");
const botonRenombrar = document.getElementById("boton-renombrar");
const botonBorrar = document.getElementById("boton-borrar");

// ===== FORMATO Y CÁLCULO (funciones puras: solo reciben números y devuelven números) =====

// Quita errores de decimales (0.1 + 0.2 = 0.30000000000000004) redondeando a 2 decimales
function redondear(n) {
  return Math.round(n * 100) / 100;
}

function dinero(n) {
  return redondear(n).toLocaleString("es-MX", { style: "currency", currency: "MXN" });
}

function numero(n) {
  return String(redondear(n)); // 8.5 -> "8.5"
}

// Cuánto aporta un renglón al resultado
//   dinero:   signo × precio × cantidad
//   promedio: calificación × peso / 100  (los puntos que aporta al promedio final)
function aporte(r, tipo) {
  if (tipo === "dinero") {
    return r.signo * r.monto * r.extra;
  }
  return r.monto * r.extra / 100;
}

// Calcula todos los totales de la cuenta
function calcular(tipo, lista, meta) {
  const res = { total: 0, sumaPesos: 0, gastos: 0, ingresos: 0 };
  for (let i = 0; i < lista.length; i++) {
    const a = aporte(lista[i], tipo);
    res.total += a;
    if (tipo === "dinero") {
      if (a < 0) { res.gastos += -a; } else { res.ingresos += a; }
    } else {
      res.sumaPesos += lista[i].extra;
    }
  }
  if (tipo === "promedio") {
    // Promedio ponderado = (suma de calificación×peso) / (suma de pesos)
    res.promedio = res.sumaPesos > 0 ? res.total * 100 / res.sumaPesos : 0;
    // ¿Cuánto necesito en lo que falta para llegar a la meta? (solo si los pesos son % y faltan por completar)
    res.faltaPeso = 100 - res.sumaPesos;
    if (meta !== null && res.faltaPeso > 0) {
      res.necesitas = (meta - res.total) * 100 / res.faltaPeso;
    }
  }
  return res;
}

// ===== AUXILIARES =====
function aMs(marca) {
  return marca && marca.toMillis ? marca.toMillis() : 0;
}

function crearBoton(texto, accion) {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = texto;
  b.addEventListener("click", async function () {
    try { await accion(); } catch (error) { alert("No se pudo: " + (error.code || error.message)); }
  });
  return b;
}

// ===== SESIÓN =====
onAuthStateChanged(auth, async function (usuario) {
  if (!usuario) {
    window.location.href = "index.html";
    return;
  }
  if (cuentaId === null) {
    vistaLista.hidden = false;
    await actualizarLista();
  } else {
    vistaCuenta.hidden = false;
    await actualizarCuenta();
  }
});

// ================================================================
// VISTA 1: LISTA DE CUENTAS
// ================================================================
async function actualizarLista() {
  try {
    const res = await getDocs(collection(db, "cuentas"));
    cuentas = res.docs.map(function (d) {
      const x = d.data();
      return { id: d.id, titulo: x.titulo || "(sin nombre)", tipo: x.tipo || "dinero", creada: aMs(x.creada) };
    });
    cuentas.sort(function (a, b) { return b.creada - a.creada; });
    try { localStorage.setItem("lecono-cuentas-lista", JSON.stringify(cuentas)); } catch (e) { /* sin espacio: no pasa nada */ }
  } catch (error) {
    alert("No se pudieron cargar las cuentas: " + error.code);
    return;
  }
  dibujarListaCuentas();
}

// Dibuja la lista de cuentas (se usa con la copia guardada y con la de la nube)
function dibujarListaCuentas() {
  listaCuentas.innerHTML = "";
  cuentas.forEach(function (c) {
    const li = document.createElement("li");
    const a = document.createElement("a");
    a.href = "cuentas.html?id=" + encodeURIComponent(c.id);
    const t = document.createElement("strong");
    t.textContent = (c.tipo === "dinero" ? "💲 " : "🎓 ") + c.titulo;
    a.appendChild(t);
    li.appendChild(a);
    listaCuentas.appendChild(li);
  });
  if (cuentas.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = "Todavía no tienes cuentas. Crea la primera arriba.";
    listaCuentas.appendChild(v);
  }
}

formCuenta.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const titulo = campoTituloCuenta.value.trim();
  if (titulo === "") { return; }
  try {
    const ref = await addDoc(collection(db, "cuentas"), {
      titulo: titulo, tipo: campoTipo.value, meta: null, creada: serverTimestamp()
    });
    window.location.href = "cuentas.html?id=" + encodeURIComponent(ref.id);
  } catch (error) {
    alert("No se pudo crear: " + error.code);
  }
});

// ================================================================
// VISTA 2: UNA CUENTA ABIERTA
// ================================================================
async function actualizarCuenta() {
  try {
    // Cuenta y renglones se piden al mismo tiempo (en vez de leer todas las cuentas)
    const [docCuenta, resR] = await Promise.all([
      getDoc(doc(db, "cuentas", cuentaId)),
      getDocs(collection(db, "cuentas", cuentaId, "renglones"))
    ]);
    if (!docCuenta.exists()) {
      tituloAbierto.textContent = "Esta cuenta no existe";
      formRenglon.hidden = true;
      botonMeta.hidden = botonRenombrar.hidden = botonBorrar.hidden = true;
      return;
    }
    const xC = docCuenta.data();
    const encontrada = {
      id: docCuenta.id, titulo: xC.titulo || "(sin nombre)", tipo: xC.tipo || "dinero",
      meta: typeof xC.meta === "number" ? xC.meta : null
    };
    renglones = resR.docs.map(function (d) {
      const x = d.data();
      return {
        id: d.id, concepto: x.concepto || "",
        monto: Number(x.monto) || 0,
        extra: Number(x.extra) || 0,
        signo: x.signo === 1 ? 1 : -1,
        creada: aMs(x.creada)
      };
    });
    // Del más viejo al más nuevo: así el "acumulado" se lee como una cuenta de arriba hacia abajo
    renglones.sort(function (a, b) { return a.creada - b.creada; });
    cuenta = encontrada;
    try { localStorage.setItem("lecono-cuenta-" + cuentaId, JSON.stringify({ cuenta: cuenta, renglones: renglones })); } catch (e) { /* sin espacio */ }
  } catch (error) {
    alert("No se pudo cargar la cuenta: " + error.code);
    return;
  }
  prepararFormulario();
  dibujar();
}

// Cambia los textos del formulario según el tipo de cuenta
function prepararFormulario() {
  const esDinero = cuenta.tipo === "dinero";
  tituloAbierto.textContent = cuenta.titulo;
  document.title = "Lecono - " + cuenta.titulo;
  subtituloAbierto.textContent = esDinero ? "Dinero: cada renglón = precio × cantidad" : "Promedio ponderado: calificación × peso (%)";
  campoSigno.hidden = !esDinero;
  campoMonto.placeholder = esDinero ? "Precio" : "Calificación (ej. 8.5)";
  campoExtra.placeholder = esDinero ? "Cantidad (vacío = 1)" : "Peso en % (ej. 30)";
  botonMeta.textContent = esDinero ? "Presupuesto" : "Calificación meta";
}

function dibujar() {
  const esDinero = cuenta.tipo === "dinero";
  const r = calcular(cuenta.tipo, renglones, cuenta.meta);

  // ----- Cuadro de resultado -----
  resumen.innerHTML = "";
  function linea(texto, grande) {
    const p = document.createElement("div");
    p.textContent = texto;
    if (grande) { p.classList.add("resumen-grande"); }
    resumen.appendChild(p);
  }
  if (esDinero) {
    linea(dinero(r.total), true);
    linea("Ingresos " + dinero(r.ingresos) + " · Gastos " + dinero(r.gastos));
    if (cuenta.meta !== null) {
      const sobra = cuenta.meta + r.total; // presupuesto + total (el total de gastos es negativo)
      linea(sobra >= 0 ? "Presupuesto " + dinero(cuenta.meta) + " → te sobran " + dinero(sobra)
                       : "Presupuesto " + dinero(cuenta.meta) + " → te faltan " + dinero(-sobra));
    }
  } else {
    linea(renglones.length ? "Promedio: " + numero(r.promedio) : "Promedio: —", true);
    linea("Pesos sumados: " + numero(r.sumaPesos) + "%");
    if (cuenta.meta !== null) {
      if (r.faltaPeso > 0 && renglones.length) {
        linea("Para llegar a " + numero(cuenta.meta) + " necesitas sacar " + numero(r.necesitas) +
              " en el " + numero(r.faltaPeso) + "% que falta" + (r.necesitas > 10 ? " (ya no alcanza con 10 😬)" : ""));
      } else {
        linea("Ya no falta peso por calificar (o no hay renglones).");
      }
    }
  }

  // ----- Renglones, con aporte y acumulado -----
  listaRenglones.innerHTML = "";
  let acumulado = 0;
  renglones.forEach(function (rg) {
    const a = aporte(rg, cuenta.tipo);
    acumulado += a;

    const li = document.createElement("li");
    li.classList.add("renglon");

    const izq = document.createElement("div");
    const nombre = document.createElement("strong");
    nombre.textContent = rg.concepto;
    izq.appendChild(nombre);

    // Línea de "cuenta": se ve de dónde sale cada número
    const detalle = document.createElement("div");
    detalle.classList.add("secundario-texto");
    detalle.textContent = esDinero
      ? dinero(rg.monto) + " × " + numero(rg.extra) + " = " + dinero(a)
      : numero(rg.monto) + " × " + numero(rg.extra) + "% = " + numero(a) + " pts";
    izq.appendChild(detalle);

    const acum = document.createElement("div");
    acum.classList.add("secundario-texto");
    if (esDinero) {
      acum.textContent = "Acumulado: " + dinero(acumulado);
    } else {
      acum.textContent = "Acumulado: " + numero(acumulado) + " pts";
    }
    izq.appendChild(acum);

    const botones = document.createElement("div");
    botones.classList.add("acciones");
    botones.appendChild(crearBoton("Editar", async function () { empezarEdicion(rg); }));
    botones.appendChild(marcarBorrar(crearBoton("Borrar", async function () {
      await deleteDoc(doc(db, "cuentas", cuentaId, "renglones", rg.id));
      await actualizarCuenta();
    }), "Borrar renglón"));
    izq.appendChild(botones);

    // Color del aporte: rojo si resta, verde si suma (solo en dinero)
    if (esDinero) {
      li.classList.add(a < 0 ? "resta" : "suma");
    }
    li.appendChild(izq);
    listaRenglones.appendChild(li);
  });
  if (renglones.length === 0) {
    const v = document.createElement("li");
    v.classList.add("vacio");
    v.textContent = "Agrega el primer renglón arriba.";
    listaRenglones.appendChild(v);
  }
}

// ===== AGREGAR / EDITAR =====
function empezarEdicion(rg) {
  editandoId = rg.id;
  campoConcepto.value = rg.concepto;
  campoSigno.value = String(rg.signo);
  campoMonto.value = rg.monto;
  campoExtra.value = rg.extra;
  botonAgregar.textContent = "Guardar cambios";
  botonCancelar.hidden = false;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function terminarEdicion() {
  editandoId = null;
  formRenglon.reset();
  botonAgregar.textContent = "ADD";
  botonCancelar.hidden = true;
}
botonCancelar.addEventListener("click", terminarEdicion);

formRenglon.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  const esDinero = cuenta.tipo === "dinero";
  const concepto = campoConcepto.value.trim();
  const monto = Number(campoMonto.value);
  if (concepto === "" || campoMonto.value === "" || isNaN(monto)) { return; }

  // Si dejas "cantidad" vacía en dinero, vale 1. En promedio, el peso vacío vale 0 (no pesa nada).
  let extra = campoExtra.value === "" ? (esDinero ? 1 : 0) : Number(campoExtra.value);
  if (isNaN(extra) || extra < 0) { extra = esDinero ? 1 : 0; }

  const datos = { concepto: concepto, monto: monto, extra: extra, signo: esDinero ? Number(campoSigno.value) : 1 };
  try {
    if (editandoId !== null) {
      await updateDoc(doc(db, "cuentas", cuentaId, "renglones", editandoId), datos);
    } else {
      datos.creada = serverTimestamp();
      await addDoc(collection(db, "cuentas", cuentaId, "renglones"), datos);
      darXP("cuentasRenglon"); // NUEVO: XP (máx. 5 al día)
    }
    terminarEdicion();
    await actualizarCuenta();
  } catch (error) {
    alert("No se pudo guardar: " + error.code);
  }
});

// ===== META, RENOMBRAR, BORRAR =====
botonMeta.addEventListener("click", async function () {
  const esDinero = cuenta.tipo === "dinero";
  const pregunta = esDinero ? "¿Cuánto dinero traes (presupuesto)? Vacío = quitarlo" : "¿Qué calificación quieres sacar? Vacío = quitarla";
  const respuesta = prompt(pregunta, cuenta.meta === null ? "" : String(cuenta.meta));
  if (respuesta === null) { return; }
  const n = respuesta.trim() === "" ? null : Number(respuesta);
  if (n !== null && isNaN(n)) { alert("Eso no es un número."); return; }
  try {
    await updateDoc(doc(db, "cuentas", cuentaId), { meta: n });
    await actualizarCuenta();
  } catch (error) { alert("No se pudo guardar: " + error.code); }
});

botonRenombrar.addEventListener("click", async function () {
  const nuevo = prompt("Nuevo nombre:", cuenta.titulo);
  if (nuevo === null || nuevo.trim() === "") { return; }
  try {
    await updateDoc(doc(db, "cuentas", cuentaId), { titulo: nuevo.trim() });
    await actualizarCuenta();
  } catch (error) { alert("No se pudo: " + error.code); }
});

botonBorrar.addEventListener("click", async function () {
  if (!confirm("¿Borrar «" + cuenta.titulo + "» y sus " + renglones.length + " renglones?")) { return; }
  try {
    // Hay que borrar primero los renglones: Firestore no borra subcolecciones solo
    for (let i = 0; i < renglones.length; i++) {
      await deleteDoc(doc(db, "cuentas", cuentaId, "renglones", renglones[i].id));
    }
    await deleteDoc(doc(db, "cuentas", cuentaId));
    window.location.href = "cuentas.html";
  } catch (error) { alert("No se pudo borrar: " + error.code); }
});

// Refrescar al volver a la página (no mientras editas)
document.addEventListener("visibilitychange", function () {
  if (document.visibilityState !== "visible" || !auth.currentUser || editandoId !== null) { return; }
  if (cuentaId === null) { actualizarLista(); } else { actualizarCuenta(); }
});
// ===== DIBUJO INMEDIATO CON LA COPIA GUARDADA (sin esperar a Firebase) =====
(function pintarDeCache() {
  try {
    if (cuentaId === null) {
      const c = JSON.parse(localStorage.getItem("lecono-cuentas-lista"));
      if (Array.isArray(c)) { cuentas = c; vistaLista.hidden = false; dibujarListaCuentas(); }
    } else {
      const c = JSON.parse(localStorage.getItem("lecono-cuenta-" + cuentaId));
      if (c && c.cuenta) { cuenta = c.cuenta; renglones = c.renglones || []; vistaCuenta.hidden = false; prepararFormulario(); dibujar(); }
    }
  } catch (e) { /* copia dañada: se ignora */ }
})();
