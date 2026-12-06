import multer from 'multer';

const allowedMimeTypes = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png'
]);

const storage = multer.memoryStorage();

const uploader = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 3
  },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      const error = new Error('Only PDF, JPEG, and PNG documents are allowed.');
      error.statusCode = 400;
      return callback(error);
    }

    callback(null, true);
  }
});

export const uploadDocuments = uploader.array('documents', 3);

const allowedProfileImageTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp'
]);

const profilePictureUploader = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 6,
    fieldSize: 10 * 1024
  },
  fileFilter(req, file, callback) {
    if (!allowedProfileImageTypes.has(file.mimetype)) {
      const error = new Error('Profile picture must be JPG, PNG, or WebP.');
      error.statusCode = 400;
      return callback(error);
    }

    callback(null, true);
  }
});

export const uploadProfilePicture = profilePictureUploader.single('profilePicture');
