// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Chamado pelo Claude Code a cada evento. Guarda SOMENTE: estado, nome do
// arquivo, nome da pasta do projeto e horários. Nunca conteúdo, comandos,
// prompts ou caminhos completos. Arquivo autossuficiente: é copiado para
// ~/.claude-discord-status/.
const fs = require('fs');
const os = require('os');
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
  return path.basename(cwd.split(`${path.sep}.claude${path.sep}worktrees${path.sep}`)[0]);
}

// Grava em um arquivo temporário e troca: quem lê nunca vê um arquivo pela metade.
function writeJson(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data), { mode: 0o600 });
  fs.renameSync(tmp, file);
}

// O tempo de uso é um só para todas as conversas e projetos. Só recomeça depois
// de uma pausa longa.
const USAGE_BREAK = 60 * 60 * 1000;

function usageStart(sessionStart, now) {
  const file = path.join(DIR, 'usage.json');
  let usage = { startedAt: sessionStart || now, updatedAt: now };
  try { usage = JSON.parse(fs.readFileSync(file, 'utf8')); } catch {}
  const startedAt = now - usage.updatedAt < USAGE_BREAK ? usage.startedAt : now;
  writeJson(file, { startedAt, updatedAt: now });
  return startedAt;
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

  fs.mkdirSync(path.dirname(file), { recursive: true, mode: 0o700 });
  writeJson(file, {
    state,
    file: target ? path.basename(target) : null,
    project: projectName(input.cwd),
    startedAt: usageStart(previous.startedAt, now),
    updatedAt: now,
  });
}

module.exports = { handle, stateFor, projectName };

if (require.main === module) {
  let raw = '';
  process.stdin.on('data', (chunk) => { raw += chunk; });
  process.stdin.on('end', () => {
    // Um hook nunca pode atrapalhar o Claude: falhas são silenciosas.
    try { handle(JSON.parse(raw)); } catch {}
  });
}
