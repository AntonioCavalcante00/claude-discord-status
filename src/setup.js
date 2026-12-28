// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Instala e remove os hooks em ~/.claude/settings.json sem tocar no resto.
const fs = require('fs');
const path = require('path');
const { DATA_DIR, HOOK_FILE, SETTINGS_FILE } = require('./paths');

const EVENTS = ['SessionStart', 'UserPromptSubmit', 'PreToolUse', 'PostToolUse', 'PostToolUseFailure', 'Notification', 'Stop', 'SessionEnd'];

const slashes = (value) => value.replace(/\\/g, '/');
const isOurs = (hook) => slashes(String(hook.command || '')).includes(slashes(HOOK_FILE).replace(/js$/, ''));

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

// No Windows, um pequeno hook.cmd define a variável e abre o Node do VS Code.
function windowsLauncher(runtime, env = process.env) {
  let program = runtime.replace(/%/g, '%%');
  // %LOCALAPPDATA% evita problemas com acentos no nome do usuário.
  for (const name of ['LOCALAPPDATA', 'USERPROFILE']) {
    const base = env[name];
    if (base && runtime.toLowerCase().startsWith(`${base.toLowerCase()}\\`)) {
      program = `%${name}%${runtime.slice(base.length).replace(/%/g, '%%')}`;
      break;
    }
  }
  return `@echo off\r\nset ELECTRON_RUN_AS_NODE=1\r\n"${program}" "%~dp0hook.js"\r\n`;
}

function hookCommand(runtime, hookFile, platform = process.platform) {
  // Usa o Node embutido no VS Code, então ninguém precisa instalar o Node.
  if (platform !== 'win32') return { command: `ELECTRON_RUN_AS_NODE=1 ${quote(runtime)} ${quote(hookFile)}` };
  const launcher = hookFile.replace(/js$/, 'cmd');
  // Caminho simples: a mesma linha funciona no Git Bash e no PowerShell.
  if (/^[\w:\\.~-]+$/.test(launcher)) return { command: slashes(launcher) };
  return { command: `& '${launcher.replace(/'/g, "''")}'`, shell: 'powershell' };
}

function install({ runtime = process.execPath, settingsFile = SETTINGS_FILE } = {}) {
  const settings = withoutOurs(readSettings(settingsFile));
  fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  fs.copyFileSync(path.join(__dirname, 'hook.js'), HOOK_FILE);

  if (process.platform === 'win32') fs.writeFileSync(HOOK_FILE.replace(/js$/, 'cmd'), windowsLauncher(runtime));

  settings.hooks = settings.hooks || {};
  for (const event of EVENTS) {
    const hook = { type: 'command', ...hookCommand(runtime, HOOK_FILE), timeout: 10 };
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

module.exports = { install, uninstall, isInstalled, hookCommand, windowsLauncher, EVENTS };
