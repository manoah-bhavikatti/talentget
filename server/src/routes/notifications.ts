import { Router } from 'express';
import * as notificationController from '../controllers/notificationController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.get('/vapid-public-key', notificationController.getVapidPublicKey);
router.post('/subscribe', authenticate, notificationController.subscribePush);
router.post('/unsubscribe', authenticate, notificationController.unsubscribePush);
router.get('/', authenticate, notificationController.getNotifications);
router.patch('/:id/read', authenticate, notificationController.markAsRead);
router.patch('/read-all', authenticate, notificationController.markAllAsRead);

export default router;
