const fs = require('fs');
const vscode = require('vscode');
const { DATA_DIR, SESSIONS_DIR, LEADER_FILE } = require('./src/paths');
const { readSessions, pickSession, buildActivity } = require('./src/activity');
const { DiscordIPC } = require('./src/discord');
const setup = require('./src/setup');

const TICK = 2000;
const MIN_SEND_GAP = 4000; // o Discord limita a frequência de atualização
const RECONNECT = 15000;

function activate(context) {
  let client = null;
  let lastSent = 'null';
  let lastSentAt = 0;
  let lastAttempt = 0;

  const bar = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left);
  bar.command = 'claudeStatus.menu';
  bar.show();

  const config = () => vscode.workspace.getConfiguration('claudeStatus');
  const say = (text) => { bar.text = `$(broadcast) Claude: ${text}`; };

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

  async function connect(clientId) {
    if (Date.now() - lastAttempt < RECONNECT) return;
    lastAttempt = Date.now();
    const next = new DiscordIPC(clientId);
    next.on('close', () => { if (client === next) disconnect(); });
    next.on('failure', (message) => console.warn('[claude-status] Discord:', message));
    client = next;
    try { await next.connect(); } catch { if (client === next) client = null; }
  }

  async function tick() {
    const options = config();
    const clientId = options.get('clientId').trim();
    if (!options.get('enabled')) { disconnect(); return say('desligado'); }
    if (!/^\d{17,20}$/.test(clientId)) return say('falta o Application ID');
    if (!setup.isInstalled()) return say('não conectado');
    if (client && client.clientId !== clientId) disconnect();
    if (!client) await connect(clientId);
    if (!client?.ready) return say('procurando o Discord');

    const activity = isLeader()
      ? buildActivity(pickSession(readSessions(SESSIONS_DIR)), {
        showFileName: options.get('showFileName'),
        showProjectName: options.get('showProjectName'),
        hiddenProjects: options.get('hiddenProjects'),
        imageBaseUrl: options.get('imageBaseUrl'),
      })
      : null;
    say(activity ? 'no Discord' : 'ocioso');

    const json = JSON.stringify(activity);
    if (json !== lastSent && Date.now() - lastSentAt >= MIN_SEND_GAP && client.setActivity(activity)) {
      lastSent = json;
      lastSentAt = Date.now();
    }
  }

  const set = (key, value) => config().update(key, value, vscode.ConfigurationTarget.Global);

  async function connectClaude() {
    const answer = await vscode.window.showInformationMessage(
      'Conectar ao Claude Code?',
      {
        modal: true,
        detail: 'A extensão vai adicionar hooks em ~/.claude/settings.json (com cópia de segurança). ' +
          'Ela anota neste computador só o estado, o nome do arquivo, o nome da pasta do projeto e horários. ' +
          'Nunca código, comandos ou conversas. Os nomes só aparecem no Discord se você ativar.',
      },
      'Conectar',
    );
    if (answer !== 'Conectar') return;
    try {
      setup.install();
      vscode.window.showInformationMessage('Conectado. Abra uma sessão nova do Claude Code.');
    } catch (error) {
      vscode.window.showErrorMessage(`Não foi possível conectar: ${error.message}`);
    }
  }

  function removeAll() {
    try {
      setup.uninstall();
      disconnect();
      vscode.window.showInformationMessage('Hooks e dados locais removidos.');
    } catch (error) {
      vscode.window.showErrorMessage(`Não foi possível remover: ${error.message}`);
    }
  }

  async function setClientId() {
    const value = await vscode.window.showInputBox({
      prompt: 'Application ID (discord.com/developers/applications)',
      value: config().get('clientId'),
      validateInput: (v) => (/^\d{17,20}$/.test(v.trim()) ? null : 'São só números, de 17 a 20 dígitos'),
    });
    if (value) await set('clientId', value.trim());
  }

  async function menu() {
    const onOff = (key) => (config().get(key) ? 'ligado' : 'desligado');
    const items = [
      { label: 'Conectar ao Claude Code', run: connectClaude },
      { label: 'Definir Application ID do Discord', run: setClientId },
      { label: `Status no Discord: ${onOff('enabled')}`, run: () => set('enabled', !config().get('enabled')) },
      { label: `Mostrar nome do arquivo: ${onOff('showFileName')}`, run: () => set('showFileName', !config().get('showFileName')) },
      { label: `Mostrar nome do projeto: ${onOff('showProjectName')}`, run: () => set('showProjectName', !config().get('showProjectName')) },
      { label: 'Remover hooks e apagar dados', run: removeAll },
    ];
    (await vscode.window.showQuickPick(items, { title: 'Claude no Discord' }))?.run();
  }

  // Mantém o hook atualizado após atualizar a extensão ou o VS Code.
  if (setup.isInstalled()) {
    try { setup.install(); } catch (error) { console.warn('[claude-status]', error.message); }
  }
  if (vscode.window.state.focused) claimLeader();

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
    vscode.window.onDidChangeWindowState((state) => { if (state.focused) claimLeader(); }),
    vscode.commands.registerCommand('claudeStatus.menu', menu),
    vscode.commands.registerCommand('claudeStatus.connect', connectClaude),
    vscode.commands.registerCommand('claudeStatus.remove', removeAll),
  );
}

module.exports = { activate, deactivate() {} };
