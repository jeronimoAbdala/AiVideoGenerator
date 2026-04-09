const fs   = require('fs');
const path = require('path');
const http  = require('http');
const https = require('https');
const config = require('../../core/config');

class LocalStorageAdapter {
  constructor() {
    this.baseUploadsDir = path.resolve(__dirname, '../../../data/uploads');
  }

  /**
   * Download a video from a remote URL and save it to disk.
   * Returns the public URL for the stored file.
   */
  storeVideoFromUrl(remoteUrl, filename) {
    return new Promise((resolve, reject) => {
      const videoDir  = path.join(this.baseUploadsDir, 'videos');
      if (!fs.existsSync(videoDir)) fs.mkdirSync(videoDir, { recursive: true });

      const filePath  = path.join(videoDir, filename);
      const fileStream = fs.createWriteStream(filePath);

      const protocol = remoteUrl.startsWith('https') ? https : http;

      const request = protocol.get(remoteUrl, (response) => {
        if (response.statusCode === 301 || response.statusCode === 302) {
          // Follow redirect
          fileStream.close();
          fs.unlinkSync(filePath);
          this.storeVideoFromUrl(response.headers.location, filename).then(resolve).catch(reject);
          return;
        }

        if (response.statusCode !== 200) {
          fileStream.close();
          fs.unlinkSync(filePath);
          reject(new Error(`HTTP ${response.statusCode} fetching video from Veo`));
          return;
        }

        response.pipe(fileStream);

        fileStream.on('finish', () => {
          fileStream.close();
          const stat = fs.statSync(filePath);
          if (stat.size === 0) {
            fs.unlinkSync(filePath);
            reject(new Error('Downloaded video file is empty'));
            return;
          }
          resolve(`${config.apiUrl}/uploads/videos/${filename}`);
        });

        fileStream.on('error', (err) => {
          fs.unlink(filePath, () => {});
          reject(err);
        });
      });

      request.on('error', (err) => {
        fs.unlink(filePath, () => {});
        reject(err);
      });

      request.setTimeout(60_000, () => {
        request.destroy();
        fs.unlink(filePath, () => {});
        reject(new Error('Video download timed out after 60s'));
      });
    });
  }

  storeAudioFromBuffer(buffer, filename) {
    if (!buffer) return Promise.resolve(null);

    const audioDir = path.join(this.baseUploadsDir, 'audio');
    if (!fs.existsSync(audioDir)) fs.mkdirSync(audioDir, { recursive: true });

    const filePath = path.join(audioDir, filename);
    fs.writeFileSync(filePath, buffer);
    return Promise.resolve(`${config.apiUrl}/uploads/audio/${filename}`);
  }
}

module.exports = new LocalStorageAdapter();
