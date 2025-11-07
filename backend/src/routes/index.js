import { Router } from 'express';

import authRoutes from './authRoutes.js';
import groupRoutes from './groupRoutes.js';
import progressRoutes from './progressRoutes.js';
import challengeRoutes from './challengeRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/groups', groupRoutes);
router.use('/progress', progressRoutes);
router.use('/challenges', challengeRoutes);

export default router;
