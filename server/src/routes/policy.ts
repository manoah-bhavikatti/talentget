import { Router } from 'express';
import { body } from 'express-validator';
import * as policyController from '../controllers/policyController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// College admin routes
const collegeAuth = [authenticate, authorize('COLLEGE')];

// Get college policy
router.get('/', collegeAuth, policyController.getPolicy);

// Update college policy
router.put(
    '/',
    collegeAuth,
    [
        body('minCGPA').optional().isFloat({ min: 0, max: 10 }),
        body('maxBacklogs').optional().isInt({ min: 0 }),
        body('dreamPackageThreshold').optional().isFloat({ min: 0 }),
        body('superDreamThreshold').optional().isFloat({ min: 0 }),
    ],
    policyController.updatePolicy
);

// ============== STUDENT OVERRIDES ==============

// Get all overrides
router.get('/overrides', collegeAuth, policyController.getOverrides);

// Create override
router.post(
    '/overrides',
    collegeAuth,
    [
        body('studentId').notEmpty().withMessage('Student ID is required'),
        body('overrideType').isIn([
            'ALLOW_EXTRA_APPLICATION',
            'WAIVE_ELIGIBILITY',
            'BLOCK_STUDENT',
            'ALLOW_AFTER_PLACEMENT',
            'CUSTOM_DEADLINE'
        ]).withMessage('Valid override type is required'),
        body('reason').notEmpty().withMessage('Reason is required'),
    ],
    policyController.createOverride
);

// Delete/Deactivate override
router.delete('/overrides/:id', collegeAuth, policyController.deleteOverride);

// ============== STUDENT ROUTES ==============

// Get published policy (for students)
router.get(
    '/published',
    authenticate,
    authorize('STUDENT'),
    policyController.getPublishedPolicy
);

// Check eligibility for a drive
router.get(
    '/eligibility/:driveId',
    authenticate,
    authorize('STUDENT'),
    policyController.checkEligibility
);

export default router;
