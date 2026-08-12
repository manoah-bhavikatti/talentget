import { useState } from "react";
import { useLocation } from "react-router-dom";
import {
    Users,
    Briefcase,
    Building2,
    MessageSquare,
    Settings,
    LayoutDashboard,
    AlertCircle,
    CheckCircle,
    TrendingUp
} from "lucide-react";
import DemoDashboardLayout from "@/components/DemoDashboardLayout";
import { Button } from "@/components/ui/button";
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
    ResponsiveContainer
} from "recharts";

const AdminDemoDashboard = () => {
    const location = useLocation();
    const { toast } = useToast();

    const handleDemoAction = (action: string) => {
        toast({
            title: "Demo Interaction",
            description: `You clicked "${action}". In the full version, this would perform the action.`,
            duration: 3000,
        });
    };

    // Hardcoded Data
    const stats = {
        totalColleges: 15,
        totalCompanies: 42,
        totalStudents: 1250,
        pendingApprovals: 5
    };

    const growthData = [
        { name: "Jan", colleges: 2, companies: 5 },
        { name: "Feb", colleges: 5, companies: 12 },
        { name: "Mar", colleges: 8, companies: 20 },
        { name: "Apr", colleges: 12, companies: 35 },
        { name: "May", colleges: 15, companies: 42 },
    ];

    const renderDashboard = () => (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-display tracking-tight">Super Admin Dashboard</h1>
                    <p className="text-muted-foreground mt-1">System-wide overview and management.</p>
                </div>
                <Button onClick={() => handleDemoAction("System Settings")} variant="outline">
                    <Settings className="w-4 h-4 mr-2" />
                    System Check
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard title="Colleges" value={stats.totalColleges} icon={<Building2 className="w-6 h-6 text-blue-500" />} trend={{ value: 12, isPositive: true }} />
                <StatsCard title="Companies" value={stats.totalCompanies} icon={<Briefcase className="w-6 h-6 text-purple-500" />} trend={{ value: 24, isPositive: true }} />
                <StatsCard title="Students" value={stats.totalStudents} icon={<Users className="w-6 h-6 text-green-500" />} trend={{ value: 8, isPositive: true }} />
                <StatsCard title="Pending Approvals" value={stats.pendingApprovals} icon={<AlertCircle className="w-6 h-6 text-orange-500" />} trend={{ value: 2, isPositive: false }} />
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold font-display mb-6">Platform Growth</h3>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={growthData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                                <Bar dataKey="colleges" fill="#3b82f6" name="Colleges" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="companies" fill="#8b5cf6" name="Companies" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold font-display">Recent Approvals</h3>
                        <Button variant="ghost" size="sm" onClick={() => handleDemoAction("View All Approvals")}>View All</Button>
                    </div>
                    <div className="space-y-4">
                        {[
                            { name: "Tech Solutions Pvt Ltd", type: "Company", date: "Today", status: "Pending" },
                            { name: "City Engineering College", type: "College", date: "Yesterday", status: "Approved" },
                            { name: "Innovate Hub", type: "Company", date: "2 days ago", status: "Rejected" }
                        ].map((item, i) => (
                            <div key={i} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl" onClick={() => handleDemoAction(`Review ${item.name}`)}>
                                <div>
                                    <p className="font-semibold">{item.name}</p>
                                    <p className="text-xs text-muted-foreground">{item.type} • {item.date}</p>
                                </div>
                                <div className={`text-xs px-2 py-1 rounded-full border ${item.status === 'Approved' ? 'bg-green-500/10 text-green-500 border-green-500/20' : item.status === 'Pending' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-red-500/10 text-red-500 border-red-500/20'}`}>
                                    {item.status}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        const path = location.pathname.replace(/\/$/, "");

        if (path === "/demo/admin" || path === "/demo/admin/") {
            return renderDashboard();
        }

        switch (true) {
            case path.includes("/colleges"):
                return <DemoPageBuilder
                    title="Manage Colleges"
                    description="Oversee listed colleges and their status."
                    type="table"
                    columns={[
                        { key: "name", label: "College Name" },
                        { key: "location", label: "Location" },
                        { key: "students", label: "Students" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { name: "IIT Delhi", location: "New Delhi", students: "5,200", status: "Active" },
                        { name: "BITS Pilani", location: "Pilani", students: "4,500", status: "Active" },
                        { name: "City Engineering College", location: "Mumbai", students: "1,200", status: "Pending" },
                    ]}
                />;

            case path.includes("/companies"):
                return <DemoPageBuilder
                    title="Manage Companies"
                    description="Oversee registered companies and recruiters."
                    type="table"
                    columns={[
                        { key: "name", label: "Company Name" },
                        { key: "industry", label: "Industry" },
                        { key: "jobs", label: "Active Jobs" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { name: "Google", industry: "Technology", jobs: "12", status: "Active" },
                        { name: "HDFC Bank", industry: "Finance", jobs: "5", status: "Active" },
                        { name: "StartUp Inc", industry: "SaaS", jobs: "2", status: "Pending" },
                    ]}
                />;

            case path.includes("/users"):
                return <DemoPageBuilder
                    title="User Management"
                    description="Manage access and permissions."
                    type="table"
                    columns={[
                        { key: "name", label: "User Name" },
                        { key: "role", label: "Role" },
                        { key: "email", label: "Email" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { name: "John Doe", role: "Admin", email: "admin@talentgate.com", status: "Active" },
                        { name: "Jane Smith", role: "Support", email: "support@talentgate.com", status: "Active" },
                    ]}
                />;

            case path.includes("/contact-submissions"):
                return <DemoPageBuilder
                    title="Contact Submissions"
                    description="Messages from the contact us form."
                    type="table"
                    columns={[
                        { key: "name", label: "Name" },
                        { key: "subject", label: "Subject" },
                        { key: "date", label: "Date" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { name: "Rahul Verma", subject: "Pricing Enquiry", date: "Today", status: "New" },
                        { name: "Sarah Jones", subject: "Login Issue", date: "Yesterday", status: "Resolved" },
                    ]}
                />;

            case path.includes("/settings"):
            case path.includes("/profile"):
                return <DemoPageBuilder
                    title="Platform Settings"
                    description="Global platform configurations."
                    type="grid"
                    data={[
                        { title: "General Settings", description: "Platform name, logo, and defaults." },
                        { title: "Email Configuration", description: "SMTP settings for system emails." },
                        { title: "Security", description: "Password policies and admin access logs." },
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
        <DemoDashboardLayout userRole="admin" userName="Demo Super Admin">
            {renderContent()}
        </DemoDashboardLayout>
    );
};

export default AdminDemoDashboard;
