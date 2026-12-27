const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const net = require('net');
const { execFileSync } = require('child_process');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cs-'));
process.env.CLAUDE_STATUS_DIR = path.join(tmp, 'data');
const { handle } = require('../src/hook');
const setup = require('../src/setup');
const { readSessions, pickSession, buildActivity } = require('../src/activity');
const { DiscordIPC, encode, decode, OP } = require('../src/discord');
const sessions = path.join(tmp, 'data', 'sessions');

test('hook guarda só nomes, nunca conteúdo ou caminho completo', () => {
  handle({ session_id: 'a', hook_event_name: 'PreToolUse', tool_name: 'Edit', cwd: '/x/loja/.claude/worktrees/w1',
    tool_input: { file_path: '/x/loja/src/page.tsx', new_string: 'SEGREDO' } });
  const raw = fs.readFileSync(path.join(sessions, 'a.json'), 'utf8');
  assert.doesNotMatch(raw, /SEGREDO|\/x\//);
  assert.deepStrictEqual([JSON.parse(raw).file, JSON.parse(raw).project], ['page.tsx', 'loja']);
});

test('nomes ficam ocultos por padrão e projetos escondidos somem', () => {
  const session = pickSession(readSessions(sessions));
  const hidden = buildActivity(session, { showFileName: false, showProjectName: false });
  assert.doesNotMatch(JSON.stringify(hidden), /page|loja/);
  assert.strictEqual(hidden.assets, undefined);
  const shown = buildActivity(session, { showFileName: true, showProjectName: true, imageBaseUrl: 'https://e.com/m/' });
  assert.strictEqual(shown.details, 'Claude está editando page.tsx');
  assert.strictEqual(shown.assets.large_image, 'https://e.com/m/typing.gif');
  assert.strictEqual(buildActivity(session, { hiddenProjects: ['loja'] }), null);
});

test('sessão ocupada vence a parada; antigas expiram; SessionEnd apaga', () => {
  const now = Date.now();
  const list = [{ state: 'waiting', updatedAt: now }, { state: 'writing', updatedAt: now - 1000 }];
  assert.strictEqual(pickSession(list, now).state, 'writing');
  assert.strictEqual(pickSession(list, now + 11 * 60 * 1000), null);
  handle({ session_id: 'a', hook_event_name: 'SessionEnd' });
  assert.deepStrictEqual(readSessions(sessions), []);
});

test('instala e remove sem mexer no que já existia', () => {
  const settingsFile = path.join(tmp, 'settings.json');
  const original = { model: 'x', hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo meu' }] }] } };
  fs.writeFileSync(settingsFile, JSON.stringify(original));
  setup.install({ settingsFile });
  setup.install({ settingsFile });
  const installed = JSON.parse(fs.readFileSync(settingsFile));
  assert.strictEqual(installed.hooks.Stop.length, 2);

  // Executa o comando instalado exatamente como o Claude Code faria.
  const command = installed.hooks.PreToolUse[0].hooks[0].command;
  execFileSync('/bin/sh', ['-c', command], {
    input: JSON.stringify({ session_id: 'b', hook_event_name: 'PreToolUse', tool_name: 'Bash', cwd: '/x/loja' }),
  });
  assert.strictEqual(readSessions(sessions)[0].state, 'terminal');

  setup.uninstall({ settingsFile });
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(settingsFile)), original);
  assert.ok(!fs.existsSync(path.join(tmp, 'data')));
});

test('JSON quebrado não é sobrescrito', () => {
  const settingsFile = path.join(tmp, 'broken.json');
  fs.writeFileSync(settingsFile, '{ quebrado');
  assert.throws(() => setup.install({ settingsFile }));
  assert.strictEqual(fs.readFileSync(settingsFile, 'utf8'), '{ quebrado');
});

test('conversa com um Discord falso', { skip: process.platform === 'win32' }, async () => {
  const dir = fs.mkdtempSync('/tmp/cs-');
  process.env.XDG_RUNTIME_DIR = dir;
  const received = [];
  let done;
  const got = new Promise((resolve) => { done = resolve; });
  const server = net.createServer((socket) => socket.on('data', (chunk) => {
    for (const frame of decode(chunk).frames) {
      received.push(frame);
      if (frame.op === OP.HANDSHAKE) socket.write(encode(OP.FRAME, { evt: 'READY' }));
      else done();
    }
  }));
  await new Promise((r) => server.listen(path.join(dir, 'discord-ipc-0'), r));
  const client = new DiscordIPC('123456789012345678');
  client.on('ready', () => client.setActivity({ details: 'oi' }));
  await client.connect();
  await got;
  assert.strictEqual(received[1].data.cmd, 'SET_ACTIVITY');
  client.close();
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
