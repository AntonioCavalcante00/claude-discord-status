const os = require('os');
const path = require('path');

const DATA_DIR = process.env.CLAUDE_STATUS_DIR || path.join(os.homedir(), '.claude-discord-status');

module.exports = {
  DATA_DIR,
  SESSIONS_DIR: path.join(DATA_DIR, 'sessions'),
  HOOK_FILE: path.join(DATA_DIR, 'hook.js'),
  LEADER_FILE: path.join(DATA_DIR, 'leader'),
  SETTINGS_FILE: path.join(os.homedir(), '.claude', 'settings.json'),
};
