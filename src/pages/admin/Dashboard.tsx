import { useEffect, useState } from 'react';
import api from '@/lib/api';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Users, Building2, Briefcase, DollarSign, Clock, AlertCircle, ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { NotificationsWidget } from '@/components/dashboard/NotificationsWidget';

interface DashboardStats {
    totalColleges: number;
    totalCompanies: number;
    totalStudents: number;
    pendingColleges: number;
    pendingCompanies: number;
    recentActivity: any[];
}

const AdminDashboard = () => {
    const [stats, setStats] = useState<DashboardStats>({
        totalColleges: 0,
        totalCompanies: 0,
        totalStudents: 0,
        pendingColleges: 0,
        pendingCompanies: 0,
        recentActivity: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [collegesRes, companiesRes, studentsRes] = await Promise.all([
                    api.get('/admin/colleges'),
                    api.get('/admin/companies'),
                    api.get('/admin/students')
                ]);

                const colleges = collegesRes.data.data;
                const companies = companiesRes.data.data;
                const students = studentsRes.data.data;

                // Calculation
                const pendingColleges = colleges.filter((c: any) => !c.isVerified).length;
                const pendingCompanies = companies.filter((c: any) => !c.isVerified).length;

                // Recent Activity (Merge and Sort)
                // Assuming createdAt is available now
                const allUsers = [
                    ...colleges.map((c: any) => ({ ...c, type: 'College', details: c.college?.collegeName })),
                    ...companies.map((c: any) => ({ ...c, type: 'Company', details: c.company?.companyName })),
                    ...students.map((s: any) => ({ ...s, type: 'Student', details: s.student?.college?.collegeName }))
                ].sort((a, b) => {
                    const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
                    const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
                    return dateB - dateA;
                }).slice(0, 10);

                setStats({
                    totalColleges: colleges.length,
                    totalCompanies: companies.length,
                    totalStudents: students.length,
                    pendingColleges,
                    pendingCompanies,
                    recentActivity: allUsers
                });
            } catch (error) {
                console.error("Failed to fetch admin stats", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    const statCards = [
        {
            title: "Total Colleges",
            value: stats.totalColleges,
            icon: Building2,
            color: "text-blue-600",
            bg: "bg-blue-100",
            desc: `${stats.pendingColleges} Pending Verification`,
            trend: "+2 this week",
            link: "/admin/colleges"
        },
        {
            title: "Total Companies",
            value: stats.totalCompanies,
            icon: Briefcase,
            color: "text-purple-600",
            bg: "bg-purple-100",
            desc: `${stats.pendingCompanies} Pending Verification`,
            trend: "+5 this week",
            link: "/admin/companies"
        },
        {
            title: "Total Students",
            value: stats.totalStudents,
            icon: Users,
            color: "text-green-600",
            bg: "bg-green-100",
            desc: "Active across all colleges",
            trend: "+120 this week",
            link: "/admin/students"
        },
        {
            title: "Platform Revenue",
            value: "₹0",
            icon: DollarSign,
            color: "text-yellow-600",
            bg: "bg-yellow-100",
            desc: "Estimated Monthly Revenue",
            trend: "+0% vs last month",
            link: "#" // Placeholder
        },
    ];

    if (loading) return (
        <>
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
        </>
    );

    return (
        <>
            <div className="space-y-8 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-4xl font-bold font-display tracking-tight text-gray-900">Admin Overview</h1>
                        <p className="text-muted-foreground mt-2">Manage your platform ecosystem and monitor growth.</p>
                    </div>
                    <div className="flex gap-3">
                        <Button variant="outline">
                            <ArrowUpRight className="mr-2 h-4 w-4" /> Export Report
                        </Button>
                        <Button>
                            <AlertCircle className="mr-2 h-4 w-4" /> System Alerts
                        </Button>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
                    {statCards.map((card, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <Link to={card.link} className={card.link !== "#" ? "block cursor-pointer" : "block cursor-default"}>
                                <Card className="hover:shadow-lg transition-all duration-300 border-none shadow-md bg-white/50 backdrop-blur-sm h-full">
                                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                                        <CardTitle className="text-sm font-medium text-muted-foreground">
                                            {card.title}
                                        </CardTitle>
                                        <div className={`p-2.5 rounded-xl ${card.bg}`}>
                                            <card.icon className={`h-5 w-5 ${card.color}`} />
                                        </div>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="text-3xl font-bold font-display mb-1">{card.value}</div>
                                        <p className="text-xs text-muted-foreground font-medium mb-3">{card.desc}</p>
                                        <div className="flex items-center text-xs text-green-600 bg-green-50 px-2 py-1 rounded-full w-fit">
                                            <ArrowUpRight className="h-3 w-3 mr-1" />
                                            {card.trend}
                                        </div>
                                    </CardContent>
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-8">
                    {/* Recent Activity Feed */}
                    <Card className="col-span-1 lg:col-span-2 shadow-md border-none">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Clock className="h-5 w-5 text-primary" />
                                Recent Registrations
                            </CardTitle>
                            <CardDescription>Latest users joined the platform.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-[400px] pr-4">
                                <div className="space-y-6">
                                    {stats.recentActivity.map((user) => (
                                        <div key={user.id} className="flex items-start justify-between group">
                                            <div className="flex gap-4">
                                                <div className={`h-10 w-10 rounded-full flex items-center justify-center text-lg font-bold
                                                ${user.type === 'Student' ? 'bg-blue-100 text-blue-600' :
                                                        user.type === 'College' ? 'bg-purple-100 text-purple-600' :
                                                            'bg-green-100 text-green-600'}`}>
                                                    {user.name?.charAt(0)}
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-900 group-hover:text-primary transition-colors">
                                                        {user.name}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">
                                                        Joined as <span className="font-medium text-gray-700">{user.type}</span>
                                                        {user.details ? ` from ${user.details}` : ''}
                                                    </p>
                                                    <p className="text-xs text-gray-400 mt-1">
                                                        {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'} at {user.createdAt ? new Date(user.createdAt).toLocaleTimeString() : ''}
                                                    </p>
                                                </div>
                                            </div>
                                            <Badge variant={user.isVerified ? "default" : "secondary"}>
                                                {user.isVerified ? "Verified" : "Pending"}
                                            </Badge>
                                        </div>
                                    ))}
                                    {stats.recentActivity.length === 0 && (
                                        <div className="text-center py-10 text-muted-foreground">
                                            No recent activity found.
                                        </div>
                                    )}
                                </div>
                            </ScrollArea>
                        </CardContent>
                    </Card>

                    {/* Pending Actions Column */}
                    <div className="space-y-6 col-span-1">
                        <NotificationsWidget showManage={false} />

                        <Card className="shadow-md border-none bg-gradient-to-b from-white to-gray-50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <AlertCircle className="h-5 w-5 text-orange-500" />
                                    Pending Actions
                                </CardTitle>
                                <CardDescription>Items requiring your attention.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="p-4 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-gray-600">Pending Colleges</span>
                                        <Badge variant="destructive" className="rounded-full px-2">
                                            {stats.pendingColleges}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground mb-3">Colleges waiting for payment verification and access approval.</p>
                                    <Button size="sm" className="w-full" asChild>
                                        <Link to="/admin/colleges">Review Requests</Link>
                                    </Button>
                                </div>

                                <div className="p-4 bg-white rounded-xl border shadow-sm hover:shadow-md transition-all">
                                    <div className="flex justify-between items-center mb-2">
                                        <span className="text-sm font-medium text-gray-600">Pending Companies</span>
                                        <Badge variant="secondary" className="rounded-full px-2 bg-orange-100 text-orange-700">
                                            {stats.pendingCompanies}
                                        </Badge>
                                    </div>
                                    <p className="text-xs text-muted-foreground mb-3">Companies waiting for profile verification.</p>
                                    <Button size="sm" variant="outline" className="w-full" asChild>
                                        <Link to="/admin/companies">Review Profiles</Link>
                                    </Button>
                                </div>

                                <div className="mt-6 pt-6 border-t">
                                    <h4 className="text-sm font-semibold mb-3">Quick Links</h4>
                                    <div className="grid grid-cols-2 gap-2">
                                        <Button variant="ghost" size="sm" className="justify-start h-auto py-2" asChild>
                                            <Link to="/admin/students">
                                                <Users className="h-4 w-4 mr-2" /> Users
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start h-auto py-2">
                                            <DollarSign className="h-4 w-4 mr-2" /> Payments
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start h-auto py-2" asChild>
                                            <Link to="/admin/colleges">
                                                <Building2 className="h-4 w-4 mr-2" /> Colleges
                                            </Link>
                                        </Button>
                                        <Button variant="ghost" size="sm" className="justify-start h-auto py-2" asChild>
                                            <Link to="/admin/contact-submissions">
                                                <Briefcase className="h-4 w-4 mr-2" /> Contact
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </>
    );
};

export default AdminDashboard;
