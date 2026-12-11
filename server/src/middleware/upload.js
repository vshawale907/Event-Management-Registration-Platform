const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const AppError = require('../utils/AppError');
const { sanitizeValue } = require('./sanitize');

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

const ALLOWED_MIME_TO_EXT = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
};

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const fallbackExt = ALLOWED_MIME_TO_EXT[file.mimetype]?.[0] || '';
    const finalExt = ext || fallbackExt;
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `${uniqueSuffix}${finalExt}`);
  },
});

const imageFileFilter = (req, file, cb) => {
  const allowedExts = ALLOWED_MIME_TO_EXT[file.mimetype];
  const ext = path.extname(file.originalname || '').toLowerCase();

  if (!allowedExts || !allowedExts.includes(ext)) {
    return cb(
      new AppError(400, 'Invalid image format. Only JPEG, PNG, WebP, and GIF images are allowed.')
    );
  }

  return cb(null, true);
};

const uploader = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

const wrapMulter = (multerMiddleware) => (req, res, next) => {
  multerMiddleware(req, res, (err) => {
    if (err) {
      return next(err);
    }
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeValue(req.body);
    }
    return next();
  });
};

const uploadSingle = (fieldName) => wrapMulter(uploader.single(fieldName));
const uploadFields = (fields) => wrapMulter(uploader.fields(fields));

const toPublicUploadPath = (file) => {
  if (!file || !file.filename) {
    return '';
  }
  return `/uploads/${file.filename}`;
};

const removeUploadedFile = (fileOrPublicPath) => {
  if (!fileOrPublicPath) {
    return;
  }

  let targetPath;
  if (typeof fileOrPublicPath === 'string') {
    if (!fileOrPublicPath.startsWith('/uploads/')) {
      return;
    }
    const filename = path.basename(fileOrPublicPath);
    targetPath = path.join(UPLOAD_DIR, filename);
  } else if (fileOrPublicPath.path) {
    targetPath = path.resolve(fileOrPublicPath.path);
  } else if (fileOrPublicPath.filename) {
    targetPath = path.join(UPLOAD_DIR, path.basename(fileOrPublicPath.filename));
  }

  if (!targetPath || !targetPath.startsWith(UPLOAD_DIR)) {
    return;
  }

  fs.unlink(targetPath, () => {});
};

const cleanupRequestUploads = (req) => {
  if (req.file) {
    removeUploadedFile(req.file);
  }
  if (req.files) {
    const fileLists = Array.isArray(req.files)
      ? [req.files]
      : Object.values(req.files);
    for (const list of fileLists) {
      for (const file of list) {
        removeUploadedFile(file);
      }
    }
  }
};

module.exports = {
  UPLOAD_DIR,
  MAX_FILE_SIZE_BYTES,
  uploadSingle,
  uploadFields,
  toPublicUploadPath,
  removeUploadedFile,
  cleanupRequestUploads,
};
