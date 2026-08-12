import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
    BarChart3,
    TrendingUp,
    Users,
    Building2,
    Trophy,
    Download,
} from "lucide-react";
import { PageHeader, StatsCard } from "@/components/dashboard/shared";
import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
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
    Area,
    AreaChart,
} from "recharts";
import api from "@/lib/api";

const CollegeAnalytics = () => {
    const [timeRange, setTimeRange] = useState("2024");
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
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/college/dashboard-stats');
                if (res.data.success) {
                    setStats(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch analytics", error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, []);

    const placementPieData = [
        { name: "Placed", value: stats.placedStudents },
        { name: "Unplaced", value: Math.max(0, stats.totalStudents - stats.placedStudents) },
    ];

    const PIE_COLORS = ["#10B981", "#EF4444"];

    const departmentData = stats.departmentWise?.map((dept: any) => ({
        name: dept.department,
        avgPackage: Number(dept.averagePackage?.toFixed(2) || 0),
        placementRate: dept.totalStudents ? Number(((dept.placedStudents / dept.totalStudents) * 100).toFixed(2)) : 0,
        students: dept.totalStudents,
        placed: dept.placedStudents,
    })) || [];

    const monthlyTrends = stats.monthlyTrends || [];
    const packageDistribution = stats.packageDistribution || [];
    const topRecruiters = stats.topRecruiters || [];

    if (loading) return <div className="p-8 text-center">Loading Analytics...</div>;

    return (
        <>
            <PageHeader
                title="Analytics & Reports"
                description="Detailed placement statistics and insights"
                action={
                    <div className="flex gap-2">
                        <Select value={timeRange} onValueChange={setTimeRange}>
                            <SelectTrigger className="w-32">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="2024">2024</SelectItem>
                                <SelectItem value="2023">2023</SelectItem>
                                <SelectItem value="2022">2022</SelectItem>
                            </SelectContent>
                        </Select>
                        <Button variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export Report
                        </Button>
                    </div>
                }
            />

            {/* Key Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <StatsCard
                    title="Placement Rate"
                    value={`${Number(stats.placementPercentage || 0).toFixed(2)}%`}
                    subtitle={`${stats.placedStudents}/${stats.totalStudents} students`}
                    icon={<Trophy className="w-6 h-6 text-green-500" />}
                    trend={{ value: 5.2, isPositive: true }}
                />
                <StatsCard
                    title="Average Package"
                    value={`₹${Number(stats.averagePackage || 0).toFixed(2)} LPA`}
                    subtitle={`Median: ₹6.5 LPA`}
                    icon={<TrendingUp className="w-6 h-6 text-secondary" />}
                    trend={{ value: 12, isPositive: true }}
                />
                <StatsCard
                    title="Highest Package"
                    value={`₹${Number(stats.highestPackage || 0).toFixed(2)} LPA`}
                    subtitle="Google • SDE-1"
                    icon={<BarChart3 className="w-6 h-6 text-primary" />}
                />
                <StatsCard
                    title="Total Offers"
                    value={stats.totalOffers}
                    subtitle={`${stats.totalCompanies} companies`}
                    icon={<Building2 className="w-6 h-6 text-purple-500" />}
                />
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
                {/* Placement Trend */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-glow"
                >
                    <h3 className="text-lg font-semibold font-display mb-4">Placement Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <AreaChart data={monthlyTrends}>
                            <defs>
                                <linearGradient id="colorApplications" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorOffers" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "8px",
                                }}
                            />
                            <Legend />
                            <Area
                                type="monotone"
                                dataKey="applications"
                                stroke="hsl(var(--primary))"
                                fillOpacity={1}
                                fill="url(#colorApplications)"
                                name="Applications"
                            />
                            <Area
                                type="monotone"
                                dataKey="offers"
                                stroke="hsl(var(--secondary))"
                                fillOpacity={1}
                                fill="url(#colorOffers)"
                                name="Offers"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Placement Status Pie */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-glow"
                >
                    <h3 className="text-lg font-semibold font-display mb-4">Placement Status</h3>
                    <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                            <Pie
                                data={placementPieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={70}
                                outerRadius={100}
                                paddingAngle={5}
                                dataKey="value"
                                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                            >
                                {placementPieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="flex justify-center gap-6 mt-4">
                        <div className="text-center">
                            <p className="text-2xl font-bold text-green-500">{stats.placedStudents}</p>
                            <p className="text-sm text-muted-foreground">Placed</p>
                        </div>
                        <div className="text-center">
                            <p className="text-2xl font-bold text-red-500">{stats.totalStudents - stats.placedStudents}</p>
                            <p className="text-sm text-muted-foreground">Unplaced</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6 mb-8">
                {/* Department-wise Performance */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-glow"
                >
                    <h3 className="text-lg font-semibold font-display mb-4">Department Performance</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={departmentData} layout="vertical">
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={50} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "8px",
                                }}
                            />
                            <Legend />
                            <Bar dataKey="placementRate" fill="hsl(var(--primary))" name="Placement %" radius={[0, 4, 4, 0]} />
                            <Bar dataKey="avgPackage" fill="hsl(var(--secondary))" name="Avg Package (LPA)" radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>

                {/* Package Distribution */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-card border border-border rounded-2xl p-6 shadow-glow"
                >
                    <h3 className="text-lg font-semibold font-display mb-4">Package Distribution</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={packageDistribution}>
                            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                            <XAxis dataKey="range" stroke="hsl(var(--muted-foreground))" fontSize={11} />
                            <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: "hsl(var(--card))",
                                    border: "1px solid hsl(var(--border))",
                                    borderRadius: "8px",
                                }}
                            />
                            <Bar dataKey="count" fill="hsl(var(--accent))" name="Students" radius={[4, 4, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </motion.div>
            </div>

            {/* Top Recruiters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-card border border-border rounded-2xl p-6 shadow-glow"
            >
                <h3 className="text-lg font-semibold font-display mb-4">Top Recruiters</h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-border text-left">
                                <th className="pb-3 font-medium text-muted-foreground">Rank</th>
                                <th className="pb-3 font-medium text-muted-foreground">Company</th>
                                <th className="pb-3 font-medium text-muted-foreground">Offers Made</th>
                                <th className="pb-3 font-medium text-muted-foreground">Avg Package</th>
                            </tr>
                        </thead>
                        <tbody>
                            {topRecruiters.map((company, index) => (
                                <tr key={company.name} className="border-b border-border last:border-0">
                                    <td className="py-4">
                                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${index === 0 ? 'bg-yellow-500/20 text-yellow-600' :
                                            index === 1 ? 'bg-gray-300/20 text-gray-600' :
                                                index === 2 ? 'bg-orange-500/20 text-orange-600' :
                                                    'bg-muted text-muted-foreground'
                                            }`}>
                                            {index + 1}
                                        </span>
                                    </td>
                                    <td className="py-4 font-medium">{company.name}</td>
                                    <td className="py-4">
                                        <span className="text-primary font-semibold">{company.offers}</span>
                                    </td>
                                    <td className="py-4">
                                        <span className="text-secondary font-semibold">₹{Number(company.avgPackage || 0).toFixed(2)} LPA</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </>
    );
};

export default CollegeAnalytics;
