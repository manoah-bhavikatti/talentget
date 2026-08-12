import { Request, Response } from 'express';
import prisma from '../config/database';

// Company sends offer letter to a selected candidate
export const sendOfferLetter = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const company = await prisma.company.findUnique({ where: { userId } });
        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const {
            applicationId,
            roleTitle,
            packageLPA,
            joiningDate,
            location,
            offerLetterUrl,
            additionalTerms,
            responseDeadline
        } = req.body;

        if (!applicationId || !roleTitle || !packageLPA) {
            res.status(400).json({ success: false, message: 'Application ID, role title and package are required' });
            return;
        }

        // Verify application exists and belongs to this company
        const application = await prisma.application.findUnique({
            where: { id: applicationId },
            include: {
                drive: true,
                student: {
                    include: { user: { select: { name: true, id: true } } }
                },
                role: true
            }
        });

        if (!application) {
            res.status(404).json({ success: false, message: 'Application not found' });
            return;
        }

        if (application.drive.companyId !== company.id) {
            res.status(403).json({ success: false, message: 'Not authorized for this application' });
            return;
        }

        // Check if offer letter already exists
        const existing = await prisma.offerLetter.findUnique({
            where: { applicationId }
        });

        if (existing) {
            res.status(400).json({ success: false, message: 'Offer letter already sent for this application' });
            return;
        }

        // Update application status to SELECTED if not already
        if (application.status !== 'SELECTED') {
            await prisma.application.update({
                where: { id: applicationId },
                data: { status: 'SELECTED' }
            });
        }

        // Create offer letter
        const offerLetter = await prisma.offerLetter.create({
            data: {
                applicationId,
                companyId: company.id,
                studentId: application.studentId,
                roleTitle,
                packageLPA: parseFloat(packageLPA),
                joiningDate: joiningDate ? new Date(joiningDate) : null,
                location: location || null,
                offerLetterUrl: offerLetterUrl || null,
                additionalTerms: additionalTerms || null,
                responseDeadline: responseDeadline ? new Date(responseDeadline) : null,
                status: 'PENDING'
            },
            include: {
                student: {
                    include: { user: { select: { name: true, email: true } } }
                },
                company: { select: { companyName: true, logoUrl: true } }
            }
        });

        // Notify the student
        await prisma.notification.create({
            data: {
                userId: application.student.user.id,
                title: '🎉 Offer Letter Received!',
                message: `${company.companyName} has sent you an official offer letter for ${roleTitle} at ₹${packageLPA} LPA. Please review and respond.`,
                type: 'SUCCESS',
                link: '/student/offers'
            }
        });

        res.status(201).json({
            success: true,
            message: 'Offer letter sent successfully',
            data: offerLetter
        });
    } catch (error) {
        console.error('Send offer letter error:', error);
        res.status(500).json({ success: false, message: 'Failed to send offer letter' });
    }
};

// Company views all sent offer letters
export const getCompanyOfferLetters = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const company = await prisma.company.findUnique({ where: { userId } });
        if (!company) {
            res.status(403).json({ success: false, message: 'Company profile not found' });
            return;
        }

        const offerLetters = await prisma.offerLetter.findMany({
            where: { companyId: company.id },
            include: {
                student: {
                    include: {
                        user: { select: { name: true, email: true, phone: true } },
                        college: { select: { collegeName: true } }
                    }
                },
                application: {
                    include: {
                        drive: { select: { title: true } },
                        role: { select: { title: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: offerLetters });
    } catch (error) {
        console.error('Get company offer letters error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch offer letters' });
    }
};

// Student views their offer letters
export const getStudentOfferLetters = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({ where: { userId } });
        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const offerLetters = await prisma.offerLetter.findMany({
            where: { studentId: student.id },
            include: {
                company: { select: { companyName: true, logoUrl: true, headquarters: true } },
                application: {
                    include: {
                        drive: { select: { title: true } },
                        role: { select: { title: true, package: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: offerLetters });
    } catch (error) {
        console.error('Get student offer letters error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch offer letters' });
    }
};

// Student accepts an offer letter
export const acceptOfferLetter = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const id = req.params.id as string;
        const { digitalSignature } = req.body;

        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({ where: { userId } });
        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const offerLetter = await prisma.offerLetter.findUnique({
            where: { id },
            include: {
                company: { select: { companyName: true, userId: true } }
            }
        });

        if (!offerLetter || offerLetter.studentId !== student.id) {
            res.status(404).json({ success: false, message: 'Offer letter not found' });
            return;
        }

        if (offerLetter.status !== 'PENDING') {
            res.status(400).json({ success: false, message: `Offer letter is already ${offerLetter.status.toLowerCase()}` });
            return;
        }

        // Check deadline
        if (offerLetter.responseDeadline && new Date() > offerLetter.responseDeadline) {
            await prisma.offerLetter.update({
                where: { id },
                data: { status: 'EXPIRED' }
            });
            res.status(400).json({ success: false, message: 'Response deadline has passed' });
            return;
        }

        // Accept the offer
        const updated = await prisma.offerLetter.update({
            where: { id },
            data: {
                status: 'ACCEPTED',
                acceptedAt: new Date(),
                digitalSignature: digitalSignature || `Accepted by ${student.id} on ${new Date().toISOString()}`
            }
        });

        // Update student placement status
        await prisma.student.update({
            where: { id: student.id },
            data: {
                isPlaced: true,
                placedCompany: offerLetter.company.companyName,
                placedPackage: offerLetter.packageLPA
            }
        });

        // Notify company
        await prisma.notification.create({
            data: {
                userId: offerLetter.company.userId,
                title: '✅ Offer Accepted!',
                message: `Student has accepted the offer for ${offerLetter.roleTitle}.`,
                type: 'SUCCESS',
                link: '/company/candidates'
            }
        });

        res.json({
            success: true,
            message: 'Offer letter accepted successfully',
            data: updated
        });
    } catch (error) {
        console.error('Accept offer letter error:', error);
        res.status(500).json({ success: false, message: 'Failed to accept offer letter' });
    }
};

// Student declines an offer letter
export const declineOfferLetter = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const id = req.params.id as string;
        const { reason } = req.body;

        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const student = await prisma.student.findUnique({ where: { userId } });
        if (!student) {
            res.status(403).json({ success: false, message: 'Student profile not found' });
            return;
        }

        const offerLetter = await prisma.offerLetter.findUnique({
            where: { id },
            include: {
                company: { select: { companyName: true, userId: true } }
            }
        });

        if (!offerLetter || offerLetter.studentId !== student.id) {
            res.status(404).json({ success: false, message: 'Offer letter not found' });
            return;
        }

        if (offerLetter.status !== 'PENDING') {
            res.status(400).json({ success: false, message: `Offer letter is already ${offerLetter.status.toLowerCase()}` });
            return;
        }

        const updated = await prisma.offerLetter.update({
            where: { id },
            data: {
                status: 'DECLINED',
                declinedAt: new Date(),
                declineReason: reason || null
            }
        });

        // Notify company
        await prisma.notification.create({
            data: {
                userId: offerLetter.company.userId,
                title: '❌ Offer Declined',
                message: `Student has declined the offer for ${offerLetter.roleTitle}.${reason ? ` Reason: ${reason}` : ''}`,
                type: 'WARNING',
                link: '/company/candidates'
            }
        });

        res.json({
            success: true,
            message: 'Offer letter declined',
            data: updated
        });
    } catch (error) {
        console.error('Decline offer letter error:', error);
        res.status(500).json({ success: false, message: 'Failed to decline offer letter' });
    }
};

// College views offer letters for their students
export const getCollegeOfferLetters = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // Get college from userId
        const college = await prisma.college.findUnique({ where: { userId } });
        if (!college) {
            res.status(403).json({ success: false, message: 'College profile not found' });
            return;
        }

        const offerLetters = await prisma.offerLetter.findMany({
            where: {
                student: { collegeId: college.id }
            },
            include: {
                company: { select: { companyName: true, logoUrl: true } },
                student: {
                    include: {
                        user: { select: { name: true, email: true } }
                    }
                },
                application: {
                    include: {
                        drive: { select: { title: true } },
                        role: { select: { title: true, package: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        res.json({ success: true, data: offerLetters });
    } catch (error) {
        console.error('Get college offer letters error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch offer letters' });
    }
};
