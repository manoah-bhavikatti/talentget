import { Response } from 'express';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { hybridCache } from '../utils/cache';
import * as cheerio from 'cheerio';

// Alias to bypass IDE type cache (new Student fields not yet in cached TS types)
const db = prisma as any;

// ── Fetch & save LeetCode + GitHub stats for a student ──
// ── Fetch & save LeetCode + GitHub + New Stats ──
export const refreshCodingStats = async (studentId: string): Promise<{ success: boolean; message?: string }> => {
    try {
        const student = await db.student.findUnique({ where: { id: studentId } });
        if (!student) return { success: false, message: 'Student not found' };

        const updates: any = {
            codingStatsUpdatedAt: new Date(),
            leetcodeSolved: 0, leetcodeEasy: 0, leetcodeMedium: 0, leetcodeHard: 0,
            githubRepos: 0,
            codeforcesRating: 0, codeforcesContests: 0,
            codechefStars: 0,
            hackerrankBadges: 0, hackerrankCertificates: 0
        };

        // 1. LeetCode (35 pts max) — Direct GraphQL call to leetcode.com
        if (student.leetcodeUsername) {
            try {
                const query = `query userProblemsSolved($username: String!) {
                    matchedUser(username: $username) {
                        submitStatsGlobal {
                            acSubmissionNum { difficulty count }
                        }
                    }
                }`;
                const res = await fetch('https://leetcode.com/graphql', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Referer': 'https://leetcode.com',
                        'User-Agent': 'CampusConnect-India'
                    },
                    body: JSON.stringify({ query, variables: { username: student.leetcodeUsername } })
                });
                if (res.ok) {
                    const json: any = await res.json();
                    const stats = json?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
                    if (stats && Array.isArray(stats)) {
                        const all  = stats.find((s: any) => s.difficulty === 'All');
                        const easy = stats.find((s: any) => s.difficulty === 'Easy');
                        const med  = stats.find((s: any) => s.difficulty === 'Medium');
                        const hard = stats.find((s: any) => s.difficulty === 'Hard');
                        updates.leetcodeSolved = all?.count ?? 0;
                        updates.leetcodeEasy   = easy?.count ?? 0;
                        updates.leetcodeMedium = med?.count ?? 0;
                        updates.leetcodeHard   = hard?.count ?? 0;
                    }
                }
            } catch (e) { console.error('LeetCode GraphQL error:', e); }
        }

        // 2. GitHub (25 pts max) — HTML first (no rate limit), API fallback
        if (student.githubUsername) {
            try {
                // Primary: scrape profile HTML (no rate limit issues)
                const htmlRes = await fetch(`https://github.com/${student.githubUsername}`, {
                    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36' }
                });
                if (htmlRes.ok) {
                    const html = await htmlRes.text();
                    // OG meta tag always contains: "username has N repositories available"
                    const repoMatch = html.match(/has\s+(\d+)\s+repositor/i);
                    if (repoMatch) {
                        updates.githubRepos = parseInt(repoMatch[1]) || 0;
                    }
                }
                // Fallback: try API if HTML didn't work
                if (updates.githubRepos === 0) {
                    const apiRes = await fetch(`https://api.github.com/users/${student.githubUsername}`, {
                        headers: { 'User-Agent': 'CampusConnect-India', 'Accept': 'application/vnd.github.v3+json' }
                    });
                    if (apiRes.ok) {
                        const data: any = await apiRes.json();
                        updates.githubRepos = data.public_repos ?? 0;
                    }
                }
            } catch (e) { console.error('GitHub error:', e); }
        }

        // 3. CodeForces (20 pts max)
        if (student.codeforcesUsername) {
            try {
                const res = await fetch(`https://codeforces.com/api/user.info?handles=${student.codeforcesUsername}`);
                if (res.ok) {
                    const data: any = await res.json();
                    if (data.status === 'OK' && data.result.length > 0) {
                        updates.codeforcesRating = data.result[0].rating ?? 0;
                        // To get contests we'd need another call, but let's approximate or skip for now if too complex.
                        // Actually, let's try to get contest count from user.rating API
                        const ratingRes = await fetch(`https://codeforces.com/api/user.rating?handle=${student.codeforcesUsername}`);
                        if (ratingRes.ok) {
                            const ratingData: any = await ratingRes.json();
                            if (ratingData.status === 'OK') updates.codeforcesContests = ratingData.result.length;
                        }
                    }
                }
            } catch (e) { console.error('CodeForces API error:', e); }
        }

        // 4. CodeChef (10 pts max) — Parse __NEXT_DATA__ JSON from profile page
        if (student.codechefUsername) {
            try {
                const res = await fetch(`https://www.codechef.com/users/${student.codechefUsername}`, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                        'Accept': 'text/html,application/xhtml+xml',
                    }
                });
                if (res.ok) {
                    const html = await res.text();
                    // Try to extract __NEXT_DATA__ JSON (CodeChef is a Next.js SPA)
                    const nextDataMatch = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
                    if (nextDataMatch) {
                        const nextData = JSON.parse(nextDataMatch[1]);
                        const rating = nextData?.props?.pageProps?.data?.rating ?? 
                                       nextData?.props?.pageProps?.userData?.rating ?? 0;
                        // CodeChef star calculation from rating
                        if (rating >= 2500) updates.codechefStars = 7;
                        else if (rating >= 2200) updates.codechefStars = 6;
                        else if (rating >= 2000) updates.codechefStars = 5;
                        else if (rating >= 1800) updates.codechefStars = 4;
                        else if (rating >= 1600) updates.codechefStars = 3;
                        else if (rating >= 1400) updates.codechefStars = 2;
                        else if (rating > 0) updates.codechefStars = 1;
                    } else {
                        // Fallback: try scraping with cheerio for older layout
                        const $ = cheerio.load(html);
                        const ratingText = $('.rating-number').first().text().trim() ||
                                           $('[class*="rating"]').first().text().trim();
                        const ratingNum = parseInt(ratingText) || 0;
                        if (ratingNum >= 2500) updates.codechefStars = 7;
                        else if (ratingNum >= 2200) updates.codechefStars = 6;
                        else if (ratingNum >= 2000) updates.codechefStars = 5;
                        else if (ratingNum >= 1800) updates.codechefStars = 4;
                        else if (ratingNum >= 1600) updates.codechefStars = 3;
                        else if (ratingNum >= 1400) updates.codechefStars = 2;
                        else if (ratingNum > 0) updates.codechefStars = 1;
                    }
                }
            } catch (e) { console.error('CodeChef error:', e); }
        }

        // 5. HackerRank (10 pts max) — Use internal REST API endpoints
        if (student.hackerrankUsername) {
            try {
                // Certificates — this endpoint returns JSON reliably
                const certRes = await fetch(
                    `https://www.hackerrank.com/community/v1/test_results/hacker_certificate?username=${student.hackerrankUsername}`,
                    { headers: { 'User-Agent': 'CampusConnect-India', 'Accept': 'application/json' } }
                );
                if (certRes.ok) {
                    const certData: any = await certRes.json();
                    updates.hackerrankCertificates = Array.isArray(certData?.data) ? certData.data.length : 0;
                }

                // Badges — try the profile page and parse __NEXT_DATA__ or JSON in scripts
                const profileRes = await fetch(`https://www.hackerrank.com/rest/contests/master/hackers/${student.hackerrankUsername}/profile`, {
                    headers: {
                        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
                        'Accept': 'application/json',
                    }
                });
                if (profileRes.ok) {
                    const profileData: any = await profileRes.json();
                    // Count badges from the model
                    const badges = profileData?.model?.badges_cracked ?? profileData?.model?.badges ?? [];
                    updates.hackerrankBadges = Array.isArray(badges) ? badges.length : (typeof badges === 'number' ? badges : 0);
                }
            } catch (e) { console.error('HackerRank API error:', e); }
        }

        // ── CALCULATE SCORE (Total 100) ──
        let score = 0;

        // LeetCode (35 pts): 150+ solved = 35pts
        if (student.leetcodeUsername) {
            score += Math.min((updates.leetcodeSolved / 150) * 35, 35);
        }

        // GitHub (25 pts): 15+ repos = 25pts
        if (student.githubUsername) {
            score += Math.min((updates.githubRepos / 15) * 25, 25);
        }

        // CodeForces (20 pts): Rating based + Contests bonus
        if (student.codeforcesUsername) {
            let cfBase = 0;
            const r = updates.codeforcesRating;
            if (r >= 2100) cfBase = 20;
            else if (r >= 1900) cfBase = 16;
            else if (r >= 1600) cfBase = 12;
            else if (r >= 1400) cfBase = 8;
            else if (r >= 1200) cfBase = 5;
            else if (r > 0) cfBase = 2;

            const cfBonus = Math.min(updates.codeforcesContests * 0.5, 5);
            score += Math.min(cfBase + cfBonus, 20);
        }

        // CodeChef (10 pts)
        if (student.codechefUsername) {
            const stars = updates.codechefStars;
            if (stars >= 5) score += 10;
            else if (stars === 4) score += 8;
            else if (stars === 3) score += 6;
            else if (stars === 2) score += 4;
            else if (stars === 1) score += 2;
        }

        // HackerRank (10 pts)
        if (student.hackerrankUsername) {
            const hrScore = (updates.hackerrankBadges * 1) + (updates.hackerrankCertificates * 2.5);
            score += Math.min(hrScore, 10);
        }

        updates.readinessScore = Math.round(score);

        await db.student.update({ where: { id: studentId }, data: updates });
        return { success: true };
    } catch (error) {
        console.error('refreshCodingStats error:', error);
        return { success: false, message: 'Internal error' };
    }
};

// ── POST /coding-stats/refresh ── Student refreshes their own stats
export const refreshMyStats = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const student = await db.student.findUnique({ where: { userId: req.user.id } });
        if (!student) { res.status(404).json({ success: false, message: 'Student not found' }); return; }

        const result = await refreshCodingStats(student.id);
        const updated = await db.student.findUnique({ where: { id: student.id } });
        res.json({ success: result.success, data: updated });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to refresh stats' });
    }
};

// ── PUT /coding-stats/usernames ── Student saves their usernames, triggers immediate fetch
export const saveUsernames = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }
        const { leetcodeUsername, githubUsername } = req.body;

        const student = await db.student.findUnique({ where: { userId: req.user.id } });
        if (!student) { res.status(404).json({ success: false, message: 'Student not found' }); return; }

        // Save usernames first
        await db.student.update({
            where: { id: student.id },
            data: {
                ...(leetcodeUsername !== undefined && { leetcodeUsername: leetcodeUsername.trim() || null }),
                ...(githubUsername !== undefined && { githubUsername: githubUsername.trim() || null }),
                ...(req.body.codeforcesUsername !== undefined && { codeforcesUsername: req.body.codeforcesUsername.trim() || null }),
                ...(req.body.codechefUsername !== undefined && { codechefUsername: req.body.codechefUsername.trim() || null }),
                ...(req.body.hackerrankUsername !== undefined && { hackerrankUsername: req.body.hackerrankUsername.trim() || null }),
            }
        });

        // Auto-fetch stats immediately after saving usernames
        await refreshCodingStats(student.id);
        const updated = await db.student.findUnique({ where: { id: student.id } });
        res.json({ success: true, data: updated });
    } catch (error) {
        console.error('saveUsernames error:', error);
        res.status(500).json({ success: false, message: 'Failed to save usernames' });
    }
};

// ── GET /coding-stats/progress ── College TPO: all students' coding progress
export const getCollegeProgress = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        if (!req.user) { res.status(401).json({ success: false, message: 'Not authenticated' }); return; }

        const college = await prisma.college.findUnique({ where: { userId: req.user.id } });
        if (!college) { res.status(403).json({ success: false, message: 'Not a college account' }); return; }

        const { department, year } = req.query;
        const where: any = { collegeId: college.id };
        if (department) where.department = department;
        if (year) where.year = parseInt(String(year));

        const cacheKey = `codingProgress:${college.id}:${department || 'all'}:${year || 'all'}`;
        const cached = await hybridCache.get<any>(cacheKey);
        if (cached) {
            res.json({ success: true, data: cached });
            return;
        }

        // All students in college
        const students = await db.student.findMany({
            where,
            include: { user: { select: { name: true, email: true, avatar: true } } },
            orderBy: { readinessScore: 'desc' }
        });

        // Aggregates
        const withData = students.filter(s => s.leetcodeUsername || s.githubUsername || s.codeforcesUsername || s.codechefUsername || s.hackerrankUsername);
        const avgScore = withData.length > 0 ? Math.round(withData.reduce((sum, s) => sum + s.readinessScore, 0) / withData.length) : 0;
        const avgLeetcode = withData.length > 0 ? Math.round(withData.reduce((sum, s) => sum + s.leetcodeSolved, 0) / withData.length) : 0;
        const avgGithub = withData.length > 0 ? Math.round(withData.reduce((sum, s) => sum + s.githubRepos, 0) / withData.length) : 0;

        const result = {
            students,
            summary: {
                total: students.length,
                withProfiles: withData.length,
                avgScore,
                avgLeetcode,
                avgGithub,
                strong: students.filter(s => s.readinessScore >= 70).length,
                medium: students.filter(s => s.readinessScore >= 40 && s.readinessScore < 70).length,
                weak: students.filter(s => (s.leetcodeUsername || s.githubUsername || s.codeforcesUsername || s.codechefUsername || s.hackerrankUsername) && s.readinessScore < 40).length,
            },
        };

        await hybridCache.set(cacheKey, result, 120);
        res.json({ success: true, data: result });
    } catch (error) {
        console.error('getCollegeProgress error:', error);
        res.status(500).json({ success: false, message: 'Failed to fetch progress' });
    }
};

// ── Weekly cron: refresh all student coding stats ── Called from cron job
export const refreshAllStudentStats = async (): Promise<void> => {
    console.log('[CRON] Starting weekly coding stats refresh...');
    try {
        const students = await db.student.findMany({
            where: {
                OR: [
                    { leetcodeUsername: { not: null } },
                    { githubUsername: { not: null } },
                    { codeforcesUsername: { not: null } },
                    { codechefUsername: { not: null } },
                    { hackerrankUsername: { not: null } }
                ]
            }
        });
        let success = 0, fail = 0;
        // Process in batches of 5 to avoid rate limiting
        for (let i = 0; i < students.length; i += 5) {
            const batch = students.slice(i, i + 5);
            await Promise.all(batch.map(async (s) => {
                const result = await refreshCodingStats(s.id);
                result.success ? success++ : fail++;
            }));
            if (i + 5 < students.length) await new Promise(r => setTimeout(r, 2000)); // 2s delay per batch
        }
        console.log(`[CRON] Coding stats refresh done — ${success} success, ${fail} failed`);
    } catch (error) {
        console.error('[CRON] Weekly refresh error:', error);
    }
};
