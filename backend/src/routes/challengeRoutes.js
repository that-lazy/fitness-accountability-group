import { Router } from 'express';

import {
  completeChallenge,
  createChallenge,
  getGroupChallenges,
  joinChallenge,
} from '../controllers/challengeController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/create', createChallenge);
router.post('/:id/join', joinChallenge);
router.post('/:id/complete', completeChallenge);
router.get('/group/:groupId', getGroupChallenges);

export default router;
