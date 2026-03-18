/**
 * Polls fn() until done=true or maxAttempts is reached.
 * @param {Function} fn - async fn returning { done, result }
 * @param {object} opts
 */
async function pollUntil(fn, { intervalMs = 5000, maxAttempts = 120, backoffFactor = 1.2, maxIntervalMs = 30000 } = {}) {
  let attempts = 0;
  let delay = intervalMs;

  while (attempts < maxAttempts) {
    const { done, result } = await fn();
    if (done) return result;

    await new Promise(r => setTimeout(r, delay));
    delay = Math.min(delay * backoffFactor, maxIntervalMs);
    attempts++;
  }

  throw new Error(`pollUntil: max attempts (${maxAttempts}) reached`);
}

module.exports = { pollUntil };
