// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

const fs = require('fs');
const path = require('path');
const vscode = require('vscode');
const { DATA_DIR, SESSIONS_DIR, LEADER_FILE } = require('./paths');
const { readSessions, pickSession, buildActivity, moodFor, seasonFor, readToday, todayText } = require('./activity');
const { DiscordIPC } = require('./discord');
const setup = require('./setup');
const { isPublic } = require('./repository');
const { TEXTS, pickLanguage } = require('./i18n');

// App do Discord usado por todos. É um identificador público, não uma senha.
const CLIENT_ID = '1586574038958866444';
const TICK = 2000;
const MIN_SEND_GAP = 4000; // o Discord limita a frequência de atualização
const RECONNECT = 15000;

function activate(context) {
  let client = null;
  let lastSent = 'null';
  let lastSentAt = 0;
  let lastAttempt = 0;
  let idleSince = 0;

  const bar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left);
  bar.command = 'claudeStatus.menu';
  bar.show();

  const config = () => vscode.workspace.getConfiguration('claudeStatus');
  const language = () => pickLanguage(config().get('language'), vscode.env.language);
  const t = () => TEXTS[language()];
  const say = (text) => { bar.text = `$(broadcast) Claude: ${text}`; };

  const summary = () => {
    const today = readToday(path.join(DATA_DIR, 'usage.json'));
    return today && todayText(today, language());
  };

  // Só uma janela do VS Code publica: a última que teve foco.
  const alive = (pid) => { try { process.kill(pid, 0); return true; } catch { return false; } };
  const claimLeader = () => {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    fs.writeFileSync(LEADER_FILE, String(process.pid));
  };
  const isLeader = () => {
    let pid = 0;
    try { pid = Number(fs.readFileSync(LEADER_FILE, 'utf8')); } catch {}
    if (pid === process.pid) return true;
    if (pid && alive(pid)) return false;
    claimLeader();
    return true;
  };

  const disconnect = () => { client?.close(); client = null; lastSent = 'null'; };

  async function connect() {
    if (Date.now() - lastAttempt < RECONNECT) return;
    lastAttempt = Date.now();
    const next = new DiscordIPC(CLIENT_ID);
    next.on('close', () => { if (client === next) disconnect(); });
    next.on('failure', (message) => console.warn('[claude-status] Discord:', message));
    client = next;
    try { await next.connect(); } catch { if (client === next) client = null; }
  }

  async function tick() {
    const options = config();
    bar.tooltip = summary() || 'PairCoding';
    if (!options.get('enabled')) { disconnect(); return say(t().off); }
    if (!setup.isInstalled()) return say(t().notConnected);
    if (!client) await connect();
    if (!client?.ready) return say(t().searching);

    // Sem sessão ativa, o mascote dorme (se a opção estiver ligada).
    const working = pickSession(readSessions(SESSIONS_DIR));
    if (working) idleSince = 0;
    else idleSince = idleSince || Date.now();
    const sleeping = options.get('showIdle') ? { state: 'sleeping', startedAt: idleSince } : null;

    const link = options.get('showRepository') && working?.repository;
    // Quem usa imagens próprias pode não ter a versão comemorativa delas.
    const ownImages = options.get('imageBaseUrl') !== options.inspect('imageBaseUrl')?.defaultValue;
    const activity = isLeader()
      ? buildActivity(working || sleeping, {
        showFileName: options.get('showFileName'),
        showProjectName: options.get('showProjectName'),
        hiddenProjects: options.get('hiddenProjects'),
        imageBaseUrl: options.get('imageBaseUrl'),
        language: language(),
        mood: working && options.get('showMood') ? moodFor(working.startedAt) : null,
        season: options.get('showSeason') && !ownImages ? seasonFor(Date.now(), language()) : null,
        repository: link && !options.get('hiddenProjects').includes(working.project) && isPublic(link) ? link : null,
      })
      : null;
    say(activity && working ? t().active : t().idle);

    const json = JSON.stringify(activity);
    if (json !== lastSent && Date.now() - lastSentAt >= MIN_SEND_GAP && client.setActivity(activity)) {
      lastSent = json;
      lastSentAt = Date.now();
    }
  }

  const set = (key, value) => config().update(key, value, vscode.ConfigurationTarget.Global);

  async function connectClaude() {
    const text = t();
    const answer = await vscode.window.showInformationMessage(
      text.askTitle,
      { modal: true, detail: text.askDetail },
      text.askButton,
    );
    if (answer !== text.askButton) return;
    try {
      setup.install();
      vscode.window.showInformationMessage(text.connected);
    } catch (error) {
      vscode.window.showErrorMessage(`${text.connectFailed}: ${error.message}`);
    }
  }

  function removeAll() {
    try {
      setup.uninstall();
      disconnect();
      vscode.window.showInformationMessage(t().removed);
    } catch (error) {
      vscode.window.showErrorMessage(`${t().removeFailed}: ${error.message}`);
    }
  }

  async function chooseLanguage() {
    const current = config().get('language');
    const items = [['auto', t().auto], ...Object.entries(TEXTS).map(([id, text]) => [id, text.name])]
      .map(([id, label]) => ({ id, label, description: id === current ? '✓' : '' }));
    const choice = await vscode.window.showQuickPick(items, { title: t().menuLanguage });
    if (choice) await set('language', choice.id);
  }

  async function menu() {
    const text = t();
    const onOff = (key) => (config().get(key) ? text.on : text.off);
    const today = summary();
    const items = [
      ...(today ? [{ label: `$(calendar) ${today}`, run: () => {} }] : []),
      ...(setup.isInstalled() ? [] : [{ label: text.menuConnect, run: connectClaude }]),
      { label: `${text.menuStatus}: ${onOff('enabled')}`, run: () => set('enabled', !config().get('enabled')) },
      { label: `${text.menuFile}: ${onOff('showFileName')}`, run: () => set('showFileName', !config().get('showFileName')) },
      { label: `${text.menuProject}: ${onOff('showProjectName')}`, run: () => set('showProjectName', !config().get('showProjectName')) },
      { label: `${text.menuRepository}: ${onOff('showRepository')}`, run: () => set('showRepository', !config().get('showRepository')) },
      { label: `${text.menuIdle}: ${onOff('showIdle')}`, run: () => set('showIdle', !config().get('showIdle')) },
      { label: `${text.menuMood}: ${onOff('showMood')}`, run: () => set('showMood', !config().get('showMood')) },
      { label: `${text.menuSeason}: ${onOff('showSeason')}`, run: () => set('showSeason', !config().get('showSeason')) },
      { label: `${text.menuLanguage}: ${text.name}`, run: chooseLanguage },
    ];
    (await vscode.window.showQuickPick(items, { title: 'PairCoding' }))?.run();
  }

  // Mantém o hook atualizado após atualizar a extensão ou o VS Code.
  if (setup.isInstalled()) {
    try { setup.install(); } catch (error) { console.warn('[claude-status]', error.message); }
  }
  // Na primeira vez, oferece a conexão sozinho. Depois, só pelo menu.
  const offerOnce = () => {
    if (setup.isInstalled() || context.globalState.get('offered')) return;
    context.globalState.update('offered', true);
    connectClaude();
  };
  const onFocus = () => { claimLeader(); offerOnce(); };
  if (vscode.window.state.focused) onFocus();

  let running = false;
  const timer = setInterval(async () => {
    if (running) return;
    running = true;
    try { await tick(); } catch (error) { console.warn('[claude-status]', error.message); }
    running = false;
  }, TICK);

  context.subscriptions.push(
    bar,
    { dispose: () => { clearInterval(timer); disconnect(); } },
    vscode.window.onDidChangeWindowState((state) => { if (state.focused) onFocus(); }),
    vscode.commands.registerCommand('claudeStatus.menu', menu),
    vscode.commands.registerCommand('claudeStatus.connect', connectClaude),
    vscode.commands.registerCommand('claudeStatus.remove', removeAll),
  );
}

module.exports = { activate, deactivate() {} };
