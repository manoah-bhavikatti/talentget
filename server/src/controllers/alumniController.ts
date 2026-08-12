import { Request, Response } from 'express';
import prisma from '../config/database';

// Get Alumni Directory (for students and TPO)
export const getAlumniDirectory = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { student: true, college: true, alumni: true },
        });

        if (!user) { res.status(401).json({ success: false, message: 'Unauthorized' }); return; }

        let collegeId: string | null = null;
        if (user.role === 'STUDENT') collegeId = user.student?.collegeId || null;
        else if (user.role === 'COLLEGE') collegeId = user.college?.id || null;
        else if (user.role === 'ALUMNI') collegeId = user.alumni?.collegeId || null;

        if (!collegeId) {
            res.status(400).json({ success: false, message: 'College not found for user' });
            return;
        }

        const { search, department, batchYear } = req.query;
        const where: any = { collegeId };

        if (department && department !== 'all') where.department = department as string;
        if (batchYear && batchYear !== 'all') where.batchYear = parseInt(batchYear as string);
        if (search) {
            where.OR = [
                { user: { name: { contains: search as string, mode: 'insensitive' } } },
                { company: { contains: search as string, mode: 'insensitive' } },
                { designation: { contains: search as string, mode: 'insensitive' } },
            ];
        }

        const alumni = await prisma.alumni.findMany({
            where,
            include: {
                user: { select: { id: true, name: true, email: true, avatar: true } },
            },
            orderBy: { batchYear: 'desc' },
        });

        const transformed = alumni.map(a => ({
            id: a.id,
            userId: a.user.id,
            name: a.user.name,
            email: a.user.email,
            avatar: a.user.avatar,
            company: a.company,
            designation: a.designation,
            batchYear: a.batchYear,
            department: a.department,
            linkedinUrl: a.linkedinUrl,
            currentCity: a.currentCity,
            bio: a.bio,
        }));

        res.json({ success: true, data: transformed });
    } catch (error) {
        console.error('Get alumni directory error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch alumni' });
    }
};

// Get Alumni Profile (self)
export const getAlumniProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const alumni = await prisma.alumni.findUnique({
            where: { userId },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                college: { select: { collegeName: true, logoUrl: true } },
            },
        });

        if (!alumni) { res.status(404).json({ success: false, message: 'Alumni profile not found' }); return; }

        res.json({ success: true, data: alumni });
    } catch (error) {
        console.error('Get alumni profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch profile' });
    }
};

// Update Alumni Profile
export const updateAlumniProfile = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const { name, phone, company, designation, linkedinUrl, currentCity, bio, avatar } = req.body;

        // Update user name/phone/avatar
        await prisma.user.update({
            where: { id: userId },
            data: {
                ...(name && { name }),
                ...(phone && { phone }),
                ...(avatar && { avatar }),
            },
        });

        const alumni = await prisma.alumni.update({
            where: { userId },
            data: {
                ...(company !== undefined && { company }),
                ...(designation !== undefined && { designation }),
                ...(linkedinUrl !== undefined && { linkedinUrl }),
                ...(currentCity !== undefined && { currentCity }),
                ...(bio !== undefined && { bio }),
            },
            include: {
                user: { select: { id: true, name: true, email: true, phone: true, avatar: true } },
                college: { select: { collegeName: true } },
            },
        });

        res.json({ success: true, data: alumni, message: 'Profile updated' });
    } catch (error) {
        console.error('Update alumni profile error:', error);
        res.status(500).json({ success: false, message: 'Failed to update profile' });
    }
};

// Get Alumni Dashboard Stats
export const getAlumniDashboardStats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const alumni = await prisma.alumni.findUnique({
            where: { userId },
            include: { college: { select: { id: true, collegeName: true } } },
        });

        if (!alumni) { res.status(404).json({ success: false, message: 'Alumni not found' }); return; }

        const [totalAlumni, totalStudents, messageCount] = await Promise.all([
            prisma.alumni.count({ where: { collegeId: alumni.collegeId } }),
            prisma.student.count({ where: { collegeId: alumni.collegeId } }),
            prisma.message.count({
                where: { OR: [{ senderId: userId }, { receiverId: userId }] },
            }),
        ]);

        res.json({
            success: true,
            data: {
                collegeName: alumni.college.collegeName,
                totalAlumni,
                totalStudents,
                totalMessages: messageCount,
            },
        });
    } catch (error) {
        console.error('Alumni dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch stats' });
    }
};

// Group Chat - Get or Create Chats (Global and Alumni-only)
export const getGroupChat = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { student: true, college: true, alumni: true },
        });

        if (!user) { res.status(401).json({ success: false, message: 'Unauthorized' }); return; }

        let collegeId: string | null = null;
        if (user.role === 'STUDENT') collegeId = user.student?.collegeId || null;
        else if (user.role === 'COLLEGE') collegeId = user.college?.id || null;
        else if (user.role === 'ALUMNI') collegeId = user.alumni?.collegeId || null;

        if (!collegeId && user.role !== 'COMPANY') {
            res.status(400).json({ success: false, message: 'No college associated' });
            return;
        }

        const { type, requestedCollegeId } = req.query; // 'ALL_CHAT' (Global) or 'ALUMNI_CHAT'

        if (user.role === 'COMPANY') {
            if (!requestedCollegeId) {
                res.status(400).json({ success: false, message: 'College ID is required for companies' });
                return;
            }
            // Verify company has a drive with this college
            const company = await prisma.company.findUnique({ where: { userId: user.id } });
            const hasDrive = await prisma.collegeDrive.findFirst({
                where: { collegeId: requestedCollegeId as string, drive: { companyId: company?.id } }
            });
            if (!hasDrive) {
                res.status(403).json({ success: false, message: 'You are not visiting this college' });
                return;
            }
            collegeId = requestedCollegeId as string;
        }

        if (type === 'ALUMNI_CHAT' && user.role !== 'ALUMNI' && user.role !== 'ADMIN') {
            res.status(403).json({ success: false, message: 'Only alumni can access the private alumni group' });
            return;
        }

        const chatType = type === 'ALUMNI_CHAT' ? 'ALUMNI_CHAT' : 'ALL_CHAT';
        const chatName = type === 'ALUMNI_CHAT' ? 'Alumni Network' : 'Global Campus Connect';

        // Get or create group chat
        let groupChat = await prisma.groupChat.findUnique({
            where: { collegeId_type: { collegeId, type: chatType } },
        });

        if (!groupChat) {
            groupChat = await prisma.groupChat.create({
                data: { collegeId, name: chatName, type: chatType },
            });
        }

        res.json({ success: true, data: groupChat });
    } catch (error) {
        console.error('Get group chat error:', error);
        res.status(500).json({ success: false, message: 'Failed to get group chat' });
    }
};

// Group Chat - Get Multiple Chats for Sidebar
export const getMyGroupChats = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { student: true, college: true, alumni: true },
        });

        if (!user) { res.status(401).json({ success: false, message: 'Unauthorized' }); return; }

        if (user.role === 'COMPANY') {
            const company = await prisma.company.findUnique({ where: { userId: user.id } });
            if (!company) { res.status(404).json({ success: false, message: 'Company not found' }); return; }

            // Get all drives of this company
            const drives = await prisma.jobDrive.findMany({
                where: { companyId: company.id },
                include: {
                    collegeDrives: {
                        include: {
                            college: true
                        }
                    }
                }
            });

            const transformed: any[] = [];

            for (const drive of drives) {
                for (const cd of drive.collegeDrives) {
                    const collegeId = cd.collegeId;
                    const driveId = drive.id;
                    const chatType = `DRIVE_CHAT:${driveId}`;
                    const chatName = `${drive.title} (${company.companyName})`;

                    let groupChat = await prisma.groupChat.findUnique({
                        where: { collegeId_type: { collegeId, type: chatType } },
                    });

                    if (!groupChat) {
                        groupChat = await prisma.groupChat.create({
                            data: { collegeId, name: chatName, type: chatType },
                        });
                    }

                    transformed.push({
                        ...groupChat,
                        name: `${drive.title} (${cd.college.collegeName})`
                    });
                }
            }

            res.json({ success: true, data: transformed });
            return;
        }

        if (user.role === 'STUDENT') {
            const student = user.student;
            if (!student) { res.status(404).json({ success: false, message: 'Student profile not found' }); return; }

            const applications = await prisma.application.findMany({
                where: { studentId: student.id },
                select: { driveId: true }
            });
            const appliedDriveIds = applications.map(app => app.driveId);

            const appliedDrives = await prisma.jobDrive.findMany({
                where: { id: { in: appliedDriveIds } },
                include: { company: true }
            });

            const driveChats: any[] = [];
            for (const drive of appliedDrives) {
                const chatType = `DRIVE_CHAT:${drive.id}`;
                const chatName = `${drive.title} (${drive.company.companyName})`;

                let groupChat = await prisma.groupChat.findUnique({
                    where: { collegeId_type: { collegeId: student.collegeId, type: chatType } },
                });

                if (!groupChat) {
                    groupChat = await prisma.groupChat.create({
                        data: { collegeId: student.collegeId, name: chatName, type: chatType },
                    });
                }
                driveChats.push(groupChat);
            }

            const standardChats = await prisma.groupChat.findMany({
                where: { collegeId: student.collegeId, type: 'ALL_CHAT' }
            });

            res.json({ success: true, data: [...standardChats, ...driveChats] });
            return;
        }

        if (user.role === 'COLLEGE') {
            const college = user.college;
            if (!college) { res.status(404).json({ success: false, message: 'College profile not found' }); return; }

            const collegeDrives = await prisma.collegeDrive.findMany({
                where: { collegeId: college.id },
                select: { driveId: true }
            });
            const driveIds = collegeDrives.map(cd => cd.driveId);

            const drives = await prisma.jobDrive.findMany({
                where: { id: { in: driveIds } },
                include: { company: true }
            });

            const driveChats: any[] = [];
            for (const drive of drives) {
                const chatType = `DRIVE_CHAT:${drive.id}`;
                const chatName = `${drive.title} (${drive.company.companyName})`;

                let groupChat = await prisma.groupChat.findUnique({
                    where: { collegeId_type: { collegeId: college.id, type: chatType } },
                });

                if (!groupChat) {
                    groupChat = await prisma.groupChat.create({
                        data: { collegeId: college.id, name: chatName, type: chatType },
                    });
                }
                driveChats.push(groupChat);
            }

            const standardChats = await prisma.groupChat.findMany({
                where: { collegeId: college.id, type: 'ALL_CHAT' }
            });

            res.json({ success: true, data: [...standardChats, ...driveChats] });
            return;
        }

        // Alumni/Admin
        let collegeId: string | null = null;
        if (user.role === 'ALUMNI') collegeId = user.alumni?.collegeId || null;

        if (!collegeId) {
            res.status(400).json({ success: false, message: 'No college associated' });
            return;
        }

        const types = ['ALL_CHAT'];
        if (user.role === 'ALUMNI' || user.role === 'ADMIN') {
            types.push('ALUMNI_CHAT');
        }

        const chats = await prisma.groupChat.findMany({
            where: { collegeId, type: { in: types } }
        });

        res.json({ success: true, data: chats });
    } catch (error) {
        console.error('Get my group chats error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch group chats' });
    }
};

// Group Chat - Get Messages
export const getGroupMessages = async (req: Request, res: Response): Promise<void> => {
    try {
        const chatId = req.params.chatId as string;
        const userId = (req as any).user?.id;

        const chat = await prisma.groupChat.findUnique({ where: { id: chatId } });
        if (!chat) { res.status(404).json({ success: false, message: 'Chat not found' }); return; }

        // Security check for Alumni-only chat or Company access or Drive chat access
        if (chat.type === 'ALUMNI_CHAT') {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user?.role !== 'ALUMNI' && user?.role !== 'ADMIN') {
                res.status(403).json({ success: false, message: 'Forbidden' });
                return;
            }
        } else if (chat.type === 'ALL_CHAT') {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user?.role === 'COMPANY') {
                const companyProfile = await prisma.company.findUnique({ where: { userId } });
                const hasDrive = await prisma.collegeDrive.findFirst({
                    where: { collegeId: chat.collegeId, drive: { companyId: companyProfile?.id } }
                });
                if (!hasDrive) {
                    res.status(403).json({ success: false, message: 'You are not visiting this college' });
                    return;
                }
            }
        } else if (chat.type.startsWith('DRIVE_CHAT:')) {
            const driveId = chat.type.split(':')[1];
            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: { student: true, college: true, company: true }
            });
            if (!user) {
                res.status(403).json({ success: false, message: 'Forbidden' });
                return;
            }

            const drive = await prisma.jobDrive.findUnique({
                where: { id: driveId },
                include: { company: true }
            });
            if (!drive) {
                res.status(404).json({ success: false, message: 'Drive not found' });
                return;
            }

            if (user.role === 'COMPANY' && drive.companyId === user.company?.id) {
                // Allowed
            } else if (user.role === 'COLLEGE' && user.college?.id === chat.collegeId) {
                // Allowed
            } else if (user.role === 'STUDENT' && user.student) {
                const applied = await prisma.application.findFirst({
                    where: {
                        studentId: user.student.id,
                        driveId: driveId
                    }
                });
                if (!applied) {
                    res.status(403).json({ success: false, message: 'You must apply to this drive to join the chat.' });
                    return;
                }
            } else {
                res.status(403).json({ success: false, message: 'You do not have access to this drive chat.' });
                return;
            }
        }

        const limit = parseInt(req.query.limit as string) || 100;

        const messages = await prisma.groupMessage.findMany({
            where: { groupChatId: chatId },
            include: {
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
            },
            orderBy: { createdAt: 'asc' },
            take: limit,
        });

        res.json({ success: true, data: messages });
    } catch (error) {
        console.error('Get group messages error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch messages' });
    }
};

// Group Chat - Send Message
export const sendGroupMessage = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const { chatId, content } = req.body;

        if (!content?.trim()) {
            res.status(400).json({ success: false, message: 'Message content required' });
            return;
        }

        const chat = await prisma.groupChat.findUnique({ where: { id: chatId } });
        if (!chat) { res.status(404).json({ success: false, message: 'Chat not found' }); return; }

        // Security check for Alumni-only chat or Company access or Drive chat access
        if (chat.type === 'ALUMNI_CHAT') {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user?.role !== 'ALUMNI' && user?.role !== 'ADMIN') {
                res.status(403).json({ success: false, message: 'Only alumni can message here' });
                return;
            }
        } else if (chat.type === 'ALL_CHAT') {
            const user = await prisma.user.findUnique({ where: { id: userId } });
            if (user?.role === 'COMPANY') {
                const companyProfile = await prisma.company.findUnique({ where: { userId } });
                const hasDrive = await prisma.collegeDrive.findFirst({
                    where: { collegeId: chat.collegeId, drive: { companyId: companyProfile?.id } }
                });
                if (!hasDrive) {
                    res.status(403).json({ success: false, message: 'Only companies visiting this college can message here' });
                    return;
                }
            }
        } else if (chat.type.startsWith('DRIVE_CHAT:')) {
            const driveId = chat.type.split(':')[1];
            const user = await prisma.user.findUnique({
                where: { id: userId },
                include: { student: true, college: true, company: true }
            });
            if (!user) {
                res.status(403).json({ success: false, message: 'Forbidden' });
                return;
            }

            const drive = await prisma.jobDrive.findUnique({
                where: { id: driveId },
                include: { company: true }
            });
            if (!drive) {
                res.status(404).json({ success: false, message: 'Drive not found' });
                return;
            }

            if (user.role === 'COMPANY' && drive.companyId === user.company?.id) {
                // Allowed
            } else if (user.role === 'COLLEGE' && user.college?.id === chat.collegeId) {
                // Allowed
            } else if (user.role === 'STUDENT' && user.student) {
                const applied = await prisma.application.findFirst({
                    where: {
                        studentId: user.student.id,
                        driveId: driveId
                    }
                });
                if (!applied) {
                    res.status(403).json({ success: false, message: 'You must apply to this drive to post messages.' });
                    return;
                }
            } else {
                res.status(403).json({ success: false, message: 'You do not have access to post in this drive chat.' });
                return;
            }
        }

        const message = await prisma.groupMessage.create({
            data: {
                groupChatId: chatId,
                senderId: userId,
                content: content.trim(),
            },
            include: {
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
            },
        });

        res.json({ success: true, data: message });
    } catch (error) {
        console.error('Send group message error:', error);
        res.status(500).json({ success: false, message: 'Failed to send message' });
    }
};
// shareResource allows alumni to post a resource (sets status to PENDING)
export const shareResource = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const alumni = await prisma.alumni.findUnique({
            where: { userId },
            include: { user: { select: { name: true } } }
        });

        if (!alumni) {
            res.status(404).json({ success: false, message: 'Alumni profile not found' });
            return;
        }

        const { title, type, category, description, url, instructor, thumbnail, duration } = req.body;

        if (!title || !type) {
            res.status(400).json({ success: false, message: 'Title and Type are required' });
            return;
        }

        const resource = await prisma.prepResource.create({
            data: {
                collegeId: alumni.collegeId,
                alumniId: alumni.id,
                title,
                type: type || 'VIDEO',
                category,
                description,
                url,
                instructor: instructor || alumni.user.name || 'Alumni',
                thumbnail,
                duration,
                status: 'PENDING',
                rating: 5.0
            }
        });

        // Notify TPO (college user)
        const college = await prisma.college.findUnique({
            where: { id: alumni.collegeId },
            select: { userId: true }
        });

        if (college) {
            const resourceTypeDisplay = (type || 'resource').toLowerCase();
            const alumniName = alumni.user?.name || 'An alumni';
            await prisma.notification.create({
                data: {
                    userId: college.userId,
                    title: 'New Alumni Contribution',
                    message: `${alumniName} shared a new ${resourceTypeDisplay}: ${title}. Please review it for approval.`,
                    type: 'INFO',
                    link: '/college/alumni-resources'
                }
            });
        }

        res.status(201).json({ success: true, message: 'Resource shared. Waiting for TPO approval.', data: resource });
    } catch (error) {
        console.error('Share resource error:', error);
        res.status(500).json({ success: false, message: 'Failed to share resource' });
    }
};

// getSharedResources fetches resources for alumni (Approved from college + own Pending/Rejected)
export const getSharedResources = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = (req as any).user?.id;
        const alumni = await prisma.alumni.findUnique({
            where: { userId }
        });

        if (!alumni) {
            res.status(404).json({ success: false, message: 'Alumni profile not found' });
            return;
        }

        const { type } = req.query;

        const resources = await prisma.prepResource.findMany({
            where: {
                collegeId: alumni.collegeId,
                OR: [
                    { status: 'APPROVED' },
                    { alumniId: alumni.id } // Include own posts even if pending/rejected
                ],
                ...(type && { type: type as string })
            },
            include: {
                alumni: {
                    include: { user: { select: { name: true, avatar: true } } }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const transformed = resources.map(r => ({
            id: r.id,
            title: r.title,
            type: r.type,
            category: r.category,
            description: r.description,
            url: r.url,
            instructor: r.instructor,
            thumbnail: r.thumbnail,
            duration: r.duration,
            status: r.status,
            createdAt: r.createdAt,
            userId: r.alumni?.userId,
            author: {
                name: r.alumni?.user?.name || r.instructor || 'Alumni',
                avatar: r.alumni?.user?.avatar
            }
        }));

        res.json({ success: true, data: transformed });
    } catch (error) {
        console.error('Get shared resources error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch resources' });
    }
};
