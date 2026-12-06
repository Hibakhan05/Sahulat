import { Router } from 'express';
import { query } from 'express-validator';
import { BOOKING_STATUSES } from '../models/Booking.js';
import {
  bookings,
  stats,
  users
} from '../controllers/adminController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect, authorize('admin'));
router.get('/stats', stats);

router.get(
  '/users',
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search must be 1 to 100 characters.'),
  query('role')
    .optional()
    .isString()
    .withMessage('Role must be text.')
    .bail()
    .isIn(['customer', 'provider', 'admin'])
    .withMessage('Invalid user role.'),
  query('page')
    .optional()
    .isString()
    .withMessage('Page must be a number.')
    .bail()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),
  query('limit')
    .optional()
    .isString()
    .withMessage('Limit must be a number.')
    .bail()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
  validateRequest,
  users
);

router.get(
  '/bookings',
  query('search')
    .optional()
    .isString()
    .withMessage('Search must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Search must be 1 to 100 characters.'),
  query('status')
    .optional()
    .isString()
    .withMessage('Status must be text.')
    .bail()
    .isIn(BOOKING_STATUSES)
    .withMessage('Invalid booking status.'),
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Category is too long.'),
  query('area')
    .optional()
    .isString()
    .withMessage('Area must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Area is too long.'),
  query('dateFrom')
    .optional()
    .isString()
    .withMessage('dateFrom must be text.')
    .bail()
    .isISO8601()
    .withMessage('dateFrom must be an ISO 8601 date.'),
  query('dateTo')
    .optional()
    .isString()
    .withMessage('dateTo must be text.')
    .bail()
    .isISO8601()
    .withMessage('dateTo must be an ISO 8601 date.'),
  query('page')
    .optional()
    .isString()
    .withMessage('Page must be a number.')
    .bail()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer.')
    .toInt(),
  query('limit')
    .optional()
    .isString()
    .withMessage('Limit must be a number.')
    .bail()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100.')
    .toInt(),
  validateRequest,
  bookings
);

export default router;
