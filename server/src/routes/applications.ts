import { Router } from 'express';
import { body } from 'express-validator';
import * as applicationController from '../controllers/applicationController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Student routes
router.post(
    '/apply',
    authenticate,
    authorize('STUDENT'),
    [
        body('driveId').notEmpty().withMessage('Drive ID is required'),
        body('roleId').notEmpty().withMessage('Role ID is required'),
    ],
    applicationController.applyForDrive
);

router.get('/my-applications', authenticate, authorize('STUDENT'), applicationController.getMyApplications);
router.get('/badge-counts', authenticate, authorize('STUDENT'), applicationController.getBadgeCounts);
router.patch('/:id/withdraw', authenticate, authorize('STUDENT'), applicationController.withdrawApplication);

// Company routes
router.get('/interviews', authenticate, authorize('COMPANY'), applicationController.getCompanyInterviews);
router.get('/drive/:driveId', authenticate, authorize('COMPANY'), applicationController.getDriveApplications);
router.patch(
    '/:id/status',
    authenticate,
    authorize('COMPANY'),
    [body('status').notEmpty().withMessage('Status is required')],
    applicationController.updateApplicationStatus
);

export default router;
