import { Router } from 'express';
import { submitContactForm, getAllContactSubmissions, updateContactSubmissionStatus } from '../controllers/contactController';
import { authenticate, authorize } from '../middleware/auth';
import { contactLimiter } from '../middleware/rateLimiter';

const router = Router();

// Public route - anyone can submit contact form
router.post('/submit', contactLimiter, submitContactForm);

// Protected routes - only admin can view and manage submissions
router.get('/', authenticate, authorize('ADMIN'), getAllContactSubmissions);
router.patch('/:id/status', authenticate, authorize('ADMIN'), updateContactSubmissionStatus);

export default router;
