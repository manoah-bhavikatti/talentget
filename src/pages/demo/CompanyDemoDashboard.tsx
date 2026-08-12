import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import {
    Users,
    Briefcase,
    Calendar,
    FileText,
    ArrowRight,
    Plus,
    Search,
    Filter,
    MoreHorizontal,
    CheckCircle,
    XCircle,
    Download
} from "lucide-react";
import DemoDashboardLayout from "@/components/DemoDashboardLayout";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogTrigger,
} from "@/components/ui/dialog";
import { StatsCard } from "@/components/dashboard/shared";
import { DemoPageBuilder } from "@/components/demo/DemoPageBuilder";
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

const COLORS = ["#3B82F6", "#F59E0B", "#8B5CF6", "#10B981", "#EF4444"];

const CompanyDemoDashboard = () => {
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
        activeJobs: 5,
        totalCandidates: 350,
        interviewsScheduled: 24,
        shortlisted: 45
    };

    const hiringData = [
        { name: "SDE I", value: 120 },
        { name: "Product Design", value: 80 },
        { name: "Data Analyst", value: 60 },
        { name: "Marketing", value: 40 },
    ];

    const pipelineData = [
        { name: "Applied", count: 350 },
        { name: "Screened", count: 180 },
        { name: "Interview", count: 80 },
        { name: "Offer", count: 25 },
        { name: "Hired", count: 15 },
    ];

    const recentCandidates = [
        { id: 1, name: "Rahul Kumar", role: "SDE I", college: "IIT Delhi", status: "Interview", match: "95%" },
        { id: 2, name: "Priya Singh", role: "Product Design", college: "NIFT", status: "Screening", match: "88%" },
        { id: 3, name: "Amit Sharma", role: "Date Analyst", college: "DTU", status: "Applied", match: "92%" },
    ];

    const renderDashboard = () => (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-bold font-display tracking-tight">Recruitment Overview</h1>
                    <p className="text-muted-foreground mt-1">Manage your hiring pipeline and candidates.</p>
                </div>
                <Button onClick={() => handleDemoAction("Create New Drive")}>
                    <Plus className="w-4 h-4 mr-2" />
                    Create New Drive
                </Button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard title="Active Jobs" value={stats.activeJobs} icon={<Briefcase className="w-6 h-6 text-blue-500" />} trend={{ value: 2, isPositive: true }} />
                <StatsCard title="Total Candidates" value={stats.totalCandidates} icon={<Users className="w-6 h-6 text-purple-500" />} trend={{ value: 45, isPositive: true }} />
                <StatsCard title="Interviews" value={stats.interviewsScheduled} icon={<Calendar className="w-6 h-6 text-orange-500" />} trend={{ value: 5, isPositive: true }} />
                <StatsCard title="Shortlisted" value={stats.shortlisted} icon={<CheckCircle className="w-6 h-6 text-green-500" />} trend={{ value: 12, isPositive: true }} />
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Hiring Funnel Chart */}
                <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-semibold font-display">Hiring Funnel</h3>
                        <Button variant="ghost" size="sm" onClick={() => handleDemoAction("Filter Graph")}>This Month</Button>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={pipelineData}>
                                <defs>
                                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                                <XAxis dataKey="name" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                                <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `${value}`} />
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Candidate Distribution */}
                <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                    <h3 className="text-lg font-semibold font-display mb-6">Role Distribution</h3>
                    <div className="h-[250px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={hiringData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {hiringData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px' }} itemStyle={{ color: '#fff' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="space-y-2 mt-4">
                        {hiringData.map((entry, index) => (
                            <div key={index} className="flex justify-between items-center text-sm">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                                    <span className="text-muted-foreground">{entry.name}</span>
                                </div>
                                <span className="font-medium">{entry.value}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Recent Candidates */}
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold font-display">Top Candidates</h3>
                    <Button variant="ghost" size="sm" onClick={() => handleDemoAction("View All Candidates")}>View All</Button>
                </div>
                <div className="space-y-4">
                    {recentCandidates.map((candidate) => (
                        <div key={candidate.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-xl hover:bg-muted/50 transition-all cursor-pointer" onClick={() => handleDemoAction(`View Candidate ${candidate.name}`)}>
                            <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                    {candidate.name[0]}
                                </div>
                                <div>
                                    <h4 className="font-semibold text-sm">{candidate.name}</h4>
                                    <p className="text-xs text-muted-foreground">{candidate.college} • {candidate.role}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <Badge variant="outline" className="border-green-500/20 text-green-500 bg-green-500/10">Match: {candidate.match}</Badge>
                                <Badge variant={candidate.status === 'Interview' ? 'secondary' : 'outline'}>{candidate.status}</Badge>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderContent = () => {
        const path = location.pathname.replace(/\/$/, "");

        if (path === "/demo/company" || path === "/demo/company/") {
            return renderDashboard();
        }

        switch (true) {
            case path.includes("/drives"):
                return <DemoPageBuilder
                    title="Active Job Drives"
                    description="Manage your ongoing and upcoming recruitment drives."
                    type="table"
                    columns={[
                        { key: "role", label: "Role" },
                        { key: "location", label: "Location" },
                        { key: "date", label: "Date" },
                        { key: "applicants", label: "Applicants" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { role: "SDE I", location: "Bangalore", date: "2024-03-20", applicants: 156, status: "Active" },
                        { role: "Product Designer", location: "Remote", date: "2024-03-25", applicants: 84, status: "Draft" },
                        { role: "Marketing Intern", location: "Mumbai", date: "2024-03-15", applicants: 210, status: "Closed" },
                    ]}
                />;

            case path.includes("/candidates"):
                return <DemoPageBuilder
                    title="Candidate Database"
                    description="Search and filter potential candidates."
                    type="table"
                    columns={[
                        { key: "name", label: "Name" },
                        { key: "skills", label: "Top Skills" },
                        { key: "college", label: "College" },
                        { key: "cgpa", label: "CGPA" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { name: "Rahul Kumar", skills: "React, Node.js", college: "IIT Delhi", cgpa: "9.1", status: "Interview" },
                        { name: "Sneha Gupta", skills: "Python, ML", college: "BITS Pilani", cgpa: "8.9", status: "Shortlisted" },
                        { name: "Pooja Verma", skills: "Figma, UI/UX", college: "NIFT", cgpa: "8.5", status: "New" },
                    ]}
                />;

            case path.includes("/interviews"):
                return <DemoPageBuilder
                    title="Interview Schedule"
                    description="Manage upcoming interviews."
                    type="table"
                    columns={[
                        { key: "candidate", label: "Candidate" },
                        { key: "role", label: "Role" },
                        { key: "panel", label: "Panel" },
                        { key: "time", label: "Time" },
                        { key: "type", label: "Type" },
                    ]}
                    data={[
                        { candidate: "Rahul Kumar", role: "SDE I", panel: "Tech Team A", time: "Tomorrow, 10:00 AM", type: "Technical" },
                        { candidate: "Sneha Gupta", role: "Data Scientist", panel: "HR", time: "Feb 20, 2:00 PM", type: "HR Round" },
                    ]}
                />;

            case path.includes("/messages"):
                return <DemoPageBuilder
                    title="Communication Centre"
                    description="Messages and emails to candidates and colleges."
                    type="table"
                    columns={[
                        { key: "subject", label: "Subject" },
                        { key: "recipient", label: "To" },
                        { key: "date", label: "Date" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { subject: "Offer Letter Released", recipient: "Rahul Kumar", date: "Today, 9:00 AM", status: "Sent" },
                        { subject: "Drive Confirmation", recipient: "IIT Delhi TPO", date: "Yesterday", status: "Read" },
                    ]}
                />;

            case path.includes("/analytics"):
                return <DemoPageBuilder
                    title="Recruitment Analytics"
                    description="Deep dive into your hiring metrics."
                    type="grid"
                    data={[
                        { title: "Time to Hire", description: "Average: 15 Days. Improved by 20% this quarter.", status: "Good" },
                        { title: "Source Quality", description: "Top candidates coming from Tier-1 colleges.", status: "Info" },
                        { title: "Offer Acceptance", description: "Rate: 85%. Above industry average.", status: "Excellent" },
                    ]}
                />;

            case path.includes("/settings"):
            case path.includes("/profile"):
                return <DemoPageBuilder
                    title="Company Profile & Settings"
                    description="Manage company profile and user access."
                    type="grid"
                    data={[
                        { title: "Company Profile", description: "Logo, Branding, About Us." },
                        { title: "Team Members", description: "Manage recruiters and their roles." },
                        { title: "Integrations", description: "Slack, Zoom, Calendar integrations." },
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
        <DemoDashboardLayout userRole="company" userName="Demo Recruiter">
            {renderContent()}
        </DemoDashboardLayout>
    );
};

export default CompanyDemoDashboard;
