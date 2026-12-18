// ===== palabras.js: la "palabra del día" de la página principal =====
// No usa internet ni Firebase: la lista vive aquí dentro y cada día se elige una palabra según la fecha.
// Como la elección depende solo de la fecha, tu celular y tu laptop muestran LA MISMA palabra el mismo día.

// La lista de palabras. En C++ sería un vector de structs: { palabra, tipo, significado, ejemplo }.
// Para agregar más, copia un renglón, cambia sus textos y ponlo antes del "];" del final.
// Ojo: cada renglón lleva coma al final, menos el último.
const PALABRAS = [
  { palabra: "resilient",   tipo: "adj.", significado: "resiliente: que se recupera rápido de las dificultades", ejemplo: "She is resilient and bounced back after the setback." },
  { palabra: "meticulous",  tipo: "adj.", significado: "meticuloso: muy cuidadoso con los detalles", ejemplo: "He is meticulous about keeping his notes organized." },
  { palabra: "ephemeral",   tipo: "adj.", significado: "efímero: que dura muy poco tiempo", ejemplo: "Fame can be ephemeral." },
  { palabra: "ubiquitous",  tipo: "adj.", significado: "omnipresente: que parece estar en todas partes", ejemplo: "Smartphones are ubiquitous these days." },
  { palabra: "pragmatic",   tipo: "adj.", significado: "pragmático: práctico, enfocado en lo que funciona", ejemplo: "She took a pragmatic approach to the problem." },
  { palabra: "serendipity", tipo: "n.",   significado: "serendipia: un hallazgo afortunado e inesperado", ejemplo: "Meeting her was pure serendipity." },
  { palabra: "diligent",    tipo: "adj.", significado: "diligente: aplicado y cuidadoso en lo que hace", ejemplo: "A diligent student reviews the material every day." },
  { palabra: "ambiguous",   tipo: "adj.", significado: "ambiguo: que puede entenderse de más de una manera", ejemplo: "The instructions were ambiguous." },
  { palabra: "scrutinize",  tipo: "v.",   significado: "escudriñar: examinar algo con mucho detalle", ejemplo: "The engineer scrutinized every circuit." },
  { palabra: "mitigate",    tipo: "v.",   significado: "mitigar: reducir la gravedad de algo", ejemplo: "Exercise can mitigate stress." },
  { palabra: "coherent",    tipo: "adj.", significado: "coherente: claro y con sentido lógico", ejemplo: "She gave a coherent explanation." },
  { palabra: "feasible",    tipo: "adj.", significado: "factible: que se puede hacer", ejemplo: "Is the plan feasible?" },
  { palabra: "inevitable",  tipo: "adj.", significado: "inevitable: que no se puede evitar", ejemplo: "Some delays were inevitable." },
  { palabra: "tenacious",   tipo: "adj.", significado: "tenaz: que no se rinde fácilmente", ejemplo: "A tenacious researcher never gives up." },
  { palabra: "candid",      tipo: "adj.", significado: "franco: sincero y directo", ejemplo: "I appreciate your candid feedback." },
  { palabra: "elaborate",   tipo: "v.",   significado: "elaborar: explicar algo con más detalle", ejemplo: "Could you elaborate on that idea?" },
  { palabra: "thrive",      tipo: "v.",   significado: "prosperar: crecer y estar muy bien", ejemplo: "Plants thrive in direct sunlight." },
  { palabra: "reluctant",   tipo: "adj.", significado: "reacio: que no tiene ganas de hacer algo", ejemplo: "He was reluctant to ask for help." },
  { palabra: "spontaneous", tipo: "adj.", significado: "espontáneo: que ocurre sin planearlo", ejemplo: "We took a spontaneous trip to the beach." },
  { palabra: "overwhelm",   tipo: "v.",   significado: "abrumar: agobiar con demasiado de algo", ejemplo: "Too many tasks can overwhelm you." },
  { palabra: "leverage",    tipo: "v.",   significado: "aprovechar: sacar ventaja de algo que ya tienes", ejemplo: "Leverage your strengths to finish faster." },
  { palabra: "nuance",      tipo: "n.",   significado: "matiz: una diferencia pequeña pero importante", ejemplo: "She understands the nuances of the language." },
  { palabra: "skeptical",   tipo: "adj.", significado: "escéptico: que duda de que algo sea cierto", ejemplo: "I'm skeptical about those results." },
  { palabra: "inherent",    tipo: "adj.", significado: "inherente: que forma parte natural de algo", ejemplo: "Risk is inherent in any experiment." },
  { palabra: "consistent",  tipo: "adj.", significado: "constante: que se mantiene igual a lo largo del tiempo", ejemplo: "Consistent practice beats occasional effort." },
  { palabra: "prioritize",  tipo: "v.",   significado: "priorizar: poner primero lo más importante", ejemplo: "Prioritize the urgent tasks first." },
  { palabra: "gratitude",   tipo: "n.",   significado: "gratitud: agradecimiento", ejemplo: "She expressed her gratitude to the team." },
  { palabra: "endeavor",    tipo: "n.",   significado: "empeño: un esfuerzo serio por lograr algo", ejemplo: "Building an app is an ambitious endeavor." },
  { palabra: "innovative",  tipo: "adj.", significado: "innovador: que introduce ideas nuevas", ejemplo: "It is an innovative design." },
  { palabra: "adjacent",    tipo: "adj.", significado: "adyacente: que está justo al lado", ejemplo: "The lab is adjacent to the library." },
  { palabra: "profound",    tipo: "adj.", significado: "profundo: muy intenso o con mucho significado", ejemplo: "The book had a profound effect on me." },
  { palabra: "subtle",      tipo: "adj.", significado: "sutil: delicado, difícil de notar", ejemplo: "There is a subtle difference between them." },
  { palabra: "vivid",       tipo: "adj.", significado: "vívido: muy claro y lleno de detalle", ejemplo: "I have a vivid memory of that day." },
  { palabra: "deteriorate", tipo: "v.",   significado: "deteriorarse: ponerse cada vez peor", ejemplo: "His health began to deteriorate." },
  { palabra: "persevere",   tipo: "v.",   significado: "perseverar: seguir intentándolo a pesar de las dificultades", ejemplo: "Persevere even when it gets hard." },
  { palabra: "substantial", tipo: "adj.", significado: "considerable: de mucho tamaño o importancia", ejemplo: "She made a substantial improvement." },
  { palabra: "hinder",      tipo: "v.",   significado: "obstaculizar: hacer más difícil que algo avance", ejemplo: "Noise can hinder your concentration." },
  { palabra: "accurate",    tipo: "adj.", significado: "preciso: sin errores, exacto", ejemplo: "The sensor gives accurate readings." },
  { palabra: "whimsical",   tipo: "adj.", significado: "caprichoso: juguetón y poco predecible", ejemplo: "The room had a whimsical design." },
  { palabra: "empathy",     tipo: "n.",   significado: "empatía: entender lo que siente otra persona", ejemplo: "Good doctors listen with empathy." }
];

// Cuántos días han pasado desde el 1 de enero de 1970 (el "día cero" de las computadoras), en TU fecha local.
// Usamos Date.UTC con año/mes/día locales para que el número cambie justo a la medianoche de tu zona.
// 86400000 = milisegundos que tiene un día (24 * 60 * 60 * 1000).
export function diaNumero(fecha) {
  return Math.floor(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()) / 86400000);
}

// Elige la palabra de una fecha. El operador % (módulo) hace que, al acabarse la lista, vuelva a empezar
// (igual que en C++: 41 % 40 = 1).
export function palabraDelDia(fecha) {
  return PALABRAS[diaNumero(fecha) % PALABRAS.length];
}

const CLAVE_LEIDA = "lecono-palabra-leida";

// Dibuja la tarjeta destacada de "Palabra del día" con interacción de ejemplo y estado "Leída hoy"
export function mostrarPalabraDelDia() {
  const contenedor = document.getElementById("palabra-del-dia");
  if (!contenedor) {
    return;
  }

  const hoy = new Date();
  const numDia = String(diaNumero(hoy));
  const p = palabraDelDia(hoy);
  const tarjeta = contenedor.closest(".palabra-tarjeta");
  contenedor.innerHTML = "";

  let leida = false;
  try { leida = localStorage.getItem(CLAVE_LEIDA) === numDia; } catch (e) { /* nada */ }

  // Fila superior: insignia + tipo gramatical + botón interactivo "Leída"
  const top = document.createElement("div");
  top.className = "palabra-top";

  const meta = document.createElement("div");
  meta.className = "palabra-meta";
  const etiqueta = document.createElement("span");
  etiqueta.className = "palabra-etiqueta";
  etiqueta.textContent = "✦ Palabra del día";
  const tipo = document.createElement("span");
  tipo.className = "palabra-tipo";
  tipo.textContent = p.tipo;
  meta.appendChild(etiqueta);
  meta.appendChild(tipo);
  top.appendChild(meta);

  const btnLeida = document.createElement("button");
  btnLeida.type = "button";
  btnLeida.className = "palabra-leida";
  function pintarEstadoLeida() {
    btnLeida.textContent = leida ? "✓ Leída hoy" : "Marcar leída";
    btnLeida.classList.toggle("activa", leida);
    if (tarjeta) { tarjeta.classList.toggle("leida", leida); }
  }
  btnLeida.addEventListener("click", function (evento) {
    evento.stopPropagation();
    leida = !leida;
    try {
      if (leida) { localStorage.setItem(CLAVE_LEIDA, numDia); }
      else { localStorage.removeItem(CLAVE_LEIDA); }
    } catch (e) { /* nada */ }
    pintarEstadoLeida();
  });
  pintarEstadoLeida();
  top.appendChild(btnLeida);
  contenedor.appendChild(top);

  // Palabra protagonista + significado claro
  const titulo = document.createElement("div");
  titulo.className = "palabra-titulo";
  titulo.textContent = p.palabra;
  contenedor.appendChild(titulo);

  const sig = document.createElement("p");
  sig.className = "palabra-significado";
  sig.textContent = p.significado;
  contenedor.appendChild(sig);

  // Ejemplo desplegable con botón limpio
  const ejemplo = document.createElement("blockquote");
  ejemplo.className = "palabra-ejemplo";
  ejemplo.textContent = "“" + p.ejemplo + "”";
  contenedor.appendChild(ejemplo);

  const btnEjemplo = document.createElement("button");
  btnEjemplo.type = "button";
  btnEjemplo.className = "palabra-toggle";
  btnEjemplo.textContent = "Ver ejemplo ▾";
  btnEjemplo.addEventListener("click", function (evento) {
    evento.stopPropagation();
    if (!tarjeta) { return; }
    const abierta = tarjeta.classList.toggle("abierta");
    btnEjemplo.textContent = abierta ? "Ocultar ejemplo ▴" : "Ver ejemplo ▾";
  });
  contenedor.appendChild(btnEjemplo);
}