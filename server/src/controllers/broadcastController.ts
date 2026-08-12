import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const createBroadcast = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { driveId, title, content, targetStatus } = req.body;
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // Verify company ownership of the drive
        const company = await prisma.company.findUnique({
            where: { userId }
        });

        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        // If driveId is provided, check ownership
        if (driveId) {
            const drive = await prisma.jobDrive.findUnique({
                where: { id: driveId }
            });

            if (!drive || drive.companyId !== company.id) {
                res.status(403).json({ success: false, message: 'Not authorized or drive not found' });
                return;
            }
        }

        const broadcast = await prisma.broadcast.create({
            data: {
                companyId: company.id,
                driveId: driveId || null,
                title,
                content,
                targetStatus: targetStatus || null
            },
            include: {
                company: {
                    select: { companyName: true, logoUrl: true }
                },
                drive: {
                    select: { title: true }
                }
            }
        });

        // Also create notifications for targeted applicants
        if (driveId) {
            const where: any = { driveId };
            if (targetStatus && targetStatus !== 'all') {
                where.status = targetStatus;
            }

            const applications = await prisma.application.findMany({
                where,
                include: { student: { select: { userId: true } } }
            });

            const notificationData = applications.map(app => ({
                userId: app.student.userId,
                title: `Broadcast from ${company.companyName}: ${title}`,
                message: content,
                type: 'INFO' as any,
                link: `/student/applications`
            }));

            if (notificationData.length > 0) {
                await prisma.notification.createMany({
                    data: notificationData
                });
            }
        }

        res.status(201).json({ success: true, data: broadcast });
    } catch (error) {
        console.error('Create broadcast error:', error);
        res.status(500).json({ success: false, message: 'Failed to send broadcast' });
    }
};

export const getMyBroadcasts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const company = await prisma.company.findUnique({
            where: { userId }
        });

        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const broadcasts = await prisma.broadcast.findMany({
            where: { companyId: company.id },
            include: {
                drive: { select: { title: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: broadcasts });
    } catch (error) {
        console.error('Get my broadcasts error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch broadcasts' });
    }
};

export const getStudentBroadcasts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        const student = await prisma.student.findUnique({
            where: { userId },
            include: {
                applications: {
                    select: { driveId: true }
                }
            }
        });

        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const studentApps = await prisma.application.findMany({
            where: { studentId: student.id },
            select: { driveId: true, status: true }
        });

        const broadcasts = await prisma.broadcast.findMany({
            where: {
                OR: [
                    ...studentApps.map(app => ({
                        driveId: app.driveId,
                        OR: [
                            { targetStatus: null },
                            { targetStatus: 'all' as any },
                            { targetStatus: app.status }
                        ]
                    })),
                    // General broadcasts from companies where student applied (no specific drive)
                    {
                        company: { drives: { some: { applications: { some: { studentId: student.id } } } } },
                        driveId: null
                    }
                ]
            },
            include: {
                company: { select: { companyName: true, logoUrl: true } },
                drive: { select: { title: true } }
            },
            orderBy: { createdAt: 'desc' }
        });

        const transformedBroadcasts = broadcasts.map(b => ({
            ...b,
            companyName: b.company.companyName,
            companyLogo: b.company.logoUrl,
            driveTitle: b.drive?.title || null
        }));

        res.json({ success: true, data: transformedBroadcasts });
    } catch (error) {
        console.error('Get student broadcasts error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch broadcasts' });
    }
};
