import React, { useState, useEffect, useMemo } from 'react';
import {
    Code2, Github, RefreshCw, Loader2, Trophy,
    ChevronRight, BarChart3, AlertCircle, CheckCircle, ArrowUpDown
} from 'lucide-react';
import { PageHeader } from '@/components/dashboard/shared';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { toast } from 'sonner';
import api from '@/lib/api';

const DEPTS = ['All', 'CMPN', 'IT', 'EXTC', 'ELEC', 'MECH', 'AIML'];
const YEARS = ['All', '1', '2', '3', '4'];

const scoreColor = (score: number) => {
    if (score >= 70) return 'text-green-600 bg-green-50 border-green-200';
    if (score >= 40) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-500 bg-red-50 border-red-200';
};
const scoreDot = (score: number) => score >= 70 ? '🟢' : score >= 40 ? '🟡' : '🔴';

const StudentProgress: React.FC = () => {
    const [students, setStudents] = useState<any[]>([]);
    const [summary, setSummary] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [dept, setDept] = useState('All');
    const [year, setYear] = useState('All');
    const [search, setSearch] = useState('');
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    const fetchProgress = async () => {
        setLoading(true);
        try {
            const params: any = {};
            if (dept !== 'All') params.department = dept;
            if (year !== 'All') params.year = year;
            const res = await api.get('/coding-stats/progress', { params });
            if (res.data.success) {
                setStudents(res.data.data.students);
                setSummary(res.data.data.summary);
            }
        } catch (e) {
            toast.error('Failed to load progress data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchProgress(); }, [dept, year]);

    const filtered = useMemo(() => {
        const q = search.toLowerCase();
        return students
            .filter(s =>
                !search || s.user?.name?.toLowerCase().includes(q) ||
                s.department?.toLowerCase().includes(q)
            )
            .sort((a, b) => {
                const scoreA = a.readinessScore || 0;
                const scoreB = b.readinessScore || 0;
                return sortOrder === 'desc' ? scoreB - scoreA : scoreA - scoreB;
            });
    }, [students, search, sortOrder]);

    return (
        <>
            <PageHeader title="Student Progress Tracker" description="Monitor LeetCode & GitHub activity — identify placement-ready students" />

            {/* Summary Cards */}
            {summary && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                    {[
                        { label: 'Total Students', value: summary.total, color: 'text-primary' },
                        { label: 'With Profiles', value: summary.withProfiles, color: 'text-blue-600' },
                        { label: 'Avg LeetCode', value: `${summary.avgLeetcode}`, color: 'text-orange-600' },
                        { label: 'Avg GitHub', value: `${summary.avgGithub}`, color: 'text-gray-800' },
                        { label: '🟢 Strong (≥70)', value: summary.strong, color: 'text-green-600' },
                        { label: '🔴 Weak (<40)', value: summary.weak, color: 'text-red-600' },
                    ].map(({ label, value, color }) => (
                        <Card key={label} className="border-0 shadow-md">
                            <CardContent className="p-4 text-center">
                                <p className={`text-2xl font-bold ${color}`}>{value}</p>
                                <p className="text-xs text-muted-foreground mt-1">{label}</p>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            {/* Filters */}
            <div className="flex flex-wrap gap-3 mb-6">
                <Input
                    placeholder="Search by name or dept..."
                    className="max-w-xs"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
                <div className="flex gap-2 flex-wrap">
                    {DEPTS.map(d => (
                        <button key={d} onClick={() => setDept(d)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${dept === d ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:border-primary/50'}`}>
                            {d}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    {YEARS.map(y => (
                        <button key={y} onClick={() => setYear(y)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${year === y ? 'bg-primary text-primary-foreground border-primary' : 'bg-background border-border hover:border-primary/50'}`}>
                            {y === 'All' ? 'All Years' : `Year ${y}`}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2 ml-auto">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className="rounded-full shadow-sm text-xs font-medium"
                    >
                        <ArrowUpDown className="w-3 h-3 mr-2" />
                        Score: {sortOrder === 'desc' ? 'High to Low' : 'Low to High'}
                    </Button>
                </div>
            </div>

            {/* Table */}
            <Card className="border-0 shadow-xl">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex items-center justify-center py-20">
                            <Loader2 className="w-8 h-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/30">
                                        <th className="text-left px-4 py-3 font-semibold">Student</th>
                                        <th className="text-left px-4 py-3 font-semibold">Dept / Year</th>
                                        <th className="text-center px-4 py-3 font-semibold">
                                            <span className="flex items-center justify-center gap-1"><Code2 className="w-4 h-4 text-orange-500" /> LC</span>
                                        </th>
                                        <th className="text-center px-4 py-3 font-semibold">
                                            <span className="flex items-center justify-center gap-1"><Github className="w-4 h-4" /> GH</span>
                                        </th>
                                        <th className="text-center px-4 py-3 font-semibold">
                                            <span className="flex items-center justify-center gap-1"><Code2 className="w-4 h-4 text-blue-500" /> CF</span>
                                        </th>
                                        <th className="text-center px-4 py-3 font-semibold">
                                            <span className="flex items-center justify-center gap-1"><Trophy className="w-4 h-4 text-yellow-600" /> CC</span>
                                        </th>
                                        <th className="text-center px-4 py-3 font-semibold">
                                            <span className="flex items-center justify-center gap-1"><CheckCircle className="w-4 h-4 text-green-600" /> HR</span>
                                        </th>
                                        <th className="text-center px-4 py-3 font-semibold">Score</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filtered.map((s) => (
                                        <tr
                                            key={s.id}
                                            className="border-b hover:bg-muted/20 transition-colors"
                                        >
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="w-8 h-8">
                                                        <AvatarImage src={s.user?.avatar} />
                                                        <AvatarFallback className="text-xs bg-primary/10 text-primary">
                                                            {s.user?.name?.charAt(0)}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div>
                                                        <p className="font-medium flex items-center gap-1">
                                                            {s.user?.name}
                                                            {(!s.leetcodeUsername || !s.githubUsername || !s.codeforcesUsername || !s.codechefUsername || !s.hackerrankUsername) && (s.leetcodeUsername || s.githubUsername || s.codeforcesUsername || s.codechefUsername || s.hackerrankUsername) && (
                                                                <span className="text-[10px] bg-yellow-100 text-yellow-700 px-1 rounded flex items-center gap-0.5" title="Profile Missing ⚠️">
                                                                    <AlertCircle className="w-2 h-2" /> Missing
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">{s.rollNumber}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="outline" className="text-xs">{s.department}</Badge>
                                                <span className="ml-2 text-xs text-muted-foreground">Year {s.year}</span>
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {s.leetcodeUsername ? (
                                                    <div>
                                                        <p className="font-bold text-orange-600">{s.leetcodeSolved}</p>
                                                    </div>
                                                ) : <span className="text-muted-foreground text-[10px]">No</span>}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {s.githubUsername ? (
                                                    <p className="font-bold">{s.githubRepos}</p>
                                                ) : <span className="text-muted-foreground text-[10px]">No</span>}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {s.codeforcesUsername ? (
                                                    <p className="font-bold text-blue-600">{s.codeforcesRating}</p>
                                                ) : <span className="text-muted-foreground text-[10px]">No</span>}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {s.codechefUsername ? (
                                                    <p className="font-bold text-yellow-600">{s.codechefStars}★</p>
                                                ) : <span className="text-muted-foreground text-[10px]">No</span>}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {s.hackerrankUsername ? (
                                                    <p className="font-bold text-green-600">{s.hackerrankBadges}</p>
                                                ) : <span className="text-muted-foreground text-[10px]">No</span>}
                                            </td>
                                            <td className="px-4 py-3 text-center">
                                                {(s.leetcodeUsername || s.githubUsername || s.codeforcesUsername || s.codechefUsername || s.hackerrankUsername) ? (
                                                    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${scoreColor(s.readinessScore)}`}>
                                                        {scoreDot(s.readinessScore)} {s.readinessScore}
                                                    </span>
                                                ) : (
                                                    <span className="text-muted-foreground text-xs">—</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                    {filtered.length === 0 && (
                                        <tr>
                                            <td colSpan={5} className="text-center py-16 text-muted-foreground">
                                                No students found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>

            <p className="text-xs text-muted-foreground mt-4 text-center">
                Score (100) = LeetCode (35) + GitHub (25) + CodeForces (20) + CodeChef (10) + HackerRank (10) · Auto-updated
            </p>
        </>
    );
};

export default StudentProgress;
