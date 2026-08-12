import { Router } from 'express';
import * as studentController from '../controllers/studentController';
import * as collegeController from '../controllers/collegeController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Student routes
router.get('/profile', authenticate, authorize('STUDENT'), studentController.getStudentProfile);
router.put('/profile', authenticate, authorize('STUDENT'), studentController.updateStudentProfile);
router.get('/mock-sessions', authenticate, authorize('STUDENT'), collegeController.getPrepAndMockData);

// College routes
router.get('/college/students', authenticate, authorize('COLLEGE'), studentController.getCollegeStudents);
router.get('/college/stats', authenticate, authorize('COLLEGE'), studentController.getPlacementStats);

export default router;
