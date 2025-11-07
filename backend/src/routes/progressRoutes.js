import { Router } from 'express';

import {
  getGroupProgress,
  getUserProgress,
  logProgress,
  getGroupSummary,
} from '../controllers/progressController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/log', logProgress);
router.get('/group/:groupId', getGroupProgress);
router.get('/user/:userId', getUserProgress);
router.get('/group/:groupId/summary', getGroupSummary);

export default router;
