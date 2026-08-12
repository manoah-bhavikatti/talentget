import { describe, it, expect, vi, beforeEach } from 'vitest';
import { authenticate, authorize, AuthRequest } from '../../../../src/middleware/auth';
import jwt from 'jsonwebtoken';
import prisma from '../../../../src/config/database';

vi.mock('../../../../src/config/database', () => ({
    default: {
        user: {
            findUnique: vi.fn(),
        },
    },
}));

vi.mock('jsonwebtoken', () => ({
    default: {
        verify: vi.fn(),
    },
}));

describe('Auth Middleware', () => {
    let mockReq: Partial<AuthRequest>;
    let mockRes: any;
    let nextFunction: any;

    beforeEach(() => {
        mockReq = {
            headers: {},
        };
        mockRes = {
            status: vi.fn().mockReturnThis(),
            json: vi.fn(),
        };
        nextFunction = vi.fn();
        vi.clearAllMocks();
    });

    describe('authenticate', () => {
        it('should return 401 if no authorization header is provided', async () => {
            await authenticate(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'No token provided' });
        });

        it('should return 401 if token is invalid or expired', async () => {
            mockReq.headers = { authorization: 'Bearer invalid_token' };
            (jwt.verify as any).mockImplementation(() => {
                throw new Error('Invalid token');
            });

            await authenticate(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Invalid or expired token' });
        });

        it('should call next() and populate req.user for a valid token and active user', async () => {
            mockReq.headers = { authorization: 'Bearer valid_token' };
            const decoded = { id: 'user123', email: 'test@test.com', role: 'STUDENT' };
            (jwt.verify as any).mockReturnValue(decoded);

            (prisma.user.findUnique as any).mockResolvedValue({
                id: 'user123',
                email: 'test@test.com',
                role: 'STUDENT',
                isActive: true,
            });

            await authenticate(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockReq.user).toEqual({
                id: 'user123',
                email: 'test@test.com',
                role: 'STUDENT',
            });
            expect(nextFunction).toHaveBeenCalled();
        });

        it('should return 401 if user does not exist or is inactive', async () => {
            mockReq.headers = { authorization: 'Bearer valid_token' };
            const decoded = { id: 'user123', email: 'test@test.com', role: 'STUDENT' };
            (jwt.verify as any).mockReturnValue(decoded);

            (prisma.user.findUnique as any).mockResolvedValue({
                ...decoded,
                isActive: false, // Inactive user
            });

            await authenticate(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'User not found or inactive' });
        });
    });

    describe('authorize', () => {
        it('should return 401 if req.user is undefined', () => {
            const authMiddleware = authorize('ADMIN');
            authMiddleware(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(401);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Not authenticated' });
        });

        it('should return 403 if user role is not in allowed roles', () => {
            mockReq.user = { id: '1', email: 'a@a.com', role: 'STUDENT' };
            const authMiddleware = authorize('ADMIN', 'COLLEGE');

            authMiddleware(mockReq as AuthRequest, mockRes, nextFunction);
            expect(mockRes.status).toHaveBeenCalledWith(403);
            expect(mockRes.json).toHaveBeenCalledWith({ message: 'Not authorized to access this resource' });
        });

        it('should call next() if user role is permitted', () => {
            mockReq.user = { id: '1', email: 'a@a.com', role: 'COLLEGE' };
            const authMiddleware = authorize('ADMIN', 'COLLEGE');

            authMiddleware(mockReq as AuthRequest, mockRes, nextFunction);
            expect(nextFunction).toHaveBeenCalled();
        });
    });
});
