// Copyright (C) 2026 Antonio Cavalcante
// SPDX-License-Identifier: GPL-3.0-or-later

// Decide o que mostrar no Discord. Sem dependência do VS Code, para testar.
const fs = require('fs');
const path = require('path');
const { TEXTS } = require('./i18n');
const { dayOf } = require('./hook');

const WORKING_TTL = 10 * 60 * 1000;
const WAITING_TTL = 5 * 60 * 1000;

const IMAGES = {
  writing: 'typing', reading: 'reading', terminal: 'terminal', thinking: 'thinking', waiting: 'waiting',
  web: 'web', testing: 'testing', git: 'git', team: 'team', permission: 'permission', done: 'done',
  sleeping: 'sleeping', mcp: 'mcp', coffee: 'coffee', tired: 'tired', sleepy: 'sleepy',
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

// Humor do mascote, pela hora do computador e pelo tempo de uso seguido.
const TIRED_AFTER = 4 * 60 * 60 * 1000;

function moodFor(startedAt, now = Date.now()) {
  const hour = new Date(now).getHours();
  if (hour < 5) return 'sleepy';
  if (now - startedAt >= TIRED_AFTER) return 'tired';
  return hour < 10 ? 'coffee' : null;
}

// Festas, pela data do computador. A pasta das animações tem o mesmo nome.
const EMOJI = { christmas: '🎄', newyear: '🎆' };

function seasonFor(now = Date.now()) {
  const date = new Date(now);
  const [month, day] = [date.getMonth() + 1, date.getDate()];
  if (month === 12) return day <= 26 ? 'christmas' : 'newyear';
  return month === 1 && day <= 2 ? 'newyear' : null;
}

// Tempo e número de projetos de hoje. Mostrado só no VS Code.
function readToday(file, now = Date.now()) {
  try {
    const { day } = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (day.date !== dayOf(now) || !day.projects.length) return null;
    return { minutes: Math.max(1, Math.floor(day.ms / 60000)), projects: day.projects.length };
  } catch { return null; }
}

function todayText({ minutes, projects }, language) {
  const [h, min] = [Math.floor(minutes / 60), minutes % 60];
  const time = [h && `${h} h`, min && `${min} min`].filter(Boolean).join(' ');
  return TEXTS[language].today(time, projects);
}

const clip = (text) => (text.length > 124 ? `${text.slice(0, 123)}…` : text);

function buildActivity(session, options) {
  const { showFileName, showProjectName, hiddenProjects = [], imageBaseUrl, language = 'pt', repository, mood, season } = options;
  if (!session || hiddenProjects.includes(session.project)) return null;
  // O humor só troca o "pensando": os outros status continuam informando.
  const state = session.state === 'thinking' && mood ? mood : session.state;
  const [withFile, generic] = TEXTS[language].verbs[state];
  const activity = {
    details: clip(showFileName && session.file && withFile ? `${withFile} ${session.file}` : generic) + (season ? ` ${EMOJI[season]}` : ''),
    timestamps: { start: Math.floor(session.startedAt / 1000) },
  };
  if (showProjectName && session.project) activity.state = clip(`${TEXTS[language].project}: ${session.project}`);
  if (imageBaseUrl) {
    activity.assets = {
      large_image: `${imageBaseUrl.replace(/\/+$/, '')}/${season ? `${season}/` : ''}${IMAGES[state]}.gif`,
      large_text: generic,
    };
  }
  if (repository) activity.buttons = [{ label: TEXTS[language].repositoryButton, url: repository }];
  return activity;
}

module.exports = { readSessions, pickSession, buildActivity, moodFor, seasonFor, readToday, todayText };
