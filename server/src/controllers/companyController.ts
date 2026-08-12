import { Request, Response } from 'express';
import prisma from '../config/database';
import { hybridCache } from '../utils/cache';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

export const getDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;

        const companyUser = await prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });

        if (!companyUser?.company) {
            res.status(404).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const companyId = companyUser.company.id;

        // Check cache
        const cacheKey = `companyDash:${companyId}`;
        const cached = await hybridCache.get<any>(cacheKey);
        if (cached) {
            res.json({ success: true, data: cached });
            return;
        }

        // Run ALL counts in parallel
        const [totalApplications, interviewsScheduled, offersExtended, activeDrives, statusDistribution, connectedInvites, driveColleges, recentApplications] = await Promise.all([
            prisma.application.count({ where: { drive: { companyId } } }),
            prisma.application.count({ where: { drive: { companyId }, status: 'INTERVIEW_SCHEDULED' } }),
            prisma.application.count({ where: { drive: { companyId }, status: 'SELECTED' } }),
            prisma.jobDrive.count({ where: { companyId, status: { in: ['UPCOMING', 'ONGOING'] } } }),
            prisma.application.groupBy({
                by: ['status'],
                where: { drive: { companyId } },
                _count: { id: true }
            }),
            prisma.companyInvite.findMany({
                where: { companyId, status: 'ACCEPTED' },
                select: { collegeId: true }
            }),
            prisma.collegeDrive.findMany({
                where: { drive: { companyId } },
                select: { collegeId: true }
            }),
            prisma.application.findMany({
                where: {
                    drive: { companyId },
                    appliedAt: { gte: new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000) }
                },
                select: { appliedAt: true }
            }),
        ]);

        // Monthly stats
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const monthlyStats = new Map<string, number>();
        for (let i = 0; i < 6; i++) {
            const d = new Date();
            d.setMonth(d.getMonth() - i);
            monthlyStats.set(monthNames[d.getMonth()], 0);
        }
        recentApplications.forEach(app => {
            const month = monthNames[app.appliedAt.getMonth()];
            if (monthlyStats.has(month)) {
                monthlyStats.set(month, (monthlyStats.get(month) || 0) + 1);
            }
        });

        const areaData = Array.from(monthlyStats.entries())
            .map(([name, value]) => ({ name, applications: value }))
            .reverse();

        const demographicsData = statusDistribution.map(item => ({
            name: item.status.replace('_', ' '),
            value: item._count.id
        }));

        const connectedCollegesCount = new Set([
            ...connectedInvites.map(i => i.collegeId),
            ...driveColleges.map(dc => dc.collegeId)
        ]).size;

        const result = {
            totalApplications,
            interviewsScheduled,
            offersExtended,
            activeDrives,
            areaData,
            demographicsData,
            connectedColleges: connectedCollegesCount
        };

        await hybridCache.set(cacheKey, result, 120);
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get company dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch dashboard stats' });
    }
};

export const getInvites = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const companyUser = await prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });

        if (!companyUser?.company) {
            res.status(404).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const companyId = companyUser.company.id;

        // Fetch all unique colleges connected through invites OR drives
        const invites = await prisma.companyInvite.findMany({
            where: { companyId },
            include: {
                college: {
                    include: {
                        user: { select: { email: true, phone: true } },
                        collegeDrives: {
                            where: { drive: { companyId } },
                            include: { drive: { select: { id: true, driveDate: true, status: true } } },
                            take: 1
                        }
                    }
                }
            }
        });

        const driveColleges = await prisma.collegeDrive.findMany({
            where: { drive: { companyId } },
            include: {
                college: {
                    include: {
                        user: { select: { email: true, phone: true } },
                        collegeDrives: {
                            where: { drive: { companyId } },
                            include: { drive: { select: { id: true, driveDate: true, status: true } } },
                            take: 1
                        }
                    }
                }
            }
        });

        // Combine and De-duplicate by College ID
        const collegesMap = new Map();

        invites.forEach(inv => {
            collegesMap.set(inv.collegeId, {
                id: inv.id, // Using invite ID if exists
                status: inv.status,
                createdAt: inv.createdAt,
                college: inv.college
            });
        });

        driveColleges.forEach(dc => {
            if (!collegesMap.has(dc.collegeId)) {
                collegesMap.set(dc.collegeId, {
                    id: `dc-${dc.id}`, // Synthetic ID for UI
                    status: 'ACCEPTED', // Drives imply connection
                    createdAt: dc.invitedAt,
                    college: dc.college
                });
            }
        });

        const result = Array.from(collegesMap.values());

        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get company invites error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch invites' });
    }
};

export const updateCompanyProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const companyUser = await prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });

        if (!companyUser?.company) {
            res.status(404).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const {
            companyName,
            industry,
            website,
            logo,
            description,
            size,
            headquarters,
            hrName,
            hrDesignation,
            hrPhone,
            coverImage,
            primaryColor,
            linkedin,
            youtubeVideo,
            notifications
        } = req.body;

        const updatedCompany = await prisma.company.update({
            where: { id: companyUser.company.id },
            data: {
                companyName: companyName,
                industry: industry,
                website: website,
                logoUrl: logo,
                description: description,
                employeeCount: size,
                headquarters: headquarters,
                hrName: hrName,
                hrDesignation: hrDesignation,
                hrPhone: hrPhone,
                coverImageUrl: coverImage,
                primaryColor: primaryColor,
                linkedinUrl: linkedin,
                youtubeUrl: youtubeVideo,
                notificationPreferences: notifications ? notifications : undefined,
            }
        });

        // Also update the User model if HR Name changed
        if (hrName) {
            await prisma.user.update({
                where: { id: userId },
                data: { name: hrName }
            });
        }

        // Invalidate cache so dashboard/analytics reflect new data immediately
        const companyId = companyUser.company.id;
        await hybridCache.del(`companyDash:${companyId}`);
        await hybridCache.del(`companyAnalytics:${companyId}`);

        res.json({
            success: true,
            message: 'Company profile updated successfully',
            data: updatedCompany
        });
    } catch (error) {
        console.error('Update company profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to update company profile' });
    }
};

export const getAnalytics = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const companyUser = await prisma.user.findUnique({
            where: { id: userId },
            include: { company: true }
        });

        if (!companyUser?.company) {
            res.status(404).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const companyId = companyUser.company.id;

        // Check cache
        const cacheKey = `companyAnalytics:${companyId}`;
        const cached = await hybridCache.get<any>(cacheKey);
        if (cached) {
            res.json({ success: true, data: cached });
            return;
        }

        // All stats in parallel
        const [totalApps, shortlisted, interviewed, hired] = await Promise.all([
            prisma.application.count({ where: { drive: { companyId } } }),
            prisma.application.count({ where: { drive: { companyId }, status: 'SHORTLISTED' } }),
            prisma.application.count({ where: { drive: { companyId }, status: 'INTERVIEW_SCHEDULED' } }),
            prisma.application.count({ where: { drive: { companyId }, status: 'SELECTED' } }),
        ]);

        // College & role performance via SQL aggregation (avoids loading all application rows)
        type CollegeRow = { name: string; status: string; count: bigint };
        const collegeRows = await prisma.$queryRaw<CollegeRow[]>`
            SELECT c."collegeName" AS name, a.status, COUNT(*)::bigint AS count
            FROM applications a
            INNER JOIN students s ON a."studentId" = s.id
            INNER JOIN colleges c ON s."collegeId" = c.id
            INNER JOIN job_drives d ON a."driveId" = d.id
            WHERE d."companyId" = ${companyId}
            GROUP BY c."collegeName", a.status
        `;

        const collegeMap = new Map<string, { name: string; applications: number; shortlisted: number; hired: number }>();
        collegeRows.forEach(row => {
            if (!collegeMap.has(row.name)) {
                collegeMap.set(row.name, { name: row.name, applications: 0, shortlisted: 0, hired: 0 });
            }
            const cStats = collegeMap.get(row.name)!;
            const count = Number(row.count);
            cStats.applications += count;
            if (row.status === 'SHORTLISTED') cStats.shortlisted += count;
            if (row.status === 'SELECTED') cStats.hired += count;
        });

        type RoleRow = { title: string; status: string; count: bigint };
        const roleRows = await prisma.$queryRaw<RoleRow[]>`
            SELECT r.title, a.status, COUNT(*)::bigint AS count
            FROM applications a
            INNER JOIN job_roles r ON a."roleId" = r.id
            INNER JOIN job_drives d ON a."driveId" = d.id
            WHERE d."companyId" = ${companyId}
            GROUP BY r.title, a.status
        `;

        const roleMap = new Map<string, { role: string; applications: number; hired: number }>();
        roleRows.forEach(row => {
            if (!roleMap.has(row.title)) {
                roleMap.set(row.title, { role: row.title, applications: 0, hired: 0 });
            }
            const rStats = roleMap.get(row.title)!;
            const count = Number(row.count);
            rStats.applications += count;
            if (row.status === 'SELECTED') rStats.hired += count;
        });

        const collegeData = Array.from(collegeMap.values()).sort((a: any, b: any) => b.applications - a.applications).slice(0, 5);
        const roleData = Array.from(roleMap.values()).sort((a: any, b: any) => b.applications - a.applications).slice(0, 5);

        const result = {
            stats: [
                { label: "Total Applications", value: totalApps, icon: "Users", color: "blue", change: "+12%", up: true },
                { label: "Shortlisted", value: shortlisted, icon: "CheckCircle", color: "purple", change: "+5%", up: true },
                { label: "Interviews", value: interviewed, icon: "Calendar", color: "orange", change: "+2%", up: true },
                { label: "Final Selections", value: hired, icon: "TrendingUp", color: "green", change: "+8%", up: true },
            ],
            collegeData,
            roleData,
            funnel: [
                { stage: 'Applications', count: totalApps, color: 'bg-blue-500' },
                { stage: 'Shortlisted', count: shortlisted, color: 'bg-purple-500' },
                { stage: 'Interviewed', count: interviewed, color: 'bg-orange-500' },
                { stage: 'Offered', count: hired, color: 'bg-green-500' },
                { stage: 'Hired', count: hired, color: 'bg-teal-500' },
            ]
        };

        await hybridCache.set(cacheKey, result, 120);
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('Get analytics error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch analytics' });
    }
};
