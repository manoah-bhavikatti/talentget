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

export const markAttendance = async (req: Request, res: Response): Promise<void> => {
    try {
        const { studentId, studentUserId, driveId, type, status } = req.body;
        const actingUserId = (req as any).user?.id;
        const actingUserRole = (req as any).user?.role;

        let targetStudentId: string;
        let collegeId: string;

        // Determine if this is a student marking themselves or a TPO marking a student
        if (actingUserRole === 'STUDENT') {
            // Student Self-Check-in
            const student = await prisma.student.findUnique({
                where: { userId: actingUserId },
                select: { id: true, collegeId: true, user: { select: { name: true } } }
            });
            if (!student) {
                res.status(404).json({ success: false, message: 'Student profile not found' });
                return;
            }
            targetStudentId = student.id;
            collegeId = student.collegeId;
        } else {
            // TPO Marking a student
            const college = await prisma.college.findUnique({
                where: { userId: actingUserId }
            });
            if (!college) {
                res.status(404).json({ success: false, message: 'College admin not found' });
                return;
            }
            collegeId = college.id;

            // Find student by provided ID (can be student table ID or User table ID)
            const idToSearch = studentId || studentUserId;
            const student = await prisma.student.findFirst({
                where: {
                    OR: [
                        { id: idToSearch },
                        { userId: idToSearch }
                    ]
                },
                select: { id: true, collegeId: true, user: { select: { name: true } } }
            });

            if (!student || student.collegeId !== collegeId) {
                res.status(403).json({ success: false, message: 'Student not found in your college' });
                return;
            }
            targetStudentId = student.id;
        }

        // Check if attendance already exists to avoid duplicates
        const existing = await prisma.attendance.findFirst({
            where: {
                studentId: targetStudentId,
                driveId: driveId,
                type: type || 'PPT'
            }
        });

        if (existing) {
            res.json({ success: true, message: 'Attendance already marked' });
            return;
        }

        // Create attendance record
        const attendance = await prisma.attendance.create({
            data: {
                studentId: targetStudentId,
                collegeId: collegeId,
                driveId: driveId,
                type: type || 'PPT',
                status: status || 'PRESENT',
                verifiedBy: actingUserId
            }
        });

        res.json({
            success: true,
            message: 'Attendance successfully recorded',
            data: attendance
        });

    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({ success: false, message: 'Internal server error while marking attendance' });
    }
};

export const getDriveAttendance = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        const driveId = req.params.id as string;

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const drive = await prisma.jobDrive.findUnique({
            where: { id: driveId }
        });

        if (!drive) {
            res.status(404).json({ success: false, message: 'Drive not found' });
            return;
        }

        // Get unique applicants for this drive from this college
        const applications = await prisma.application.findMany({
            where: {
                driveId: driveId,
                student: { collegeId: college.id }
            },
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true } }
                    }
                }
            }
        });

        // Deduplicate students by id
        const uniqueApplications = [];
        const seenApps = new Set();
        for (const app of applications) {
            if (!seenApps.has(app.studentId)) {
                seenApps.add(app.studentId);
                uniqueApplications.push(app);
            }
        }

        // Get attendance records for this drive and college
        const attendanceRecords = await prisma.attendance.findMany({
            where: {
                driveId: driveId,
                collegeId: college.id
            },
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true } }
                    }
                }
            }
        });

        const attendanceMap = new Map();
        attendanceRecords.forEach(record => {
            attendanceMap.set(record.studentId, record);
        });

        const result = [];
        const studentsSet = new Set<string>();

        // 1. Add all applicants (either PRESENT or ABSENT)
        uniqueApplications.forEach(app => {
            studentsSet.add(app.studentId);
            const attendance = attendanceMap.get(app.studentId);
            result.push({
                studentId: app.studentId,
                name: app.student.user.name,
                email: app.student.user.email,
                rollNumber: app.student.rollNumber,
                department: app.student.department,
                status: attendance ? attendance.status : 'ABSENT',
                checkInTime: attendance ? attendance.checkInTime : null,
                type: attendance ? attendance.type : null
            });
        });

        // 2. Add students who have attendance but didn't apply (e.g. manual entry)
        attendanceRecords.forEach((record: any) => {
            if (!studentsSet.has(record.studentId)) {
                result.push({
                    studentId: record.studentId,
                    name: record.student?.user?.name || 'Unknown',
                    email: record.student?.user?.email || 'Unknown',
                    rollNumber: record.student?.rollNumber || 'N/A',
                    department: record.student?.department || 'N/A',
                    status: record.status,
                    checkInTime: record.checkInTime,
                    type: record.type
                });
            }
        });

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get drive attendance error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch attendance' });
    }
};

