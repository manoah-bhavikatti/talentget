import { useState, useEffect } from "react";
import api from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
    Users,
    Building2,
    TrendingUp,
    Trophy,
    FileText,
    Calendar,
    BarChart3,
    ArrowUpRight,
    ArrowDownRight,
    Bell,
    Briefcase,
    GraduationCap,
} from "lucide-react";
import { StatsCard, PageHeader, StatusBadge } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { NotificationsWidget } from "@/components/dashboard/NotificationsWidget";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
} from "recharts";

const CollegeDashboard = () => {
    const { user } = useAuth();
    const { toast } = useToast();
    const [stats, setStats] = useState<any>({
        totalStudents: 0,
        placedStudents: 0,
        placementPercentage: 0,
        averagePackage: 0,
        highestPackage: 0,
        totalOffers: 0,
        totalCompanies: 0,
        departmentWise: []
    });
    const [upcomingDrives, setUpcomingDrives] = useState<any[]>([]);
    const [recentApplications, setRecentApplications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Fetch Stats
                const statsRes = await api.get('/college/dashboard-stats');
                if (statsRes.data.success) {
                    setStats(statsRes.data.data);
                }

                // Fetch Drives (Upcoming)
                const drivesRes = await api.get('/college/drives?status=UPCOMING');
                if (drivesRes.data.success) {
                    setUpcomingDrives(drivesRes.data.data.slice(0, 3));
                }

                // Fetch Applications (Recent)
                const appsRes = await api.get('/college/applications?limit=5');
                if (appsRes.data.success) {
                    setRecentApplications(appsRes.data.data);
                }

            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    // Prepare chart data
    const pieData = [
        { name: "Placed", value: stats?.placedStudents || 0 },
        { name: "Unplaced", value: (stats?.totalStudents || 0) - (stats?.placedStudents || 0) },
    ];

    const COLORS = ["#10B981", "#EF4444"];

    const departmentData = stats?.departmentWise?.map((dept: any) => ({
        name: dept.department,
        avgPackage: Number(dept.averagePackage?.toFixed(2) || 0),
        placed: dept.totalStudents > 0 ? Number(((dept.placedStudents / dept.totalStudents) * 100).toFixed(2)) : 0,
    })) || [];

    // Animation variants
    const container = {
        hidden: {},
        show: { transition: { staggerChildren: 0.1 } },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>;

    return (
        <>
            <PageHeader
                title={`Welcome, ${user?.name || 'Admin'}! 👋`}
                description="Overview of your college's placement activities"
            />
            {/* Invite Links — Always visible */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                <div className="p-4 rounded-xl bg-primary/5 border border-primary/20 flex flex-col gap-2">
                    <h3 className="font-semibold flex items-center gap-2">
                        <Users className="w-4 h-4 text-primary" />
                        Student Invite Link
                    </h3>
                    <p className="text-sm text-muted-foreground">Share this link with students to let them join directly.</p>
                    <div className="flex gap-2">
                        <code className="flex-1 bg-background border border-border rounded px-3 py-1 text-xs items-center flex truncate">
                            {window.location.origin}/register?role=student&code={user?.profile?.inviteCode}
                        </code>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/register?role=student&code=${user?.profile?.inviteCode}`);
                                toast({ title: "Copied!", description: "Student invite link copied." });
                            }}
                        >
                            Copy
                        </Button>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 flex flex-col gap-2">
                    <h3 className="font-semibold flex items-center gap-2 text-blue-600">
                        <Briefcase className="w-4 h-4" />
                        Company Invite Link
                    </h3>
                    <p className="text-sm text-muted-foreground">Invite companies to register for your campus drives.</p>
                    <div className="flex gap-2">
                        <code className="flex-1 bg-background border border-border rounded px-3 py-1 text-xs items-center flex truncate">
                            {window.location.origin}/register?role=company&code={user?.profile?.inviteCode}
                        </code>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/register?role=company&code=${user?.profile?.inviteCode}`);
                                toast({ title: "Copied!", description: "Company invite link copied." });
                            }}
                        >
                            Copy
                        </Button>
                    </div>
                </div>

                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 flex flex-col gap-2">
                    <h3 className="font-semibold flex items-center gap-2 text-purple-600">
                        <GraduationCap className="w-4 h-4" />
                        Alumni Invite Link
                    </h3>
                    <p className="text-sm text-muted-foreground">Invite alumni to join your college network & mentor students.</p>
                    <div className="flex gap-2">
                        <code className="flex-1 bg-background border border-border rounded px-3 py-1 text-xs items-center flex truncate">
                            {window.location.origin}/register?role=alumni&code={user?.profile?.inviteCode}
                        </code>
                        <Button
                            size="sm"
                            variant="outline"
                            className="text-purple-600 hover:text-purple-700 hover:bg-purple-50"
                            onClick={() => {
                                navigator.clipboard.writeText(`${window.location.origin}/register?role=alumni&code=${user?.profile?.inviteCode}`);
                                toast({ title: "Copied!", description: "Alumni invite link copied." });
                            }}
                        >
                            Copy
                        </Button>
                    </div>
                </div>
            </div>

            {/* Stats Grid */}
            <motion.div
                className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-8"
                variants={container}
                initial="hidden"
                animate="show"
            >
                <motion.div variants={item}>
                    <Link to="/college/students">
                        <StatsCard
                            title="Total Students"
                            value={stats.totalStudents}
                            subtitle="Registered on platform"
                            icon={<Users className="w-6 h-6 text-primary" />}
                        />
                    </Link>
                </motion.div>
                <motion.div variants={item}>
                    <Link to="/college/analytics">
                        <StatsCard
                            title="Placed Students"
                            value={stats.placedStudents}
                            subtitle={`${Number(stats.placementPercentage || 0).toFixed(2)}% placement rate`}
                            icon={<Trophy className="w-6 h-6 text-green-500" />}
                        />
                    </Link>
                </motion.div>
                <motion.div variants={item}>
                    <Link to="/college/analytics">
                        <StatsCard
                            title="Average Package"
                            value={`₹${Number(stats.averagePackage || 0).toFixed(2)} LPA`}
                            subtitle={`Highest: ₹${Number(stats.highestPackage || 0).toFixed(2)} LPA`}
                            icon={<TrendingUp className="w-6 h-6 text-secondary" />}
                        />
                    </Link>
                </motion.div>
                <motion.div variants={item}>
                    <Link to="/college/companies">
                        <StatsCard
                            title="Total Companies"
                            value={stats.totalCompanies}
                            subtitle={`${stats.totalOffers || 0} offers made`}
                            icon={<Building2 className="w-6 h-6 text-orange-500" />}
                        />
                    </Link>
                </motion.div>
            </motion.div>

            <div className="grid lg:grid-cols-3 gap-4 sm:gap-6 mb-8">
                {/* Placement Pie Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-glow"
                >
                    <h2 className="text-lg font-semibold font-display mb-4">Placement Status</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            <span className="text-sm text-muted-foreground">Placed ({stats.placedStudents})</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            <span className="text-sm text-muted-foreground">Unplaced ({stats.totalStudents - stats.placedStudents})</span>
                        </div>
                    </div>
                </motion.div>

                {/* Department-wise Stats */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="lg:col-span-2 bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-glow"
                >
                    <h2 className="text-lg font-semibold font-display mb-4">Department-wise Performance</h2>
                    <ResponsiveContainer width="100%" height={200}>
                        <BarChart data={departmentData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis yAxisId="left" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis yAxisId="right" orientation="right" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "8px",
                                }}
                            />
                            <Legend />
                            <Bar yAxisId="left" dataKey="avgPackage" fill="hsl(var(--primary))" name="Avg Package (LPA)" radius={[4, 4, 0, 0]} />
                            <Bar yAxisId="right" dataKey="placed" fill="hsl(var(--secondary))" name="Placed %" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
                {/* Upcoming Drives */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-glow"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold font-display flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-primary" />
                            Upcoming Drives
                        </h2>
                        <Link to="/college/companies">
                            <Button variant="ghost" size="sm">View All</Button>
                        </Link>
                    </div>
                    <div className="space-y-4">
                        {upcomingDrives.map((drive) => (
                            <Link
                                key={drive.id}
                                to={`/college/drives/${drive.id}`}
                                className="flex items-center gap-4 p-4 rounded-xl bg-muted/50 hover:bg-accent/10 hover:border-accent/20 border border-transparent transition-all group"
                            >
                                <div className="w-12 h-12 rounded-xl bg-background flex items-center justify-center overflow-hidden border border-border group-hover:border-accent/40">
                                    {drive.companyLogo ? (
                                        <img src={drive.companyLogo} alt={drive.companyName} className="w-full h-full object-contain p-2" />
                                    ) : (
                                        <Building2 className="w-6 h-6 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-medium truncate group-hover:text-primary transition-colors">{drive.companyName}</h3>
                                    <p className="text-sm text-muted-foreground">
                                        {new Date(drive.driveDate).toLocaleDateString('en-IN', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                        })}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-secondary">
                                        ₹{drive.roles.length > 0 ? Math.max(...drive.roles.map((r: any) => r.package)).toFixed(2) : "0.00"} LPA
                                    </p>
                                    <StatusBadge status={drive.status} />
                                </div>
                            </Link>
                        ))}
                        {upcomingDrives.length === 0 && (
                            <div className="text-center py-8">
                                <Briefcase className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                <p className="text-sm text-muted-foreground">No upcoming drives scheduled</p>
                                <Button variant="link" className="mt-2 text-primary" asChild>
                                    <Link to="/college/companies">Explore Companies</Link>
                                </Button>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Recent Applications */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-card border border-border rounded-2xl p-4 sm:p-6 shadow-glow"
                >
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold font-display flex items-center gap-2">
                            <FileText className="w-5 h-5 text-primary" />
                            Recent Applications
                        </h2>
                        <Link to="/college/applications">
                            <Button variant="ghost" size="sm">View All</Button>
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentApplications.map((app) => {
                            const companyName = app.companyName || "Unknown Company";
                            return (
                                <Link
                                    key={app.id}
                                    to={`/college/applications`}
                                    className="flex items-center justify-between py-3 border-b border-border last:border-0 hover:px-2 hover:bg-muted/50 rounded-lg transition-all"
                                >
                                    <div className="min-w-0">
                                        <p className="font-medium truncate">{app.studentName}</p>
                                        <p className="text-sm text-muted-foreground truncate">{app.roleTitle} @ {companyName}</p>
                                    </div>
                                    <StatusBadge status={app.status} className="flex-shrink-0" />
                                </Link>
                            );
                        })}
                        {recentApplications.length === 0 && (
                            <div className="text-center py-8">
                                <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                                <p className="text-sm text-muted-foreground">No student applications yet</p>
                            </div>
                        )}
                    </div>
                </motion.div>

                {/* Notifications */}
                <div className="col-span-1">
                    <NotificationsWidget />
                </div>
            </div>
        </>
    );
};

export default CollegeDashboard;
