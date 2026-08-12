import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    getAlumniDirectory,
    getAlumniProfile,
    updateAlumniProfile,
    getAlumniDashboardStats,
    getGroupChat,
    getMyGroupChats,
    getGroupMessages,
    sendGroupMessage,
    shareResource,
    getSharedResources,
} from '../controllers/alumniController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Alumni directory (accessible by student, college, alumni)
router.get('/directory', getAlumniDirectory);

// Alumni profile
router.get('/profile', getAlumniProfile);
router.put('/profile', updateAlumniProfile);

// Alumni dashboard stats
router.get('/dashboard-stats', getAlumniDashboardStats);

// Group chats
router.get('/group-chat', getGroupChat);
router.get('/my-group-chats', getMyGroupChats);
router.get('/group-chat/:chatId/messages', getGroupMessages);
router.post('/group-chat/send', sendGroupMessage);

// Resource sharing
router.post('/share-resource', shareResource);
router.get('/shared-resources', getSharedResources);

export default router;
