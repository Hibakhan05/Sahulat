import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { body } from 'express-validator';
import { login, me, register, registerAdmin, updateMe } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { uploadProfilePicture } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler(req, res) {
    res.status(429).json({
      success: false,
      message: 'Too many authentication attempts. Try again later.'
    });
  }
});

const nameValidation = body('name')
  .isString()
  .withMessage('Name must be text.')
  .bail()
  .trim()
  .isLength({ min: 2, max: 100 })
  .withMessage('Name must be between 2 and 100 characters.');

const emailValidation = body('email')
  .isString()
  .withMessage('Email must be text.')
  .bail()
  .trim()
  .isEmail()
  .withMessage('Enter a valid email address.')
  .normalizeEmail();

const passwordValidation = body('password')
  .isString()
  .withMessage('Password must be text.')
  .bail()
  .isByteLength({ min: 8, max: 72 })
  .withMessage('Password must be 8 to 72 bytes long.');

const optionalContactValidation = [
  body('phone')
    .optional({ nullable: true })
    .isString()
    .withMessage('Phone must be text.')
    .bail()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone is too long.'),
  body('area')
    .optional({ nullable: true })
    .isString()
    .withMessage('Area must be text.')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Area is too long.')
];

router.post(
  '/register',
  authRateLimit,
  nameValidation,
  emailValidation,
  passwordValidation,
  body('role')
    .optional()
    .isString()
    .withMessage('Role must be text.')
    .bail()
    .isIn(['customer', 'provider'])
    .withMessage('Role must be customer or provider.'),
  optionalContactValidation,
  validateRequest,
  register
);

router.post(
  '/register-admin',
  authRateLimit,
  nameValidation,
  emailValidation,
  passwordValidation,
  body('inviteCode')
    .isString()
    .withMessage('Invite code must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Invite code is required.'),
  optionalContactValidation,
  validateRequest,
  registerAdmin
);

router.post(
  '/login',
  authRateLimit,
  emailValidation,
  body('password').isString().withMessage('Password must be text.'),
  validateRequest,
  login
);

router.get('/me', protect, me);

router.patch(
  '/me',
  protect,
  uploadProfilePicture,
  body('name')
    .optional()
    .isString()
    .withMessage('Name must be text.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters.'),
  body('email')
    .optional()
    .isString()
    .withMessage('Email must be text.')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Enter a valid email address.')
    .normalizeEmail(),
  body('phone')
    .optional()
    .isString()
    .withMessage('Phone must be text.')
    .bail()
    .trim()
    .isLength({ max: 30 })
    .withMessage('Phone is too long.'),
  body('area')
    .optional()
    .isString()
    .withMessage('Area must be text.')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Area is too long.'),
  body('currentPassword')
    .optional()
    .isString()
    .withMessage('Current password must be text.'),
  body('newPassword')
    .optional()
    .isString()
    .withMessage('New password must be text.')
    .bail()
    .isByteLength({ min: 8, max: 72 })
    .withMessage('New password must be 8 to 72 bytes long.'),
  body().custom((_, { req }) => {
    const allowedFields = new Set([
      'name',
      'email',
      'phone',
      'area',
      'currentPassword',
      'newPassword'
    ]);
    const hasUnknownField = Object.keys(req.body).some((field) => !allowedFields.has(field));
    const hasUpdate = Object.keys(req.body).length > 0 || Boolean(req.file);
    return !hasUnknownField && hasUpdate;
  }).withMessage('Provide profile fields or a profile picture to update.'),
  validateRequest,
  updateMe
);

export default router;
