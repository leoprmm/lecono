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

const BANNERS = [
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
      '<path d="M120 120C90 120 80 90 105 78C108 52 148 44 165 66C185 48 225 58 225 88C255 90 258 122 230 122Z"/>' +
      '<path d="M520 100C480 100 470 66 500 54C505 24 552 14 572 40C598 20 645 34 645 68C680 70 684 102 652 102Z"/>' +
      '<path d="M900 130C860 130 850 96 880 84C885 54 932 44 952 70C978 50 1025 64 1025 98C1060 100 1064 132 1032 132Z"/>' +
      '<path d="M560 108L530 170H560L535 235"/><path d="M930 140L905 195H930L912 250" opacity=".8"/><path d="M160 128L142 175H160L148 215" opacity=".6"/>' +
      '<path d="M60 262H1140" opacity=".3" stroke-dasharray="1 14"/>')
  },
  {
    id: "telarana", nombre: "Telaraña", precio: 200,
    svg: envolver(
      '<path d="M1200 0L760 300M1200 0L900 300M1200 0L1060 300M1200 0L640 190M1200 0L600 95M1200 0L690 20M1200 0L1180 300"/>' +
      '<path d="M1200 120Q1110 125 1110 205" opacity=".9"/><path d="M1200 220Q1050 205 1020 285" opacity=".8"/>' +
      '<path d="M1200 60Q1160 70 1155 110" opacity=".9"/><path d="M1200 330Q950 250 860 300" opacity="0"/>' +
      '<path d="M1200 170Q1010 150 940 250" opacity=".7"/><path d="M1200 270Q980 230 860 300" opacity=".55"/>' +
      '<circle cx="1110" cy="205" r="3" fill="currentColor"/><circle cx="1020" cy="285" r="3" fill="currentColor"/><circle cx="940" cy="250" r="3" fill="currentColor"/>' +
      estrellas(14, 28, 300))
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