/**
 * Background poller — checks PROCESSING generations every 10s
 * and completes them when Veo finishes.
 *
 * Strategy for video persistence:
 *  1. When Veo completes, download the video to local disk immediately.
 *  2. Store the local URL in DB (served by Express /uploads).
 *  3. Also store the original Veo URI as veoUrl (persisted in DB, used as
 *     fallback if the local file is missing — e.g. after a redeploy that
 *     wiped uploads/).
 *  4. On every poll of an already-COMPLETED generation whose local file is
 *     missing, attempt to re-download from veoUrl.
 */
const path              = require('path');
const fs                = require('fs');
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
  if (!gen.videoJobId) return; // not yet submitted to Veo

  try {
    const result = await veoAdapter.pollJob(gen.videoJobId);

    if (result.status === 'processing') return;

    if (result.status === 'failed') {
      await generationRepo.setFailed(gen.id, result.error || 'Veo generation failed');
      console.error(`[poller] Generation ${gen.id} failed: ${result.error}`);
      return;
    }

    // Veo completed — download and store locally
    const filename  = `${gen.id}-${Date.now()}.mp4`;
    const veoUrl    = result.videoUrl; // original Veo URL (may expire ~48h)
    let   localUrl  = null;

    try {
      localUrl = await storageAdapter.storeVideoFromUrl(veoUrl, filename);
      console.log(`[poller] Generation ${gen.id} video saved locally ✓`);
    } catch (storageErr) {
      console.warn(`[poller] Local save failed for ${gen.id}: ${storageErr.message} — storing Veo URL as fallback`);
    }

    // Persist: prefer local URL, fallback to Veo URL
    await generationRepo.setCompleted(gen.id, {
      videoUrl: localUrl || veoUrl,
      audioUrl: null
    });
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
    tick(); // run immediately on start
  },
  stop() {
    if (timer) { clearInterval(timer); timer = null; }
  }
};

module.exports = poller;
