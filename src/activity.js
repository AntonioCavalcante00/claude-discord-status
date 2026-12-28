// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Decide o que mostrar no Discord. Sem dependência do VS Code, para testar.
const fs = require('fs');
const path = require('path');
const { TEXTS } = require('./i18n');

const WORKING_TTL = 10 * 60 * 1000;
const WAITING_TTL = 5 * 60 * 1000;

const IMAGES = {
  writing: 'typing', reading: 'reading', terminal: 'terminal', thinking: 'thinking', waiting: 'waiting',
  web: 'web', testing: 'testing', git: 'git', team: 'team', permission: 'permission', done: 'done',
  sleeping: 'sleeping', mcp: 'mcp',
};
const IDLE = ['waiting', 'permission', 'done'];

function readSessions(dir) {
  let names;
  try { names = fs.readdirSync(dir); } catch { return []; }
  const sessions = [];
  for (const name of names.filter((n) => n.endsWith('.json'))) {
    try { sessions.push(JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8'))); } catch {}
  }
  return sessions;
}

// Quem está trabalhando vence quem está esperando; depois, o mais recente.
function pickSession(sessions, now = Date.now()) {
  const busy = (s) => (IDLE.includes(s.state) ? 0 : 1);
  return sessions
    .filter((s) => IMAGES[s.state] && now - s.updatedAt < (busy(s) ? WORKING_TTL : WAITING_TTL))
    .sort((a, b) => busy(b) - busy(a) || b.updatedAt - a.updatedAt)[0] || null;
}

const clip = (text) => (text.length > 128 ? `${text.slice(0, 127)}…` : text);

function buildActivity(session, options) {
  const { showFileName, showProjectName, hiddenProjects = [], imageBaseUrl, language = 'pt', repository } = options;
  if (!session || hiddenProjects.includes(session.project)) return null;
  const [withFile, generic] = TEXTS[language].verbs[session.state];
  const activity = {
    details: clip(showFileName && session.file && withFile ? `${withFile} ${session.file}` : generic),
    timestamps: { start: Math.floor(session.startedAt / 1000) },
  };
  if (showProjectName && session.project) activity.state = clip(`${TEXTS[language].project}: ${session.project}`);
  if (imageBaseUrl) {
    activity.assets = {
      large_image: `${imageBaseUrl.replace(/\/+$/, '')}/${IMAGES[session.state]}.gif`,
      large_text: generic,
    };
  }
  if (repository) activity.buttons = [{ label: TEXTS[language].repositoryButton, url: repository }];
  return activity;
}

module.exports = { readSessions, pickSession, buildActivity };
