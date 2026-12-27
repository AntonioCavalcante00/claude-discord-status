// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Desenha o mascote (personagem original) em pixel art e gera os GIFs.
const fs = require('fs');
const path = require('path');

const SIZE = 32;
const SCALE = 16; // 512x512
const PALETTE = ['#1e1f2b', '#e8825a', '#b85c3c', '#ffffff', '#1a1a1a', '#6b6f85', '#c9ccd8', '#5ee08a'];
const [BG, BODY, SHADE, WHITE, DARK, GREY, LIGHT, GREEN] = PALETTE.keys();

function canvas() {
  const px = new Uint8Array(SIZE * SIZE).fill(BG);
  const rect = (x, y, w, h, c) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px[j * SIZE + i] = c;
  };
  return { px, rect };
}

// Bichinho redondo com uma antena.
function mascot(rect, { dy = 0, eyes = 'open', look = 0 } = {}) {
  rect(15, 3 + dy, 2, 3, SHADE);
  rect(14, 2 + dy, 4, 2, BODY);
  rect(10, 6 + dy, 12, 1, BODY);
  rect(8, 7 + dy, 16, 2, BODY);
  rect(7, 9 + dy, 18, 10, BODY);
  rect(8, 19 + dy, 16, 2, SHADE);
  for (const x of [11, 18]) {
    if (eyes === 'closed') rect(x, 13 + dy, 3, 1, DARK);
    else {
      rect(x, 11 + dy, 3, 4, WHITE);
      rect(x + 1 + look, 12 + dy, 1, 2, DARK);
    }
  }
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

function gif(frames, delay) {
  const side = SIZE * SCALE;
  const bytes = [...Buffer.from('GIF89a'), ...u16(side), ...u16(side), 0xf2, 0, 0];
  for (const hex of PALETTE) bytes.push(...Buffer.from(hex.slice(1), 'hex'));
  bytes.push(0x21, 0xff, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0); // repete para sempre
  for (const draw of frames) {
    const art = canvas();
    draw(art);
    const big = new Uint8Array(side * side);
    for (let y = 0; y < side; y++) {
      for (let x = 0; x < side; x++) big[y * side + x] = art.px[((y / SCALE) | 0) * SIZE + ((x / SCALE) | 0)];
    }
    bytes.push(0x21, 0xf9, 4, 4, ...u16(delay), 0, 0);
    bytes.push(0x2c, 0, 0, 0, 0, ...u16(side), ...u16(side), 0, 3);
    const data = lzw(big, 3);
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
fs.mkdirSync(out, { recursive: true });
for (const [name, scene] of Object.entries(SCENES)) {
  fs.writeFileSync(path.join(out, `${name}.gif`), gif(scene.frames, scene.delay));
}
console.log('GIFs gerados em media/');
