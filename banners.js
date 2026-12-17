// ===== banners.js: catálogo de banners de la tienda (todos dibujados desde cero, originales) =====
// Cada banner es un dibujo SVG de solo líneas. Usan "currentColor": el color lo pone el CSS (.banner { color: var(--acento) }),
// así cada banner cambia de colores con tu tema. El fondo (degradado) también lo pone el CSS.
// Para agregar uno nuevo: copia un elemento de la lista BANNERS y cambia id, nombre, precio y dibujo.

// Generador de números "al azar" PERO repetibles (misma semilla = mismo resultado), para que las estrellas no se muevan
function azar(semilla) {
  let s = semilla;
  return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

// n estrellitas (puntitos) repartidas hasta la altura ymax
function estrellas(semilla, n, ymax) {
  const r = azar(semilla);
  let out = "";
  for (let i = 0; i < n; i++) {
    out += '<circle cx="' + Math.round(r() * 1200) + '" cy="' + Math.round(r() * ymax) + '" r="' + (0.8 + r() * 1.4).toFixed(1) + '" fill="currentColor" stroke="none" opacity="' + (0.3 + r() * 0.6).toFixed(2) + '"/>';
  }
  return out;
}

// Silueta de murciélago en (x, y) con tamaño s
function murcielago(x, y, s) {
  return '<path transform="translate(' + x + ' ' + y + ') scale(' + s + ')" d="M0 0C6-10 14-10 20-3C26-10 34-10 40 0C34-4 28-2 20 6C12-2 6-4 0 0Z" fill="currentColor" stroke="none"/>';
}

// Envoltura común de todos los banners
function envolver(contenido) {
  return '<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + contenido + '</svg>';
}

// Ciudad: edificios de distintas alturas con ventanitas
function ciudad() {
  const r = azar(7);
  let out = "", x = 0;
  while (x < 1200) {
    const w = 50 + Math.floor(r() * 70), h = 70 + Math.floor(r() * 150);
    out += '<path d="M' + x + ' 300V' + (300 - h) + 'H' + (x + w) + 'V300"/>';
    for (let wy = 300 - h + 18; wy < 285; wy += 22) {
      for (let wx = x + 12; wx < x + w - 8; wx += 16) {
        if (r() > 0.55) { out += '<rect x="' + wx + '" y="' + wy + '" width="5" height="8" fill="currentColor" stroke="none" opacity=".55"/>'; }
      }
    }
    x += w;
  }
  return out;
}

// Pinos del bosque: triángulos apilados
function pinos(semilla, y0, escala, op) {
  const r = azar(semilla);
  let out = '<g opacity="' + op + '">';
  for (let x = -20; x < 1220; x += 40 + Math.floor(r() * 50)) {
    const h = (60 + r() * 70) * escala;
    out += '<path d="M' + x + ' ' + y0 + 'L' + (x + 18 * escala) + ' ' + (y0 - h) + 'L' + (x + 36 * escala) + ' ' + y0 + 'Z"/>';
    out += '<path d="M' + (x + 6 * escala) + ' ' + (y0 - h * 0.45) + 'H' + (x + 30 * escala) + '" opacity=".6"/>';
  }
  return out + "</g>";
}


// ---- Ayudas para los banners nuevos (tormenta, telaraña y amanecer) ----

// Nube esponjosa hecha de varias bolitas (círculos) con relleno suave: x,y = centro, w = ancho
function nube(x, y, w, op) {
  const r = w / 5;
  return '<g fill="currentColor" stroke="none" opacity="' + op + '">' +
    '<circle cx="' + (x - r * 1.6) + '" cy="' + y + '" r="' + r * 0.9 + '"/>' +
    '<circle cx="' + (x - r * 0.6) + '" cy="' + (y - r * 0.5) + '" r="' + r * 1.25 + '"/>' +
    '<circle cx="' + (x + r * 0.8) + '" cy="' + (y - r * 0.2) + '" r="' + r * 1.1 + '"/>' +
    '<circle cx="' + (x + r * 1.9) + '" cy="' + (y + r * 0.1) + '" r="' + r * 0.8 + '"/>' +
    '<rect x="' + (x - r * 2.4) + '" y="' + y + '" width="' + r * 5.1 + '" height="' + r * 0.7 + '" rx="' + r * 0.35 + '"/></g>';
}

// Rayo en zigzag que baja desde (x, y) con n tramos. Puede llevar una ramita.
function rayo(x, y, n, semilla, op) {
  const r = azar(semilla);
  let d = "M" + x + " " + y, px = x, py = y, rama = "";
  for (let i = 0; i < n; i++) {
    px += (r() - 0.5) * 46; py += 26 + r() * 20;
    d += "L" + Math.round(px) + " " + Math.round(py);
    if (i === 1) { rama = '<path d="M' + Math.round(px) + ' ' + Math.round(py) + 'l' + (14 + r() * 18) + ' ' + (24 + r() * 10) + 'l-8 14" stroke-width="1.5"/>'; }
  }
  return '<g opacity="' + op + '"><path d="' + d + '" stroke-width="3"/>' + rama + '</g>' +
    '<path d="' + d + '" stroke-width="9" opacity="' + (op * 0.12) + '"/>';   // resplandor del rayo
}

// Lluvia: rayitas inclinadas
function lluvia(semilla, n) {
  const r = azar(semilla);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = Math.round(r() * 1250), y = Math.round(80 + r() * 210), l = 12 + r() * 14;
    d += "M" + x + " " + y + "l-" + (l * 0.3).toFixed(1) + " " + l.toFixed(1);
  }
  return '<path d="' + d + '" stroke-width="1.4" opacity=".4"/>';
}

// Telaraña de verdad: rayos desde el centro + anillos curvos entre ellos + gotas de rocío
function telarana(cx, cy, radio, rayos, anillos, semilla) {
  const r = azar(semilla);
  const ang = [];
  for (let k = 0; k < rayos; k++) { ang.push(k * 2 * Math.PI / rayos + (r() - 0.5) * 0.12); }
  let radiales = "", aros = "", gotas = "";
  ang.forEach(function (a) {
    radiales += "M" + cx + " " + cy + "L" + Math.round(cx + Math.cos(a) * radio * 1.15) + " " + Math.round(cy + Math.sin(a) * radio * 1.15);
  });
  for (let i = 1; i <= anillos; i++) {
    const rad = (radio * i / anillos) * (0.92 + r() * 0.1);
    for (let k = 0; k < rayos; k++) {
      const a1 = ang[k], a2 = ang[(k + 1) % rayos];
      const x1 = cx + Math.cos(a1) * rad, y1 = cy + Math.sin(a1) * rad;
      const x2 = cx + Math.cos(a2) * rad, y2 = cy + Math.sin(a2) * rad;
      const am = (a1 + (k === rayos - 1 ? a2 + 2 * Math.PI : a2)) / 2;
      const cr = rad * 0.9;                      // el hilo se "cuelga" hacia el centro (curva)
      aros += "M" + x1.toFixed(0) + " " + y1.toFixed(0) + "Q" + (cx + Math.cos(am) * cr).toFixed(0) + " " + (cy + Math.sin(am) * cr).toFixed(0) + " " + x2.toFixed(0) + " " + y2.toFixed(0);
      if (i % 2 === 0 && r() > 0.45) { gotas += '<circle cx="' + x1.toFixed(0) + '" cy="' + y1.toFixed(0) + '" r="' + (2 + r() * 2).toFixed(1) + '" fill="currentColor" stroke="none" opacity=".8"/>'; }
    }
  }
  return '<path d="' + radiales + '" opacity=".75"/><path d="' + aros + '" stroke-width="1.4" opacity=".6"/>' +
    '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="currentColor" stroke="none"/>' + gotas;
}

// Cordillera: una línea de montañas con relleno suave
function monte(semilla, base, alto, op) {
  const r = azar(semilla);
  let d = "M-10 300L-10 " + base;
  for (let x = 0; x <= 1210; x += 60) { d += "L" + x + " " + Math.round(base - r() * alto); }
  d += "L1210 300Z";
  return '<path d="' + d + '" fill="currentColor" opacity="' + op + '"/>';
}

// Tablero de ajedrez en perspectiva (casillas alternadas)
function tablero() {
  const filas = [208, 222, 241, 268, 340], vpy = 170, columnas = [];
  for (let j = -6; j <= 6; j++) { columnas.push(600 + j * 150); } // posiciones abajo (y = 300)
  const xEn = function (xb, y) { return 600 + (xb - 600) * (y - vpy) / (300 - vpy); };
  let out = "";
  for (let i = 0; i < filas.length - 1; i++) {
    for (let j = 0; j < columnas.length - 1; j++) {
      const pts = [[columnas[j], filas[i]], [columnas[j + 1], filas[i]], [columnas[j + 1], filas[i + 1]], [columnas[j], filas[i + 1]]]
        .map(function (p) { return xEn(p[0], p[1]).toFixed(1) + " " + p[1]; });
      const oscura = (i + j) % 2 === 0;
      out += '<path d="M' + pts.join("L") + 'Z" ' + (oscura ? 'fill="currentColor" stroke="none" opacity=".16"' : 'opacity=".3" stroke-width="1.2"') + '/>';
    }
  }
  return out;
}

// Piezas de ajedrez de solo líneas, paradas en (x, y)
function pieza(tipo, x, y, s) {
  const base = '<path d="M-34 0H34L28 -14H-28Z"/>';
  let cuerpo = "";
  if (tipo === "rey") {
    cuerpo = '<path d="M-22 -14C-18 -50-14 -80-10 -96H10C14 -80 18 -50 22 -14"/><path d="M-18 -96H18L16 -106H-16Z"/>' +
      '<path d="M-14 -106C-14 -134 14 -134 14 -106"/><path d="M0 -130V-156M-10 -145H10"/><path d="M-12 -60H12" opacity=".5"/>';
  } else if (tipo === "dama") {
    cuerpo = '<path d="M-22 -14C-18 -50-14 -80-10 -96H10C14 -80 18 -50 22 -14"/><path d="M-18 -96H18L16 -106H-16Z"/>' +
      '<path d="M-16 -106L-24 -136L-10 -122L0 -142L10 -122L24 -136L16 -106"/><circle cx="-24" cy="-140" r="3.5" fill="currentColor"/><circle cx="0" cy="-146" r="3.5" fill="currentColor"/><circle cx="24" cy="-140" r="3.5" fill="currentColor"/>';
  } else if (tipo === "torre") {
    cuerpo = '<path d="M-20 -14L-16 -70H16L20 -14"/><path d="M-24 -70H24V-96H14V-84H6V-96H-6V-84H-14V-96H-24Z"/><path d="M-12 -40H12" opacity=".5"/>';
  } else {
    cuerpo = '<path d="M-18 -14C-14 -34-8 -42-8 -50H8C8 -42 14 -34 18 -14"/><path d="M-14 -50H14"/><circle cx="0" cy="-66" r="14"/>';
  }
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + base + cuerpo + '</g>';
}

const BANNERS = [
  {
    id: "jaque", nombre: "Jaque mate", precio: 0, foco: "Mid",   // GRATIS
    svg: envolver('<g transform="translate(0 -40)">' +
      '<circle cx="1010" cy="70" r="30"/><path d="M1024 50C1008 56 1002 76 1011 92" opacity=".45"/>' +
      tablero() +
      pieza("peon", 300, 262, .8) + pieza("torre", 440, 266, 1.0) + pieza("dama", 590, 258, 1.1) + pieza("rey", 760, 268, 1.25) + pieza("peon", 900, 262, .85) +
      '</g>' + estrellas(61, 40, 110))
  },
  {
    id: "amanecer", nombre: "Amanecer", precio: 0,   // GRATIS: viene incluido desde el inicio
    svg: envolver(
      (function () {
        let rayos = "";
        for (let k = 0; k < 28; k++) {
          const a = Math.PI + (k + 0.5) * Math.PI / 28, ini = 82, fin = k % 2 ? 125 : 160;
          rayos += "M" + Math.round(600 + Math.cos(a) * ini) + " " + Math.round(215 + Math.sin(a) * ini) + "L" + Math.round(600 + Math.cos(a) * fin) + " " + Math.round(215 + Math.sin(a) * fin);
        }
        return '<path d="' + rayos + '" opacity=".55"/>';
      })() +
      '<circle cx="600" cy="215" r="62" fill="currentColor" stroke="none" opacity=".28"/><circle cx="600" cy="215" r="62"/>' +
      '<path d="M200 70C216 58 232 58 246 70M250 90C262 80 274 80 284 90M930 60C944 48 960 48 972 60" stroke-width="2.4"/>' +
      monte(21, 230, 120, .18) + monte(5, 262, 90, .3) + monte(13, 292, 60, .5) +
      estrellas(61, 18, 70))
  },
  {
    id: "dunas", nombre: "Mar de arena", precio: 120,
    svg: envolver(
      '<circle cx="880" cy="105" r="48"/><circle cx="880" cy="105" r="62" opacity=".35"/>' +
      '<path d="M0 235C150 190 260 190 400 225C540 260 650 170 800 200C950 230 1060 190 1200 215"/>' +
      '<path d="M0 262C130 230 280 240 420 262C560 284 700 225 860 245C1000 262 1100 240 1200 252" opacity=".75"/>' +
      '<path d="M0 285C160 265 300 275 460 288C640 300 760 262 940 275C1060 284 1140 276 1200 280" opacity=".5"/>' +
      estrellas(3, 18, 90))
  },
  {
    id: "orbita", nombre: "Órbita", precio: 120,
    svg: envolver(
      '<circle cx="880" cy="150" r="70"/><ellipse cx="880" cy="150" rx="140" ry="28" transform="rotate(-18 880 150)"/>' +
      '<ellipse cx="880" cy="150" rx="210" ry="60" transform="rotate(-18 880 150)" stroke-dasharray="3 9" opacity=".5"/>' +
      '<circle cx="705" cy="95" r="9"/><circle cx="1050" cy="228" r="6" fill="currentColor"/>' +
      '<circle cx="250" cy="200" r="26" opacity=".7"/><path d="M232 196C244 206 258 206 268 198" opacity=".6"/>' +
      estrellas(11, 60, 300))
  },
  {
    id: "ciudad", nombre: "Ciudad neón", precio: 150,
    svg: envolver('<circle cx="1000" cy="70" r="30"/>' + ciudad() + estrellas(5, 30, 110))
  },
  {
    id: "bosque", nombre: "Bosque en niebla", precio: 150,
    svg: envolver('<circle cx="300" cy="80" r="38"/>' + pinos(2, 250, 1.3, 0.45) + pinos(9, 290, 1.7, 0.9) +
      '<path d="M0 200H420M600 215H1200M180 238H760" opacity=".25" stroke-dasharray="2 10"/>' + estrellas(8, 25, 120))
  },
  {
    id: "tormenta", nombre: "Tormenta", precio: 200,
    svg: envolver(
      lluvia(5, 120) +
      nube(180, 70, 330, .22) + nube(520, 50, 420, .28) + nube(900, 75, 380, .22) + nube(1120, 40, 300, .2) +
      nube(330, 110, 300, .14) + nube(740, 100, 340, .14) +
      rayo(520, 120, 6, 11, 1) + rayo(930, 135, 5, 23, .8) + rayo(190, 120, 4, 31, .55) +
      '<path d="M0 270C120 255 200 285 320 268C440 252 520 285 660 266C780 250 900 284 1040 266C1110 258 1160 268 1200 264" opacity=".5"/>' +
      '<path d="M0 290C140 278 260 296 400 286C560 276 700 298 860 286C980 278 1100 294 1200 286" opacity=".3"/>')
  },
  {
    id: "telarana", nombre: "Telaraña", precio: 200, foco: "Max",
    svg: envolver(
      telarana(900, 120, 250, 14, 7, 3) +
      telarana(110, 250, 150, 10, 5, 8) +
      '<path d="M900 120L1200 -20M900 120L640 0M900 120L1200 330" opacity=".4"/>' +
      '<path d="M420 0V90" opacity=".5"/><circle cx="420" cy="96" r="3.5" fill="currentColor" stroke="none"/>' +
      estrellas(14, 40, 300))
  },
  {
    id: "pulso", nombre: "Pulso", precio: 200,
    svg: envolver(
      '<path d="M0 150H220L250 150L275 70L305 235L330 150H520L545 150L568 95L595 205L620 150H820L845 150L866 55L898 250L925 150H1200"/>' +
      '<path d="M0 60H1200M0 150H1200M0 240H1200M100 0V300M300 0V300M500 0V300M700 0V300M900 0V300M1100 0V300" opacity=".12" stroke-width="1"/>')
  },
  {
    id: "circuito", nombre: "Circuito", precio: 200,
    svg: envolver(
      '<path d="M0 70H180L220 110H420L470 60H700"/><path d="M0 150H120L170 200H380L420 240H820"/><path d="M0 230H80L110 260H260"/>' +
      '<path d="M700 60H780L830 110H1010L1050 70H1200"/><path d="M820 240H900L940 200H1120L1160 240H1200"/><path d="M470 60V10M420 110V160L380 200" opacity=".6"/>' +
      '<circle cx="700" cy="60" r="7"/><circle cx="820" cy="240" r="7"/><circle cx="260" cy="260" r="6"/><circle cx="1200" cy="70" r="6"/><circle cx="470" cy="10" r="5"/>' +
      '<rect x="560" y="150" width="90" height="60" rx="8"/><path d="M575 150V138M600 150V138M625 150V138M575 210V222M600 210V222M625 210V222M560 170H548M560 190H548M650 170H662M650 190H662" opacity=".8"/>')
  },
  {
    id: "castillo", nombre: "Castillo nocturno", precio: 300,
    svg: envolver(
      '<circle cx="940" cy="85" r="42"/><path d="M958 62C940 70 934 92 944 110" opacity=".5"/>' +
      '<path d="M560 300V132L600 72L640 132V300"/><path d="M595 168V190H605V168A5 5 0 0 0 595 168Z"/>' +
      '<path d="M470 300V172L500 128L530 172V300"/><path d="M670 300V172L700 128L730 172V300"/>' +
      '<path d="M410 300V222H470M730 222H790V300"/>' +
      '<path d="M410 222V208H422V222M438 222V208H450V222M730 222V208H742V222M758 222V208H770V222"/>' +
      '<path d="M0 299H1200" opacity=".5"/><path d="M360 299L395 270L430 299M780 299L815 262L850 299" opacity=".35"/>' +
      murcielago(300, 90, 1.1) + murcielago(380, 50, 0.8) + murcielago(250, 140, 0.7) + murcielago(780, 60, 1) + murcielago(1060, 140, 0.8) +
      estrellas(21, 45, 150))
  },
  {
    id: "torre", nombre: "Torre arcana", precio: 300,
    svg: envolver(
      '<path d="M570 300L585 118H645L660 300"/><path d="M560 118L615 28L670 118Z"/><path d="M606 190V212H624V190A9 9 0 0 0 606 190Z"/>' +
      '<path d="M592 240H638M588 268H642" opacity=".6"/>' +
      '<path d="M300 80C280 88 276 118 296 130C270 128 256 100 270 80C280 64 300 66 306 76Z"/>' +
      '<path d="M840 70L846 88L864 90L850 100L855 118L840 108L825 118L830 100L816 90L834 88Z"/>' +
      '<path d="M0 299H1200" opacity=".4"/><path d="M820 299C850 270 900 270 930 299M280 299C310 275 350 275 380 299" opacity=".35"/>' +
      '<circle cx="615" cy="75" r="5"/><path d="M615 70V50M600 78L585 70M630 78L645 70" opacity=".5"/>' +
      estrellas(33, 60, 200))
  },
  {
    id: "aurora", nombre: "Aurora", precio: 500,
    svg: envolver(
      '<path d="M0 150C150 60 260 210 420 120C560 40 700 190 860 100C990 40 1100 150 1200 90" stroke-width="3"/>' +
      '<path d="M0 185C150 95 260 245 420 155C560 75 700 225 860 135C990 75 1100 185 1200 125" opacity=".75"/>' +
      '<path d="M0 220C150 130 260 280 420 190C560 110 700 260 860 170C990 110 1100 220 1200 160" opacity=".5"/>' +
      '<path d="M0 255C150 165 260 315 420 225C560 145 700 295 860 205C990 145 1100 255 1200 195" opacity=".3"/>' +
      '<path d="M0 285H1200" opacity=".2"/>' + estrellas(47, 70, 130))
  }
];

// Busca un banner por su id (devuelve undefined si no existe)
export function buscarBanner(id) {
  return BANNERS.find(function (b) { return b.id === id; });
}

export { BANNERS };