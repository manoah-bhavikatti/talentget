import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTrigger,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import {
    Building2,
    Calendar,
    FileText,
    GraduationCap,
    Lock,
    Mail,
    MapPin,
    Plus,
    Search,
    Trophy,
    TrendingUp,
    X,
    ArrowRight,
    Briefcase,
    Share2,
    Download,
    CheckCircle,
    Users
} from "lucide-react";
import DemoDashboardLayout from "@/components/DemoDashboardLayout";
import { useToast } from "@/hooks/use-toast";
import { StatsCard } from "@/components/dashboard/shared";
import { DemoPageBuilder } from "@/components/demo/DemoPageBuilder";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from "recharts";
import { Badge } from "@/components/ui/badge";

const CollegeDemoDashboard = () => {
    const location = useLocation();
    const { toast } = useToast();
    const [isInviteOpen, setIsInviteOpen] = useState(false);
    const [inviteEmail, setInviteEmail] = useState("");

    const handleDemoAction = (action: string) => {
        toast({
            title: "Demo Interaction",
            description: `You clicked "${action}". In the full version, this would perform the action.`,
            duration: 3000,
        });
    };

    // Dummy data
    const totalStudents = 1250;
    const placedStudents = 950;
    const companiesVisited = 45;
    const avgPackage = "8.5 LPA";

    const recentDrives = [
        { id: 1, companyName: "Google", roles: "Software Engineer", date: "2024-08-15", status: "Upcoming", applicants: 120 },
        { id: 2, companyName: "Microsoft", roles: "Data Scientist", date: "2024-08-20", status: "Open", applicants: 85 },
        { id: 3, companyName: "Amazon", roles: "SDE I", date: "2024-08-25", status: "Closed", applicants: 200 },
    ];

    const chartData = [
        { name: "CSE", placed: 120, total: 150 },
        { name: "ECE", placed: 90, total: 120 },
        { name: "ME", placed: 60, total: 100 },
        { name: "CE", placed: 40, total: 80 },
    ];

    const container = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.1 },
        },
    };

    const item = {
        hidden: { opacity: 0, y: 20 },
        show: { opacity: 1, y: 0 },
    };

    const renderDashboard = () => (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent text-3xl font-bold">
                            Welcome, Admin!
                        </span>
                    </div>
                    <p className="text-muted-foreground mt-1">Manage your college placements efficiently.</p>
                </div>
                <div className="flex gap-3">
                    <Button onClick={() => handleDemoAction("Download Report")} variant="outline">
                        <Download className="w-4 h-4 mr-2" />
                        Report
                    </Button>
                    <Button onClick={() => handleDemoAction("Copy Invite Link")}>
                        <Share2 className="w-4 h-4 mr-2" />
                        Invite Companies
                    </Button>
                </div>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
            >
                {/* Stats */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="cursor-pointer transition-transform hover:scale-105" onClick={() => handleDemoAction("View Total Students")}>
                        <StatsCard
                            title="Total Students"
                            value={totalStudents}
                            icon={<GraduationCap className="w-6 h-6 text-blue-500" />}
                            trend={{ value: 5, isPositive: true }}
                            className="bg-card/50 backdrop-blur-xl border border-border/50"
                        />
                    </div>
                    <div className="cursor-pointer transition-transform hover:scale-105" onClick={() => handleDemoAction("View Placed Students")}>
                        <StatsCard
                            title="Placed Students"
                            value={placedStudents}
                            icon={<Trophy className="w-6 h-6 text-green-500" />}
                            trend={{ value: 12, isPositive: true }}
                            className="bg-card/50 backdrop-blur-xl border border-border/50"
                        />
                    </div>
                    <div className="cursor-pointer transition-transform hover:scale-105" onClick={() => handleDemoAction("View Companies")}>
                        <StatsCard
                            title="Companies Visited"
                            value={companiesVisited}
                            icon={<Building2 className="w-6 h-6 text-purple-500" />}
                            trend={{ value: 2, isPositive: true }}
                            className="bg-card/50 backdrop-blur-xl border border-border/50"
                        />
                    </div>
                    <div className="cursor-pointer transition-transform hover:scale-105" onClick={() => handleDemoAction("View Avg Package")}>
                        <StatsCard
                            title="Avg Package"
                            value={avgPackage}
                            icon={<TrendingUp className="w-6 h-6 text-orange-500" />}
                            trend={{ value: 8, isPositive: true }}
                            className="bg-card/50 backdrop-blur-xl border border-border/50"
                        />
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Placement Chart */}
                    <div className="lg:col-span-2 bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-6 shadow-sm">
                        <h3 className="text-lg font-semibold font-display mb-6">Department-wise Placements</h3>
                        <div className="h-[300px] w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                    <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                        cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                                    />
                                    <Bar dataKey="placed" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Placed" />
                                    <Bar dataKey="total" fill="#374151" radius={[4, 4, 0, 0]} name="Total" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    {/* Recent Drives List */}
                    <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold font-display">Recent Drives</h3>
                            <Button onClick={() => handleDemoAction("View All Drives")} variant="ghost" size="sm" className="hover:bg-primary/5">View All</Button>
                        </div>
                        <div className="space-y-4">
                            {recentDrives.map((drive) => (
                                <div key={drive.id} className="flex items-center gap-4 p-3 rounded-xl bg-background/50 border border-border/50 hover:bg-background/80 transition-colors cursor-pointer" onClick={() => handleDemoAction(`View Drive: ${drive.companyName}`)}>
                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                        {drive.companyName[0]}
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-semibold text-sm">{drive.companyName}</p>
                                        <p className="text-xs text-muted-foreground">{drive.roles}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-medium">{drive.applicants} Apps</p>
                                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${drive.status === 'Open' ? 'bg-green-500/10 text-green-500' : 'bg-yellow-500/10 text-yellow-500'}`}>
                                            {drive.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );

    const renderContent = () => {
        const path = location.pathname.replace(/\/$/, "");

        if (path === "/demo/college" || path === "/demo/college/") {
            return renderDashboard();
        }

        switch (true) {
            case path.includes("/drives"):
                return <DemoPageBuilder
                    title="Placement Drives"
                    description="Manage and track all campus placement drives."
                    type="table"
                    columns={[
                        { key: "company", label: "Company" },
                        { key: "role", label: "Job Role" },
                        { key: "date", label: "Drive Date" },
                        { key: "applicants", label: "Applicants" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { company: "Microsoft", role: "SDE", date: "2024-03-20", applicants: 150, status: "Scheduled" },
                        { company: "Deloitte", role: "Analyst", date: "2024-03-18", applicants: 200, status: "Ongoing" },
                        { company: "Accenture", role: "ASE", date: "2024-03-10", applicants: 350, status: "Completed" },
                    ]}
                />;

            case path.includes("/companies"):
                return <DemoPageBuilder
                    title="Verified Companies"
                    description="List of companies partnered for placements."
                    type="grid"
                    data={[
                        { title: "Google", description: "Premium Partner. Hires for SDE & Cloud roles.", status: "Active" },
                        { title: "TCS", description: "Mass Recruiter. Hires for Ninja & Digital roles.", status: "Active" },
                        { title: "Wipro", description: "Service based company.", status: "Inactive" },
                    ]}
                />;

            case path.includes("/students"):
                return <DemoPageBuilder
                    title="Student Database"
                    description="Manage student profiles and eligibility."
                    type="table"
                    columns={[
                        { key: "name", label: "Student Name" },
                        { key: "id", label: "Roll No" },
                        { key: "branch", label: "Branch" },
                        { key: "cgpa", label: "CGPA" },
                        { key: "status", label: "Placement Status" },
                    ]}
                    data={[
                        { name: "Aarav Gupta", id: "CS101", branch: "CSE", cgpa: "9.2", status: "Placed" },
                        { name: "Riya Sharma", id: "CS102", branch: "CSE", cgpa: "8.8", status: "Unplaced" },
                        { name: "Vikram Singh", id: "EC201", branch: "ECE", cgpa: "7.5", status: "Unplaced" },
                    ]}
                />;

            case path.includes("/applications"):
                return <DemoPageBuilder
                    title="All Applications"
                    description="Review applications submitted by students."
                    type="table"
                    columns={[
                        { key: "student", label: "Student" },
                        { key: "company", label: "Company" },
                        { key: "role", label: "Role" },
                        { key: "date", label: "Applied Date" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { student: "Aarav Gupta", company: "Google", role: "SDE", date: "2024-03-01", status: "Selected" },
                        { student: "Riya Sharma", company: "Microsoft", role: "SDE", date: "2024-03-02", status: "Shortlisted" },
                        { student: "Vikram Singh", company: "TCS", role: "Ninja", date: "2024-03-05", status: "Applied" },
                    ]}
                />;

            case path.includes("/policy"):
                return <DemoPageBuilder
                    title="Placement Policy"
                    description="Configure rules and regulations for drives."
                    type="grid"
                    data={[
                        { title: "One Offer Policy", description: "Students with one offer cannot apply for companies with < 2x package.", status: "Active" },
                        { title: "Attendance Criteria", description: "Minimum 75% attendance required for sitting in placements.", status: "Active" },
                        { title: "Debarment Policy", description: "Rules for debarring students on misconduct.", status: "Draft" },
                    ]}
                />;

            case path.includes("/messages"):
                return <DemoPageBuilder
                    title="Messages & Notices"
                    description="Communication with students and companies."
                    type="table"
                    columns={[
                        { key: "subject", label: "Subject" },
                        { key: "sender", label: "From" },
                        { key: "date", label: "Date" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { subject: "Drive Schedule Change", sender: "Microsoft HR", date: "Today", status: "Unread" },
                        { subject: "Student List Verification", sender: "TPO Office", date: "Yesterday", status: "Read" },
                    ]}
                />;

            case path.includes("/analytics"):
                return <DemoPageBuilder
                    title="Placement Analytics"
                    description="Detailed insights and reports."
                    type="grid"
                    data={[
                        { title: "Branch-wise Stats", description: "CSE: 90%, ECE: 75%, ME: 60% Placed.", status: "Report" },
                        { title: "Package Analysis", description: "Avg: 8 LPA, Highest: 45 LPA, Median: 6 LPA.", status: "Report" },
                        { title: "Company Feedback", description: "Analysis of feedback forms from recruiters.", status: "Report" },
                    ]}
                />;

            case path.includes("/settings"):
            case path.includes("/profile"):
                return <DemoPageBuilder
                    title="College Profile & Settings"
                    description="Manage college profile and configurations."
                    type="grid"
                    data={[
                        { title: "College Profile", description: "Update logo, address, and contact details." },
                        { title: "Department Management", description: "Add or remove departments." },
                        { title: "User Management", description: "Manage staff access and roles." },
                    ]}
                />;

            default:
                return (
                    <div className="flex flex-col items-center justify-center h-[50vh] text-center">
                        <h2 className="text-2xl font-bold font-display mb-2">Page Not Found (Demo)</h2>
                        <p className="text-muted-foreground">This page is not part of the demo experience.</p>
                        <Button onClick={() => window.history.back()} className="mt-4">Go Back</Button>
                    </div>
                );
        }
    };

    return (
        <DemoDashboardLayout userRole="college" userName="Demo TPO">
            {renderContent()}
        </DemoDashboardLayout>
    );
};

export default CollegeDemoDashboard;
