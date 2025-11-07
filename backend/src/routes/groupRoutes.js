import { Router } from 'express';

import {
  createGroup,
  getGroup,
  joinGroup,
  removeMember,
  listGroups,
} from '../controllers/groupController.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware);

router.post('/create', createGroup);
router.post('/join', joinGroup);
router.get('/:id', getGroup);
router.delete('/:id/member/:userId', removeMember);
router.get('/', listGroups);

export default router;
