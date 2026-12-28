// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Chamado pelo Claude Code a cada evento. Guarda SOMENTE: estado, nome do
// arquivo, nome da pasta do projeto, endereço do repositório, horários e o
// resumo do dia (tempo e um código por projeto). Nunca conteúdo, comandos,
// prompts ou caminhos completos. Arquivo autossuficiente: é copiado para
// ~/.claude-discord-status/.
const fs = require('fs');
const os = require('os');
const crypto = require('crypto');
const path = require('path');

const DIR = process.env.CLAUDE_STATUS_DIR || path.join(os.homedir(), '.claude-discord-status');

const TOOLS = {
  Edit: 'writing', Write: 'writing', NotebookEdit: 'writing',
  Read: 'reading', Grep: 'reading', Glob: 'reading',
  WebFetch: 'web', WebSearch: 'web',
  Agent: 'team', Task: 'team',
  Bash: 'terminal', PowerShell: 'terminal',
  AskUserQuestion: 'waiting',
};

// Olha o comando só na memória e devolve a categoria. O comando nunca é gravado.
const GIT = /^git\s+(-[cC]\s+\S+\s+)*(commit|push)\b/;
const TESTS = new RegExp('^((npm|pnpm|yarn|bun)\\s+(run\\s+)?test|(python3?\\s+-m\\s+)?pytest|jest|vitest|mocha|phpunit|rspec' +
  '|playwright\\s+test|cypress\\s+run|node\\s+--test|php\\s+artisan\\s+test|make\\s+test' +
  '|(go|cargo|dotnet|deno|flutter|swift)\\s+test|(mvn|gradle|\\./mvnw|\\./gradlew)\\s+test)(?![\\w./-])');

function commandState(command) {
  const parts = String(command || '').split(/&&|\|\||[;|\n]/)
    .map((part) => part.trim().replace(/^((\w+=\S*|npx|bunx|sudo|time)\s+)+/, ''));
  if (parts.some((part) => GIT.test(part))) return 'git';
  if (parts.some((part) => TESTS.test(part))) return 'testing';
  return 'terminal';
}

function stateFor(input) {
  switch (input.hook_event_name) {
    case 'PreToolUse': {
      if (input.agent_id) return 'team'; // ferramenta usada por outro agente
      // Ferramentas de MCP se chamam mcp__servidor__ferramenta. O nome não é guardado.
      if (String(input.tool_name).startsWith('mcp__')) return 'mcp';
      const state = TOOLS[input.tool_name] || 'thinking';
      return state === 'terminal' ? commandState(input.tool_input?.command) : state;
    }
    case 'PostToolUse':
    case 'PostToolUseFailure': return input.agent_id ? 'team' : 'thinking';
    case 'UserPromptSubmit': return 'thinking';
    case 'SessionStart': return 'waiting';
    case 'Stop': return 'done';
    case 'Notification':
      return input.notification_type === 'permission_prompt' ? 'permission' : null;
    default: return null;
  }
}

function projectName(cwd) {
  if (!cwd) return null;
  // Worktrees do Claude ficam em <projeto>/.claude/worktrees/<nome>.
  return path.basename(cwd.split(/[\\/]\.claude[\\/]worktrees[\\/]/)[0]);
}

// Grava em um arquivo temporário e troca: quem lê nunca vê um arquivo pela metade.
function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
  // No Windows, a troca falha se alguém estiver lendo o arquivo naquele instante.
  for (let tries = 3; ; tries--) {
    try { return fs.renameSync(tmp, file); } catch (error) {
      if (tries === 1) { fs.rmSync(tmp, { force: true }); throw error; }
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 30);
    }
  }
}

// O tempo de uso é um só para todas as conversas e projetos. Só recomeça depois
// de uma pausa longa.
const USAGE_BREAK = 60 * 60 * 1000;
const PAUSE = 10 * 60 * 1000; // pausas maiores não entram na soma do dia

function dayOf(time) {
  const d = new Date(time);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

// Resumo do dia: tempo somado e um código curto por projeto, sem o nome.
function addToDay(usage, project, now) {
  const date = dayOf(now);
  const day = usage.day?.date === date ? usage.day : { date, ms: 0, projects: [] };
  const gap = now - usage.updatedAt;
  const ms = day.ms + (gap > 0 && gap < PAUSE ? gap : 0);
  const code = project && crypto.createHash('sha256').update(project).digest('hex').slice(0, 8);
  const projects = code && !day.projects.includes(code) ? [...day.projects, code] : day.projects;
  return { date, ms, projects };
}

function usageStart(sessionStart, now, project) {
  const file = path.join(DIR, 'usage.json');
  let usage = { startedAt: sessionStart || now, updatedAt: now };
  try { usage = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const startedAt = now - usage.updatedAt < USAGE_BREAK ? usage.startedAt : now;
  writeJson(file, { startedAt, updatedAt: now, day: addToDay(usage, project, now) });
  return startedAt;
}

// Transforma o endereço do Git em um link, sem usuário, senha ou token.
function webAddress(remote) {
  const match = /^(?:https?:\/\/|ssh:\/\/|git:\/\/)?(?:[^@/]+@)?(github\.com|gitlab\.com|bitbucket\.org)(?::\d+\/|[:/])([\w./-]+?)(?:\.git)?\/?$/i
    .exec(String(remote || '').trim());
  if (!match || !match[2].includes('/') || match[2].includes('..')) return null;
  return `https://${match[1].toLowerCase()}/${match[2]}`;
}

// Procura o endereço "origin" na pasta do projeto ou nas pastas acima.
function repositoryOf(cwd) {
  try {
    let dir = cwd;
    while (!fs.existsSync(path.join(dir, '.git'))) {
      if (path.dirname(dir) === dir) return null;
      dir = path.dirname(dir);
    }
    let git = path.join(dir, '.git');
    if (fs.statSync(git).isFile()) { // worktree: aponta para a pasta principal
      git = path.resolve(dir, fs.readFileSync(git, 'utf8').replace(/^gitdir:\s*/, '').trim());
      const common = path.join(git, 'commondir');
      if (fs.existsSync(common)) git = path.resolve(git, fs.readFileSync(common, 'utf8').trim());
    }
    const origin = fs.readFileSync(path.join(git, 'config'), 'utf8').split(/^\s*\[/m)
      .find((section) => section.startsWith('remote "origin"]'));
    return webAddress(/^\s*url\s*=\s*(.+)$/m.exec(origin || '')?.[1]);
  } catch { return null; }
}

function handle(input, now = Date.now()) {
  const id = String(input.session_id || '').replace(/[^\w-]/g, '');
  if (!id) return;
  const file = path.join(DIR, 'sessions', `${id}.json`);
  if (input.hook_event_name === 'SessionEnd') return fs.rmSync(file, { force: true });

  const state = stateFor(input);
  if (!state) return;

  let previous = {};
  try { previous = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}

  const target = input.hook_event_name === 'PreToolUse' &&
    (input.tool_input?.file_path || input.tool_input?.notebook_path);

  const project = projectName(input.cwd);
  // Só abrir uma conversa ainda não conta como projeto do dia.
  const worked = input.hook_event_name === 'SessionStart' ? null : project;

  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  writeJson(file, {
    state,
    file: target ? path.basename(target) : null,
    project,
    repository: repositoryOf(input.cwd),
    startedAt: usageStart(previous.startedAt, now, worked),
    updatedAt: now,
  });
}

module.exports = { handle, stateFor, projectName, webAddress, repositoryOf, dayOf };

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', (chunk) => { raw += chunk; });
  process.stdin.on('end', () => {
    // Um hook nunca pode atrapalhar o Claude: falhas são silenciosas.
    try { handle(JSON.parse(raw)); } catch {}
  });
}
