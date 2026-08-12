import { Router } from 'express';
import { body } from 'express-validator';
import * as driveController from '../controllers/driveController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Company routes (MUST come before /:id to avoid conflict)
router.get('/company/my-drives', authenticate, authorize('COMPANY'), driveController.getMyDrives);

router.post(
    '/',
    authenticate,
    authorize('COMPANY'),
    [
        body('title').notEmpty().withMessage('Title is required'),
        body('driveDate').notEmpty().withMessage('Drive date is required'),
        body('lastDateToApply').notEmpty().withMessage('Last date to apply is required'),
        body('roles').isArray({ min: 1 }).withMessage('At least one role is required'),
    ],
    driveController.createDrive
);

router.put('/:id', authenticate, authorize('COMPANY'), driveController.updateDrive);
router.delete('/:id', authenticate, authorize('COMPANY'), driveController.deleteDrive);

// Public routes (after specific routes)
router.get('/', authenticate, driveController.getAllDrives);
router.get('/:id', authenticate, driveController.getDriveById);

export default router;
