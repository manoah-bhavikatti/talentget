import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { validationResult } from 'express-validator';
import { hybridCache } from '../utils/cache';
import { sendPushToUser } from './notificationController';
import { sendEmail } from '../utils/sendEmail';
import { escapeHtml } from '../utils/sanitize';

// Get all drives (for students - both on-campus and off-campus)
export const getAllDrives = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { status, search, department } = req.query;

        // Create cache key based on query parameters
        const cacheKey = `drives:${status || 'all'}:${search || ''}:${department || ''}:${req.user?.id || 'anonymous'}`;

    // Try to get from cache first
    const cachedDrives = await hybridCache.get(cacheKey);
    if (cachedDrives) {
        res.json({ success: true, data: cachedDrives });
        return;
    }

        const where: any = {};

        // Filter by status - only show published drives to students
        if (status && status !== 'all') {
            where.status = status;
        } else {
            // By default, only show UPCOMING and ONGOING drives
            where.status = { in: ['UPCOMING', 'ONGOING'] };
        }

        // Search by company name or title
        if (search) {
            where.OR = [
                { title: { contains: search as string, mode: 'insensitive' } },
                { company: { companyName: { contains: search as string, mode: 'insensitive' } } },
            ];
        }

        // Get student's college ID if user is a student
        let studentCollegeId: string | null = null;
        if (req.user && req.user.role.toUpperCase() === 'STUDENT') {
            const student = await prisma.student.findUnique({
                where: { userId: req.user.id },
                select: { collegeId: true }
            });
            if (student) {
                studentCollegeId = student.collegeId;
                // STRENGTHEN MULTI-TENANCY: Only show drives linked to this student's college
                where.collegeDrives = {
                    some: { collegeId: studentCollegeId }
                };
            }
        }

        const drives = await prisma.jobDrive.findMany({
            where,
            include: {
                company: {
                    select: {
                        companyName: true,
                        logoUrl: true,
                        industry: true,
                    },
                },
                roles: true,
                collegeDrives: {
                    select: {
                        collegeId: true,
                        isApproved: true,
                    }
                },
                _count: {
                    select: { applications: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });

        // Transform response and mark on-campus vs off-campus
        const transformedDrives = drives.map(drive => {
            // A drive is on-campus ONLY if it's explicitly linked to the student's college
            const isOnCampus = (studentCollegeId && drive.collegeDrives && drive.collegeDrives.length > 0)
                ? drive.collegeDrives.some(cd => cd.collegeId === studentCollegeId)
                : false;

            return {
                id: drive.id,
                companyId: drive.companyId,
                companyName: drive.company.companyName,
                companyLogo: drive.company.logoUrl,
                company: {
                    companyName: drive.company.companyName,
                    logoUrl: drive.company.logoUrl,
                },
                industry: drive.company.industry,
                title: drive.title,
                description: drive.description,
                roles: drive.roles,
                eligibility: {
                    minCGPA: drive.minCGPA,
                    allowedDepartments: drive.allowedDepartments,
                    allowedYears: drive.allowedYears,
                    backlogs: drive.maxBacklogs,
                    skills: drive.requiredSkills,
                },
                driveDate: drive.driveDate,
                lastDateToApply: drive.lastDateToApply,
                location: drive.location,
                driveMode: drive.driveMode,
                status: drive.status,
                selectionProcess: drive.selectionProcess,
                applicationsCount: drive._count.applications,
                isOnCampus,
                attachmentUrl: drive.attachmentUrl,
                createdAt: drive.createdAt,
            };
        });

        // Cache the result for 5 minutes (300 seconds)
        await hybridCache.set(cacheKey, transformedDrives, 300);

        res.json({
            success: true,
            data: transformedDrives,
        });
    } catch (error) {
        console.error('Get drives error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch drives' });
    }
};

// Get single drive by ID
export const getDriveById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        const drive = await prisma.jobDrive.findUnique({
            where: { id },
            include: {
                company: {
                    select: {
                        id: true,
                        companyName: true,
                        logoUrl: true,
                        industry: true,
                        description: true,
                        website: true,
                        locations: true,
                    },
                },
                roles: true,
                collegeDrives: { select: { collegeId: true } },
                _count: {
                    select: { applications: true },
                },
            },
        });

        if (!drive) {
            res.status(404).json({ success: false, message: 'Drive not found' });
            return;
        }

        // AUTHZ-01: Enforce cross-tenant isolation for single drive fetch
        if (req.user && req.user.role !== 'ADMIN' && req.user.role !== 'COMPANY') {
            let userCollegeId = null;

            if (req.user.role === 'STUDENT') {
                const student = await prisma.student.findUnique({ where: { userId: req.user.id } });
                userCollegeId = student?.collegeId;
            } else if (req.user.role === 'COLLEGE') {
                const college = await prisma.college.findUnique({ where: { userId: req.user.id } });
                userCollegeId = college?.id;
            }

            // If drive is tied to colleges (On-Campus), verify the user's college is included
            const isRestrictedToColleges = drive.collegeDrives && drive.collegeDrives.length > 0;
            const allowedCollegeIds = drive.collegeDrives?.map(cd => cd.collegeId) || [];

            if (isRestrictedToColleges && userCollegeId && !allowedCollegeIds.includes(userCollegeId)) {
                res.status(403).json({ success: false, message: 'Not authorized to view this drive' });
                return;
            }
        }

        res.json({
            success: true,
            data: {
                ...drive,
                applicationsCount: drive._count.applications,
            },
        });
    } catch (error) {
        console.error('Get drive error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch drive' });
    }
};

// Create new drive (Company only)
export const createDrive = async (req: AuthRequest, res: Response): Promise<void> => {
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

        // Get company ID from user
        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const {
            title,
            description,
            minCGPA,
            allowedDepartments,
            allowedYears,
            maxBacklogs,
            requiredSkills,
            driveDate,
            lastDateToApply,
            location,
            driveMode,
            selectionProcess,
            roles,
            collegeId,
            attachmentUrl,
        } = req.body;

        const drive = await prisma.jobDrive.create({
            data: {
                companyId: company.id,
                title,
                description,
                minCGPA: parseFloat(minCGPA) || 0,
                allowedDepartments: allowedDepartments || [],
                allowedYears: allowedYears || [4],
                maxBacklogs: parseInt(maxBacklogs) || 0,
                requiredSkills: requiredSkills || [],
                driveDate: new Date(driveDate),
                lastDateToApply: new Date(lastDateToApply),
                location,
                driveMode: driveMode || 'OFFLINE',
                selectionProcess: selectionProcess || [],
                attachmentUrl,
                status: 'DRAFT',
                roles: {
                    create: roles.map((role: any) => ({
                        title: role.title,
                        description: role.description,
                        package: parseFloat(role.package),
                        jobType: role.jobType || 'FULL_TIME',
                        openings: parseInt(role.openings) || 1,
                    })),
                },
                // If collegeId is provided, create the link immediately
                collegeDrives: collegeId ? {
                    create: {
                        collegeId: collegeId,
                        isApproved: true // Auto-approve when company creates drive for specific college
                    }
                } : undefined
            },
            include: {
                roles: true,
                company: {
                    select: {
                        companyName: true,
                        logoUrl: true,
                    },
                },
            },
        });

        res.status(201).json({
            success: true,
            message: 'Drive created successfully',
            data: drive,
        });

        // Background: Trigger notifications if collegeId is provided
        if (collegeId) {
            // Get eligible students
            const eligibleStudents = await prisma.student.findMany({
                where: {
                    collegeId: collegeId,
                    cgpa: { gte: parseFloat(minCGPA) || 0 },
                    backlogs: { lte: parseInt(maxBacklogs) || 0 },
                    // Filtering by year and department could be added here
                },
                include: { user: { select: { email: true, id: true } } }
            });

            // PERF-01: Create in-app notifications (single batch, no duplicates)
            const notificationData = eligibleStudents.map(student => ({
                userId: student.userId,
                title: `New Drive: ${company.companyName}`,
                message: `New opportunity for ${title}. Apply before ${new Date(lastDateToApply).toLocaleDateString()}`,
                type: 'INFO' as any,
                link: `/student/companies`
            }));

            if (notificationData.length > 0) {
                await prisma.notification.createMany({
                    data: notificationData
                });
            }

            // PERF-02: Use Promise.allSettled instead of forEach+async to properly handle async
            await Promise.allSettled(eligibleStudents.map(async (student) => {
                try {
                    // Send Push notification
                    await sendPushToUser(
                        student.userId,
                        `New Drive: ${company.companyName}`,
                        `New opportunity for ${title}. Apply before ${new Date(lastDateToApply).toLocaleDateString()}`,
                        `/student/companies`
                    );

                    // MIN-05: Fix sendEmail interface (use `email` and `message` fields, not `to` and `text`)
                    await sendEmail({
                        email: student.user.email,
                        subject: `New Career Opportunity at ${company.companyName}`,
                        message: `Hello, a new job drive has been posted by ${company.companyName} for the role of ${title}. Minimum eligibility: CGPA ${minCGPA}. Please apply before the deadline!`,
                        html: `
                            <div style="font-family: sans-serif; padding: 20px; border: 1px solid #eee;">
                                <h2 style="color: #6366f1;">New Job Drive Posted!</h2>
                                <p>Hello,</p>
                                <p><strong>${escapeHtml(company.companyName)}</strong> is visiting your campus for <strong>${escapeHtml(title)}</strong>.</p>
                                <p><strong>Deadline:</strong> ${new Date(lastDateToApply).toLocaleDateString()}</p>
                                <p><strong>Min CGPA:</strong> ${minCGPA}</p>
                                <a href="${process.env.FRONTEND_URL}/student/drives" style="display: inline-block; padding: 10px 20px; background-color: #6366f1; color: white; text-decoration: none; border-radius: 5px;">View Details &amp; Apply</a>
                            </div>
                        `
                    });
                } catch (err) {
                    console.error(`Failed to notify student ${student.userId}:`, err);
                }
            }));
        }
    } catch (error) {
        console.error('Create drive error:', error);
        res.status(500).json({ success: false, message: 'Failed to create drive' });
    }
};

// Update drive (Company only)
export const updateDrive = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // Verify ownership
        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        const existingDrive = await prisma.jobDrive.findUnique({ where: { id } });

        if (!existingDrive || existingDrive.companyId !== company?.id) {
            res.status(403).json({ success: false, message: 'Not authorized to update this drive' });
            return;
        }

        // SEC-04: Whitelist allowed fields to prevent mass assignment
        const {
            title, description, minCGPA, allowedDepartments, allowedYears,
            maxBacklogs, requiredSkills, driveDate, lastDateToApply,
            location, driveMode, selectionProcess, status, attachmentUrl
        } = req.body;

        const updateData: any = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (minCGPA !== undefined) updateData.minCGPA = parseFloat(minCGPA) || 0;
        if (allowedDepartments !== undefined) updateData.allowedDepartments = allowedDepartments;
        if (allowedYears !== undefined) updateData.allowedYears = allowedYears;
        if (maxBacklogs !== undefined) updateData.maxBacklogs = parseInt(maxBacklogs) || 0;
        if (requiredSkills !== undefined) updateData.requiredSkills = requiredSkills;
        if (driveDate !== undefined) updateData.driveDate = new Date(driveDate);
        if (lastDateToApply !== undefined) updateData.lastDateToApply = new Date(lastDateToApply);
        if (location !== undefined) updateData.location = location;
        if (driveMode !== undefined) updateData.driveMode = driveMode;
        if (selectionProcess !== undefined) updateData.selectionProcess = selectionProcess;
        if (status !== undefined) {
            const validStatuses = ['DRAFT', 'UPCOMING', 'ONGOING', 'COMPLETED', 'CANCELLED'];
            if (validStatuses.includes(status)) updateData.status = status;
        }
        if (attachmentUrl !== undefined) updateData.attachmentUrl = attachmentUrl;

        const drive = await prisma.jobDrive.update({
            where: { id },
            data: updateData,
            include: {
                roles: true,
                company: {
                    select: {
                        companyName: true,
                        logoUrl: true,
                    },
                },
            },
        });

        res.json({
            success: true,
            message: 'Drive updated successfully',
            data: drive,
        });
    } catch (error) {
        console.error('Update drive error:', error);
        res.status(500).json({ success: false, message: 'Failed to update drive' });
    }
};

// Delete drive (Company only)
export const deleteDrive = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const id = req.params.id as string;

        if (!req.user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // Verify ownership
        const company = await prisma.company.findUnique({
            where: { userId: req.user.id },
        });

        const existingDrive = await prisma.jobDrive.findUnique({ where: { id } });

        if (!existingDrive || existingDrive.companyId !== company?.id) {
            res.status(403).json({ success: false, message: 'Not authorized to delete this drive' });
            return;
        }

        await prisma.jobDrive.delete({ where: { id } });

        res.json({
            success: true,
            message: 'Drive deleted successfully',
        });
    } catch (error) {
        console.error('Delete drive error:', error);
        res.status(500).json({ success: false, message: 'Failed to delete drive' });
    }
};

// Get company's own drives
export const getMyDrives = async (req: AuthRequest, res: Response): Promise<void> => {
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



        const drives = await prisma.jobDrive.findMany({
            where: { companyId: company.id },
            include: {
                company: {
                    select: {
                        companyName: true,
                        industry: true,
                    }
                },
                roles: true,
                collegeDrives: {
                    include: {
                        college: {
                            select: { collegeName: true }
                        }
                    }
                },
                _count: {
                    select: { applications: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });



        res.json({
            success: true,
            data: drives.map(drive => ({
                ...drive,
                applicationsCount: drive._count.applications,
                companyName: drive.company.companyName,
                industry: drive.company.industry,
                colleges: drive.collegeDrives.map(cd => cd.college.collegeName)
            })),
        });
    } catch (error) {
        console.error('Get my drives error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch drives' });
    }
};
