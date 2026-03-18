const fs = require('fs');
const path = require('path');
const config = require('../../core/config');

class LocalStorageAdapter {
  constructor() {
    // Resolve relative to this file to be safe regardless of where Node is started
    // __dirname = backend/src/infrastructure/storage -> up 3 levels to backend 
    this.baseUploadsDir = path.resolve(__dirname, '../../../data/uploads');
  }

  /**
   * Download a video from a remote URL and save it to Local Storage.
   * Returns the public URL for the stored file.
   */
  async storeVideoFromUrl(remoteUrl, filename) {
    const fetch = (...args) => import('node-fetch').then(({ default: f }) => f(...args));
    const response = await fetch(remoteUrl);
    if (!response.ok) throw new Error(`Failed to fetch video: ${response.statusText}`);

    const buffer = Buffer.from(await response.arrayBuffer());
    
    const videoDir = path.join(this.baseUploadsDir, 'videos');
    
    // Ensure directory exists
    if (!fs.existsSync(videoDir)) {
      fs.mkdirSync(videoDir, { recursive: true });
    }
    
    const filePath = path.join(videoDir, filename);
    fs.writeFileSync(filePath, buffer);

    // Return the public URL
    return `${config.apiUrl}/uploads/videos/${filename}`;
  }

  async storeAudioFromBuffer(buffer, filename) {
    if (!buffer) return null;

    const audioDir = path.join(this.baseUploadsDir, 'audio');
    
    // Ensure directory exists
    if (!fs.existsSync(audioDir)) {
      fs.mkdirSync(audioDir, { recursive: true });
    }

    const filePath = path.join(audioDir, filename);
    fs.writeFileSync(filePath, buffer);

    // Return the public URL
    return `${config.apiUrl}/uploads/audio/${filename}`;
  }
}

module.exports = new LocalStorageAdapter();
