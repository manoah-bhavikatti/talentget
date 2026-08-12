import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';

// Apply for a drive (Student only)
export const applyForDrive = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            res.status(400).json({ success: false, errors: errors.array() });
            return;
        }

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const { driveId, roleId } = req.body;

        // Get student profile
        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        // Check if drive exists and is open
        const drive = await prisma.jobDrive.findUnique({
            where: { id: driveId },
            include: { roles: true, collegeDrives: true },
        });

        if (!drive) {
            res.status(404).json({ success: false, message: 'Drive not found' });
            return;
        }

        if (drive.status === 'COMPLETED' || drive.status === 'CANCELLED') {
            res.status(400).json({ success: false, message: 'Drive is no longer accepting applications' });
            return;
        }

        // Check if deadline has passed
        if (new Date() > new Date(drive.lastDateToApply)) {
            res.status(400).json({
                success: false,
                message: 'The deadline for this drive has passed'
            });
            return;
        }

        // Check college isolation
        const isAllowedCollege = drive.collegeDrives.length === 0 ||
            drive.collegeDrives.some(cd => cd.collegeId === student.collegeId);

        if (!isAllowedCollege) {
            res.status(403).json({
                success: false,
                message: 'You are not eligible for this drive'
            });
            return;
        }

        // Check if already applied
        const existingApplication = await prisma.application.findFirst({
            where: {
                studentId: student.id,
                driveId,
                roleId,
            },
        });

        if (existingApplication) {
            res.status(400).json({ success: false, message: 'Already applied for this role' });
            return;
        }

        // Check eligibility
        if (student.cgpa < drive.minCGPA) {
            res.status(400).json({
                success: false,
                message: `Minimum CGPA requirement is ${drive.minCGPA}`
            });
            return;
        }

        if (drive.allowedDepartments.length > 0 && !drive.allowedDepartments.includes(student.department)) {
            res.status(400).json({
                success: false,
                message: 'Your department is not eligible for this drive'
            });
            return;
        }

        if (student.backlogs > drive.maxBacklogs) {
            res.status(400).json({
                success: false,
                message: `Maximum ${drive.maxBacklogs} backlog(s) allowed`
            });
            return;
        }

        // Create application
        const application = await prisma.application.create({
            data: {
                studentId: student.id,
                driveId,
                roleId,
                status: 'APPLIED',
                resumeUrl: student.resumeUrl,
            },
            include: {
                drive: {
                    include: {
                        company: {
                            select: { companyName: true, logoUrl: true },
                        },
                    },
                },
                role: true,
            },
        });

        // Create notification
        await prisma.notification.create({
            data: {
                userId: req.user.id,
                title: 'Application Submitted',
                message: `Your application for ${application.role.title} at ${application.drive.company.companyName} has been submitted successfully.`,
                type: 'SUCCESS',
                link: '/student/applications',
            },
        });

        res.status(201).json({
            success: true,
            message: 'Application submitted successfully',
            data: application,
        });
    } catch (error) {
        console.error('Apply error:', error);
        res.status(500).json({ success: false, message: 'Failed to submit application' });
    }
};

// Get student's applications
export const getMyApplications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const { status } = req.query;
        const where: any = { studentId: student.id };

        if (status && status !== 'all') {
            where.status = status;
        }

        const applications = await prisma.application.findMany({
            where,
            include: {
                drive: {
                    include: {
                        company: {
                            select: { companyName: true, logoUrl: true },
                        },
                        collegeDrives: true,
                    },
                },
                role: true,
            },
            orderBy: { updatedAt: 'desc' },
        });

        // Transform response
        const transformedApplications = applications.map(app => {
            // Check if this drive was an on-campus drive for the student
            const isOnCampus = app.drive.collegeDrives ? app.drive.collegeDrives.some(cd => cd.collegeId === student.collegeId) : false;

            return {
                id: app.id,
                drive: {
                    id: app.drive.id,
                    title: app.drive.title,
                    company: {
                        companyName: app.drive.company.companyName,
                        logoUrl: app.drive.company.logoUrl
                    }
                },
                roleId: app.roleId,
                companyName: app.drive.company.companyName,
                companyLogo: app.drive.company.logoUrl,
                driveTitle: app.drive.title,
                roleTitle: app.role.title,
                package: app.role.package,
                status: app.status,
                type: isOnCampus ? 'on-campus' : 'off-campus',
                appliedAt: app.appliedAt,
                updatedAt: app.updatedAt,
                interviewSlot: app.interviewSlot,
                feedback: app.feedback,
            };
        });

        res.json({
            success: true,
            data: transformedApplications,
        });
    } catch (error) {
        console.error('Get applications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications' });
    }
};

// Withdraw application (Student only)
export const withdrawApplication = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
        });

        const application = await prisma.application.findUnique({
            where: { id },
            include: {
                drive: {
                    include: { company: { select: { companyName: true } } },
                },
                role: true,
            },
        });

        if (!application || application.studentId !== student?.id) {
            res.status(403).json({ success: false, message: 'Application not found or not authorized' });
            return;
        }

        if (application.status === 'SELECTED' || application.status === 'REJECTED') {
            res.status(400).json({ success: false, message: 'Cannot withdraw finalized application' });
            return;
        }

        await prisma.application.update({
            where: { id },
            data: { status: 'WITHDRAWN' },
        });

        res.json({
            success: true,
            message: 'Application withdrawn successfully',
        });
    } catch (error) {
        console.error('Withdraw application error:', error);
        res.status(500).json({ success: false, message: 'Failed to withdraw application' });
    }
};

// Get applications for a drive (Company only)
export const getDriveApplications = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const driveId = req.params.driveId as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        const drive = await prisma.jobDrive.findUnique({
            where: { id: driveId },
        });

        if (!drive || drive.companyId !== company?.id) {
            res.status(403).json({ success: false, message: 'Not authorized to view these applications' });
            return;
        }

        const { status } = req.query;
        const where: any = { driveId };

        if (status && status !== 'all') {
            where.status = status;
        }

        const applications = await prisma.application.findMany({
            where,
            include: {
                student: {
                    include: {
                        user: {
                            select: { name: true, email: true, phone: true },
                        },
                        college: {
                            select: { collegeName: true },
                        },
                    },
                },
                role: true,
            },
            orderBy: { appliedAt: 'desc' },
        });

        // Transform response
        const transformedApplications = applications.map(app => ({
            id: app.id,
            studentId: app.studentId,
            studentName: app.student.user.name,
            studentEmail: app.student.user.email,
            studentPhone: app.student.user.phone,
            collegeId: app.student.collegeId,
            collegeName: app.student.college.collegeName,
            department: app.student.department,
            cgpa: app.student.cgpa,
            skills: app.student.skills,
            resumeUrl: app.resumeUrl || app.student.resumeUrl,
            roleId: app.roleId,
            roleTitle: app.role.title,
            status: app.status,
            appliedAt: app.appliedAt,
            updatedAt: app.updatedAt,
            interviewSlot: app.interviewSlot,
            feedback: app.feedback,
        }));

        res.json({
            success: true,
            data: transformedApplications,
        });
    } catch (error) {
        console.error('Get drive applications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch applications' });
    }
};

// Update application status (Company only)
export const updateApplicationStatus = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;
        const { status, feedback, interviewSlot } = req.body;

        // SEC-05: Validate status against allowed enum values
        const validStatuses = ['APPLIED', 'SHORTLISTED', 'INTERVIEW_SCHEDULED', 'INTERVIEWED', 'SELECTED', 'REJECTED', 'WITHDRAWN'];
        if (!status || !validStatuses.includes(status)) {
            res.status(400).json({
                success: false,
                message: `Invalid status. Must be one of: ${validStatuses.join(', ')}`
            });
            return;
        }

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        const application = await prisma.application.findUnique({
            where: { id },
            include: {
                drive: true,
                student: {
                    include: { user: true },
                },
                role: true,
            },
        });

        if (!application || application.drive.companyId !== company?.id) {
            res.status(403).json({ success: false, message: 'Not authorized to update this application' });
            return;
        }

        const updatedApplication = await prisma.application.update({
            where: { id },
            data: {
                status,
                feedback,
                interviewSlot: interviewSlot ? new Date(interviewSlot) : undefined,
            },
        });

        // Create notification for student
        const notificationMessages: Record<string, { title: string; message: string; type: 'SUCCESS' | 'WARNING' | 'ERROR' | 'INFO' }> = {
            SHORTLISTED: {
                title: 'Application Shortlisted! 🎉',
                message: `Congratulations! Your application for ${application.role.title} has been shortlisted.`,
                type: 'SUCCESS',
            },
            INTERVIEW_SCHEDULED: {
                title: 'Interview Scheduled',
                message: `Your interview for ${application.role.title} has been scheduled.`,
                type: 'WARNING',
            },
            SELECTED: {
                title: 'Offer Received! 🎉',
                message: `Congratulations! You have been selected for ${application.role.title}!`,
                type: 'SUCCESS',
            },
            REJECTED: {
                title: 'Application Update',
                message: `Your application for ${application.role.title} was not successful.`,
                type: 'ERROR',
            },
        };

        if (notificationMessages[status]) {
            await prisma.notification.create({
                data: {
                    userId: application.student.userId,
                    ...notificationMessages[status],
                    link: '/student/applications',
                },
            });
        }

        // If selected, update student placement status
        if (status === 'SELECTED') {
            await prisma.student.update({
                where: { id: application.studentId },
                data: {
                    isPlaced: true,
                    placedCompany: company.companyName,
                    placedPackage: application.role.package,
                },
            });
        }

        res.json({
            success: true,
            message: 'Application status updated successfully',
            data: updatedApplication,
        });
    } catch (error) {
        console.error('Update application status error:', error);
        res.status(500).json({ success: false, message: 'Failed to update application' });
    }
};

// Get scheduled interviews for company
export const getCompanyInterviews = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const applications = await prisma.application.findMany({
            where: {
                drive: { companyId: company.id },
                status: 'INTERVIEW_SCHEDULED',
                interviewSlot: { not: null }
            },
            include: {
                student: {
                    include: {
                        user: { select: { name: true } },
                        college: { select: { collegeName: true } },
                    },
                },
                drive: { select: { title: true } },
                role: { select: { title: true } },
            },
            orderBy: { interviewSlot: 'asc' },
        });

        const interviews = applications.map(app => ({
            id: app.id,
            candidate: {
                name: app.student.user.name,
                college: app.student.college.collegeName,
                department: app.student.department,
            },
            role: app.role.title,
            drive: app.drive.title,
            date: app.interviewSlot,
            status: app.status,
        }));

        res.json({ success: true, data: interviews });
    } catch (error) {
        console.error('Get interviews error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch interviews' });
    }
};

/** Lightweight badge counts for sidebar — avoids loading full application list */
export const getBadgeCounts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: req.user.id },
            select: { id: true },
        });

        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const [applications, interviews] = await Promise.all([
            prisma.application.count({
                where: { studentId: student.id, status: { not: 'APPLIED' } },
            }),
            prisma.application.count({
                where: { studentId: student.id, status: 'INTERVIEW_SCHEDULED' },
            }),
        ]);

        res.json({ success: true, data: { applications, interviews } });
    } catch (error) {
        console.error('Get badge counts error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch badge counts' });
    }
};
