import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
    Users,
    Briefcase,
    Calendar,
    TrendingUp,
    FileText,
    Clock,
    CheckCircle,
    XCircle,
    ArrowRight,
    Plus,
    Copy,
    Building2,
} from "lucide-react";
import { PageHeader, StatusBadge } from "@/components/dashboard/shared";
import { NotificationsWidget } from "@/components/dashboard/NotificationsWidget";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";
import api from "@/lib/api";
import { format } from "date-fns";

const COLORS = ["#3B82F6", "#F59E0B", "#8B5CF6", "#10B981", "#EF4444"];

const CompanyDashboard = () => {
    const { user } = useAuth();
    const [drives, setDrives] = useState<any[]>([]);
    const [statsData, setStatsData] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);

    const handleCopyLink = () => {
        const link = `${window.location.origin}/register?role=college&ref=${user?.id}`;
        navigator.clipboard.writeText(link);
        toast.success("Connect link copied to clipboard");
    };


    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [drivesRes, statsRes] = await Promise.all([
                    api.get('/drives/company/my-drives'),
                    api.get('/company/dashboard-stats')
                ]);

                if (drivesRes.data.success) {
                    setDrives(drivesRes.data.data);
                }
                if (statsRes.data.success) {
                    setStatsData(statsRes.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data");
            } finally {
                setIsLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const stats = [
        { title: "Total Applications", value: statsData?.totalApplications || 0, icon: FileText, color: "text-blue-500", bg: "bg-blue-500/10", trend: "+0%", path: "/company/candidates" },
        { title: "Interviews Scheduled", value: statsData?.interviewsScheduled || 0, icon: Calendar, color: "text-purple-500", bg: "bg-purple-500/10", trend: "+0%", path: "/company/interviews" },
        { title: "Connected Colleges", value: statsData?.connectedColleges || 0, icon: Users, color: "text-green-500", bg: "bg-green-500/10", trend: "+0%", path: "/company/invites" },
        { title: "Active Drives", value: statsData?.activeDrives || 0, icon: Briefcase, color: "text-orange-500", bg: "bg-orange-500/10", trend: "+0", path: "/company/drives" },
    ];

    const demographicsData = statsData?.demographicsData || [];
    const areaData = statsData?.areaData || [];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 }
    };

    return (
        <>
            <PageHeader
                title={
                    <div className="flex items-center gap-2">
                        <span className="bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                            Welcome back, {user?.name?.split(' ')[0]}!
                        </span>
                        <span className="text-2xl">👋</span>
                    </div>
                }
                description="Here's what's happening with your recruitment today."
                action={
                    <div className="flex gap-3">
                        <Link to="/company/drives">
                            <Button className="shadow-lg shadow-primary/25 hover:shadow-primary/40 transition-all">
                                <Plus className="w-4 h-4 mr-2" />
                                Create New Drive
                            </Button>
                        </Link>
                    </div>
                }
            />

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
            >
                {/* Connect Link Card */}
                <motion.div
                    variants={item}
                    className="p-4 sm:p-6 bg-primary/10 border border-primary/20 rounded-2xl flex flex-col gap-4"
                >
                    <div className="flex items-start justify-between">
                        <div>
                            <h2 className="text-lg font-semibold font-display text-primary mb-1 flex items-center gap-2">
                                <Users className="w-5 h-5" />
                                College Connect Link
                            </h2>
                            <p className="text-sm text-foreground/80">Share this link with colleges to let them connect directly.</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 bg-background p-2 rounded-lg border border-border">
                        <code className="text-xs font-mono flex-1 px-2 truncate">
                            {window.location.origin}/register?role=college&ref={user?.id}
                        </code>
                        <Button
                            size="sm"
                            variant="secondary"
                            onClick={handleCopyLink}
                        >
                            Copy
                        </Button>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                    {stats.map((stat, index) => (
                        <motion.div key={index} variants={item}>
                            <Link to={stat.path} className="block h-full">
                                <div className="bg-card/50 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all duration-300 h-full cursor-pointer">
                                    <div className="flex justify-between items-start mb-4">
                                        <div className={`p-3 rounded-xl ${stat.bg}`}>
                                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                        </div>
                                        <span className="text-xs font-medium text-green-500 bg-green-500/10 px-2 py-1 rounded-full">
                                            {stat.trend}
                                        </span>
                                    </div>
                                    <h3 className="text-3xl font-bold font-display mb-1">{stat.value}</h3>
                                    <p className="text-sm text-muted-foreground">{stat.title}</p>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                {/* Charts Section */}
                <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
                    <motion.div
                        variants={item}
                        className="lg:col-span-2 bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold font-display">Applications Overview</h3>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" className="h-8 text-xs">Weekly</Button>
                                <Button variant="ghost" size="sm" className="h-8 text-xs">Monthly</Button>
                            </div>
                        </div>
                        {areaData.length > 0 ? (
                            <div className="h-[300px] w-full">
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={areaData}>
                                        <defs>
                                            <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                        <XAxis
                                            dataKey="name"
                                            stroke="#888888"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                        />
                                        <YAxis
                                            stroke="#888888"
                                            fontSize={12}
                                            tickLine={false}
                                            axisLine={false}
                                            tickFormatter={(value) => `${value}`}
                                        />
                                        <Tooltip
                                            contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                            itemStyle={{ color: '#fff' }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="applications"
                                            stroke="#3B82F6"
                                            strokeWidth={3}
                                            fillOpacity={1}
                                            fill="url(#colorApps)"
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            </div>
                        ) : (
                            <div className="h-[300px] w-full flex items-center justify-center text-muted-foreground">
                                No application data available
                            </div>
                        )}
                    </motion.div>

                    <div className="space-y-6">
                        <motion.div
                            variants={item}
                            className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm"
                        >
                            <h3 className="text-lg font-semibold font-display mb-6">Demographics</h3>
                            {demographicsData.length > 0 ? (
                                <>
                                    <div className="h-[250px] relative">
                                        <ResponsiveContainer width="100%" height="100%">
                                            <PieChart>
                                                <Pie
                                                    data={demographicsData}
                                                    cx="50%"
                                                    cy="50%"
                                                    innerRadius={60}
                                                    outerRadius={80}
                                                    paddingAngle={5}
                                                    dataKey="value"
                                                >
                                                    {demographicsData.map((entry: any, index: number) => (
                                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                                                    ))}
                                                </Pie>
                                                <Tooltip
                                                    contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                                    itemStyle={{ color: '#fff' }}
                                                />
                                            </PieChart>
                                        </ResponsiveContainer>
                                    </div>
                                    <div className="mt-4 space-y-2">
                                        {demographicsData.slice(0, 3).map((d: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between text-sm">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                                    <span className="text-muted-foreground">{d.name}</span>
                                                </div>
                                                <span className="font-medium">{d.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                                    No demographic data available
                                </div>
                            )}
                        </motion.div>

                        <motion.div variants={item}>
                            <NotificationsWidget />
                        </motion.div>
                    </div>
                </div>

                {/* Active Drives List */}
                <motion.div variants={item}>
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-lg font-semibold font-display">Active Recruitment Drives</h3>
                        <Link to="/company/drives">
                            <Button variant="ghost" className="text-primary hover:text-primary/80">
                                View All <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </Link>
                    </div>
                    <div className="grid gap-4">
                        {drives.slice(0, 3).map((drive) => (
                            <div
                                key={drive.id}
                                className="group flex items-center gap-4 p-4 bg-card/50 backdrop-blur-sm border border-border/50 rounded-2xl hover:bg-card/80 transition-colors cursor-pointer"
                            >
                                <div className="p-3 bg-primary/10 rounded-xl group-hover:bg-primary/20 transition-colors">
                                    <Briefcase className="w-6 h-6 text-primary" />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className="font-semibold text-base truncate">{drive.title}</h4>
                                    <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3" />
                                            {format(new Date(drive.driveDate), 'MMM d, yyyy')}
                                        </span>
                                        {drive.colleges && drive.colleges.length > 0 && (
                                            <>
                                                <span className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                                                <span className="flex items-center gap-1 text-primary font-medium">
                                                    <Building2 className="w-3 h-3" />
                                                    {drive.colleges.join(', ')}
                                                </span>
                                            </>
                                        )}
                                        <span className="w-1 h-1 bg-muted-foreground/30 rounded-full" />
                                        <span>{drive.roles.length} Roles</span>
                                    </div>
                                </div>
                                <StatusBadge status={drive.status} />
                                <div className="hidden sm:block text-right px-4 border-l border-border/50">
                                    <p className="text-2xl font-bold text-foreground">{drive.applicationsCount || 0}</p>
                                    <p className="text-xs text-muted-foreground uppercase tracking-wider">Applied</p>
                                </div>
                            </div>
                        ))}
                        {drives.length === 0 && !isLoading && (
                            <div className="text-center py-12 bg-muted/20 rounded-2xl border border-dashed border-border">
                                <p className="text-muted-foreground">No active drives found.</p>
                                <Button variant="link" className="mt-2">Create your first drive</Button>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div >
        </>
    );
};

export default CompanyDashboard;
