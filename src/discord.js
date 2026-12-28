// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Cliente mínimo do IPC local do Discord. Não acessa a internet.
const net = require('net');
const path = require('path');
const { EventEmitter } = require('events');

const OP = { HANDSHAKE: 0, FRAME: 1, CLOSE: 2, PING: 3, PONG: 4 };

function encode(op, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  const header = Buffer.alloc(8);
  header.writeUInt32LE(op, 0);
  header.writeUInt32LE(body.length, 4);
  return Buffer.concat([header, body]);
}

function decode(buffer) {
  const frames = [];
  while (buffer.length >= 8) {
    const length = buffer.readUInt32LE(4);
    if (buffer.length < 8 + length) break;
    frames.push({ op: buffer.readUInt32LE(0), data: JSON.parse(buffer.subarray(8, 8 + length).toString()) });
    buffer = buffer.subarray(8 + length);
  }
  return { frames, rest: buffer };
}

function pipePaths() {
  const ids = [...Array(10).keys()];
  if (process.platform === 'win32') return ids.map((i) => `\\\\?\\pipe\\discord-ipc-${i}`);
  const { XDG_RUNTIME_DIR, TMPDIR, TMP, TEMP } = process.env;
  const bases = [...new Set([XDG_RUNTIME_DIR, TMPDIR, TMP, TEMP, '/tmp'].filter(Boolean))];
  // No Linux, o Discord instalado por Flatpak ou Snap usa uma subpasta.
  const folders = process.platform === 'linux'
    ? ['', 'app/com.discordapp.Discord', '.flatpak/com.discordapp.Discord/xdg-run', 'snap.discord'] : [''];
  return bases.flatMap((base) => folders.flatMap((folder) => ids.map((i) => path.join(base, folder, `discord-ipc-${i}`))));
}

function open(file) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection(file, () => { clearTimeout(limit); resolve(socket); });
    // Sem resposta, desiste: a extensão tenta de novo depois.
    const limit = setTimeout(() => { socket.destroy(); reject(new Error('sem resposta')); }, 3000);
    socket.once('error', (error) => { clearTimeout(limit); reject(error); });
  });
}

class DiscordIPC extends EventEmitter {
  constructor(clientId) {
    super();
    this.clientId = clientId;
    this.socket = null;
    this.ready = false;
    this.nonce = 0;
  }

  async connect() {
    for (const file of pipePaths()) {
      try { this.socket = await open(file); break; } catch {}
    }
    if (!this.socket) throw new Error('Discord não está aberto');

    let buffer = Buffer.alloc(0);
    this.socket.on('data', (chunk) => {
      try {
        const { frames, rest } = decode(Buffer.concat([buffer, chunk]));
        buffer = rest;
        frames.forEach((frame) => this.receive(frame));
      } catch { this.close(); }
    });
    this.socket.on('error', () => {});
    this.socket.on('close', () => { this.ready = false; this.socket = null; this.emit('close'); });
    this.socket.write(encode(OP.HANDSHAKE, { v: 1, client_id: this.clientId }));
  }

  receive({ op, data }) {
    if (op === OP.PING) return this.socket.write(encode(OP.PONG, data));
    if (op === OP.CLOSE) { this.emit('failure', data.message); return this.close(); }
    if (data.evt === 'READY') { this.ready = true; this.emit('ready'); }
    else if (data.evt === 'ERROR') this.emit('failure', data.data?.message);
  }

  setActivity(activity) {
    if (!this.ready) return false;
    this.socket.write(encode(OP.FRAME, {
      cmd: 'SET_ACTIVITY',
      args: { pid: process.pid, activity },
      nonce: String(++this.nonce),
    }));
    return true;
  }

  close() { this.socket?.destroy(); }
}

module.exports = { DiscordIPC, encode, decode, OP };
