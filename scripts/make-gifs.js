// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Desenha o mascote (personagem original) em pixel art e gera os GIFs.
const fs = require('fs');
const path = require('path');

const SIZE = 32;
const SCALE = 16; // 512x512
const PALETTE = ['#1e1f2b', '#e8825a', '#b85c3c', '#ffffff', '#1a1a1a', '#6b6f85', '#c9ccd8', '#5ee08a'];
const [BG, BODY, SHADE, WHITE, DARK, GREY, LIGHT, GREEN] = PALETTE.keys();
// Cores extras, usadas só nos GIFs de datas comemorativas (16 cores em vez de 8).
const EXTRA = ['#e23b3b', '#ffd34d', '#8b5cf6', '#ff7eb6', '#4da3ff', '#ff9a2e', '#d9a441', '#000000'];
const PARTY_PALETTE = [...PALETTE, ...EXTRA];
const [RED, GOLD, PURPLE, PINK, BLUE, ORANGE, STRAW, OWN] = [8, 9, 10, 11, 12, 13, 14, 15]; // OWN: cor própria do tema
let season = null; // null ou o nome de um tema

function canvas() {
  const px = new Uint8Array(SIZE * SIZE).fill(BG);
  const rect = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px[j * SIZE + i] = c;
  };
  return { px, rect };
}

const burst = (dot, cx, cy, r, color, last = GOLD) => {
  if (r === 0) return dot(cx, cy, WHITE);
  for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
    const reach = x && y ? Math.max(1, r - 1) : r;
    dot(cx + x * reach, cy + y * reach, r === 3 ? last : color);
  }
};
// Figura pequena feita de texto: # pinta.
const stamp = (dot, x, y, rows, color) => rows.forEach((row, j) => {
  [...row].forEach((c, i) => { if (c === '#') dot(x + i, y + j, color); });
});
// Pontos que caem dos dois lados do mascote.
const falling = (dot, f, colors) => {
  for (const [k, x] of [1, 5, 9, 23, 27, 30].entries()) {
    for (const y of [0, 16]) dot(x + (f % 2), (y + k * 5 + f * 4) % SIZE, colors[(k + y / 16) % colors.length]);
  }
};

// Cada tema: hat (cabeça), small (5 pixels de largura), backdrop (só onde o fundo
// está vazio), face (atrás dos olhos) e front (na frente dos olhos).
const THEMES = {
  christmas: {
    hat(rect, dy) {
      rect(15, dy, 9, 1, RED); rect(12, 1 + dy, 13, 2, RED); rect(10, 3 + dy, 12, 2, RED);
      rect(9, 5 + dy, 14, 2, WHITE); rect(24, 3 + dy, 3, 3, WHITE);
    },
    small: [WHITE, RED, RED, WHITE],
    backdrop: (dot, f) => falling(dot, f, [WHITE, LIGHT]),
  },
  newyear: {
    hat(rect, dy) {
      rect(15, dy, 2, 1, WHITE); rect(13, 1 + dy, 6, 2, RED); rect(12, 3 + dy, 8, 2, GOLD); rect(11, 5 + dy, 10, 2, RED);
    },
    small: [WHITE, RED, GOLD, RED],
    backdrop(dot, f) {
      for (const [x, y, late, color] of [[4, 5, 0, GOLD], [28, 16, 2, RED], [3, 21, 1, GREEN]]) burst(dot, x, y, (f + late) % 4, color);
    },
  },
  carnival: { // penas e máscara
    hat(rect, dy) {
      for (const [x, y, c] of [[8, 3, GREEN], [11, 1, PINK], [14, 0, GOLD], [18, 1, BLUE], [21, 3, PURPLE]]) {
        rect(x, y + dy, 3, 7 - y, c); rect(x + 1, y + 1 + dy, 1, 5 - y, WHITE);
      }
      rect(8, 6 + dy, 16, 2, GOLD); rect(15, 6 + dy, 2, 2, RED);
    },
    small: [PINK, GOLD, GREEN, GOLD],
    face(rect, dy) { rect(9, 10 + dy, 14, 6, PURPLE); rect(8, 10 + dy, 1, 3, GOLD); rect(23, 10 + dy, 1, 3, GOLD); rect(15, 15 + dy, 2, 1, BODY); },
    backdrop: (dot, f) => falling(dot, f, [PINK, GOLD, GREEN, BLUE, PURPLE]),
  },
  easter: { // orelhas de coelho e ovos pintados
    hat(rect, dy) {
      for (const x of [9, 18]) { rect(x + 1, dy, 3, 1, WHITE); rect(x, 1 + dy, 5, 7, WHITE); rect(x + 1, 2 + dy, 3, 5, PINK); }
    },
    small: [null, WHITE, PINK, WHITE],
    ears: true,
    front(rect, dy) { rect(15, 16 + dy, 2, 1, PINK); },
    backdrop(dot, f) {
      for (const [x, a, b] of [[1, PINK, GOLD], [27, BLUE, WHITE]]) {
        const rows = [[1, 2], [0, 4], [0, 4], [0, 4], [1, 2]];
        rows.forEach(([o, w], y) => { for (let k = o; k < o + w; k++) dot(x + k, 26 + y - (f % 2), y === 2 ? b : a); });
      }
      for (const [k, [x, y]] of [[3, 6], [28, 9], [2, 17], [29, 19]].entries()) dot(x, y, (k + f) % 2 ? GOLD : PINK);
    },
  },
  junina: { // chapéu de palha e bandeirinhas
    hat(rect, dy) {
      rect(11, dy, 10, 1, STRAW); rect(10, 1 + dy, 12, 3, STRAW); rect(10, 4 + dy, 12, 1, RED); rect(6, 5 + dy, 20, 2, STRAW);
      for (const x of [7, 11, 15, 19, 23]) rect(x, 7 + dy, 2, 1, STRAW);
    },
    small: [null, STRAW, RED, STRAW],
    backdrop(dot, f) {
      for (let x = 0; x < SIZE; x++) dot(x, 0, LIGHT);
      for (const [k, x] of [0, 5, 24, 28].entries()) {
        const c = [RED, GOLD, BLUE, GREEN][k];
        const s = f % 2;
        for (let i = 0; i < 4; i++) { dot(x + i, 1, c); dot(x + i, 2, c); if (i !== 1 + s) dot(x + i, 3, c); }
      }
      for (const [k, [x, y]] of [[3, 12], [28, 11], [2, 20], [29, 19]].entries()) dot(x, y - f, (k + f) % 2 ? ORANGE : GOLD); // faíscas
    },
  },
  programmer: { // óculos e código caindo
    front(rect, dy) {
      for (const x of [10, 17]) { rect(x, 10 + dy, 5, 1, DARK); rect(x, 15 + dy, 5, 1, DARK); rect(x, 10 + dy, 1, 6, DARK); rect(x + 4, 10 + dy, 1, 6, DARK); }
      rect(15, 12 + dy, 2, 1, DARK); rect(7, 12 + dy, 3, 1, DARK); rect(22, 12 + dy, 3, 1, DARK);
    },
    backdrop(dot, f) {
      for (const [k, x] of [0, 2, 5, 26, 29, 31].entries()) {
        const head = (k * 11 + f * 8) % SIZE;
        for (let i = 0; i < 7; i++) if (i !== 2) dot(x, (head - i + SIZE) % SIZE, i === 0 ? WHITE : GREEN);
      }
    },
  },
  halloween: { // chapéu de bruxa e morcegos
    hat(rect, dy) {
      rect(17, dy, 4, 1, PURPLE); rect(14, 1 + dy, 5, 1, PURPLE); rect(13, 2 + dy, 6, 1, PURPLE); rect(12, 3 + dy, 8, 1, PURPLE);
      rect(11, 4 + dy, 10, 1, ORANGE); rect(15, 4 + dy, 2, 1, GOLD); rect(6, 5 + dy, 20, 2, PURPLE);
    },
    small: [PURPLE, PURPLE, ORANGE, PURPLE],
    backdrop(dot, f) {
      for (const [k, [x, y]] of [[0, 8], [25, 17], [0, 20]].entries()) {
        const bat = (f + k) % 2 ? ['#.....#', '##.#.##', '.#####.', '...#...'] : ['.......', '..###..', '#######', '#.#.#.#'];
        stamp(dot, x, y, bat, PURPLE);
      }
      for (const [k, [x, y]] of [[3, 2], [29, 11], [2, 15], [29, 24]].entries()) dot(x, y, (k + f) % 2 ? ORANGE : GREY);
    },
  },
  muertos: { // coroa de flores, rosto pintado e pétalas
    hat(rect, dy) {
      for (const [x, y, c] of [[7, 5, PINK], [11, 3, ORANGE], [15, 2, RED], [19, 3, ORANGE], [22, 5, PINK]]) {
        rect(x + 1, y + dy, 2, 4, c); rect(x, y + 1 + dy, 4, 2, c); rect(x + 1, y + 1 + dy, 2, 2, GOLD);
      }
    },
    small: [null, ORANGE, PINK, ORANGE],
    face(rect, dy) {
      rect(8, 9 + dy, 16, 10, WHITE); rect(8, 9 + dy, 1, 1, BODY); rect(23, 9 + dy, 1, 1, BODY);
      for (const x of [10, 17]) { rect(x, 10 + dy, 5, 6, PURPLE); rect(x + 1, 10 + dy, 3, 6, PINK); }
      rect(15, 15 + dy, 2, 1, DARK); rect(11, 17 + dy, 10, 1, DARK);
      for (const x of [12, 14, 16, 18]) rect(x + 1, 17 + dy, 1, 1, WHITE);
    },
    backdrop: (dot, f) => falling(dot, f, [ORANGE, GOLD]),
  },
  stpatrick: { // cartola verde e trevos
    color: '#2f9e44',
    hat(rect, dy) {
      rect(10, dy, 12, 3, OWN); rect(10, 3 + dy, 12, 2, DARK); rect(14, 3 + dy, 4, 2, GOLD); rect(15, 3 + dy, 2, 1, DARK);
      rect(6, 5 + dy, 20, 2, OWN);
    },
    small: [null, OWN, GOLD, OWN],
    backdrop(dot, f) {
      for (const [k, [x, y]] of [[0, 3], [27, 8], [0, 17], [27, 22]].entries()) {
        stamp(dot, x, y + ((f + k) % 2), ['##.##', '#####', '.###.', '#####', '##.##', '..##.'], k % 2 ? OWN : GREEN);
      }
    },
  },
  bastille: { // boina e fogos nas cores da França
    hat(rect, dy) {
      rect(15, 1 + dy, 2, 1, BLUE); rect(10, 2 + dy, 14, 1, BLUE); rect(7, 3 + dy, 19, 3, BLUE); rect(9, 6 + dy, 14, 1, DARK);
      rect(20, 2 + dy, 4, 4, RED); rect(21, 3 + dy, 2, 2, WHITE);
    },
    small: [null, BLUE, WHITE, RED],
    backdrop(dot, f) {
      for (const [x, y, late, color] of [[4, 9, 0, BLUE], [28, 15, 2, WHITE], [3, 22, 1, RED], [29, 26, 3, BLUE]]) {
        burst(dot, x, y, (f + late) % 4, color, color);
      }
    },
  },
  oktoberfest: { // chapéu tirolês, losangos da Baviera e canecas
    color: '#2f9e44',
    hat(rect, dy) {
      rect(12, dy, 8, 1, OWN); rect(10, 1 + dy, 12, 3, OWN); rect(10, 4 + dy, 12, 1, GOLD); rect(7, 5 + dy, 18, 2, OWN);
      rect(22, 1 + dy, 2, 4, WHITE); rect(23, dy, 2, 3, WHITE); rect(22, 4 + dy, 1, 1, RED);
    },
    small: [WHITE, OWN, GOLD, OWN],
    backdrop(dot, f) {
      for (let x = 0; x < SIZE; x++) for (let y = 0; y < 3; y++) dot(x, y, ((x + f) >> 1) % 2 === (y >> 1) ? BLUE : WHITE);
      for (const [k, x] of [0, 27].entries()) { // caneca com espuma
        const y = 24 - ((f + k) % 2);
        stamp(dot, x, y, ['.##..', '####.'], WHITE);
        stamp(dot, x, y + 2, ['####.', '#####', '###.#', '#####', '####.'], GOLD);
      }
    },
  },
};

const hat = (rect, dy) => THEMES[season]?.hat?.(rect, dy);

function smallHat(rect, x, y) {
  const theme = THEMES[season];
  if (!theme?.small) return;
  if (theme.ears) { for (const e of [0, 3]) { rect(x + e, y, 2, 4, WHITE); rect(x + e, y + 1, 1, 2, PINK); } return; }
  const [a, b, c, d] = theme.small;
  if (a !== null) rect(x + 2, y, 1, 1, a);
  rect(x + 1, y + 1, 3, 1, b); rect(x, y + 2, 5, 1, c); rect(x, y + 3, 5, 1, d);
}

function backdrop({ px }, f) {
  const dot = (x, y, c) => { if (x >= 0 && x < SIZE && y >= 0 && y < SIZE && px[y * SIZE + x] === BG) px[y * SIZE + x] = c; };
  THEMES[season]?.backdrop(dot, f);
}

// Bichinho redondo com uma antena.
function mascot(rect, { dy = 0, eyes = 'open', look = 0, bare = false } = {}) {
  rect(15, 3 + dy, 2, 3, SHADE);
  rect(14, 2 + dy, 4, 2, BODY);
  rect(10, 6 + dy, 12, 1, BODY);
  rect(8, 7 + dy, 16, 2, BODY);
  rect(7, 9 + dy, 18, 10, BODY);
  rect(8, 19 + dy, 16, 2, SHADE);
  THEMES[season]?.face?.(rect, dy);
  for (const x of [11, 18]) {
    if (eyes === 'closed') rect(x, 13 + dy, 3, 1, DARK);
    else {
      rect(x, 11 + dy, 3, 4, WHITE);
      rect(x + 1 + look, 12 + dy, 1, 2, DARK);
      if (eyes === 'half') rect(x, 11 + dy, 3, 2, SHADE); // pálpebra caída
    }
  }
  THEMES[season]?.front?.(rect, dy);
  if (!bare) hat(rect, dy);
}

const SCENES = {
  typing: { delay: 18, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { dy: f % 2 });
    rect(6, 22, 20, 7, GREY);
    for (let row = 0; row < 2; row++) for (let k = 0; k < 6; k++) rect(8 + k * 3, 23 + row * 3, 2, 2, LIGHT);
    rect(9 + ((f * 2) % 5), 21 + (f % 2), 3, 2, BODY);
    rect(20 - ((f * 3) % 5), 22 - (f % 2), 3, 2, BODY);
  }) },
  thinking: { delay: 45, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { dy: 2, look: f < 2 ? 1 : 0 });
    // Balão de pensamento com uma lâmpada de ideia no último quadro.
    rect(22, 8, 2, 2, LIGHT);
    if (f > 0) rect(24, 5, 3, 2, LIGHT);
    if (f > 1) { rect(23, 0, 8, 5, WHITE); rect(22, 1, 10, 3, WHITE); }
    if (f === 2) for (const x of [24, 26, 28]) rect(x, 2, 1, 1, DARK);
    if (f === 3) { rect(26, 1, 2, 2, BODY); rect(26, 3, 2, 1, GREY); }
    rect(12, 25, 8, 1, SHADE);
  }) },
  reading: { delay: 35, frames: [-1, 0, 1, 0].map((look, f) => ({ rect }) => {
    mascot(rect, { look });
    const x = 6 + [0, 7, 14, 7][f];
    rect(x + 1, 21, 4, 1, LIGHT); rect(x, 22, 1, 4, LIGHT); rect(x + 5, 22, 1, 4, LIGHT);
    rect(x + 1, 26, 4, 1, LIGHT); rect(x + 5, 27, 2, 3, GREY);
  }) },
  terminal: { delay: 40, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { eyes: f === 3 ? 'closed' : 'open' });
    rect(5, 21, 22, 9, DARK);
    rect(7, 23, 1, 1, GREEN); rect(8, 24, 1, 1, GREEN); rect(7, 25, 1, 1, GREEN);
    rect(10, 25, 2 + f * 3, 1, GREEN);
    if (f % 2) rect(7, 27, 2, 1, GREEN);
  }) },
  waiting: { delay: 50, frames: [0, 0, 0, 1].map((blink, f) => ({ rect }) => {
    mascot(rect, { dy: f === 1 ? 1 : 0, eyes: blink ? 'closed' : 'open' });
    for (let k = 0; k <= Math.min(f, 2); k++) rect(11 + k * 4, 25, 2, 2, LIGHT);
  }) },
  web: { delay: 30, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { look: [-1, 0, 1, 0][f] });
    // Globo girando: a terra anda para a direita dentro do círculo.
    const rows = [[14, 4], [12, 8], [11, 10], [11, 10], [11, 10], [11, 10], [12, 8], [14, 4]];
    const land = ['..##....', '.####..#', '.###..##', '..##.###', '..#...##', '..##...#', '...#....', '..##....'];
    rows.forEach(([x, w], y) => {
      for (let i = x; i < x + w; i++) rect(i, 22 + y, 1, 1, land[y][(i - f * 2 + 16) % 8] === '#' ? GREEN : LIGHT);
    });
    rect(22, 23, 4, 1, WHITE); rect(21, 24, 1, 3, WHITE); rect(26, 24, 1, 3, WHITE);
    rect(22, 27, 4, 1, WHITE); rect(26, 28, 2, 2, GREY);
  }) },
  testing: { delay: 35, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { eyes: f === 3 ? 'closed' : 'open' });
    for (const [k, x] of [8, 14, 20].entries()) {
      rect(x - 1, 21, 6, 1, LIGHT);
      rect(x, 22, 4, 8, LIGHT); rect(x + 1, 22, 2, 7, DARK);
      const level = Math.min(6, 2 + ((f + k) % 4) * 2);
      rect(x + 1, 29 - level, 2, level, k === 1 ? BODY : GREEN);
    }
  }) },
  git: { delay: 35, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { dy: f === 3 ? 1 : 0, eyes: f === 3 ? 'closed' : 'open' });
    if (f < 3) { rect(13, 21 + f * 2, 6, 6, WHITE); rect(14, 22 + f * 2, 4, 1, GREY); rect(14, 24 + f * 2, 3, 1, GREY); }
    rect(8, 26, 16, 5, GREY); rect(8, 26, 16, 1, LIGHT);
    if (f === 3) {
      rect(7, 24, 18, 2, LIGHT);
      rect(13, 28, 1, 1, GREEN); rect(14, 29, 1, 1, GREEN); rect(15, 28, 1, 1, GREEN); rect(16, 27, 2, 1, GREEN);
    }
  }) },
  team: { delay: 30, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    for (const [k, x] of [2, 17].entries()) {
      const y = 7 + ((f + k) % 2);
      const color = k ? GREEN : BODY;
      rect(x + 5, y, 3, 1, color); rect(x + 6, y + 1, 1, 2, k ? GREY : SHADE);
      rect(x + 2, y + 3, 9, 1, color); rect(x, y + 4, 13, 9, color); rect(x + 1, y + 13, 11, 1, k ? GREY : SHADE);
      for (const e of [3, 8]) { rect(x + e, y + 6, 2, 3, WHITE); rect(x + e + (k ? 0 : 1), y + 7, 1, 2, DARK); }
      smallHat(rect, x + 4, y - 1);
    }
    // Uma mensagem passa de um para o outro.
    rect(4, 25, 9, 4, GREY); rect(19, 25, 9, 4, GREY);
    rect(5, 26, 7, 2, DARK); rect(20, 26, 7, 2, DARK);
    rect(13 + [0, 2, 4, 2][f], 23, 2, 2, WHITE);
  }) },
  permission: { delay: 30, frames: [0, 1, 0, 1].map((up) => ({ rect }) => {
    mascot(rect, {});
    rect(25, 12, 2, 3, SHADE); rect(26, 7 - up, 2, 7 + up, BODY);
    rect(25, 3 - up, 5, 4, BODY); rect(25, 2 - up, 1, 1, BODY); rect(27, 2 - up, 1, 1, BODY); rect(29, 2 - up, 1, 1, BODY);
    rect(15, 23, 2, 4, up ? WHITE : LIGHT); rect(15, 28, 2, 2, up ? WHITE : LIGHT);
  }) },
  mcp: { delay: 35, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    const x = [3, 7, 12, 12][f];
    const on = f > 1;
    mascot(rect, { look: on ? 0 : 1, eyes: f === 3 ? 'closed' : 'open' });
    // Tomada à direita e plugue chegando pela esquerda; ao encaixar, acende.
    rect(20, 21, 9, 10, GREY); rect(21, 22, 7, 8, LIGHT);
    rect(21, 24, 2, 1, DARK); rect(21, 27, 2, 1, DARK);
    rect(25, 25, 2, 2, on ? GREEN : DARK);
    rect(x + 5, 24, 4, 1, WHITE); rect(x + 5, 27, 4, 1, WHITE);
    rect(0, 25, x, 2, SHADE); rect(x, 23, 5, 6, BODY); rect(x + 5, 23, 1, 6, SHADE);
    if (f === 2) for (const [sx, sy] of [[18, 21], [19, 30], [30, 22], [30, 29], [16, 30]]) rect(sx, sy, 1, 1, WHITE);
    if (f === 3) for (const [sx, sy] of [[17, 21], [30, 20], [31, 25], [30, 31]]) rect(sx, sy, 1, 1, GREEN);
  }) },
  sleeping: { delay: 60, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    const breath = f === 1 || f === 2 ? 1 : 0;
    const z = (x, y, n, c) => { // letra Z de n x n
      rect(x, y, n, 1, c); rect(x, y + n - 1, n, 1, c);
      for (let k = 1; k < n - 1; k++) rect(x + n - 1 - k, y + k, 1, 1, c);
    };
    // Lua na janela.
    rect(3, 2, 3, 1, LIGHT); rect(2, 3, 2, 3, LIGHT); rect(3, 6, 3, 1, LIGHT);
    // Cama, colchão e travesseiro.
    rect(1, 13, 2, 17, GREY); rect(29, 20, 2, 10, GREY); rect(3, 25, 26, 3, GREY); rect(3, 23, 26, 2, LIGHT);
    rect(3, 14, 5, 9, WHITE);
    // Mascote deitado, com a antena para o travesseiro.
    rect(4, 17, 2, 2, SHADE); rect(3, 16, 1, 4, BODY);
    rect(6, 14, 1, 8, BODY); rect(7, 13, 11, 10, BODY);
    rect(11, 15, 1, 2, DARK); rect(11, 19, 1, 2, DARK);
    // Cobertor que sobe e desce com a respiração.
    rect(15, 13 - breath, 14, 10 + breath, GREEN); rect(15, 13 - breath, 2, 10 + breath, WHITE);
    smallHat(rect, 27, 16); // pendurado no pé da cama
    if (f > 0) z(12, 8, 4, LIGHT);
    if (f > 1) z(17, 4, 4, LIGHT);
    if (f > 2) z(23, 0, 5, WHITE);
  }) },
  coffee: { delay: 45, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    const sip = f === 2;
    mascot(rect, { eyes: sip ? 'closed' : 'open' });
    // Caneca que sobe para o gole, com vapor.
    const y = sip ? 16 : 23;
    rect(11, y, 9, 7, WHITE); rect(12, y, 7, 1, DARK); rect(20, y + 1, 2, 1, WHITE);
    rect(21, y + 2, 1, 2, WHITE); rect(20, y + 4, 2, 1, WHITE); rect(14, y + 3, 3, 2, BODY);
    rect(9, y + 2, 3, 3, BODY); rect(9, y + 4, 3, 1, SHADE);
    if (!sip) for (const [k, x] of [24, 27].entries()) {
      const shift = (f + k) % 2;
      rect(x + shift, 20, 1, 2, LIGHT); rect(x + 1 - shift, 22, 1, 2, LIGHT); rect(x + shift, 24, 1, 2, LIGHT);
    }
  }) },
  tired: { delay: 50, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    mascot(rect, { dy: f === 1 || f === 2 ? 2 : 1, eyes: f === 2 ? 'closed' : 'half' });
    rect(26, 7 + f * 2, 1, 1, LIGHT); rect(25, 8 + f * 2, 3, 2, LIGHT); // gota de suor
    // Bateria quase no fim, piscando.
    rect(9, 24, 13, 7, LIGHT); rect(22, 26, 2, 3, LIGHT); rect(10, 25, 11, 5, DARK);
    if (f % 2 === 0) rect(11, 26, 2, 3, BODY);
  }) },
  sleepy: { delay: 55, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    const dy = [3, 4, 6, 3][f];
    // Lua e estrelas.
    rect(3, 2, 3, 1, LIGHT); rect(2, 3, 2, 3, LIGHT); rect(3, 6, 3, 1, LIGHT);
    rect(28, 14, 1, 1, f % 2 ? WHITE : GREY); rect(2, 13, 1, 1, f % 2 ? GREY : WHITE);
    mascot(rect, { dy, eyes: f === 2 ? 'closed' : 'half', bare: true });
    const cap = season === 'christmas' ? RED : GREEN;
    // Touca de dormir.
    rect(9, 5 + dy, 14, 2, WHITE); rect(10, 3 + dy, 12, 2, cap); rect(12, 1 + dy, 10, 2, cap);
    rect(15, dy - 1, 9, 2, cap); rect(22, 1 + dy, 3, 2, cap); rect(24, 3 + dy, 3, 3, WHITE);
    rect(9, 29, 14, 1, SHADE);
  }) },
  done: { delay: 25, frames: [0, 1, 2, 3].map((f) => ({ rect }) => {
    const dy = [3, 1, 0, 1][f];
    for (const [k, [x, c]] of [[2, GREEN], [6, WHITE], [27, LIGHT], [30, GREEN], [4, BODY], [28, BODY]].entries()) {
      rect(x, (k * 7 + f * 4) % 20, 1, 2, c);
    }
    rect(4, 8 + dy, 2, 6, BODY); rect(26, 8 + dy, 2, 6, BODY); rect(5, 13 + dy, 2, 2, SHADE); rect(25, 13 + dy, 2, 2, SHADE);
    mascot(rect, { dy, eyes: f === 0 ? 'closed' : 'open' });
    for (const [x, y] of [[11, 27], [12, 28], [13, 29], [14, 28], [15, 27], [16, 26], [17, 25]]) rect(x, y, 2, 2, GREEN);
  }) },
};

function lzw(pixels, minSize) {
  const clear = 1 << minSize;
  const out = [];
  let bits = 0, acc = 0, size, next, table;
  const reset = () => { table = new Map(); size = minSize + 1; next = clear + 2; };
  const emit = (code) => {
    acc |= code << bits;
    bits += size;
    while (bits >= 8) { out.push(acc & 255); acc >>>= 8; bits -= 8; }
  };
  reset();
  emit(clear);
  let prefix = pixels[0];
  for (let i = 1; i < pixels.length; i++) {
    const key = prefix * 256 + pixels[i];
    if (table.has(key)) { prefix = table.get(key); continue; }
    emit(prefix);
    if (next === 4096) { emit(clear); reset(); }
    else {
      table.set(key, next);
      if (next === 1 << size) size++;
      next++;
    }
    prefix = pixels[i];
  }
  emit(prefix);
  emit(clear + 1);
  if (bits) out.push(acc & 255);
  return out;
}

const u16 = (n) => [n & 255, n >> 8];

function paint(draw, f, theme) {
  season = theme;
  const art = canvas();
  draw(art);
  backdrop(art, f);
  return art;
}

function gif(frames, delay, theme = null) {
  const bits = theme ? 4 : 3;
  const colors = theme ? [...PARTY_PALETTE.slice(0, OWN), THEMES[theme].color || PARTY_PALETTE[OWN]] : PALETTE;
  const side = SIZE * SCALE;
  const bytes = [...Buffer.from('GIF89a'), ...u16(side), ...u16(side), 0xef + bits, 0, 0];
  for (const hex of colors) bytes.push(...Buffer.from(hex.slice(1), 'hex'));
  bytes.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0); // repete para sempre
  for (const [f, draw] of frames.entries()) {
    const art = paint(draw, f, theme);
    const big = new Uint8Array(side * side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) big[y * side + x] = art.px[((y / SCALE) | 0) * SIZE + ((x / SCALE) | 0)];
    }
    bytes.push(0x21, 0xf9, 4, 4, ...u16(delay), 0, 0);
    bytes.push(0x2c, 0, 0, 0, 0, ...u16(side), ...u16(side), 0, bits);
    const data = lzw(big, bits);
    for (let i = 0; i < data.length; i += 255) {
      const block = data.slice(i, i + 255);
      bytes.push(block.length, ...block);
    }
    bytes.push(0);
  }
  bytes.push(0x3b);
  return Buffer.from(bytes);
}

const out = path.join(__dirname, '..', 'media');
for (const theme of Object.keys(THEMES)) fs.mkdirSync(path.join(out, theme), { recursive: true });
for (const [name, scene] of Object.entries(SCENES)) {
  fs.writeFileSync(path.join(out, `${name}.gif`), gif(scene.frames, scene.delay));
  for (const theme of Object.keys(THEMES)) {
    fs.writeFileSync(path.join(out, theme, `${name}.gif`), gif(scene.frames, scene.delay, theme));
  }
}
console.log('GIFs gerados em media/');
