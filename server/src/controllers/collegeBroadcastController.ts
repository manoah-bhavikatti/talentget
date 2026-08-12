import { Request, Response } from 'express';
import prisma from '../config/database';

// Helper to get college from user ID
async function getCollegeFromUser(userId: string) {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        include: { college: true }
    });
    if (!user?.college) return null;
    return user.college;
}

// TPO sends bulk notification/broadcast to students
export const sendBulkNotification = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        const {
            title,
            content,
            priority,
            targetDepartments,
            targetYears,
            targetPlacedOnly,
            targetUnplacedOnly
        } = req.body;

        if (!title || !content) {
            res.status(400).json({ success: false, message: 'Title and content are required' });
            return;
        }

        // Build student filter
        const studentWhere: any = { collegeId: college.id };

        if (targetDepartments && targetDepartments.length > 0) {
            studentWhere.department = { in: targetDepartments };
        }

        if (targetYears && targetYears.length > 0) {
            studentWhere.year = { in: targetYears.map((y: string) => parseInt(y)) };
        }

        if (targetPlacedOnly) {
            studentWhere.isPlaced = true;
        } else if (targetUnplacedOnly) {
            studentWhere.isPlaced = false;
        }

        // Find all matching students
        const students = await prisma.student.findMany({
            where: studentWhere,
            select: {
                userId: true,
                user: { select: { name: true } }
            }
        });

        if (students.length === 0) {
            res.status(400).json({ success: false, message: 'No students match the selected criteria' });
            return;
        }

        // Create broadcast record
        const broadcast = await prisma.collegeBroadcast.create({
            data: {
                collegeId: college.id,
                title,
                content,
                priority: priority || 'NORMAL',
                targetDepartments: targetDepartments || [],
                targetYears: targetYears?.map((y: string) => parseInt(y)) || [],
                targetPlacedOnly: targetPlacedOnly || false,
                targetUnplacedOnly: targetUnplacedOnly || false,
                sentCount: students.length
            }
        });

        // Create individual notifications for each student
        const notificationType = priority === 'URGENT' ? 'WARNING' : 'INFO';
        const notificationData = students.map(student => ({
            userId: student.userId,
            title: `📢 ${title}`,
            message: content,
            type: notificationType as any,
            link: '/student/dashboard'
        }));

        await prisma.notification.createMany({
            data: notificationData
        });

        res.status(201).json({
            success: true,
            message: `Notification sent to ${students.length} students successfully`,
            data: {
                broadcast,
                recipientCount: students.length
            }
        });
    } catch (error) {
        console.error('Send bulk notification error:', error);
        res.status(500).json({ success: false, message: 'Failed to send notifications' });
    }
};

// Get broadcast history for college
export const getBroadcastHistory = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        const broadcasts = await prisma.collegeBroadcast.findMany({
            where: { collegeId: college.id },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: broadcasts });
    } catch (error) {
        console.error('Get broadcast history error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch broadcast history' });
    }
};

// Get student count preview for a filter (before sending)
export const getStudentCountPreview = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { targetDepartments, targetYears, targetPlacedOnly, targetUnplacedOnly } = req.body;

        const studentWhere: any = { collegeId: college.id };

        if (targetDepartments && targetDepartments.length > 0) {
            studentWhere.department = { in: targetDepartments };
        }
        if (targetYears && targetYears.length > 0) {
            studentWhere.year = { in: targetYears.map((y: string) => parseInt(y)) };
        }
        if (targetPlacedOnly) {
            studentWhere.isPlaced = true;
        } else if (targetUnplacedOnly) {
            studentWhere.isPlaced = false;
        }

        const count = await prisma.student.count({ where: studentWhere });

        // Also get department-wise breakdown
        const departments = await prisma.student.groupBy({
            by: ['department'],
            where: { collegeId: college.id },
            _count: { id: true }
        });

        const years = await prisma.student.groupBy({
            by: ['year'],
            where: { collegeId: college.id },
            _count: { id: true }
        });

        res.json({
            success: true,
            data: {
                count,
                departments: departments.map(d => ({ name: d.department, count: d._count.id })),
                years: years.map(y => ({ year: y.year, count: y._count.id }))
            }
        });
    } catch (error) {
        console.error('Get student count preview error:', error);
        res.status(500).json({ success: false, message: 'Failed to get preview' });
    }
};
