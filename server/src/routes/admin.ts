import { Router } from 'express';
import * as adminController from '../controllers/adminController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// Only ADMIN can access these routes
router.use(authenticate, authorize('ADMIN'));

router.get('/colleges', adminController.getAllColleges);
router.get('/students', adminController.getAllStudents);
router.get('/companies', adminController.getAllCompanies);
router.get('/users', adminController.getAllUsers);
router.put('/college/:id/payment', adminController.updateCollegePaymentStatus);

export default router;
