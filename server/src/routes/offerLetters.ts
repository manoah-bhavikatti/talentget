import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth';
import * as offerLetterController from '../controllers/offerLetterController';

const router = Router();

router.use(authenticate);

// Company routes
router.post('/send', authorize('COMPANY'), offerLetterController.sendOfferLetter);
router.get('/company', authorize('COMPANY'), offerLetterController.getCompanyOfferLetters);

// Student routes
router.get('/student', authorize('STUDENT'), offerLetterController.getStudentOfferLetters);
router.put('/:id/accept', authorize('STUDENT'), offerLetterController.acceptOfferLetter);
router.put('/:id/decline', authorize('STUDENT'), offerLetterController.declineOfferLetter);

// College routes
router.get('/college', authorize('COLLEGE'), offerLetterController.getCollegeOfferLetters);

export default router;
