const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '../data');
const JOBS_FILE = path.join(DATA_DIR, 'jobs.json');

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readAll() {
  ensureDir();
  if (!fs.existsSync(JOBS_FILE)) return {};
  try {
    return JSON.parse(fs.readFileSync(JOBS_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

function writeAll(jobs) {
  ensureDir();
  fs.writeFileSync(JOBS_FILE, JSON.stringify(jobs, null, 2));
}

const jobStore = {
  get(id) {
    return readAll()[id] || null;
  },

  getAll(filter = {}) {
    const all = Object.values(readAll());
    if (filter.status) return all.filter(j => j.status === filter.status);
    return all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },

  save(job) {
    const all = readAll();
    all[job.id] = { ...job, updatedAt: new Date().toISOString() };
    writeAll(all);
    return all[job.id];
  },

  delete(id) {
    const all = readAll();
    delete all[id];
    writeAll(all);
  },

  getPending() {
    return Object.values(readAll()).filter(j =>
      j.status === 'pending' || j.status === 'processing'
    );
  }
};

module.exports = jobStore;
