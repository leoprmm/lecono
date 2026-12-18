// ===== fechas.js: funciones de fechas compartidas por varios módulos =====
// "export" pone cada función a disposición de otros archivos (ellos la traen con "import").
// Así escribimos cada función UNA sola vez y la reutilizamos.

// Devuelve la fecha de HOY como texto "AAAA-MM-DD" (el formato de <input type="date">).
// Usa la hora LOCAL. No usamos toISOString() porque da la fecha en hora UTC,
// y en México, después de las 6 pm, ya daría el día siguiente.
export function fechaDeHoy() {
  const ahora = new Date();                                   // fecha y hora actuales
  const anio = ahora.getFullYear();                           // 2026
  const mes = String(ahora.getMonth() + 1).padStart(2, "0");  // los meses van de 0 a 11, por eso +1; padStart agrega un 0 ("5" -> "05")
  const dia = String(ahora.getDate()).padStart(2, "0");       // día del mes con 2 dígitos
  return anio + "-" + mes + "-" + dia;                        // "2026-12-14"
}

// Convierte "2026-12-14" en "14/12/2026" para mostrarla más natural.
// split("-") corta el texto en cada guion (como strtok en C): ["2026", "12", "14"]
export function formatearFecha(texto) {
  const partes = (texto || "").split("-");
  return partes.length === 3 ? partes[2] + "/" + partes[1] + "/" + partes[0] : ""; // día/mes/año
}

// Cuántos días faltan para una fecha "AAAA-MM-DD".
//  0 = es hoy | positivo = faltan esos días | negativo = ya pasó hace esos días
export function diasHasta(texto) {
  const partes = texto.split("-");
  // new Date(año, mes, día) crea la fecha a medianoche, hora local (el mes va de 0 a 11, por eso -1)
  const entrega = new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
  const ahora = new Date();
  const hoy = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate()); // hoy a medianoche
  // Restar dos fechas da milisegundos; un día tiene 86,400,000 ms. Math.round redondea al entero más cercano
  return Math.round((entrega - hoy) / 86400000);
}

// Texto amigable según los días que faltan: "Vence hoy", "Vence en 3 días", "Vencido hace 2 días"...
export function textoPlazo(texto) {
  const dias = diasHasta(texto);
  if (dias < -1) {
    return "Vencido hace " + (-dias) + " días"; // -dias vuelve positivo el número (-3 -> 3)
  }
  if (dias === -1) {
    return "Venció ayer";
  }
  if (dias === 0) {
    return "Vence hoy";
  }
  if (dias === 1) {
    return "Vence mañana";
  }
  return "Vence en " + dias + " días";
}

// Devuelve la fecha de dentro de "n" días (0 = hoy, 1 = mañana) como "AAAA-MM-DD"
export function fechaEnDias(n) {
  const f = new Date();
  f.setDate(f.getDate() + n); // setDate suma días y ajusta mes/año solo
  const mes = String(f.getMonth() + 1).padStart(2, "0");
  const dia = String(f.getDate()).padStart(2, "0");
  return f.getFullYear() + "-" + mes + "-" + dia;
}