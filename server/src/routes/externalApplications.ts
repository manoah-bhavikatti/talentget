import express from 'express';
import { createExternalApplication, getExternalApplications, updateExternalApplication, deleteExternalApplication } from '../controllers/externalApplicationsController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

// Get all applications
router.get('/', authenticate, getExternalApplications);

// Create new external application
router.post('/', authenticate, createExternalApplication);

// Manage specific application
router.patch('/:id', authenticate, updateExternalApplication);
router.delete('/:id', authenticate, deleteExternalApplication);

export default router;
