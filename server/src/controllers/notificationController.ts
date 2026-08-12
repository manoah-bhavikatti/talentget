import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import webpush from 'web-push';

// Helper: typed prisma operations for PushSubscription (avoids Prisma adapter type inference issues)
const db = prisma as any;

// Initialize VAPID only if keys are present — prevents server crash if env vars missing
if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    webpush.setVapidDetails(
        process.env.VAPID_EMAIL || 'mailto:admin@campusconnect.in',
        process.env.VAPID_PUBLIC_KEY,
        process.env.VAPID_PRIVATE_KEY
    );
}


// GET /notifications/vapid-public-key — frontend needs this to subscribe
export const getVapidPublicKey = async (_req: AuthRequest, res: Response): Promise<void> => {
    res.json({ success: true, data: { publicKey: process.env.VAPID_PUBLIC_KEY } });
};

// POST /notifications/subscribe — save user's push subscription
export const subscribePush = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const { endpoint, keys } = req.body;
        if (!endpoint || !keys?.p256dh || !keys?.auth) {
            res.status(400).json({ success: false, message: 'Invalid subscription data' });
            return;
        }
        // Upsert so re-subscribe from same device doesn't duplicate
        await db.pushSubscription.upsert({
            where: { endpoint },
            update: { p256dh: keys.p256dh, auth: keys.auth, userId: req.user.id },
            create: { userId: req.user.id, endpoint, p256dh: keys.p256dh, auth: keys.auth },
        });
        res.json({ success: true, message: 'Subscribed to push notifications' });
    } catch (error) {
        console.error('Subscribe push error:', error);
        res.status(500).json({ success: false, message: 'Failed to subscribe' });
    }
};

// POST /notifications/unsubscribe — remove push subscription
export const unsubscribePush = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const { endpoint } = req.body;
        if (endpoint) {
            await db.pushSubscription.deleteMany({ where: { endpoint, userId: req.user.id } });
        }
        res.json({ success: true, message: 'Unsubscribed' });
    } catch (error) {
        console.error('Unsubscribe push error:', error);
        res.status(500).json({ success: false, message: 'Failed to unsubscribe' });
    }
};

// Utility: send push notification to a specific user (call this from other controllers)
export const sendPushToUser = async (userId: string, title: string, body: string, url?: string) => {
    try {
        const subscriptions = await db.pushSubscription.findMany({ where: { userId } });
        const payload = JSON.stringify({ title, body, url: url || '/notifications', icon: '/logo.png', badge: '/logo.png' });
        const failed: string[] = [];
        await Promise.all(subscriptions.map(async (sub) => {
            try {
                await webpush.sendNotification({ endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } }, payload);
            } catch (err: any) {
                if (err.statusCode === 410 || err.statusCode === 404) {
                    failed.push(sub.id);
                }
            }
        }));
        // Clean up expired subscriptions
        if (failed.length > 0) {
            await db.pushSubscription.deleteMany({ where: { id: { in: failed } } });
        }
    } catch (error) {
        console.error('sendPushToUser error:', error);
    }
};

// GET /notifications — Get user notifications (in-app)
export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const limitNum = parseInt(String(req.query.limit || '20'), 10);
        const unreadOnly = req.query.unreadOnly === 'true';
        const where: any = { userId: req.user.id };
        if (unreadOnly) where.isRead = false;
        const notifications = await prisma.notification.findMany({
            where, orderBy: { createdAt: 'desc' }, take: limitNum,
        });

        // unreadCount remains the total
        const unreadCount = await prisma.notification.count({ where: { userId: req.user.id, isRead: false } });

        // Aggregate counts by link
        const unreadByLink = await prisma.notification.groupBy({
            by: ['link'],
            where: {
                userId: req.user.id,
                isRead: false,
                link: { not: null }
            },
            _count: {
                link: true
            }
        });

        const linkCounts: Record<string, number> = {};
        unreadByLink.forEach(item => {
            if (item.link) {
                linkCounts[item.link] = item._count.link;
            }
        });

        res.json({ success: true, data: { notifications, unreadCount, linkCounts } });
    } catch (error) {
        console.error('Get notifications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
    }
};

// PATCH /notifications/:id/read
export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = String(req.params.id);
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const notification = await prisma.notification.findUnique({ where: { id } });
        if (!notification || notification.userId !== req.user.id) {
            res.status(404).json({ success: false, message: 'Notification not found' }); return;
        }
        await prisma.notification.update({ where: { id }, data: { isRead: true } });
        res.json({ success: true, message: 'Notification marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update notification' });
    }
};

// PATCH /notifications/read-all
export const markAllAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        await prisma.notification.updateMany({ where: { userId: req.user.id, isRead: false }, data: { isRead: true } });
        res.json({ success: true, message: 'All notifications marked as read' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to update notifications' });
    }
};
