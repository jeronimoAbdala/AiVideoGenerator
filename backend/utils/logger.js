const chalk = require('chalk');

function log(level, msg, ...args) {
  const ts = new Date().toLocaleTimeString();
  
  let prefix = '';
  switch(level) {
    case 'log':
      prefix = chalk.blue(`[${ts}] ℹ INFO:`);
      break;
    case 'warn':
      prefix = chalk.yellow(`[${ts}] ⚠ WARN:`);
      break;
    case 'error':
      prefix = chalk.red(`[${ts}] ✖ ERROR:`);
      break;
    case 'success':
      prefix = chalk.green(`[${ts}] ✔ SUCCESS:`);
      level = 'log'; // use console.log
      break;
    default:
      prefix = `[${ts}]`;
  }

  console[level](`${prefix} ${msg}`, ...args);
}

module.exports = {
  info: (msg, ...args) => log('log', msg, ...args),
  warn: (msg, ...args) => log('warn', msg, ...args),
  error: (msg, ...args) => log('error', msg, ...args),
  success: (msg, ...args) => log('success', msg, ...args)
};
