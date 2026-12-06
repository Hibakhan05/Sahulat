import { validationResult } from 'express-validator';

export function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const errors = result.array({ onlyFirstError: true }).map((error) => ({
    field: error.path,
    location: error.location,
    message: error.msg
  }));

  return res.status(400).json({
    success: false,
    message: 'Validation failed.',
    errors
  });
}
