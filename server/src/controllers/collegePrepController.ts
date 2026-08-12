import { Request, Response } from 'express';
import prisma from '../config/database';
import bcrypt from 'bcryptjs';
import { hybridCache } from '../utils/cache';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

export async function getCollegeFromUser(userId: string) {
    const cacheKey = `college:user:${userId}`;
    let college = await hybridCache.get<any>(cacheKey);
    if (college) return college;

    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { college: true }
    });
    if (!user?.college) return null;

    await hybridCache.set(cacheKey, user.college, 300); // Cache 5 min
    return user.college;
}

export const createMockSession = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { mentor, topic, date, time } = req.body;

        const session = await prisma.mockSession.create({
            data: {
                collegeId: college.id,
                mentor,
                topic,
                date,
                time,
                status: 'AVAILABLE'
            }
        });

        res.status(201).json({ success: true, message: 'Mock session created', data: session });
    } catch (error) {
        console.error('Create mock session error:', error);
        res.status(500).json({ success: false, message: 'Failed to create mock session' });
    }
};

export const deleteMockSession = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }
        const { id } = req.params;

        await prisma.mockSession.deleteMany({
            where: {
                id: id as string,
                collegeId: college.id
            }
        });

        res.json({ success: true, message: 'Mock session deleted' });
    } catch (error) {
        console.error('Delete mock session error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete mock session' });
    }
};

export const createPrepResource = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const {
            title,
            type,
            category,
            description,
            url,
            instructor,
            thumbnail,
            duration,
            questions,
            difficulty
        } = req.body;

        const resource = await prisma.prepResource.create({
            data: {
                collegeId: college.id,
                title,
                type: type || 'VIDEO',
                category,
                description,
                url,
                instructor,
                thumbnail,
                duration,
                questions: questions ? parseInt(questions.toString()) : null,
                difficulty,
                rating: 5.0
            }
        });

        res.status(201).json({ success: true, message: 'Preparation resource added', data: resource });
    } catch (error) {
        console.error('Create prep resource error:', error);
        res.status(500).json({ success: false, message: 'Failed to add resource' });
    }
};

export const deletePrepResource = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }
        const { id } = req.params;

        await prisma.prepResource.deleteMany({
            where: {
                id: id as string,
                collegeId: college.id
            }
        });

        res.json({ success: true, message: 'Resource deleted' });
    } catch (error) {
        console.error('Delete prep resource error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete resource' });
    }
};

export const getPrepAndMockData = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const userRole = (req as any).user?.role;

        let collegeId: string | undefined;

        if (userRole === 'COLLEGE') {
            const college = await getCollegeFromUser(userId);
            collegeId = college?.id;
        } else if (userRole === 'STUDENT') {
            const student = await prisma.student.findUnique({
                where: { userId },
                select: { collegeId: true }
            });
            collegeId = student?.collegeId;
        }

        if (!collegeId) {
            res.status(404).json({ success: false, message: 'College connection not found' });
            return;
        }

        const [sessions, resources] = await Promise.all([
            prisma.mockSession.findMany({
                where: { collegeId },
                orderBy: { createdAt: 'desc' }
            }),
            prisma.prepResource.findMany({
                where: {
                    collegeId,
                    // If student, only show approved. If college, show all (except rejected maybe)
                    ...(userRole === 'STUDENT' ? { status: 'APPROVED' } : { status: { in: ['APPROVED', 'PENDING'] } })
                },
                include: {
                    alumni: {
                        include: { user: { select: { name: true, avatar: true } } }
                    }
                },
                orderBy: { createdAt: 'desc' }
            })
        ]);

        res.json({ success: true, data: { sessions, resources } });
    } catch (error) {
        console.error('Get prep/mock data error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch preparation data' });
    }
};

