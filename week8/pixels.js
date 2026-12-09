// ========================================
// PIXEL ICONS
// Each icon is a little grid of letters. Each letter is a color,
// and "." means empty. Any element with data-icon="name" gets
// that icon drawn inside it as an SVG.
// ========================================

const COLORS = {
  K: "#111111", // outline
  W: "#ffffff", // white / shine
  R: "#e8323c", // red
  O: "#ff8a1f", // orange
  Y: "#ffd23f", // yellow
  G: "#8b93a7", // gray
  D: "#4a4f5e", // dark gray
  B: "#2f5bd3", // blue
  E: "#1fbf7a", // emerald
  F: "#4cc94c", // frog green
  V: "#2a7a2a", // dark green
  H: "#6b3b1f", // brown hair
  S: "#ffcf9e", // skin
  P: "#ff4fa3", // pink
  C: "#bff4ff", // bubble cyan
  Q: "#ffb3e6", // bubble pink
};

const ICONS = {
  heart: [
    "..KKK.KKK..",
    ".KRRRKRRRK.",
    "KRWRRRRRRRK",
    "KRWRRRRRRRK",
    "KRRRRRRRRRK",
    ".KRRRRRRRK.",
    "..KRRRRRK..",
    "...KRRRK...",
    "....KRK....",
    ".....K.....",
  ],
  coin: [
    "..KKKKKK..",
    ".KYYYYYYK.",
    "KYWYYOYYYK",
    "KYWYYOYYYK",
    "KYYYYOYYYK",
    "KYYYYOYYYK",
    "KYYYYOYYYK",
    "KYYYYYYYYK",
    ".KYYYYYYK.",
    "..KKKKKK..",
  ],
  skull: [
    "..KKKKKKK..",
    ".KWWWWWWWK.",
    "KWWWWWWWWWK",
    "KWKKWWWKKWK",
    "KWKKWWWKKWK",
    "KWWWWKWWWWK",
    ".KWWWWWWWK.",
    "..KWKWKWK..",
    "..KWWWWWK..",
    "...KKKKK...",
  ],
  bomb: [
    "........Y.Y",
    ".......KOY.",
    "......KK...",
    "....KKKK...",
    "..KDDDDDK..",
    ".KDGDDDDDK.",
    ".KGDDDDDDK.",
    ".KDDDDDDDK.",
    ".KDDDDDDDK.",
    "..KDDDDDK..",
    "...KKKKK...",
  ],
  star: [
    ".....K.....",
    "....KYK....",
    "....KYK....",
    "KKKKYYYKKKK",
    "KYYYYWYYYYK",
    ".KYYYYYYYK.",
    "..KYYYYYK..",
    "..KYYKYYK..",
    ".KYYK.KYYK.",
    ".KYK...KYK.",
    ".KK.....KK.",
  ],
  joystick: [
    "....KKK....",
    "...KRRWK...",
    "...KRRRK...",
    "....KKK....",
    ".....G.....",
    ".....G.....",
    "..KKKGKKK..",
    ".KBBBBBBRK.",
    "KBBBBBBBBBK",
    "KKKKKKKKKKK",
  ],
  boom: [
    "R....O....R",
    "..O.RRR.O..",
    "...RROORR..",
    ".ORROYYORRO",
    "..ROYWYOR..",
    "ORRYWWWYRRO",
    "..ROYWYOR..",
    ".ORROYYORRO",
    "...RROORR..",
    "..O.RRR.O..",
    "R....O....R",
  ],
  gem: [
    "....KKK....",
    "...KEEWK...",
    "..KEEWBBK..",
    ".KEEBBBRRK.",
    ".KEBBBBRRK.",
    ".KBBBBRRRK.",
    ".KBBBRRRRK.",
    "..KBRRRRK..",
    "...KRRRK...",
    "....KKK....",
  ],
  bubble: [
    "...KKKKK...",
    "..KCCCCCK..",
    ".KCWWCCCQK.",
    "KCCWCCCCCQK",
    "KCCCCCCCCQK",
    "KCCCCCCCQQK",
    "KCCCCCCQQQK",
    ".KCCCCQQQK.",
    "..KQQQQQK..",
    "...KKKKK...",
  ],
  kid: [
    "..KKKKK..",
    ".KHHHHHK.",
    ".KHSSSHK.",
    ".KSKSKSK.",
    ".KSSSSSK.",
    "..KKKKK..",
    ".KPPPPPK.",
    "KSKPPPKSK",
    "..KPPPK..",
    "..KBKBK..",
    "..KBKBK..",
    "..KK.KK..",
  ],
  frog: [
    ".KKK....KKK.",
    "KWKWK..KWKWK",
    "KWWWKKKKWWWK",
    "KFFFFFFFFFFK",
    "KFFFFFFFFFFK",
    "KFVFFFFFFVFK",
    ".KFVVVVVVFK.",
    "KFFKFFFFKFFK",
    "KFK.KKKK.KFK",
    ".K........K.",
  ],
  ship: [
    ".....K.....",
    "....KWK....",
    "....KWK....",
    "...KWBWK...",
    "...KWBWK...",
    "..KWWWWWK..",
    ".KGKWWWKGK.",
    "KGGKWWWKGGK",
    "KGKKWWWKKGK",
    "KK.KKKKK.KK",
    "....ROR....",
    ".....R.....",
  ],
  rock: [
    "...KKKKK...",
    "..KGGGGGKK.",
    ".KGGWGGDGGK",
    "KGGGGGGGDGK",
    "KGDGGGGGGGK",
    "KGDDGGGDGK.",
    ".KGGGGGGGGK",
    "..KKGGGGKK.",
    "....KKKK...",
  ],
};

function pixelSVG(rows) {
  const h = rows.length;
  const w = Math.max(...rows.map((r) => r.length));
  const size = Math.max(w, h);
  // center the art in a square
  const ox = (size - w) / 2;
  const oy = (size - h) / 2;
  let rects = "";
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (COLORS[ch]) {
        rects += `<rect x="${x + ox}" y="${y + oy}" width="1.02" height="1.02" fill="${COLORS[ch]}"/>`;
      }
    });
  });
  return `<svg viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">${rects}</svg>`;
}

document.querySelectorAll("[data-icon]").forEach((el) => {
  const rows = ICONS[el.dataset.icon];
  if (rows) {
    el.classList.add("pixel");
    el.innerHTML = pixelSVG(rows);
  }
});
