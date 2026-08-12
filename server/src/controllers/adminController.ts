import { Request, Response } from 'express';
import prisma from '../config/database';
import { getPaginationParams, buildPaginatedResponse } from '../utils/pagination';

// Get All Colleges
export const getAllColleges = async (req: Request, res: Response): Promise<void> => {
    try {
        const colleges = await prisma.user.findMany({
            where: { role: 'COLLEGE' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                isVerified: true, // Assuming this tracks payment/approval status
                college: {
                    select: {
                        collegeName: true,
                        city: true,
                        state: true,
                        website: true,
                        _count: {
                            select: { students: true }
                        }
                    }
                }
            }
        });

        res.json({ success: true, data: colleges });
    } catch (error) {
        console.error('Get all colleges error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch colleges' });
    }
};

// Update College Payment Status (Verify/Unverify)
export const updateCollegePaymentStatus = async (req: Request, res: Response): Promise<void> => {
    try {
        const { id } = req.params;
        const { isVerified } = req.body as { isVerified: boolean }; // true = Paid/Approved, false = Pending
        const collegeId = Array.isArray(id) ? id[0] : id;

        await prisma.user.update({
            where: { id: collegeId },
            data: { isVerified: Boolean(isVerified) }
        });

        res.json({ success: true, message: `College status updated to ${isVerified ? 'Paid/Verified' : 'Pending/Unpaid'}` });
    } catch (error) {
        console.error('Update payment status error:', error);
        res.status(500).json({ success: false, message: 'Failed to update status' });
    }
};

// Get All Companies
export const getAllCompanies = async (req: Request, res: Response): Promise<void> => {
    try {
        const companies = await prisma.user.findMany({
            where: { role: 'COMPANY' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                isVerified: true,
                company: {
                    select: {
                        companyName: true,
                        industry: true,
                        website: true,
                        headquarters: true,
                        referredByCollege: {
                            select: {
                                collegeName: true
                            }
                        }
                    }
                }
            }
        });

        res.json({ success: true, data: companies });
    } catch (error) {
        console.error('Get all companies error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch companies' });
    }
};

// Get All Students (with College Info)
export const getAllStudents = async (req: Request, res: Response): Promise<void> => {
    try {
        const students = await prisma.user.findMany({
            where: { role: 'STUDENT' },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                createdAt: true,
                student: {
                    select: {
                        rollNumber: true,
                        department: true,
                        year: true,
                        cgpa: true,
                        college: {
                            select: {
                                collegeName: true
                            }
                        }
                    }
                }
            }
        });

        res.json({ success: true, data: students });
    } catch (error) {
        console.error('Get all students error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch students' });
    }
};

// Get All Users (with Analytics)
export const getAllUsers = async (req: Request, res: Response): Promise<void> => {
    try {
        const pagination = getPaginationParams(req, 50, 100);

        const [users, totalUsers, studentsCount, collegesCount, companiesCount, alumniCount, verifiedUsersCount] = await Promise.all([
            prisma.user.findMany({
                select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true,
                    role: true,
                    createdAt: true,
                    isVerified: true,
                    student: { select: { college: { select: { collegeName: true } } } },
                    college: { select: { collegeName: true } },
                    company: { select: { companyName: true } },
                    alumni: { select: { college: { select: { collegeName: true } } } }
                },
                orderBy: { createdAt: 'desc' },
                take: pagination.limit,
                skip: pagination.skip,
            }),
            prisma.user.count(),
            prisma.user.count({ where: { role: 'STUDENT' } }),
            prisma.user.count({ where: { role: 'COLLEGE' } }),
            prisma.user.count({ where: { role: 'COMPANY' } }),
            prisma.user.count({ where: { role: 'ALUMNI' } }),
            prisma.user.count({ where: { isVerified: true } })
        ]);

        const paginatedResponse = buildPaginatedResponse(users, totalUsers, pagination);

        res.json({ 
            success: true, 
            data: {
                ...paginatedResponse,
                analytics: {
                    totalUsers,
                    studentsCount,
                    collegesCount,
                    companiesCount,
                    alumniCount,
                    verifiedUsersCount
                }
            } 
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch users' });
    }
};
