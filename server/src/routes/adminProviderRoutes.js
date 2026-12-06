import { Router } from 'express';
import { body, param, query } from 'express-validator';
import {
  listApplications,
  reject,
  verify
} from '../controllers/adminProviderController.js';
import { authorize, protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect, authorize('admin'));

router.get(
  '/',
  query('status')
    .optional()
    .isString()
    .withMessage('Status must be text.')
    .bail()
    .isIn(['pending', 'verified', 'rejected'])
    .withMessage('Status must be pending, verified, or rejected.'),
  validateRequest,
  listApplications
);

router.patch(
  '/:id/verify',
  param('id').isMongoId().withMessage('Provider profile ID is invalid.'),
  body().custom((value) => !value || Object.keys(value).length === 0)
    .withMessage('This endpoint does not accept a request body.'),
  validateRequest,
  verify
);

router.patch(
  '/:id/reject',
  param('id').isMongoId().withMessage('Provider profile ID is invalid.'),
  body('reason')
    .isString()
    .withMessage('Rejection reason must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Rejection reason is required and must be at most 1000 characters.'),
  validateRequest,
  reject
);

export default router;
