import { Router } from 'express';
import { body, query } from 'express-validator';
import {
  apply,
  listVerified,
  me
} from '../controllers/providerController.js';
import { authorize, protect } from '../middleware/auth.js';
import { sanitizeRequest } from '../middleware/sanitize.js';
import { uploadDocuments } from '../middleware/upload.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

const categoryFilter = query('category')
  .optional()
  .isString()
  .withMessage('Category must be text.')
  .bail()
  .trim()
  .isLength({ min: 1, max: 100 })
  .withMessage('Category is too long.');

const areaFilter = query('area')
  .optional()
  .isString()
  .withMessage('Area must be text.')
  .bail()
  .trim()
  .isLength({ min: 1, max: 100 })
  .withMessage('Area is too long.');

router.get('/', categoryFilter, areaFilter, validateRequest, listVerified);
router.get('/me', protect, authorize('provider'), me);
router.post(
  '/apply',
  protect,
  authorize('provider'),
  uploadDocuments,
  sanitizeRequest,
  body('category')
    .isString()
    .withMessage('Category must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Category is required and must be at most 100 characters.'),
  body('bio')
    .optional({ nullable: true })
    .isString()
    .withMessage('Bio must be text.')
    .bail()
    .trim()
    .isLength({ max: 2000 })
    .withMessage('Bio cannot exceed 2000 characters.'),
  validateRequest,
  apply
);

export default router;
