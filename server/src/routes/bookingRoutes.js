import { Router } from 'express';
import { body, header, param, query } from 'express-validator';
import { BOOKING_STATUSES } from '../models/Booking.js';
import {
  create,
  getOne,
  history,
  list,
  pay,
  receipt,
  updateStatus
} from '../controllers/bookingController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const bookingId = param('id')
  .isMongoId()
  .withMessage('Booking ID is invalid.');

const pageValidators = [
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
    .toInt()
];

router.get('/', protect, ...pageValidators, validateRequest, list);

router.post(
  '/',
  protect,
  authorize('customer'),
  body('serviceId').isMongoId().withMessage('Service ID is invalid.'),
  body('area')
    .isString()
    .withMessage('Area must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Area is required.'),
  body('address')
    .isString()
    .withMessage('Address must be text.')
    .bail()
    .trim()
    .isLength({ min: 5, max: 500 })
    .withMessage('Address must be 5 to 500 characters.'),
  body('scheduledAt')
    .isString()
    .withMessage('Scheduled time must be text.')
    .bail()
    .isISO8601()
    .withMessage('Scheduled time must be an ISO 8601 date.'),
  body('notes')
    .optional({ nullable: true })
    .isString()
    .withMessage('Notes must be text.')
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Notes cannot exceed 2000 characters.'),
  validateRequest,
  create
);

router.patch(
  '/:id/status',
  protect,
  bookingId,
  body('status')
    .isString()
    .withMessage('Status must be text.')
    .bail()
    .isIn(BOOKING_STATUSES)
    .withMessage('Invalid booking status.'),
  body('reason')
    .optional({ nullable: true })
    .isString()
    .withMessage('Reason must be text.')
    .bail()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Reason cannot exceed 1000 characters.'),
  validateRequest,
  updateStatus
);

router.get(
  '/:id/history',
  protect,
  bookingId,
  validateRequest,
  history
);

router.get(
  '/:id/receipt',
  protect,
  bookingId,
  validateRequest,
  receipt
);

router.post(
  '/:id/pay',
  protect,
  authorize('customer'),
  bookingId,
  header('Idempotency-Key')
    .isString()
    .withMessage('Idempotency-Key header is required.')
    .bail()
    .trim()
    .isLength({ min: 8, max: 64 })
    .withMessage('Idempotency-Key must be 8 to 64 characters.'),
  validateRequest,
  pay
);

router.get('/:id', protect, bookingId, validateRequest, getOne);

export default router;
