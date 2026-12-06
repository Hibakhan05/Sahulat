export function notFound(req, res, next) {
  const error = new Error('Route not found.');
  error.statusCode = 404;
  next(error);
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = Number.isInteger(error.statusCode)
    ? error.statusCode
    : Number.isInteger(error.status)
      ? error.status
      : 500;
  let message = statusCode < 500 ? error.message : 'Internal server error.';

  if (error.name === 'ValidationError' || error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid request data.';
  } else if (error.name === 'MulterError') {
    statusCode = error.code === 'LIMIT_FILE_SIZE' ? 413 : 400;
    if (error.field === 'profilePicture') {
      message = error.code === 'LIMIT_FILE_SIZE'
        ? 'Profile picture must be 2 MB or smaller.'
        : 'Upload one JPG, PNG, or WebP image using the profilePicture field.';
    } else {
      message =
        error.code === 'LIMIT_FILE_SIZE'
          ? 'Each document must be 5 MB or smaller.'
          : 'Upload up to 3 PDF, JPEG, or PNG files using the documents field.';
    }
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with that value already exists.';
  }

  if (statusCode >= 500) {
    message = 'Internal server error.';
    if (process.env.NODE_ENV !== 'production') {
      console.error(error);
    }
  }

  return res.status(statusCode).json({
    success: false,
    message
  });
}
