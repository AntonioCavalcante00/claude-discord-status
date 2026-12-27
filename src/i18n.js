// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Textos da extensão em português e inglês. As descrições das configurações
// e dos comandos ficam em package.nls.json e package.nls.pt-br.json.
const TEXTS = {
  pt: {
    off: 'desligado', notConnected: 'não conectado', searching: 'procurando o Discord',
    active: 'no Discord', idle: 'ocioso', on: 'ligado',
    askTitle: 'Conectar ao Claude Code?',
    askDetail: 'A extensão vai adicionar hooks em ~/.claude/settings.json (com cópia de segurança). ' +
      'Ela anota neste computador só o estado, o nome do arquivo, o nome da pasta do projeto e horários. ' +
      'Nunca código, comandos ou conversas. Os nomes só aparecem no Discord se você ativar.',
    askButton: 'Conectar',
    connected: 'Conectado. Abra uma sessão nova do Claude Code.',
    connectFailed: 'Não foi possível conectar',
    removed: 'Hooks e dados locais removidos.',
    removeFailed: 'Não foi possível remover',
    menuConnect: 'Conectar ao Claude Code', menuStatus: 'Status no Discord',
    menuFile: 'Mostrar nome do arquivo', menuProject: 'Mostrar nome do projeto',
    menuRemove: 'Remover hooks e apagar dados',
    project: 'Projeto',
    // [com nome do arquivo, sem nome do arquivo]
    verbs: {
      writing: ['Claude está editando', 'Claude está escrevendo código'],
      reading: ['Claude está lendo', 'Claude está analisando o código'],
      terminal: [null, 'Claude está rodando um comando'],
      thinking: [null, 'Claude está pensando'],
      waiting: [null, 'Claude está esperando resposta'],
    },
  },
  en: {
    off: 'off', notConnected: 'not connected', searching: 'looking for Discord',
    active: 'on Discord', idle: 'idle', on: 'on',
    askTitle: 'Connect to Claude Code?',
    askDetail: 'The extension will add hooks to ~/.claude/settings.json (keeping a backup). ' +
      'On this computer it records only the state, file name, project folder name and times. ' +
      'Never code, commands or conversations. Names appear on Discord only if you turn them on.',
    askButton: 'Connect',
    connected: 'Connected. Start a new Claude Code session.',
    connectFailed: 'Could not connect',
    removed: 'Hooks and local data removed.',
    removeFailed: 'Could not remove',
    menuConnect: 'Connect to Claude Code', menuStatus: 'Discord status',
    menuFile: 'Show file name', menuProject: 'Show project name',
    menuRemove: 'Remove hooks and delete data',
    project: 'Project',
    verbs: {
      writing: ['Claude is editing', 'Claude is writing code'],
      reading: ['Claude is reading', 'Claude is analyzing the code'],
      terminal: [null, 'Claude is running a command'],
      thinking: [null, 'Claude is thinking'],
      waiting: [null, 'Claude is waiting for a reply'],
    },
  },
};

// "auto" segue o idioma do editor: português se for pt, inglês nos demais.
function pickLanguage(setting, editorLanguage = '') {
  if (TEXTS[setting]) return setting;
  return editorLanguage.toLowerCase().startsWith('pt') ? 'pt' : 'en';
}

module.exports = { TEXTS, pickLanguage };
