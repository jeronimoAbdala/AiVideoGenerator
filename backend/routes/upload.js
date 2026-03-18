const express = require('express');
const { uploadImage, uploadVideo } = require('../middleware/upload');
const fileStore = require('../services/fileStore');

const router = express.Router();

function handleUpload(multerFn) {
  return (req, res, next) => {
    multerFn(req, res, (err) => {
      if (err) return next({ status: 400, message: err.message });
      if (!req.file) return next({ status: 400, message: 'No file provided' });

      const { filename, originalname, size, mimetype } = req.file;
      res.json({
        fileId: filename,
        filename,
        originalname,
        size,
        mimetype,
        publicUrl: fileStore.getPublicUrl(filename),
        localPath: fileStore.getLocalPath(filename)
      });
    });
  };
}

router.post('/image', handleUpload(uploadImage));
router.post('/video', handleUpload(uploadVideo));

module.exports = router;
