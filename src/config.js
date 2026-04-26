const path = require('path');

module.exports = {
  PORT: process.env.PORT || 3000,
  SESSIONS_DIR: path.join(__dirname, '..', 'sessions'),
};
