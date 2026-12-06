import { Router } from 'express';
import { getWallet } from '../controllers/walletController.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.get('/', protect, getWallet);

export default router;
