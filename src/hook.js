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
  WebFetch: 'reading', WebSearch: 'reading',
  Bash: 'terminal', PowerShell: 'terminal',
  AskUserQuestion: 'waiting',
};

function stateFor(input) {
  switch (input.hook_event_name) {
    case 'PreToolUse': return TOOLS[input.tool_name] || 'thinking';
    case 'UserPromptSubmit':
    case 'PostToolUse': return 'thinking';
    case 'SessionStart':
    case 'Stop': return 'waiting';
    case 'Notification':
      return input.notification_type === 'permission_prompt' ? 'waiting' : null;
    default: return null;
  }
}

function projectName(cwd) {
  if (!cwd) return null;
  // Worktrees do Claude ficam em <projeto>/.claude/worktrees/<nome>.
  return path.basename(cwd.split(`${path.sep}.claude${path.sep}worktrees${path.sep}`)[0]);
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
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify({
    state,
    file: target ? path.basename(target) : null,
    project: projectName(input.cwd),
    startedAt: previous.startedAt || now,
    updatedAt: now,
  }), { mode: 0o600 });
  fs.renameSync(tmp, file);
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
