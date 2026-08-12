import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { receiverId, content } = req.body;
        const senderId = req.user?.id;

        if (!senderId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // 1. Create message but first check roles for 1v1 restriction
        const sender = await prisma.user.findUnique({ 
            where: { id: senderId }, 
            select: { 
                role: true,
                student: { select: { collegeId: true } },
                college: { select: { id: true } },
                alumni: { select: { collegeId: true } }
            } 
        });
        
        const receiver = await prisma.user.findUnique({ 
            where: { id: receiverId }, 
            select: { 
                role: true,
                student: { select: { collegeId: true } },
                college: { select: { id: true } },
                alumni: { select: { collegeId: true } }
            } 
        });

        if (!sender || !receiver) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }

        // AUTHZ-02: Enforce cross-tenant isolation (College A users cannot DM College B users)
        const getCollegeId = (user: any) => user.student?.collegeId || user.alumni?.collegeId || user.college?.id;
        const senderCollegeId = getCollegeId(sender);
        const receiverCollegeId = getCollegeId(receiver);

        if (senderCollegeId && receiverCollegeId && senderCollegeId !== receiverCollegeId) {
            res.status(403).json({ success: false, message: 'Cannot message users outside your college network.' });
            return;
        }

        // 1v1 Chat Restriction: Company <-> Student is NOT allowed
        if (
            (sender.role === 'COMPANY' && receiver.role === 'STUDENT') ||
            (sender.role === 'STUDENT' && receiver.role === 'COMPANY')
        ) {
            res.status(403).json({ success: false, message: 'Direct messaging between companies and students is restricted. Please use the college group chat.' });
            return;
        }

        const message = await prisma.message.create({
            data: {
                senderId,
                receiverId,
                content
            },
            include: {
                sender: {
                    select: {
                        name: true,
                        avatar: true,
                        role: true,
                        student: { select: { department: true } },
                        company: { select: { companyName: true } }
                    }
                },
                receiver: {
                    select: {
                        name: true,
                        avatar: true,
                        role: true,
                        student: { select: { department: true } },
                        company: { select: { companyName: true } }
                    }
                }
            }
        });

        res.status(201).json({ success: true, data: message });
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
};

export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const partnerId = req.params.partnerId as string;
        const userId = req.user?.id;
        const limit = Math.min(100, parseInt(req.query.limit as string) || 50);
        const before = req.query.before as string; // cursor-based pagination

        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const where: any = {
            OR: [
                { senderId: userId, receiverId: partnerId },
                { senderId: partnerId, receiverId: userId }
            ]
        };

        if (before) {
            where.createdAt = { lt: new Date(before) };
        }

        const messages = await prisma.message.findMany({
            where,
            orderBy: { createdAt: 'desc' },
            take: limit,
            select: {
                id: true,
                content: true,
                isRead: true,
                createdAt: true,
                senderId: true,
                receiverId: true,
                sender: {
                    select: { id: true, name: true, avatar: true }
                }
            }
        });

        // Mark as read (non-blocking)
        prisma.message.updateMany({
            where: {
                senderId: partnerId,
                receiverId: userId,
                isRead: false
            },
            data: { isRead: true }
        }).catch(err => console.error('Mark read error:', err));

        // Return in ascending order for chat display
        res.json({ success: true, data: messages.reverse() });
    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch messages' });
    }
};

export const getConversations = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;

        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        // Get only RECENT messages (last 500) to build conversation list
        const recentMessages = await prisma.message.findMany({
            where: {
                OR: [
                    { senderId: userId },
                    { receiverId: userId }
                ]
            },
            select: {
                id: true,
                content: true,
                isRead: true,
                createdAt: true,
                senderId: true,
                receiverId: true,
                sender: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        role: true,
                        student: { select: { department: true } },
                        company: { select: { companyName: true } }
                    }
                },
                receiver: {
                    select: {
                        id: true,
                        name: true,
                        avatar: true,
                        role: true,
                        student: { select: { department: true } },
                        company: { select: { companyName: true } }
                    }
                }
            },
            orderBy: { createdAt: 'desc' },
            take: 500,
        });

        const conversations: any[] = [];
        const partnerIds = new Set();

        recentMessages.forEach(msg => {
            const partner = msg.senderId === userId ? msg.receiver : msg.sender;
            if (!partnerIds.has(partner.id)) {
                partnerIds.add(partner.id);
                conversations.push({
                    partner,
                    lastMessage: msg,
                    unreadCount: msg.receiverId === userId && !msg.isRead ? 1 : 0
                });
            } else if (msg.receiverId === userId && !msg.isRead) {
                const conv = conversations.find(c => c.partner.id === partner.id);
                if (conv) conv.unreadCount++;
            }
        });

        res.json({ success: true, data: conversations });
    } catch (error) {
        console.error('Get conversations error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch conversations' });
    }
};

export const getAvailableChatPartners = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const user = req.user;
        if (!user) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const partnersMap = new Map();

        if (req.user.role === 'COLLEGE') {
            const college = await prisma.college.findUnique({
                where: { userId: req.user.id }
            });

            if (!college) {
                res.status(404).json({ success: false, message: 'College profile not found' });
                return;
            }

            // 1. Companies connected via drives
            const collegeDrives = await prisma.collegeDrive.findMany({
                where: { collegeId: college.id },
                select: {
                    drive: {
                        select: {
                            company: {
                                select: {
                                    companyName: true,
                                    user: {
                                        select: { id: true, name: true, avatar: true, role: true }
                                    }
                                }
                            }
                        }
                    }
                }
            });

            collegeDrives.forEach(cd => {
                const companyUser = cd.drive.company.user;
                if (!partnersMap.has(companyUser.id)) {
                    partnersMap.set(companyUser.id, {
                        id: companyUser.id,
                        name: companyUser.name,
                        avatar: companyUser.avatar,
                        role: 'COMPANY',
                        companyName: cd.drive.company.companyName
                    });
                }
            });

            // 2. Students of this college
            const students = await prisma.student.findMany({
                where: { collegeId: college.id },
                select: {
                    user: {
                        select: { id: true, name: true, avatar: true, role: true }
                    },
                    rollNumber: true,
                    department: true,
                },
                take: 200,
            });

            students.forEach(s => {
                if (!partnersMap.has(s.user.id)) {
                    partnersMap.set(s.user.id, {
                        id: s.user.id,
                        name: s.user.name,
                        avatar: s.user.avatar,
                        role: 'STUDENT',
                        studentInfo: `${s.rollNumber} • ${s.department}`
                    });
                }
            });

            // 3. Alumni of this college
            const alumni = await prisma.alumni.findMany({
                where: { collegeId: college.id },
                select: {
                    user: {
                        select: { id: true, name: true, avatar: true, role: true }
                    },
                    company: true,
                    designation: true,
                    batchYear: true,
                },
                take: 200,
            });

            alumni.forEach(a => {
                if (!partnersMap.has(a.user.id)) {
                    partnersMap.set(a.user.id, {
                        id: a.user.id,
                        name: a.user.name,
                        avatar: a.user.avatar,
                        role: 'ALUMNI',
                        alumniInfo: `${a.designation || ''} @ ${a.company || ''} (${a.batchYear})`
                    });
                }
            });

            res.json({ success: true, data: Array.from(partnersMap.values()) });

        } else if (req.user.role === 'COMPANY') {
            const company = await prisma.company.findUnique({
                where: { userId: req.user.id }
            });

            if (!company) {
                res.status(404).json({ success: false, message: 'Company profile not found' });
                return;
            }

            // 1. Colleges connected via drives
            const jobDrives = await prisma.jobDrive.findMany({
                where: { companyId: company.id },
                select: {
                    collegeDrives: {
                        select: {
                            college: {
                                select: {
                                    collegeName: true,
                                    user: {
                                        select: { id: true, name: true, avatar: true, role: true }
                                    }
                                }
                            }
                        }
                    }
                }
            });

            jobDrives.forEach(drive => {
                drive.collegeDrives.forEach(cd => {
                    const collegeUser = cd.college.user;
                    if (!partnersMap.has(collegeUser.id)) {
                        partnersMap.set(collegeUser.id, {
                            id: collegeUser.id,
                            name: collegeUser.name,
                            avatar: collegeUser.avatar,
                            role: 'COLLEGE',
                            collegeName: cd.college.collegeName
                        });
                    }
                });
            });

            // Note: Students are REMOVED from company partner list as per 1v1 restriction
            res.json({ success: true, data: Array.from(partnersMap.values()) });

        } else if (req.user.role === 'STUDENT') {
            const student = await prisma.student.findUnique({
                where: { userId: req.user.id },
                select: {
                    collegeId: true,
                    college: {
                        select: {
                            collegeName: true,
                            user: {
                                select: { id: true, name: true, avatar: true, role: true }
                            }
                        }
                    }
                }
            });

            if (!student) {
                res.status(404).json({ success: false, message: 'Student profile not found' });
                return;
            }

            // 1. College TPO
            const collegeUser = student.college.user;
            partnersMap.set(collegeUser.id, {
                id: collegeUser.id,
                name: collegeUser.name,
                avatar: collegeUser.avatar,
                role: 'COLLEGE',
                collegeName: student.college.collegeName
            });

            // 2. Companies are REMOVED (1v1 restriction)

            // 3. Alumni from the same college
            const alumni = await prisma.alumni.findMany({
                where: { collegeId: student.collegeId },
                select: {
                    user: {
                        select: { id: true, name: true, avatar: true, role: true }
                    },
                    company: true,
                    designation: true,
                    batchYear: true,
                },
                take: 100,
            });

            alumni.forEach(a => {
                if (!partnersMap.has(a.user.id)) {
                    partnersMap.set(a.user.id, {
                        id: a.user.id,
                        name: a.user.name,
                        avatar: a.user.avatar,
                        role: 'ALUMNI',
                        alumniInfo: `${a.designation || ''} @ ${a.company || ''} (${a.batchYear})`
                    });
                }
            });

            res.json({ success: true, data: Array.from(partnersMap.values()) });

        } else if (req.user.role === 'ALUMNI') {
            const alumniProfile = await prisma.alumni.findUnique({
                where: { userId: req.user.id },
                select: {
                    collegeId: true,
                    college: {
                        select: {
                            collegeName: true,
                            user: { select: { id: true, name: true, avatar: true, role: true } }
                        }
                    }
                }
            });

            if (!alumniProfile) {
                res.status(404).json({ success: false, message: 'Alumni profile not found' });
                return;
            }

            const collegeId = alumniProfile.collegeId;

            const [students, otherAlumni] = await Promise.all([
                prisma.student.findMany({
                    where: { collegeId },
                    select: {
                        user: { select: { id: true, name: true, avatar: true, role: true } },
                        rollNumber: true,
                        department: true,
                    },
                    take: 100,
                }),
                prisma.alumni.findMany({
                    where: { collegeId, userId: { not: req.user.id } },
                    select: {
                        user: { select: { id: true, name: true, avatar: true, role: true } },
                        company: true,
                        designation: true,
                        batchYear: true,
                    },
                    take: 50,
                })
            ]);

            const tpoUser = alumniProfile.college.user;
            partnersMap.set(tpoUser.id, {
                id: tpoUser.id,
                name: tpoUser.name,
                avatar: tpoUser.avatar,
                role: 'COLLEGE',
                collegeName: alumniProfile.college.collegeName
            });

            students.forEach(s => {
                partnersMap.set(s.user.id, {
                    id: s.user.id,
                    name: s.user.name,
                    avatar: s.user.avatar,
                    role: 'STUDENT',
                    studentInfo: `${s.rollNumber} • ${s.department}`
                });
            });

            otherAlumni.forEach(a => {
                partnersMap.set(a.user.id, {
                    id: a.user.id,
                    name: a.user.name,
                    avatar: a.user.avatar,
                    role: 'ALUMNI',
                    alumniInfo: `${a.designation || ''} @ ${a.company || ''} (${a.batchYear})`
                });
            });

            res.json({ success: true, data: Array.from(partnersMap.values()) });

        } else {
            res.status(403).json({ success: false, message: 'Unauthorized profile type for chat partners' });
        }
    } catch (error) {
        console.error('Get chat partners error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch chat partners' });
    }
};

export const getUnreadMessageCount = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.id;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authenticated' });
            return;
        }

        const unreadCount = await prisma.message.count({
            where: {
                receiverId: userId,
                isRead: false
            }
        });

        res.json({ success: true, data: { unreadCount } });
    } catch (error) {
        console.error('Get unread count error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch unread count' });
    }
};
