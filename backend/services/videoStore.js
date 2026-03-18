const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const VIDEOS_FILE = path.join(DATA_DIR, 'videos.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readAll() {
  ensureDir();
  if (!fs.existsSync(VIDEOS_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(VIDEOS_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function writeAll(videos) {
  ensureDir();
  fs.writeFileSync(VIDEOS_FILE, JSON.stringify(videos, null, 2));
}

const videoStore = {
  get(id) {
    return readAll()[id] || null;
  },

  getAll() {
    return Object.values(readAll()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  save(video) {
    const all = readAll();
    all[video.id] = video;
    writeAll(all);
    return video;
  },

  delete(id) {
    const all = readAll();
    delete all[id];
    writeAll(all);
  }
};

module.exports = videoStore;
