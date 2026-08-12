import { describe, it, expect, vi, beforeEach } from 'vitest';
import { refreshCodingStats, getCollegeProgress } from '../../../../src/controllers/codingStatsController';
import prisma from '../../../../src/config/database';
import { AuthRequest } from '../../../../src/middleware/auth';

const db = prisma as any;

vi.mock('../../../../src/config/database', () => ({
    default: {
        student: {
            findUnique: vi.fn(),
            update: vi.fn(),
            findMany: vi.fn(),
        },
        college: {
            findUnique: vi.fn(),
        }
    },
}));

// Mock global fetch
global.fetch = vi.fn();

describe('Coding Stats Controller', () => {

    beforeEach(() => {
        vi.clearAllMocks();
    });

    describe('refreshCodingStats Utils', () => {
        it('should return error if student not found', async () => {
            db.student.findUnique.mockResolvedValue(null);
            const result = await refreshCodingStats('invalid_id');
            expect(result).toEqual({ success: false, message: 'Student not found' });
        });

        it('should fetch and update stats if usernames exist', async () => {
            db.student.findUnique.mockResolvedValue({
                id: '1',
                leetcodeUsername: 'test_leet',
                githubUsername: 'test_git'
            });

            const mockLeetCodeResponse = {
                ok: true,
                json: async () => ({ status: 'success', totalSolved: 100, easySolved: 50, mediumSolved: 30, hardSolved: 20 })
            };

            const mockGitHubResponse = {
                ok: true,
                json: async () => ({ public_repos: 15 })
            };

            (global.fetch as any)
                .mockResolvedValueOnce(mockLeetCodeResponse)
                .mockResolvedValueOnce(mockGitHubResponse);

            const result = await refreshCodingStats('1');

            expect(global.fetch).toHaveBeenCalledTimes(2);
            expect(db.student.update).toHaveBeenCalledWith({
                where: { id: '1' },
                data: expect.objectContaining({
                    leetcodeSolved: 100,
                    leetcodeEasy: 50,
                    leetcodeMedium: 30,
                    leetcodeHard: 20,
                    githubRepos: 15
                })
            });
            expect(result.success).toBe(true);
        });

        it('should gracefully handle API fetch failures', async () => {
            db.student.findUnique.mockResolvedValue({
                id: '1',
                leetcodeUsername: 'fail_leet',
                githubUsername: 'fail_git'
            });

            (global.fetch as any).mockRejectedValue(new Error('API Down'));

            const result = await refreshCodingStats('1');

            // Even if fetch fails, the update should still run but only update the timestamp
            expect(result.success).toBe(true);
            expect(db.student.update).toHaveBeenCalledWith({
                where: { id: '1' },
                data: expect.objectContaining({ codingStatsUpdatedAt: expect.any(Date) })
            });
        });
    });

    describe('getCollegeProgress', () => {
        let mockReq: Partial<AuthRequest>;
        let mockRes: any;

        beforeEach(() => {
            mockReq = { user: { id: 'user1', email: 'a@a.com', role: 'COLLEGE' }, query: {} };
            mockRes = { status: vi.fn().mockReturnThis(), json: vi.fn() };
        });

        it('should calculate readiness score correctly', async () => {
            db.college.findUnique.mockResolvedValue({ id: 'college1' });

            db.student.findMany.mockResolvedValue([
                {
                    id: 's1',
                    leetcodeUsername: 'a',
                    githubUsername: 'b',
                    leetcodeSolved: 100, // Score base: (100/200)*60 = 30
                    githubRepos: 10,     // Score base: (10/20)*40 = 20
                    user: { name: 'Test' }
                }
            ]);

            await getCollegeProgress(mockReq as AuthRequest, mockRes);

            expect(mockRes.json).toHaveBeenCalledWith({
                success: true,
                data: expect.objectContaining({
                    students: expect.arrayContaining([
                        expect.objectContaining({ readinessScore: 50 })
                    ]),
                    summary: expect.objectContaining({
                        avgScore: 50,
                        avgLeetcode: 100,
                        avgGithub: 10,
                        medium: 1 // Since score is 50 (>=40 and <70)
                    })
                })
            });
        });
    });
});
