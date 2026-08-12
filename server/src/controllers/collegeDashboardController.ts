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
            },
            orderBy: { driveDate: 'asc' }
        });

        const driveIds = drives.map(d => d.id);
        const applicationCounts = driveIds.length > 0
            ? await prisma.application.groupBy({
                by: ['driveId'],
                where: {
                    driveId: { in: driveIds },
                    student: { collegeId: college.id },
                },
                _count: { id: true },
            })
            : [];
        const countByDrive = new Map(applicationCounts.map(c => [c.driveId, c._count.id]));

        const transformed = drives.map(drive => ({
            id: drive.id,
            companyId: drive.companyId,
            companyName: drive.company.companyName,
            companyLogo: drive.company.logoUrl,
            title: drive.title,
            driveDate: drive.driveDate,
            status: drive.status,
            roles: drive.roles.map(r => ({ title: r.title, package: r.package })),
            applicationsCount: countByDrive.get(drive.id) ?? 0,
        }));

        res.json({ success: true, data: transformed });
    } catch (error) {
        console.error('Get college drives error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch college drives' });
    }
};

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

