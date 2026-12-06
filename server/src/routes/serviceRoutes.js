import { Router } from 'express';
import { query } from 'express-validator';
import { listServices } from '../controllers/serviceController.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.get(
  '/',
  query('category')
    .optional()
    .isString()
    .withMessage('Category must be text.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Category is too long.'),
  validateRequest,
  listServices
);

export default router;
