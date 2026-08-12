import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { saveUsernames, refreshMyStats, getCollegeProgress } from '../controllers/codingStatsController';

const router = Router();

router.put('/usernames', authenticate, saveUsernames);
router.post('/refresh', authenticate, refreshMyStats);
router.get('/progress', authenticate, getCollegeProgress);

export default router;
