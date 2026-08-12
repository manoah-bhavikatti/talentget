import { Router } from 'express';
import authRoutes from './auth';
import driveRoutes from './drives';
import applicationRoutes from './applications';
import externalApplicationRoutes from './externalApplications';
import studentRoutes from './students';
import notificationRoutes from './notifications';
import portfolioRoutes from './portfolio';
import policyRoutes from './policy';
import uploadRoutes from './upload';

import paymentRoutes from './payment';
import disputeRoutes from './disputes';
import adminRoutes from './admin';
import collegeRoutes from './colleges';
import companyRoutes from './companies';
import messageRoutes from './messages';
import broadcastRoutes from './broadcasts';
import alumniRoutes from './alumni';
import mockRoutes from './mocks';
import contactRoutes from './contact';
import offerLetterRoutes from './offerLetters';
import codingStatsRoutes from './codingStats';

const router = Router();

// Health check
router.get('/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString(),
    });
});

// API Routes
router.use('/auth', authRoutes);
router.use('/drives', driveRoutes);
router.use('/applications', applicationRoutes);
router.use('/external-applications', externalApplicationRoutes);
router.use('/students', studentRoutes);
router.use('/notifications', notificationRoutes);
router.use('/portfolio', portfolioRoutes);
router.use('/policy', policyRoutes);
router.use('/upload', uploadRoutes);
router.use('/payments', paymentRoutes);
router.use('/disputes', disputeRoutes);
router.use('/admin', adminRoutes);
router.use('/college', collegeRoutes);
router.use('/company', companyRoutes);
router.use('/messages', messageRoutes);
router.use('/broadcasts', broadcastRoutes);
router.use('/alumni', alumniRoutes);
router.use('/mocks', mockRoutes);
router.use('/contact', contactRoutes);
router.use('/offer-letters', offerLetterRoutes);
router.use('/coding-stats', codingStatsRoutes);

export default router;

