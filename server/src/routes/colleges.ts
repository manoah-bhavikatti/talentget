import { Router } from 'express';
import * as collegeDashboardController from '../controllers/collegeDashboardController';
import * as collegeStudentController from '../controllers/collegeStudentController';
import * as collegePrepController from '../controllers/collegePrepController';
import * as collegeAttendanceController from '../controllers/collegeAttendanceController';
import * as collegeBroadcastController from '../controllers/collegeBroadcastController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Only COLLEGE role can access
router.use(authenticate, authorize('COLLEGE'));

router.get('/dashboard-stats', collegeDashboardController.getDashboardStats);
router.get('/applications', collegeDashboardController.getRecentApplications);
router.get('/drives', collegeDashboardController.getCollegeDrives);
router.get('/students', collegeStudentController.getCollegeStudents);
router.put('/profile', collegeDashboardController.updateCollegeProfile);
router.post('/import-students', collegeStudentController.importStudents);
router.post('/add-student', collegeStudentController.addSingleStudent);

// Bulk Notification / Broadcast
router.post('/broadcasts/send', collegeBroadcastController.sendBulkNotification);
router.get('/broadcasts/history', collegeBroadcastController.getBroadcastHistory);
router.post('/broadcasts/preview', collegeBroadcastController.getStudentCountPreview);

// Mock & Prep management
router.get('/prep-mock', collegePrepController.getPrepAndMockData);
router.post('/mock-sessions', collegePrepController.createMockSession);
router.delete('/mock-sessions/:id', collegePrepController.deleteMockSession);
router.post('/prep-resources', collegePrepController.createPrepResource);
router.delete('/prep-resources/:id', collegePrepController.deletePrepResource);
router.get('/pending-resources', collegeDashboardController.getPendingContributions);
router.patch('/review-resource/:id', collegeDashboardController.reviewContribution);
// Attendance marking (Shared by College Admin and Student Self-Check-in)
router.post('/mark-attendance', authenticate, authorize('COLLEGE', 'STUDENT'), collegeAttendanceController.markAttendance);
// View Attendance for a drive
router.get('/drives/:id/attendance', collegeAttendanceController.getDriveAttendance);

// Student Approvals
router.patch('/approve-student/:id', collegeStudentController.approveStudent);
router.delete('/reject-student/:id', collegeStudentController.rejectStudent);

export default router;

