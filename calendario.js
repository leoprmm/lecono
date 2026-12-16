// ===== calendario.js: crea un archivo .ics ("Agregar al calendario") =====
// Un .ics es un archivito de texto que el calendario del iPhone / Google / Outlook sabe abrir
// y te pregunta "¿agregar evento?". No usa internet ni cuentas: es 100% gratis.

// Escapa caracteres que en un .ics tienen significado especial (coma, punto y coma, diagonal, salto de línea)
function limpiar(texto) {
  return texto.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

// Convierte "2026-12-20" en "20261220" (formato de fecha del .ics)
function aFormatoIcs(fecha) {
  return fecha.replace(/-/g, "");
}

// Suma 1 día a "AAAA-MM-DD" (los eventos de día completo terminan "al día siguiente" en el .ics)
function diaSiguiente(fecha) {
  const p = fecha.split("-");
  const f = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + 1); // JS ajusta mes/año solo
  return f.getFullYear() + "-" + String(f.getMonth() + 1).padStart(2, "0") + "-" + String(f.getDate()).padStart(2, "0");
}

// Crea el evento de día completo (con aviso a las 9:00 am del día anterior) y lo manda al calendario.
// En celular usa la hoja de "Compartir" (ahí aparece Calendario) porque en la app instalada una descarga
// normal deja la pantalla trabada. En compu hace una descarga normal.
export async function descargarEvento(titulo, fecha, notas) {
  const ahora = new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) + "Z"; // sello de creación
  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lecono//ES",
    "BEGIN:VEVENT",
    "UID:" + Date.now() + "-" + Math.floor(Math.random() * 100000) + "@lecono",
    "DTSTAMP:" + ahora,
    "DTSTART;VALUE=DATE:" + aFormatoIcs(fecha),
    "DTEND;VALUE=DATE:" + aFormatoIcs(diaSiguiente(fecha)),
    "SUMMARY:" + limpiar("📌 " + titulo),
    "DESCRIPTION:" + limpiar(notas || "Pendiente de Lecono"),
    "BEGIN:VALARM",
    "TRIGGER:-PT15H",          // 15 horas antes de las 00:00 del día = 9:00 am del día anterior
    "ACTION:DISPLAY",
    "DESCRIPTION:" + limpiar(titulo),
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR"
  ];
  const texto = lineas.join("\r\n"); // los .ics usan saltos de línea \r\n

  // PLAN A (celular = pantalla táctil): hoja de Compartir con el archivo .ics
  const esCelular = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  if (esCelular && navigator.share && typeof File === "function") {
    const archivo = new File([texto], "pendiente.ics", { type: "text/calendar" });
    if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
      try {
        await navigator.share({ files: [archivo], title: titulo });
        return;
      } catch (error) {
        if (error && error.name === "AbortError") { return; } // cerraste la hoja: no es error
        // cualquier otro error: seguimos al plan B
      }
    }
  }

  // PLAN B (compu): descarga normal del archivo
  const blob = new Blob([texto], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "pendiente.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
}