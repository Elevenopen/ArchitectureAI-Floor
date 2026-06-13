const fs = require('fs');
const path = require('path');

const logsDir = path.join(__dirname, '../../logs');
if (!fs.existsSync(logsDir)) {
  fs.mkdirSync(logsDir, { recursive: true });
}

const getTimestamp = () => new Date().toISOString();

const logger = {
  info: (message) => {
    const log = `[${getTimestamp()}] INFO: ${message}`;
    console.log(log);
    fs.appendFileSync(path.join(logsDir, 'app.log'), log + '\n');
  },
  error: (message, error) => {
    const log = `[${getTimestamp()}] ERROR: ${message}${error ? '\n' + error.stack : ''}`;
    console.error(log);
    fs.appendFileSync(path.join(logsDir, 'error.log'), log + '\n');
  },
  warn: (message) => {
    const log = `[${getTimestamp()}] WARN: ${message}`;
    console.warn(log);
    fs.appendFileSync(path.join(logsDir, 'app.log'), log + '\n');
  },
  debug: (message) => {
    if (process.env.LOG_LEVEL === 'debug') {
      const log = `[${getTimestamp()}] DEBUG: ${message}`;
      console.log(log);
    }
  }
};

module.exports = logger;
