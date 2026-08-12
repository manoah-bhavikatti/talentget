import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    createBroadcast,
    getMyBroadcasts,
    getStudentBroadcasts
} from '../controllers/broadcastController';

const router = Router();

router.use(authenticate);

router.post('/', createBroadcast);
router.get('/my', getMyBroadcasts);
router.get('/student', getStudentBroadcasts);

export default router;
