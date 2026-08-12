// Helper to get college from user ID (cached)
import { hybridCache } from '../utils/cache';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

async function getCollegeFromUser(userId: string) {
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

import { Request, Response } from 'express';
import prisma from '../config/database';
import bcrypt from 'bcryptjs';

export const updateCollegeProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const {
            collegeName,
            address,
            website,
            collegeCode,
            university,
            city,
            state,
            pincode,
            logo,
            tpoName,
            tpoEmail,
            tpoPhone,
            tpoDesignation,
        } = req.body;

        const updatedCollege = await prisma.college.update({
            where: { id: college.id },
            data: {
                collegeName,
                address,
                website,
                collegeCode,
                university,
                city,
                state,
                pincode,
                logoUrl: logo,
                tpoName,
                tpoEmail,
                tpoPhone,
                tpoDesignation,
                allowedDomains: Array.isArray(req.body.allowedDomains) ? req.body.allowedDomains : (typeof req.body.allowedDomains === 'string' ? req.body.allowedDomains.split(',').map((s: string) => s.trim()).filter(Boolean) : []),
            } as any
        });

        if (tpoName) {
            await prisma.user.update({
                where: { id: userId },
                data: { name: tpoName }
            });
        }

        res.json({ success: true, message: 'Profile updated successfully', data: updatedCollege });
    } catch (error) {
        console.error('Update college profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
};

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

export const importStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { csvData } = req.body;

        if (!Array.isArray(csvData) || csvData.length === 0) {
            res.status(400).json({ success: false, message: 'Invalid or empty data provided' });
            return;
        }

        const results = {
            success: 0,
            failed: 0,
            errors: [] as string[]
        };

        // For each student in CSV
        for (const data of csvData) {
            try {
                const { name, email, rollNumber, department, year, cgpa, phone } = data;

                if (!email) {
                    results.failed++;
                    results.errors.push(`Missing email for roll ${rollNumber || 'unknown'}`);
                    continue;
                }

                // Check if user exists
                const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
                if (existing) {
                    results.failed++;
                    results.errors.push(`User with email ${email} already exists`);
                    continue;
                }

                // Default password is rollNumber or a standard welcome password
                const pass = rollNumber ? String(rollNumber) : 'Welcome@123';
                const hashedPassword = await bcrypt.hash(pass, 12);

                await prisma.$transaction(async (tx) => {
                    const user = await tx.user.create({
                        data: {
                            email: email.toLowerCase().trim(),
                            password: hashedPassword,
                            name: name || 'Student',
                            phone: phone ? String(phone) : null,
                            role: 'STUDENT',
                            isVerified: true
                        }
                    });

                    await tx.student.create({
                        data: {
                            userId: user.id,
                            collegeId: college.id,
                            rollNumber: String(rollNumber || ''),
                            department: String(department || 'General'),
                            year: parseInt(year) || 4,
                            cgpa: parseFloat(cgpa) || 0,
                        }
                    });
                });

                results.success++;
            } catch (err: any) {
                results.failed++;
                results.errors.push(`Failed to import ${data.email || 'unknown'}: ${err.message}`);
            }
        }

        res.json({
            success: true,
            message: `Import completed: ${results.success} success, ${results.failed} failed`,
            data: results
        });

    } catch (error) {
        console.error('Import students error:', error);
        res.status(500).json({ success: false, message: 'Failed to import students' });
    }
};

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const collegeId = college.id;

        // Check cache first (2 min TTL)
        const cacheKey = `dashboard:${collegeId}`;
        const cached = await hybridCache.get<any>(cacheKey);
        if (cached) {
            res.json({ success: true, data: cached });
            return;
        }

        // Run core counts in parallel (instead of sequential)
        const [totalStudents, placedStudents, totalCompanies, totalOffers] = await Promise.all([
            prisma.student.count({ where: { collegeId } }),
            prisma.student.count({ where: { collegeId, isPlaced: true } }),
            prisma.company.count({
                where: {
                    drives: { some: { collegeDrives: { some: { collegeId } } } }
                }
            }),
            prisma.application.count({
                where: { student: { collegeId }, status: 'SELECTED' }
            }),
        ]);

        // Get selected applications with role packages
        const selectedApps = await prisma.application.findMany({
            where: { student: { collegeId }, status: 'SELECTED' },
            select: { role: { select: { package: true } } }
        });

        const packages = selectedApps.map(app => app.role.package || 0);
        const totalPackage = packages.reduce((sum, p) => sum + p, 0);
        const highestPackage = packages.length > 0 ? Number(Math.max(...packages).toFixed(2)) : 0;
        const averagePackage = packages.length > 0 ? Number((totalPackage / packages.length).toFixed(2)) : 0;
        const placementPercentage = totalStudents > 0 ? Number(((placedStudents / totalStudents) * 100).toFixed(2)) : 0;

        // Department stats — single aggregation query instead of N+1
        const allStudentsByDept = await prisma.student.groupBy({
            by: ['department'],
            where: { collegeId },
            _count: { id: true },
        });

        const placedByDept = await prisma.student.groupBy({
            by: ['department'],
            where: { collegeId, isPlaced: true },
            _count: { id: true },
        });

        const placedDeptMap = new Map(placedByDept.map(d => [d.department, d._count.id]));

        // Get avg package per department using raw aggregation
        const deptApps = await prisma.application.findMany({
            where: { student: { collegeId }, status: 'SELECTED' },
            select: {
                student: { select: { department: true } },
                role: { select: { package: true } },
            },
        });

        const deptPkgMap = new Map<string, number[]>();
        deptApps.forEach(app => {
            const dept = app.student.department || 'Unknown';
            if (!deptPkgMap.has(dept)) deptPkgMap.set(dept, []);
            deptPkgMap.get(dept)!.push(app.role.package || 0);
        });

        const departmentWise = allStudentsByDept.map(dept => {
            const deptPackages = deptPkgMap.get(dept.department || 'Unknown') || [];
            const avgPkg = deptPackages.length > 0 ? deptPackages.reduce((a, b) => a + b, 0) / deptPackages.length : 0;
            return {
                department: dept.department || 'Unknown',
                totalStudents: dept._count.id,
                placedStudents: placedDeptMap.get(dept.department) || 0,
                averagePackage: Number(avgPkg.toFixed(2)),
            };
        });

        // Monthly Trends
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

        const [monthlyApplications, monthlyOffers] = await Promise.all([
            prisma.application.findMany({
                where: { student: { collegeId }, appliedAt: { gte: sixMonthsAgo } },
                select: { appliedAt: true },
            }),
            prisma.application.findMany({
                where: { student: { collegeId }, status: 'SELECTED', appliedAt: { gte: sixMonthsAgo } },
                select: { appliedAt: true },
            }),
        ]);

        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const trendsMap: Record<string, { applications: number, offers: number }> = {};

        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            trendsMap[months[d.getMonth()]] = { applications: 0, offers: 0 };
        }

        monthlyApplications.forEach(app => {
            const key = months[app.appliedAt.getMonth()];
            if (trendsMap[key]) trendsMap[key].applications++;
        });

        monthlyOffers.forEach(off => {
            const key = months[off.appliedAt.getMonth()];
            if (trendsMap[key]) trendsMap[key].offers++;
        });

        const monthlyTrends = Object.entries(trendsMap).map(([month, data]) => ({
            month, ...data
        }));

        // Package Distribution
        const distributionRanges = [
            { range: '0-5', min: 0, max: 5 },
            { range: '5-10', min: 5, max: 10 },
            { range: '10-15', min: 10, max: 15 },
            { range: '15-20', min: 15, max: 20 },
            { range: '20+', min: 20, max: 1000 }
        ];

        const packageDistribution = distributionRanges.map(range => ({
            range: range.range,
            count: packages.filter(p => p >= range.min && p < range.max).length
        }));

        // Top Recruiters — optimized
        const recruiterStats = await prisma.application.groupBy({
            by: ['driveId'],
            where: { student: { collegeId }, status: 'SELECTED' },
            _count: { driveId: true }
        });

        const drivesWithCompany = recruiterStats.length > 0 ? await prisma.jobDrive.findMany({
            where: { id: { in: recruiterStats.map(s => s.driveId) } },
            select: {
                id: true,
                company: { select: { companyName: true } },
                roles: { select: { package: true } }
            }
        }) : [];

        const topRecruiters = recruiterStats.map(stat => {
            const drive = drivesWithCompany.find(d => d.id === stat.driveId);
            const avgPkg = drive && drive.roles.length > 0 ? drive.roles.reduce((sum, r) => sum + r.package, 0) / drive.roles.length : 0;
            return {
                name: drive?.company.companyName || 'Unknown',
                offers: stat._count.driveId,
                avgPackage: Number(avgPkg.toFixed(2))
            };
        }).sort((a, b) => b.offers - a.offers).slice(0, 5);

        const result = {
            totalStudents,
            placedStudents,
            placementPercentage: Number(placementPercentage.toFixed(2)),
            averagePackage: Number(averagePackage.toFixed(2)),
            highestPackage: Number(highestPackage.toFixed(2)),
            totalCompanies,
            totalOffers,
            departmentWise,
            monthlyTrends,
            packageDistribution,
            topRecruiters
        };

        // Cache for 2 minutes
        await hybridCache.set(cacheKey, result, 120);

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
};


export const getRecentApplications = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        const limit = Math.min(50, parseInt(req.query.limit as string) || 20); // Default 20, max 50

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const applications = await prisma.application.findMany({
            where: {
                student: { collegeId: college.id }
            },
            take: limit,
            orderBy: { appliedAt: 'desc' },
            select: {
                id: true,
                status: true,
                appliedAt: true,
                student: {
                    select: {
                        rollNumber: true,
                        department: true,
                        cgpa: true,
                        user: { select: { name: true, avatar: true } }
                    }
                },
                drive: {
                    select: {
                        company: { select: { companyName: true, logoUrl: true } }
                    }
                },
                role: { select: { title: true, package: true } }
            }
        });

        const transformed = applications.map(app => ({
            id: app.id,
            studentName: app.student.user.name,
            studentRollNo: app.student.rollNumber,
            studentDept: app.student.department,
            studentCGPA: app.student.cgpa,
            studentAvatar: app.student.user.avatar,
            companyName: app.drive.company.companyName,
            companyLogo: app.drive.company.logoUrl,
            roleTitle: app.role.title,
            package: app.role.package,
            status: app.status,
            appliedAt: app.appliedAt,
            createdAt: app.appliedAt
        }));

        res.json({ success: true, data: transformed });
    } catch (error) {
        console.error('Get recent applications error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch recent applications' });
    }
};

export const getCollegeDrives = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        const { status } = req.query;

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const where: any = {
            collegeDrives: {
                some: { collegeId: college.id }
            }
        };

        if (status && status !== 'all') {
            where.status = status;
        }

        const drives = await prisma.jobDrive.findMany({
            where,
            include: {
                company: { select: { companyName: true, logoUrl: true } },
                roles: true,
                applications: {
                    where: { student: { collegeId: college.id } },
                    select: { id: true }
                }
            },
            orderBy: { driveDate: 'asc' }
        });

        const transformed = drives.map(drive => ({
            id: drive.id,
            companyId: drive.companyId,
            companyName: drive.company.companyName,
            companyLogo: drive.company.logoUrl,
            title: drive.title,
            driveDate: drive.driveDate,
            status: drive.status,
            roles: drive.roles.map(r => ({ title: r.title, package: r.package })),
            applicationsCount: drive.applications.length
        }));

        res.json({ success: true, data: transformed });
    } catch (error) {
        console.error('Get college drives error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch college drives' });
    }
};

export const getCollegeStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        // Pagination
        const pagination = getPaginationParams(req, 25, 100);

        // Build where clause with DB-level filtering
        const where: any = { collegeId: college.id };

        const { search, department, placed } = req.query;

        if (department && department !== 'all') {
            where.department = department;
        }

        if (placed === 'true') {
            where.isPlaced = true;
        } else if (placed === 'false') {
            where.isPlaced = false;
        }

        // DB-level search instead of loading all then filtering in JS
        if (search) {
            where.OR = [
                { user: { name: { contains: search as string, mode: 'insensitive' } } },
                { user: { email: { contains: search as string, mode: 'insensitive' } } },
                { rollNumber: { contains: search as string, mode: 'insensitive' } },
            ];
        }

        // Run count and data query in parallel
        const [total, students] = await Promise.all([
            prisma.student.count({ where }),
            prisma.student.findMany({
                where,
                select: {
                    id: true,
                    rollNumber: true,
                    department: true,
                    year: true,
                    cgpa: true,
                    tenthPercent: true,
                    twelfthPercent: true,
                    skills: true,
                    isPlaced: true,
                    placedCompany: true,
                    placedPackage: true,
                    resumeUrl: true,
                    user: {
                        select: { name: true, email: true, phone: true, avatar: true }
                    },
                    _count: {
                        select: { applications: { where: { status: 'SELECTED' } } }
                    }
                },
                orderBy: { user: { name: 'asc' } },
                take: pagination.limit,
                skip: pagination.skip,
            }),
        ]);

        const transformed = students.map(student => ({
            id: student.id,
            name: student.user.name,
            email: student.user.email,
            phone: student.user.phone,
            avatar: student.user.avatar,
            rollNumber: student.rollNumber,
            department: student.department || 'N/A',
            year: student.year,
            cgpa: student.cgpa || 0,
            tenthPercent: student.tenthPercent,
            twelfthPercent: student.twelfthPercent,
            skills: student.skills || [],
            isPlaced: student.isPlaced,
            placedCompany: student.placedCompany,
            placedPackage: student.placedPackage,
            offers: student._count.applications,
            resumeUrl: student.resumeUrl
        }));

        const response = buildPaginatedResponse(transformed, total, pagination);
        res.json({ success: true, ...response });
    } catch (error) {
        console.error('Get college students error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
};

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

export const getPendingContributions = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const contributions = await prisma.prepResource.findMany({
            where: {
                collegeId: college.id,
                status: { in: ['PENDING', 'APPROVED'] }
            },
            include: {
                alumni: {
                    include: { user: { select: { name: true, avatar: true } } }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: contributions });
    } catch (error: any) {
        console.error('Get pending contributions error details:', error?.message || error);
        res.status(500).json({ success: false, message: 'Failed to fetch pending contributions', error: error?.message });
    }
};

export const reviewContribution = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { id } = req.params;
        const { status } = req.body; // APPROVED or REJECTED

        if (!['APPROVED', 'REJECTED'].includes(status)) {
            res.status(400).json({ success: false, message: 'Invalid status' });
            return;
        }

        const resource = await prisma.prepResource.update({
            where: { id: id as string, collegeId: college.id },
            data: { status }
        });

        // Notify alumni who contributed
        if (resource.alumniId) {
            const alumni = await prisma.alumni.findUnique({
                where: { id: resource.alumniId },
                select: { userId: true }
            });

            if (alumni) {
                await prisma.notification.create({
                    data: {
                        userId: alumni.userId,
                        title: status === 'APPROVED' ? 'Resource Approved!' : 'Resource Reviewed',
                        message: status === 'APPROVED'
                            ? `Your resource "${resource.title}" has been approved and is now visible to students.`
                            : `Your resource "${resource.title}" was not approved by the TPO.`,
                        type: status === 'APPROVED' ? 'SUCCESS' : 'WARNING'
                    }
                });
            }
        }

        // IF APPROVED, Notify ALL students in this college
        if (status === 'APPROVED') {
            const students = await prisma.student.findMany({
                where: { collegeId: college.id },
                select: { userId: true }
            });

            const notificationData = students.map(s => ({
                userId: s.userId,
                title: 'New Resource Added!',
                message: `A new study resource "${resource.title}" has been added to the Learning Hub.`,
                type: 'SUCCESS' as any,
                link: '/student/mock-prep'
            }));

            if (notificationData.length > 0) {
                await prisma.notification.createMany({
                    data: notificationData
                });
            }
        }

        res.json({ success: true, data: resource, message: `Resource ${status.toLowerCase()} successfully` });
    } catch (error) {
        console.error('Review contribution error:', error);
        res.status(500).json({ success: false, message: 'Failed to review contribution' });
    }
};

export const addSingleStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const college = await getCollegeFromUser(userId);

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const { name, email, rollNumber, department, year, cgpa, phone } = req.body;

        if (!email || !name) {
            res.status(400).json({ success: false, message: 'Name and Email are required' });
            return;
        }

        const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
        if (existing) {
            res.status(400).json({ success: false, message: 'User with this email already exists' });
            return;
        }

        const pass = rollNumber ? String(rollNumber) : 'Welcome@123';
        const hashedPassword = await bcrypt.hash(pass, 12);

        const newStudent = await prisma.$transaction(async (tx) => {
            const user = await tx.user.create({
                data: {
                    email: email.toLowerCase().trim(),
                    password: hashedPassword,
                    name: name,
                    phone: phone ? String(phone) : null,
                    role: 'STUDENT',
                    isVerified: true
                }
            });

            return await tx.student.create({
                data: {
                    userId: user.id,
                    collegeId: college.id,
                    rollNumber: String(rollNumber || ''),
                    department: String(department || 'General'),
                    year: parseInt(year) || 4,
                    cgpa: parseFloat(cgpa) || 0,
                },
                include: {
                    user: { select: { name: true, email: true, phone: true, avatar: true } }
                }
            });
        });

        res.status(201).json({ success: true, message: 'Student created successfully', data: newStudent });
    } catch (error) {
        console.error('Add single student error:', error);
        res.status(500).json({ success: false, message: 'Failed to add student' });
    }
};

export const approveStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const studentId = req.params.id as string; // Student's USER ID
        
        const college = await prisma.college.findUnique({
            where: { userId: userId },
            select: { id: true }
        });
        
        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        // Verify student belongs to this college
        const student = await prisma.student.findUnique({
            where: { userId: studentId },
            include: { user: true }
        });

        if (!student || student.collegeId !== college.id) {
            res.status(404).json({ success: false, message: 'Student not found in your college' });
            return;
        }

        // Update student verification
        await prisma.user.update({
            where: { id: studentId },
            data: { isVerified: true }
        });

        // Update the related notification to marked as read
        await (prisma.notification as any).updateMany({
            where: {
                userId: userId,
                isRead: false,
                metadata: {
                    path: ['studentId'],
                    equals: studentId
                }
            },
            data: { isRead: true }
        });

        res.json({ success: true, message: 'Student approved successfully' });
    } catch (error) {
        console.error('Approve student error:', error);
        res.status(500).json({ success: false, message: 'Failed to approve student' });
    }
};

export const rejectStudent = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const studentId = req.params.id as string; // Student's USER ID
        
        const college = await prisma.college.findUnique({
            where: { userId: userId },
            select: { id: true }
        });

        if (!college) {
            res.status(404).json({ success: false, message: 'College profile not found' });
            return;
        }

        const student = await prisma.student.findUnique({
            where: { userId: studentId }
        });

        if (!student || student.collegeId !== college.id) {
            res.status(404).json({ success: false, message: 'Student not found in your college' });
            return;
        }

        // Delete the user (this will cascade to student profile)
        await prisma.user.delete({
            where: { id: studentId }
        });

        // Clean up notifications
        await (prisma.notification as any).deleteMany({
            where: {
                userId: userId,
                metadata: {
                    path: ['studentId'],
                    equals: studentId
                }
            }
        });

        res.json({ success: true, message: 'Student request rejected and removed' });
    } catch (error) {
        console.error('Reject student error:', error);
        res.status(500).json({ success: false, message: 'Failed to reject student' });
    }
};
