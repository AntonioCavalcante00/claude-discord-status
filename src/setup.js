// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Instala e remove os hooks em ~/.claude/settings.json sem tocar no resto.
const fs = require('fs');
const path = require('path');
const { DATA_DIR, HOOK_FILE, SETTINGS_FILE } = require('./paths');

const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Notification', 'Stop', 'SessionEnd'];

const isOurs = (hook) => String(hook.command || '').includes(HOOK_FILE);

function readSettings(file) {
  let text;
  try { text = fs.readFileSync(file, 'utf8'); } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
  // JSON inválido lança erro: melhor falhar do que sobrescrever o arquivo.
  return JSON.parse(text);
}

function writeSettings(file, settings) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const exists = fs.existsSync(file);
  const target = exists ? fs.realpathSync(file) : file; // preserva atalhos (symlinks)
  const text = `${JSON.stringify(settings, null, 2)}\n`;
  if (exists && fs.readFileSync(target, 'utf8') === text) return;
  if (exists) fs.copyFileSync(target, `${file}.claude-status.bak`);
  const tmp = `${target}.${process.pid}.tmp`;
  // O arquivo pode conter chaves: mantém a permissão que ele já tinha.
  const mode = exists ? fs.statSync(target).mode & 0o777 : 0o600;
  fs.writeFileSync(tmp, text, { mode });
  fs.renameSync(tmp, target);
}

function withoutOurs(settings) {
  if (!settings.hooks) return settings;
  const hooks = {};
  for (const [event, groups] of Object.entries(settings.hooks)) {
    const kept = groups
      .map((group) => ({ ...group, hooks: (group.hooks || []).filter((h) => !isOurs(h)) }))
      .filter((group) => group.hooks.length);
    if (kept.length) hooks[event] = kept;
  }
  const result = { ...settings, hooks };
  if (!Object.keys(hooks).length) delete result.hooks;
  return result;
}

const quote = (value) => `"${value.replace(/(["\\$`])/g, '\\$1')}"`;

function install({ runtime = process.execPath, settingsFile = SETTINGS_FILE } = {}) {
  const settings = withoutOurs(readSettings(settingsFile));
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  fs.copyFileSync(path.join(__dirname, 'hook.js'), HOOK_FILE);

  // Usa o Node embutido no VS Code, então ninguém precisa instalar o Node.
  const command = `ELECTRON_RUN_AS_NODE=1 ${quote(runtime)} ${quote(HOOK_FILE)}`;
  settings.hooks = settings.hooks || {};
  for (const event of EVENTS) {
    const hook = { type: 'command', command, timeout: 5 };
    if (event !== 'SessionEnd') hook.async = true;
    (settings.hooks[event] = settings.hooks[event] || []).push({ hooks: [hook] });
  }
  writeSettings(settingsFile, settings);
}

function isInstalled({ settingsFile = SETTINGS_FILE } = {}) {
  try {
    return Object.values(readSettings(settingsFile).hooks || {})
      .some((groups) => groups.some((g) => (g.hooks || []).some(isOurs)));
  } catch { return false; }
}

function uninstall({ settingsFile = SETTINGS_FILE } = {}) {
  if (isInstalled({ settingsFile })) writeSettings(settingsFile, withoutOurs(readSettings(settingsFile)));
  fs.rmSync(`${settingsFile}.claude-status.bak`, { force: true });
  fs.rmSync(DATA_DIR, { recursive: true, force: true });
}

module.exports = { install, uninstall, isInstalled, EVENTS };
