/**
 * Background poller — checks PROCESSING generations every 10s
 * and completes them when Veo finishes.
 */
const generationRepo    = require('./db/GenerationRepository');
const veoAdapter        = require('./ai/GoogleVeoAdapter');
const storageAdapter    = require('./storage/LocalStorageAdapter');

const POLL_INTERVAL_MS = 10_000;
let timer = null;

async function tick() {
  let pending;
  try {
    pending = await generationRepo.findPending();
  } catch (err) {
    console.error('[poller] DB error finding pending:', err.message);
    return;
  }

  if (!pending.length) return;

  await Promise.allSettled(pending.map(gen => processGeneration(gen)));
}

async function processGeneration(gen) {
  if (!gen.videoJobId) return; // not submitted to Veo yet

  try {
    const result = await veoAdapter.pollJob(gen.videoJobId);

    if (result.status === 'processing') return; // still running

    if (result.status === 'failed') {
      await generationRepo.setFailed(gen.id, result.error || 'Veo generation failed');
      console.error(`[poller] Generation ${gen.id} failed: ${result.error}`);
      return;
    }

    // Completed — persist video to Local Storage (or keep Veo URL as fallback)
    let videoUrl = result.videoUrl;
    try {
      const filename = `${gen.id}-${Date.now()}.mp4`;
      videoUrl = await storageAdapter.storeVideoFromUrl(result.videoUrl, filename);
    } catch (storageErr) {
      console.warn(`[poller] Storage upload failed, using Veo URL directly: ${storageErr.message}`);
    }

    await generationRepo.setCompleted(gen.id, { videoUrl, audioUrl: null });
    console.log(`[poller] Generation ${gen.id} completed ✓`);
  } catch (err) {
    console.error(`[poller] Error processing generation ${gen.id}:`, err.message);
  }
}

const poller = {
  start() {
    if (timer) return;
    console.log('[poller] Started (interval: 10s)');
    timer = setInterval(tick, POLL_INTERVAL_MS);
    // Run immediately on start
    tick();
  },
  stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
};

module.exports = poller;
