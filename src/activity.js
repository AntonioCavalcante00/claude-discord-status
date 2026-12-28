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

// Datas comemorativas, pela data do computador. A pasta das animações tem o mesmo
// nome. "md" é mês e dia juntos (1225 = 25 de dezembro) e "easter" é quantos dias
// faltam (negativo) ou passaram da Páscoa. Algumas datas são só de um idioma.
const SEASONS = {
  carnival: { emoji: '🎭', only: 'pt', when: ({ easter }) => easter >= -51 && easter <= -46 },
  stpatrick: { emoji: '🍀', only: 'en', when: ({ md }) => md >= 315 && md <= 317 },
  easter: { emoji: '🐰', when: ({ easter }) => easter >= -7 && easter <= 0 },
  junina: { emoji: '🌽', only: 'pt', when: ({ md }) => md >= 610 && md <= 630 },
  bastille: { emoji: '🎇', only: 'fr', when: ({ md }) => md === 713 || md === 714 },
  programmer: { emoji: '🤓', when: ({ md }) => md === 912 || md === 913 },
  oktoberfest: { emoji: '🥨', only: 'de', when: ({ md, year }) => md >= oktoberfest(year)[0] && md <= oktoberfest(year)[1] },
  halloween: { emoji: '🎃', when: ({ md }) => md >= 1024 && md <= 1031 },
  muertos: { emoji: '💀', only: 'es', when: ({ md }) => md === 1101 || md === 1102 },
  christmas: { emoji: '🎄', when: ({ md }) => md >= 1201 && md <= 1226 },
  newyear: { emoji: '🎆', when: ({ md }) => md >= 1227 || md <= 102 },
};

// Do primeiro sábado depois de 15 de setembro ao primeiro domingo de outubro, ou até
// o feriado de 3 de outubro, se esse domingo cair antes.
function oktoberfest(year) {
  const saturday = 16 + ((6 - new Date(year, 8, 16).getDay() + 7) % 7);
  const sunday = 1 + ((7 - new Date(year, 9, 1).getDay()) % 7);
  return [900 + saturday, 1000 + Math.max(3, sunday)];
}

// Domingo de Páscoa, pelo algoritmo gregoriano de Meeus.
function easterOf(year) {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const n = h + l - 7 * Math.floor((a + 11 * h + 22 * l) / 451) + 114;
  return Date.UTC(year, Math.floor(n / 31) - 1, (n % 31) + 1);
}

function seasonFor(now = Date.now(), language = 'pt') {
  const date = new Date(now);
  const [year, month, day] = [date.getFullYear(), date.getMonth(), date.getDate()];
  const today = { year, md: (month + 1) * 100 + day, easter: (Date.UTC(year, month, day) - easterOf(year)) / 86400000 };
  return Object.keys(SEASONS).find((id) => (!SEASONS[id].only || SEASONS[id].only === language) && SEASONS[id].when(today)) || null;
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
    details: clip(showFileName && session.file && withFile ? `${withFile} ${session.file}` : generic) + (season ? ` ${SEASONS[season].emoji}` : ''),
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

module.exports = { readSessions, pickSession, buildActivity, moodFor, seasonFor, SEASONS, readToday, todayText };
