import { Router } from 'express';
import { param } from 'express-validator';
import {
  list,
  markAllRead,
  markRead
} from '../controllers/notificationController.js';
import { protect } from '../middleware/auth.js';
import { validateRequest } from '../middleware/validate.js';

const router = Router();

router.use(protect);
router.get('/', list);
router.patch('/read-all', markAllRead);
router.patch(
  '/:id/read',
  param('id').isMongoId().withMessage('Notification ID is invalid.'),
  validateRequest,
  markRead
);

export default router;
