const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '../data/uploads');
const BASE_URL = process.env.BASE_URL || 'http://localhost:3001';

const fileStore = {
  /**
   * Build a public URL for an uploaded file by filename.
   */
  getPublicUrl(filename) {
    return `${BASE_URL}/uploads/${filename}`;
  },

  /**
   * Build a local path for an uploaded file by filename.
   */
  getLocalPath(filename) {
    return path.join(UPLOAD_DIR, filename);
  }
};

module.exports = fileStore;
