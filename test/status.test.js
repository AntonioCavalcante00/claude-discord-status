// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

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
const windows = process.platform === 'win32';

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
  fs.writeFileSync(settingsFile, JSON.stringify(original), { mode: 0o600 });
  const runtime = process.env.TEST_RUNTIME || process.execPath; // no CI, o próprio VS Code
  setup.install({ settingsFile, runtime });
  setup.install({ settingsFile, runtime });
  const installed = JSON.parse(fs.readFileSync(settingsFile));
  assert.strictEqual(installed.hooks.Stop.length, 2);
  if (!windows) assert.strictEqual(fs.statSync(settingsFile).mode & 0o777, 0o600);

  // Executa o comando instalado exatamente como o Claude Code faria.
  const { command } = installed.hooks.PreToolUse[0].hooks[0];
  const powershell = ['powershell.exe', ['-NoProfile', '-NonInteractive', '-Command']];
  const run = ([shell, args], line, id) => {
    execFileSync(shell, [...args, line], {
      input: JSON.stringify({ session_id: id, hook_event_name: 'PreToolUse', tool_name: 'Edit', cwd: '/x/loja', tool_input: { file_path: '/x/ação.js' } }),
    });
    const saved = JSON.parse(fs.readFileSync(path.join(sessions, `${id}.json`), 'utf8'));
    assert.deepStrictEqual([saved.state, saved.file], ['writing', 'ação.js'], line);
  };
  if (windows) {
    // Com e sem Git Bash, e com espaço ou acento no nome do usuário.
    run([process.env.TEST_BASH || 'C:\\Program Files\\Git\\bin\\bash.exe', ['-c']], command, 'bash');
    run(powershell, command, 'ps');
    const folder = path.join(tmp, "José d'Ávila", 'dados');
    fs.cpSync(process.env.CLAUDE_STATUS_DIR, folder, { recursive: true });
    const special = setup.hookCommand(runtime, path.join(folder, 'hook.js'));
    assert.strictEqual(special.shell, 'powershell');
    run(powershell, special.command, 'espaco');
  } else run(['/bin/sh', ['-c']], command, 'sh');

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

test('conversa com um Discord falso', async () => {
  const dir = fs.mkdtempSync(windows ? path.join(tmp, 'ipc-') : '/tmp/cs-');
  process.env.XDG_RUNTIME_DIR = dir;
  const linux = process.platform === 'linux' ? 'app/com.discordapp.Discord' : ''; // como no Flatpak
  fs.mkdirSync(path.join(dir, linux), { recursive: true });
  const address = windows ? '\\\\?\\pipe\\discord-ipc-0' : path.join(dir, linux, 'discord-ipc-0');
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
  await new Promise((r) => server.listen(address, r));
  const client = new DiscordIPC('123456789012345678');
  client.on('ready', () => client.setActivity({ details: 'oi' }));
  await client.connect();
  await got;
  assert.strictEqual(received[1].data.cmd, 'SET_ACTIVITY');
  client.close();
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
});

test('idiomas: mesmos textos em todos e escolha automática', () => {
  const { TEXTS, pickLanguage } = require('../src/i18n');
  const options = JSON.parse(fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8'))
    .contributes.configuration.properties['claudeStatus.language'];
  assert.deepStrictEqual(options.enum, ['auto', ...Object.keys(TEXTS)]);
  assert.strictEqual(options.enumItemLabels.length, options.enum.length);
  for (const text of Object.values(TEXTS)) {
    assert.deepStrictEqual(Object.keys(text).sort(), Object.keys(TEXTS.pt).sort());
    assert.deepStrictEqual(Object.keys(text.verbs).sort(), Object.keys(TEXTS.pt.verbs).sort());
  }
  assert.deepStrictEqual(['pt-br', 'en', 'fr', 'ja'].map((l) => pickLanguage('auto', l)), ['pt', 'en', 'fr', 'en']);
  assert.strictEqual(pickLanguage('en', 'pt-br'), 'en');
  const session = { state: 'writing', file: 'a.js', project: 'loja', startedAt: 0 };
  const activity = buildActivity(session, { showFileName: true, showProjectName: true, language: 'en' });
  assert.deepStrictEqual([activity.details, activity.state], ['Claude is editing a.js', 'Project: loja']);
  const manifest = fs.readFileSync(path.join(__dirname, '../package.json'), 'utf8');
  const keys = [...manifest.matchAll(/"%(\w+)%"/g)].map((m) => m[1]).sort();
  for (const file of ['package.nls.json', 'package.nls.pt-br.json']) {
    assert.deepStrictEqual(Object.keys(require(`../${file}`)).sort(), keys);
  }
});

test('novos status: guarda só a categoria, nunca o comando', () => {
  const { stateFor } = require('../src/hook');
  const bash = (command) => stateFor({ hook_event_name: 'PreToolUse', tool_name: 'Bash', tool_input: { command } });
  for (const c of ['npm test', 'cd app && npm run test:unit', 'CI=1 npx vitest run', 'python3 -m pytest -q', 'go test ./...']) {
    assert.strictEqual(bash(c), 'testing', c);
  }
  for (const c of ['git commit -m "x"', 'npm test && git push origin main', 'git -C app commit -m x']) assert.strictEqual(bash(c), 'git', c);
  for (const c of ['ls', 'git status', 'cat jest.config.js', 'pip install pytest', 'echo git push', '']) assert.strictEqual(bash(c), 'terminal', c);

  assert.strictEqual(stateFor({ hook_event_name: 'PreToolUse', tool_name: 'WebSearch' }), 'web');
  assert.strictEqual(stateFor({ hook_event_name: 'PreToolUse', tool_name: 'mcp__clienteX__buscar' }), 'mcp');
  assert.strictEqual(stateFor({ hook_event_name: 'PreToolUse', tool_name: 'Read', agent_id: 'x' }), 'team');
  assert.strictEqual(stateFor({ hook_event_name: 'Notification', notification_type: 'permission_prompt' }), 'permission');
  assert.strictEqual(stateFor({ hook_event_name: 'Stop' }), 'done');

  handle({ session_id: 'c', hook_event_name: 'PreToolUse', tool_name: 'Bash', cwd: '/x/loja',
    tool_input: { command: 'TOKEN=SEGREDO git push https://SEGREDO@host' } });
  const raw = fs.readFileSync(path.join(process.env.CLAUDE_STATUS_DIR, 'sessions', 'c.json'), 'utf8');
  assert.strictEqual(JSON.parse(raw).state, 'git');
  assert.doesNotMatch(raw, /SEGREDO|push|TOKEN/);

  // Todo status tem texto e animação.
  const { TEXTS } = require('../src/i18n');
  for (const state of Object.keys(TEXTS.pt.verbs)) {
    const { assets } = buildActivity({ state, startedAt: 0 }, { imageBaseUrl: 'https://e.com' });
    assert.ok(fs.existsSync(path.join(__dirname, '../media', path.basename(assets.large_image))), state);
  }
});

test('tempo de uso continua entre conversas e recomeça após pausa longa', () => {
  const min = 60 * 1000;
  const t0 = Date.now() + 10 * 60 * min; // longe dos horários dos outros testes
  const at = (id, time, event = 'UserPromptSubmit') => {
    handle({ session_id: id, hook_event_name: event, cwd: `/x/${id}` }, time);
    return JSON.parse(fs.readFileSync(path.join(process.env.CLAUDE_STATUS_DIR, 'sessions', `${id}.json`), 'utf8')).startedAt;
  };
  assert.strictEqual(at('p1', t0), t0);
  assert.strictEqual(at('p1', t0 + 50 * min), t0);
  handle({ session_id: 'p1', hook_event_name: 'SessionEnd' });
  assert.strictEqual(at('p2', t0 + 100 * min), t0); // outro projeto, mesmo contador
  assert.strictEqual(at('p2', t0 + 161 * min), t0 + 161 * min); // pausa de mais de 1 h
});

test('repositório: link sem credenciais, achado na pasta ou na worktree', () => {
  const { webAddress, repositoryOf } = require('../src/hook');
  const link = 'https://github.com/ana/loja';
  for (const url of ['git@github.com:ana/loja.git', 'https://ana:SEGREDO@github.com/ana/loja.git', 'ssh://git@github.com/ana/loja',
    'ssh://git@github.com:22/ana/loja.git', 'https://github.com/ana/loja/']) assert.strictEqual(webAddress(url), link, url);
  for (const url of ['', '/Users/ana/loja', 'https://git.empresa.com/ana/loja', 'https://github.com.golpe.com/ana/loja', 'https://golpe.com/github.com/a/b']) {
    assert.strictEqual(webAddress(url), null, url);
  }
  const repo = path.join(tmp, 'loja');
  execFileSync('git', ['init', '-q', repo]);
  execFileSync('git', ['-C', repo, 'remote', 'add', 'outro', 'https://github.com/x/errado']);
  execFileSync('git', ['-C', repo, 'remote', 'add', 'origin', 'https://ana:SEGREDO@github.com/ana/loja.git']);
  execFileSync('git', ['-C', repo, '-c', 'user.name=a', '-c', 'user.email=a@a', 'commit', '-q', '--allow-empty', '-m', 'x']);
  execFileSync('git', ['-C', repo, 'worktree', 'add', '-q', path.join(tmp, 'wt')]);
  fs.mkdirSync(path.join(repo, 'src'));
  assert.strictEqual(repositoryOf(path.join(repo, 'src')), link);
  assert.strictEqual(repositoryOf(path.join(tmp, 'wt')), link);

  const session = { state: 'thinking', startedAt: 0, repository: link };
  assert.strictEqual(buildActivity(session, {}).buttons, undefined); // desligado por padrão
  assert.deepStrictEqual(buildActivity(session, { repository: link }).buttons, [{ label: 'Ver repositório', url: link }]);
  for (const text of Object.values(require('../src/i18n').TEXTS)) assert.ok(text.repositoryButton.length <= 32);
});

test('Windows: atalho sem acentos e comando seguro', () => {
  const env = { LOCALAPPDATA: 'C:\\Users\\José\\AppData\\Local' };
  const code = 'C:\\Users\\José\\AppData\\Local\\Programs\\Microsoft VS Code\\Code.exe';
  const launcher = setup.windowsLauncher(code, env);
  assert.match(launcher, /"%LOCALAPPDATA%\\Programs\\Microsoft VS Code\\Code\.exe" "%~dp0hook\.js"/);
  assert.doesNotMatch(launcher, /José/);
  assert.deepStrictEqual(setup.hookCommand(code, 'C:\\Users\\ana\\.claude-discord-status\\hook.js', 'win32'),
    { command: 'C:/Users/ana/.claude-discord-status/hook.cmd' });
  assert.deepStrictEqual(setup.hookCommand(code, "C:\\Users\\D'Ávila\\hook.js", 'win32'),
    { command: "& 'C:\\Users\\D''Ávila\\hook.cmd'", shell: 'powershell' });
});

test('resumo do dia: soma o tempo sem as pausas e não guarda nomes', () => {
  const { readToday, todayText } = require('../src/activity');
  const { TEXTS } = require('../src/i18n');
  const min = 60 * 1000;
  const file = path.join(process.env.CLAUDE_STATUS_DIR, 'usage.json');
  const t0 = new Date(2040, 0, 10, 9).getTime();
  const at = (minutes, cwd, event = 'UserPromptSubmit') => handle({ session_id: 'd', hook_event_name: event, cwd }, t0 + minutes * min);
  at(0, '/x/loja');
  at(8, '/x/loja');
  at(38, '/x/clienteX'); // pausa de 30 min não conta
  at(45, '/x/clienteX');
  at(45, '/x/so-abriu', 'SessionStart');
  assert.deepStrictEqual(readToday(file, t0 + 45 * min), { minutes: 15, projects: 2 });
  assert.doesNotMatch(fs.readFileSync(file, 'utf8'), /loja|clienteX/);
  assert.strictEqual(readToday(file, t0 + 24 * 60 * min), null); // no dia seguinte, zera
  at(24 * 60, '/x/loja');
  assert.deepStrictEqual(readToday(file, t0 + 24 * 60 * min), { minutes: 1, projects: 1 });

  // O arquivo da versão anterior, sem o resumo, continua funcionando.
  fs.writeFileSync(file, JSON.stringify({ startedAt: t0, updatedAt: t0 }));
  assert.strictEqual(readToday(file, t0), null);
  at(5, '/x/loja');
  assert.deepStrictEqual(readToday(file, t0 + 5 * min), { minutes: 5, projects: 1 });

  assert.strictEqual(todayText({ minutes: 300, projects: 3 }, 'pt'), 'Hoje: 5 h com o Claude em 3 projetos');
  assert.strictEqual(todayText({ minutes: 61, projects: 1 }, 'en'), 'Today: 1 h 1 min with Claude in 1 project');
  for (const id of Object.keys(TEXTS)) assert.match(todayText({ minutes: 5, projects: 2 }, id), /5 min.*2/);
});

test('humor: muda pela hora e pelo tempo, só enquanto pensa', () => {
  const { moodFor } = require('../src/activity');
  const at = (hour, used) => {
    const now = new Date(2040, 0, 10, hour).getTime();
    return moodFor(now - used * 60 * 60 * 1000, now);
  };
  assert.deepStrictEqual([at(0, 0), at(4, 6), at(5, 0), at(9, 4), at(9, 3), at(10, 0), at(15, 4)],
    ['sleepy', 'sleepy', 'coffee', 'tired', 'coffee', null, 'tired']);
  const show = (state, mood) => buildActivity({ state, startedAt: 0 }, { mood, imageBaseUrl: 'https://e.com' });
  assert.strictEqual(show('thinking', 'coffee').assets.large_image, 'https://e.com/coffee.gif');
  assert.strictEqual(show('thinking', null).assets.large_image, 'https://e.com/thinking.gif');
  assert.strictEqual(show('permission', 'tired').details, 'Claude precisa de permissão');
});

test('festas: datas certas e todas as animações enfeitadas', () => {
  const { seasonFor, SEASONS } = require('../src/activity');
  const { TEXTS } = require('../src/i18n');
  const on = (month, day, language, year = 2040) => seasonFor(new Date(year, month - 1, day, 12).getTime(), language);
  assert.deepStrictEqual([on(11, 30), on(12, 1), on(12, 26), on(12, 27), on(12, 31), on(1, 2), on(1, 3)],
    [null, 'christmas', 'christmas', 'newyear', 'newyear', 'newyear', null]);
  // Páscoa em 28/3/2027, 16/4/2028 e 1/4/2029; o Carnaval é 47 dias antes.
  for (const [year, month, day, cm, cd] of [[2027, 3, 28, 2, 9], [2028, 4, 16, 2, 29], [2029, 4, 1, 2, 13]]) {
    assert.deepStrictEqual([on(month, day, 'en', year), on(month, day + 1, 'en', year)], ['easter', null]);
    assert.deepStrictEqual([on(cm, cd, 'pt', year), on(cm, cd, 'en', year)], ['carnival', null]);
  }
  assert.deepStrictEqual([on(6, 24, 'pt'), on(6, 24, 'en'), on(9, 13, 'fr'), on(10, 31, 'de')], ['junina', null, 'programmer', 'halloween']);
  assert.deepStrictEqual([on(11, 1, 'es'), on(11, 2, 'es'), on(11, 3, 'es'), on(11, 1, 'pt')], ['muertos', 'muertos', null, null]);
  assert.deepStrictEqual([on(3, 17, 'en'), on(3, 17, 'pt'), on(7, 14, 'fr'), on(7, 14, 'en')], ['stpatrick', null, 'bastille', null]);
  // Datas oficiais da Oktoberfest de Munique.
  for (const [year, start, end] of [[2022, 17, 3], [2023, 16, 3], [2024, 21, 6], [2025, 20, 5]]) {
    assert.deepStrictEqual([on(9, start - 1, 'de', year), on(9, start, 'de', year), on(10, end, 'de', year), on(10, end + 1, 'de', year)],
      [null, 'oktoberfest', 'oktoberfest', null], String(year));
  }
  // Todo idioma tem pelo menos uma data só dele.
  for (const id of Object.keys(TEXTS)) assert.ok(Object.values(SEASONS).some(({ only }) => only === id), id);
  for (const season of Object.keys(SEASONS)) {
    for (const state of Object.keys(TEXTS.pt.verbs)) {
      const { assets } = buildActivity({ state, startedAt: 0 }, { season, imageBaseUrl: 'https://e.com' });
      assert.ok(assets.large_image.startsWith(`https://e.com/${season}/`));
      assert.ok(fs.existsSync(path.join(__dirname, '../media', new URL(assets.large_image).pathname)), assets.large_image);
    }
  }
  const long = { state: 'writing', file: 'a'.repeat(300), startedAt: 0 };
  assert.ok(buildActivity(long, { showFileName: true, season: 'newyear' }).details.length <= 128);
});
