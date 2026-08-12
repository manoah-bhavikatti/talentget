import { Request, Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const createExternalApplication = async (req: AuthRequest, res: Response) => {
    try {
        const { companyName, roleTitle, location, jobUrl, source, status, appliedAt, notes } = req.body;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student profile not found' });
        }

        const application = await prisma.externalApplication.create({
            data: {
                studentId: student.id,
                companyName,
                roleTitle,
                location,
                jobUrl,
                source,
                status: status || 'APPLIED',
                appliedAt: appliedAt ? new Date(appliedAt) : new Date(),
                notes,
            },
        });

        res.status(201).json({ success: true, data: application });
    } catch (error) {
        console.error('Create external application error:', error);
        res.status(500).json({ success: false, message: 'Failed to create application' });
    }
};

export const getExternalApplications = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            return res.status(404).json({ success: false, message: 'Student profile not found' });
        }

        const applications = await prisma.externalApplication.findMany({
            where: { studentId: student.id },
            orderBy: { appliedAt: 'desc' },
        });

        res.json({ success: true, data: applications });
    } catch (error) {
        console.error('Get external applications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications' });
    }
};

export const updateExternalApplication = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        const { status, notes, jobUrl, location, roleTitle, companyName, appliedAt, source } = req.body;

        const application = await prisma.externalApplication.update({
            where: { id },
            data: {
                status,
                notes,
                jobUrl,
                location,
                roleTitle,
                companyName,
                appliedAt: appliedAt ? new Date(appliedAt) : undefined,
                source,
            },
        });

        res.json({ success: true, data: application });
    } catch (error) {
        console.error('Update external application error:', error);
        res.status(500).json({ success: false, message: 'Failed to update application' });
    }
};

export const deleteExternalApplication = async (req: AuthRequest, res: Response) => {
    try {
        const id = req.params.id as string;
        await prisma.externalApplication.delete({
            where: { id },
        });

        res.json({ success: true, message: 'Application deleted successfully' });
    } catch (error) {
        console.error('Delete external application error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete application' });
    }
};
