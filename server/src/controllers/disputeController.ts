import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import prisma from '../config/database';

// Create Dispute
export const createDispute = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const { title, description } = req.body;

        const dispute = await prisma.dispute.create({
            data: {
                title,
                description,
                raisedBy: req.user.id,
            },
        });

        res.status(201).json({ success: true, data: dispute });
    } catch (error) {
        console.error('Create dispute error:', error);
        res.status(500).json({ success: false, message: 'Failed to create dispute' });
    }
};

// Get My Disputes
export const getMyDisputes = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const disputes = await prisma.dispute.findMany({
            where: { raisedBy: req.user.id },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: disputes });
    } catch (error) {
        console.error('Get disputes error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch disputes' });
    }
};

// Admin: Get All Disputes
export const getAllDisputes = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // In a real app, you should check for ADMIN role here
        // if (req.user?.role !== 'ADMIN') ...

        const disputes = await prisma.dispute.findMany({
            include: { user: { select: { name: true, email: true } } },
            orderBy: { createdAt: 'desc' },
        });

        res.json({ success: true, data: disputes });
    } catch (error) {
        console.error('Get all disputes error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch all disputes' });
    }
};

// Admin: Resolve Dispute
export const resolveDispute = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { status, resolution } = req.body;

        const dispute = await prisma.dispute.update({
            where: { id },
            data: { status, resolution },
        });

        res.json({ success: true, data: dispute });
    } catch (error) {
        console.error('Resolve dispute error:', error);
        res.status(500).json({ success: false, message: 'Failed to resolve dispute' });
    }
};
