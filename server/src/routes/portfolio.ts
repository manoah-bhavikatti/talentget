import { Router } from 'express';
import { body } from 'express-validator';
import * as portfolioController from '../controllers/portfolioController';
import { authenticate, authorize } from '../middleware/auth';

const router = Router();

// All routes require student authentication
const studentAuth = [authenticate, authorize('STUDENT')];

// ============== PORTFOLIO OVERVIEW ==============
router.get('/', studentAuth, portfolioController.getPortfolio);

// ============== SKILLS ==============
router.get('/skills', studentAuth, portfolioController.getSkills);

router.post(
    '/skills',
    studentAuth,
    [
        body('name').notEmpty().withMessage('Skill name is required'),
        body('level').optional().isIn(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'EXPERT']),
    ],
    portfolioController.addSkill
);

router.put('/skills/:id', studentAuth, portfolioController.updateSkill);
router.delete('/skills/:id', studentAuth, portfolioController.deleteSkill);

// ============== CERTIFICATIONS ==============
router.get('/certifications', studentAuth, portfolioController.getCertifications);

router.post(
    '/certifications',
    studentAuth,
    [
        body('title').notEmpty().withMessage('Certification title is required'),
        body('issuingOrg').notEmpty().withMessage('Issuing organization is required'),
    ],
    portfolioController.addCertification
);

router.put('/certifications/:id', studentAuth, portfolioController.updateCertification);
router.delete('/certifications/:id', studentAuth, portfolioController.deleteCertification);

// ============== DOCUMENTS ==============
router.get('/documents', studentAuth, portfolioController.getDocuments);

router.post(
    '/documents',
    studentAuth,
    [
        body('name').notEmpty().withMessage('Document name is required'),
        body('type').notEmpty().isIn([
            'RESUME', 'MARKSHEET_10TH', 'MARKSHEET_12TH', 'DEGREE_CERTIFICATE',
            'ID_PROOF', 'RECOMMENDATION_LETTER', 'PORTFOLIO', 'OTHER'
        ]).withMessage('Valid document type is required'),
        body('fileUrl').notEmpty().withMessage('File URL is required'),
    ],
    portfolioController.addDocument
);

router.patch('/documents/:id/primary', studentAuth, portfolioController.setPrimaryDocument);
router.delete('/documents/:id', studentAuth, portfolioController.deleteDocument);

export default router;
