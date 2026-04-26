const fs = require('fs');
const path = require('path');
const { SESSIONS_DIR } = require('../config');

function ensureSessionDir(sessionId) {
  const dir = path.join(SESSIONS_DIR, sessionId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function getSessionPath(sessionId) {
  return path.join(SESSIONS_DIR, sessionId);
}

function listSessions() {
  if (!fs.existsSync(SESSIONS_DIR)) {
    return [];
  }
  return fs.readdirSync(SESSIONS_DIR).filter((name) => {
    const stat = fs.statSync(path.join(SESSIONS_DIR, name));
    return stat.isDirectory();
  });
}

function deleteSession(sessionId) {
  const dir = getSessionPath(sessionId);
  if (fs.existsSync(dir)) {
    fs.rmSync(dir, { recursive: true, force: true });
    return true;
  }
  return false;
}

module.exports = {
  ensureSessionDir,
  getSessionPath,
  listSessions,
  deleteSession,
};
