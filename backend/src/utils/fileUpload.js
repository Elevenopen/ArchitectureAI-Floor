const path = require('path');
const fs = require('fs');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const logger = require('./logger');

const uploadDir = process.env.UPLOAD_DIR || './uploads';
const allowedFormats = (process.env.ALLOWED_FORMATS || 'jpg,jpeg,png,pdf,dwg').split(',');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const blueprintDir = path.join(uploadDir, 'blueprints');
    if (!fs.existsSync(blueprintDir)) {
      fs.mkdirSync(blueprintDir, { recursive: true });
    }
    cb(null, blueprintDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase().substring(1);
  
  if (allowedFormats.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file format: ${ext}. Allowed formats: ${allowedFormats.join(', ')}`));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

const deleteFile = (filepath) => {
  try {
    const fullPath = path.join(uploadDir, filepath);
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      logger.info(`File deleted: ${filepath}`);
    }
  } catch (error) {
    logger.error(`Error deleting file: ${filepath}`, error);
  }
};

module.exports = {
  upload,
  deleteFile,
  uploadDir
};
