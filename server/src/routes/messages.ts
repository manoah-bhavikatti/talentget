import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    sendMessage,
    getMessages,
    getConversations,
    getAvailableChatPartners as getChatPartners,
    getUnreadMessageCount
} from '../controllers/messageController';

const router = Router();

router.use(authenticate);

router.post('/send', sendMessage);
router.get('/unread-count', getUnreadMessageCount);
router.get('/conversations', getConversations);
router.get('/partners', getChatPartners);
router.get('/:partnerId', getMessages);

export default router;
