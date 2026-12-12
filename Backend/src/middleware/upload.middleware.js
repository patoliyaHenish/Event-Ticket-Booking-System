import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import multer from 'multer';

export const uploadsDir = fileURLToPath(
  new URL('../../uploads/', import.meta.url)
);

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: uploadsDir,
  filename: (_req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
    callback(null, uniqueName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
      callback(
        new Error('Only JPG, PNG, and WEBP images are allowed.')
      );
      return;
    }

    callback(null, true);
  }
});

export const uploadEventImage = (req, res, next) =>
  upload.single('image')(req, res, (error) => {
    if (error) {
      return res.status(400).json({
        message: error.message || 'Unable to upload event image.'
      });
    }

    if (req.file) {
      req.body = req.body || {};
      req.body.image_url = `/uploads/${req.file.filename}`;
    }

    return next();
  });
