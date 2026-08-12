import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { createOrder, verifyPayment, getMyPayments } from '../controllers/paymentController';

const router = Router();

router.post('/create-order', authenticate, createOrder);
router.post('/verify', authenticate, verifyPayment);
router.get('/my-payments', authenticate, getMyPayments);

export default router;
