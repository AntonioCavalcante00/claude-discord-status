// Decide o que mostrar no Discord. Sem dependência do VS Code, para testar.
const fs = require('fs');
const path = require('path');

const WORKING_TTL = 10 * 60 * 1000;
const WAITING_TTL = 5 * 60 * 1000;

const VERBS = {
  writing: ['Claude está editando', 'Claude está escrevendo código'],
  reading: ['Claude está lendo', 'Claude está analisando o código'],
  terminal: [null, 'Claude está rodando um comando'],
  thinking: [null, 'Claude está pensando'],
  waiting: [null, 'Claude está esperando resposta'],
};
const IMAGES = { writing: 'typing', reading: 'reading', terminal: 'terminal', thinking: 'thinking', waiting: 'waiting' };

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
  const busy = (s) => (s.state === 'waiting' ? 0 : 1);
  return sessions
    .filter((s) => VERBS[s.state] && now - s.updatedAt < (busy(s) ? WORKING_TTL : WAITING_TTL))
    .sort((a, b) => busy(b) - busy(a) || b.updatedAt - a.updatedAt)[0] || null;
}

const clip = (text) => (text.length > 128 ? `${text.slice(0, 127)}…` : text);

function buildActivity(session, options) {
  const { showFileName, showProjectName, hiddenProjects = [], imageBaseUrl } = options;
  if (!session || hiddenProjects.includes(session.project)) return null;
  const [withFile, generic] = VERBS[session.state];
  const activity = {
    details: clip(showFileName && session.file && withFile ? `${withFile} ${session.file}` : generic),
    timestamps: { start: Math.floor(session.startedAt / 1000) },
  };
  if (showProjectName && session.project) activity.state = clip(`Projeto: ${session.project}`);
  if (imageBaseUrl) {
    activity.assets = {
      large_image: `${imageBaseUrl.replace(/\/+$/, '')}/${IMAGES[session.state]}.gif`,
      large_text: generic,
    };
  }
  return activity;
}

module.exports = { readSessions, pickSession, buildActivity };
