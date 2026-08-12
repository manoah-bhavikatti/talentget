import { Router } from 'express';
import * as companyController from '../controllers/companyController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Only COMPANY role can access
router.use(authenticate, authorize('COMPANY'));

router.get('/dashboard-stats', companyController.getDashboardStats);
router.get('/analytics', companyController.getAnalytics);
router.get('/invites', companyController.getInvites);
router.put('/profile', companyController.updateCompanyProfile);

export default router;
