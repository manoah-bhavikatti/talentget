import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    createDispute,
    getMyDisputes,
    getAllDisputes,
    resolveDispute
} from '../controllers/disputeController';

const router = Router();

router.post('/', authenticate, createDispute);
router.get('/my', authenticate, getMyDisputes);

// Admin routes (should have admin check middleware in real app)
router.get('/all', authenticate, getAllDisputes);
router.put('/:id', authenticate, resolveDispute);

export default router;
