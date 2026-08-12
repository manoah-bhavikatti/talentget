import { useState } from "react";
import { motion } from "framer-motion";
import { useLocation } from "react-router-dom";
import {
    Building2,
    FileText,
    Trophy,
    Calendar,
    Clock,
    TrendingUp,
    Briefcase,
    Bell,
    Search,
    ArrowRight,
    MapPin,
    GraduationCap,
    Scan,
    QrCode
} from "lucide-react";
import DemoDashboardLayout from "@/components/DemoDashboardLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { DemoPageBuilder } from "@/components/demo/DemoPageBuilder";

const StudentDemoDashboard = () => {
    const location = useLocation();
    const { toast } = useToast();
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [driveCode, setDriveCode] = useState("");

    const handleDemoAction = (action: string) => {
        toast({
            title: "Demo Interaction",
            description: `You clicked "${action}". In the full version, this would navigate or perform the action.`,
            duration: 3000,
        });
    };

    const handleSelfAttendance = async () => {
        toast({ title: "Attendance Marked!", description: "Your presence has been recorded (Demo)." });
        setIsScannerOpen(false);
    };

    // Hardcoded Data
    const applications = [
        { id: 1, companyName: "Google", roleTitle: "Software Engineer Intern", status: "SELECTED", updatedAt: new Date().toISOString() },
        { id: 2, companyName: "Microsoft", roleTitle: "Frontend Developer", status: "INTERVIEW_SCHEDULED", interviewSlot: new Date(Date.now() + 86400000).toISOString(), updatedAt: new Date().toISOString() },
        { id: 3, companyName: "Amazon", roleTitle: "SDE I", status: "SHORTLISTED", updatedAt: new Date().toISOString() },
        { id: 4, companyName: "Netflix", roleTitle: "UI Engineer", status: "APPLIED", updatedAt: new Date().toISOString() },
        { id: 5, companyName: "Meta", roleTitle: "React Developer", status: "REJECTED", updatedAt: new Date().toISOString() },
    ];

    const recentDrives = [
        { id: 1, companyName: "Google", roles: [{ package: 45 }], location: "Bangalore", lastDateToApply: new Date(Date.now() + 86400000 * 5).toISOString(), status: "PUBLISHED" },
        { id: 2, companyName: "Atlassian", roles: [{ package: 56 }], location: "Remote", lastDateToApply: new Date(Date.now() + 86400000 * 2).toISOString(), status: "PUBLISHED" },
        { id: 3, companyName: "Salesforce", roles: [{ package: 32 }], location: "Hyderabad", lastDateToApply: new Date(Date.now() + 86400000 * 10).toISOString(), status: "PUBLISHED" },
    ];

    const broadcasts = [
        { title: "Interview Schedule Updated", content: "Check your email for the updated round 2 schedule.", company: { companyName: "Microsoft" }, createdAt: new Date().toISOString() },
        { title: "Shortlist Announced", content: "The shortlist for the SDE role has been released.", company: { companyName: "Amazon" }, createdAt: new Date(Date.now() - 86400000).toISOString() },
    ];

    const totalApplications = 12;
    const shortlistedCount = 4;
    const selectedCount = 1;
    const interviewsCount = 2;
    const completionPercentage = 85;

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

    // Render Dashboard Home
    const renderDashboard = () => (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent text-3xl font-bold">
                            Hi, Demo Student!
                        </span>
                        <span className="text-2xl animate-wave origin-[70%_70%] inline-block">👋</span>
                    </div>
                    <p className="text-muted-foreground mt-1">Your career journey looks bright. Here is your daily update.</p>
                </div>

                <div className="flex gap-3">
                    <Dialog open={isScannerOpen} onOpenChange={setIsScannerOpen}>
                        <DialogTrigger asChild>
                            <Button
                                id="demo-scan-btn"
                                className="bg-gradient-to-r from-emerald-600 to-teal-600 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 rounded-full"
                            >
                                <Scan className="w-4 h-4 mr-2" />
                                Scan Attendance
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>Scan Drive QR Code (Demo)</DialogTitle>
                                <DialogDescription>
                                    This is a demo. Entering any code works.
                                </DialogDescription>
                            </DialogHeader>
                            <div className="flex flex-col items-center justify-center p-8 space-y-6">
                                <div className="w-full aspect-square bg-slate-100 rounded-3xl border-4 border-dashed border-emerald-500/30 flex flex-col items-center justify-center relative overflow-hidden">
                                    <QrCode className="w-16 h-16 text-emerald-500/20 animate-pulse" />
                                    <p className="text-xs text-muted-foreground mt-4 font-medium italic">Camera Active... Looking for QR</p>
                                </div>

                                <div className="w-full space-y-2">
                                    <Label>Or Enter Drive Code Manually</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="Enter 8-digit Code..."
                                            value={driveCode}
                                            onChange={(e) => setDriveCode(e.target.value)}
                                        />
                                        <Button onClick={handleSelfAttendance} disabled={!driveCode}>Mark</Button>
                                    </div>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>

                    <Button
                        onClick={() => handleDemoAction("Find Jobs")}
                        className="shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all rounded-full px-6"
                    >
                        <Search className="w-4 h-4 mr-2" />
                        Find Jobs
                    </Button>
                </div>
            </div>

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-8"
            >
                {/* Stats Grid */}
                <div id="demo-stats" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    <motion.div variants={item} whileHover={{ y: -5 }} onClick={() => handleDemoAction("View Applications")} className="bg-card/50 backdrop-blur-xl border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-glow transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
                                <FileText className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold font-display mb-1">{totalApplications}</h3>
                        <p className="text-sm text-muted-foreground">Applications Sent</p>
                    </motion.div>

                    <motion.div variants={item} whileHover={{ y: -5 }} onClick={() => handleDemoAction("View Shortlisted")} className="bg-card/50 backdrop-blur-xl border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-glow transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-xl bg-yellow-500/10 text-yellow-500">
                                <TrendingUp className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold font-display mb-1">{shortlistedCount}</h3>
                        <p className="text-sm text-muted-foreground">Shortlisted</p>
                    </motion.div>

                    <motion.div variants={item} whileHover={{ y: -5 }} onClick={() => handleDemoAction("View Interviews")} className="bg-card/50 backdrop-blur-xl border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-glow transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
                                <Calendar className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold font-display mb-1">{interviewsCount}</h3>
                        <p className="text-sm text-muted-foreground">Interviews Scheduled</p>
                    </motion.div>

                    <motion.div variants={item} whileHover={{ y: -5 }} onClick={() => handleDemoAction("View Offers")} className="bg-card/50 backdrop-blur-xl border border-border/50 p-6 rounded-2xl shadow-sm hover:shadow-glow transition-all cursor-pointer">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 rounded-xl bg-green-500/10 text-green-500">
                                <Trophy className="w-6 h-6" />
                            </div>
                        </div>
                        <h3 className="text-3xl font-bold font-display mb-1">{selectedCount}</h3>
                        <p className="text-sm text-muted-foreground">Offers Received</p>
                    </motion.div>
                </div>

                <div className="grid lg:grid-cols-3 gap-6">
                    {/* Latest Drives */}
                    <motion.div
                        id="demo-drives"
                        variants={item}
                        className="lg:col-span-2 bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-6 shadow-sm"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-semibold font-display flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-primary" />
                                Latest Campus Drives
                            </h3>
                            <Button onClick={() => handleDemoAction("View All Drives")} variant="ghost" size="sm" className="hover:bg-primary/5">View All <ArrowRight className="w-4 h-4 ml-2" /></Button>
                        </div>
                        <div className="space-y-4">
                            {recentDrives.map((drive) => (
                                <motion.div
                                    key={drive.id}
                                    whileHover={{ scale: 1.01 }}
                                    className="group flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-2xl transition-all cursor-pointer"
                                >
                                    <div className="flex items-center gap-4 flex-1">
                                        <div className="w-14 h-14 rounded-2xl bg-white shadow-sm flex items-center justify-center p-2">
                                            <Building2 className="w-8 h-8 text-muted-foreground/50" />
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-lg">{drive.companyName}</h4>
                                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground mt-1">
                                                <span className="flex items-center gap-1">
                                                    <Briefcase className="w-3.5 h-3.5" />
                                                    {drive.roles.length} Roles
                                                </span>
                                                <span className="flex items-center gap-1">
                                                    <MapPin className="w-3.5 h-3.5" />
                                                    {drive.location || 'Remote'}
                                                </span>
                                                <span className="flex items-center gap-1 text-primary font-medium">
                                                    <TrendingUp className="w-3.5 h-3.5" />
                                                    Top Package: ₹{Math.max(...(drive.roles?.map((r: any) => r.package) || [0]))} LPA
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3 sm:border-l sm:border-border/50 sm:pl-4">
                                        <div className="text-right hidden sm:block">
                                            <p className="text-xs text-muted-foreground">Deadline</p>
                                            <p className="text-sm font-medium">{new Date(drive.lastDateToApply).toLocaleDateString()}</p>
                                        </div>
                                    </div>
                                    <Button onClick={() => handleDemoAction(`Apply to ${drive.companyName}`)} size="sm" className="w-full sm:w-auto rounded-xl">Apply Now</Button>
                                </motion.div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Quick Profile & Notifications */}
                    <motion.div variants={item} className="space-y-6" >
                        <div id="demo-profile" className="bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20 rounded-3xl p-6 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-10">
                                <GraduationCap className="w-32 h-32" />
                            </div>
                            <div className="relative z-10">
                                <h3 className="text-lg font-semibold font-display mb-2">Complete your Profile</h3>
                                <p className="text-sm text-muted-foreground mb-4">Boost your chances by adding skills and projects.</p>
                                <div className="w-full bg-background/50 h-2 rounded-full mb-4 overflow-hidden">
                                    <div
                                        className="bg-gradient-to-r from-primary to-purple-500 h-full transition-all duration-1000"
                                        style={{ width: `${completionPercentage}%` }}
                                    />
                                </div>
                                <div className="flex justify-between text-xs text-muted-foreground mb-4">
                                    <span>{completionPercentage}% Complete</span>
                                </div>
                                <Button onClick={() => handleDemoAction("Update Profile")} size="sm" className="w-full bg-background hover:bg-background/80 text-foreground shadow-sm">
                                    Update Profile
                                </Button>
                            </div>
                        </div>

                        {/* Upcoming Interviews Quick View */}
                        {
                            interviewsCount > 0 && (
                                <div className="bg-card/50 backdrop-blur-xl border border-purple-500/20 rounded-3xl p-6 shadow-sm bg-purple-500/5">
                                    <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                        <Clock className="w-5 h-5 text-purple-600" />
                                        Upcoming Interviews
                                    </h3>
                                    <div className="space-y-4">
                                        {applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').slice(0, 2).map((app, i) => (
                                            <div key={i} className="bg-background/50 p-3 rounded-xl border border-border/50">
                                                <div className="flex justify-between items-start mb-1">
                                                    <p className="text-sm font-bold">{app.companyName}</p>
                                                    <Badge variant="outline" className="text-[10px] h-5 bg-purple-100 text-purple-700 border-purple-200">
                                                        Scheduled
                                                    </Badge>
                                                </div>
                                                <p className="text-xs text-muted-foreground mb-2">{app.roleTitle}</p>
                                                <div className="flex items-center gap-2 text-[10px] text-purple-600 font-medium">
                                                    <Calendar className="w-3 h-3" />
                                                    <span>{app.interviewSlot ? new Date(app.interviewSlot).toLocaleDateString() : 'TBD'}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <Button onClick={() => handleDemoAction("View Interview Details")} variant="ghost" size="sm" className="mt-4 hover:bg-purple-500/10 text-purple-600">
                                        View Interview Details
                                    </Button>
                                </div>
                            )
                        }

                        {/* Broadcast Announcements */}
                        {
                            broadcasts.length > 0 && (
                                <div className="bg-card/50 backdrop-blur-xl border border-primary/20 rounded-3xl p-6 shadow-sm bg-primary/5">
                                    <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                        <Bell className="w-5 h-5 text-primary" />
                                        Drive Announcements
                                    </h3>
                                    <div className="space-y-4">
                                        {broadcasts.slice(0, 3).map((broadcast, i) => (
                                            <div key={i} className="space-y-1">
                                                <div className="flex justify-between items-start">
                                                    <p className="text-sm font-bold text-primary">{broadcast.title}</p>
                                                    <span className="text-[10px] text-muted-foreground">{new Date(broadcast.createdAt).toLocaleDateString()}</span>
                                                </div>
                                                <p className="text-xs text-muted-foreground line-clamp-2">{broadcast.content}</p>
                                                <p className="text-[10px] font-medium text-purple-600 truncate">Source: {broadcast.company.companyName}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )
                        }

                        <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-3xl p-6 shadow-sm">
                            <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                <Bell className="w-5 h-5 text-primary" />
                                Recent Activity
                            </h3>
                            <div className="space-y-4">
                                {applications.map((app, i) => (
                                    <div key={i} className="flex gap-3 items-start pb-3 border-b border-border/50 last:border-0 last:pb-0">
                                        <div className={cn(
                                            "mt-1 w-2 h-2 rounded-full flex-shrink-0 transition-colors",
                                            app.status === 'SELECTED' ? "bg-green-500" :
                                                app.status === 'REJECTED' ? "bg-red-500" :
                                                    app.status === 'INTERVIEW_SCHEDULED' ? "bg-purple-500" :
                                                        app.status === 'SHORTLISTED' ? "bg-yellow-500" : "bg-primary"
                                        )} />
                                        <div>
                                            <p className="text-sm font-medium">
                                                {app.status === 'APPLIED' && "Applied to "}
                                                {app.status === 'SHORTLISTED' && "Shortlisted by "}
                                                {app.status === 'INTERVIEW_SCHEDULED' && "Interview scheduled with "}
                                                {app.status === 'SELECTED' && "Offer received from "}
                                                {app.status === 'REJECTED' && "Update from "}
                                                <span className="text-primary">{app.companyName}</span>
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {new Date(app.updatedAt).toLocaleDateString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );

    // Render Sub-pages based on route
    const renderContent = () => {
        const path = location.pathname.replace(/\/$/, ""); // Remove trailing slash if any

        if (path === "/demo/student" || path === "/demo/student/") {
            return renderDashboard();
        }

        switch (true) {
            case path.includes("/companies"):
                return <DemoPageBuilder
                    title="Companies"
                    description="Explore potential employers and their profiles."
                    type="grid"
                    data={[
                        { title: "Google", description: "Search engine giant.", status: "Hiring" },
                        { title: "Microsoft", description: "Global tech leader.", status: "Hiring" },
                        { title: "Amazon", description: "E-commerce and cloud computing.", status: "Active" },
                        { title: "Infosys", description: "IT consulting and services.", status: "Hiring" },
                        { title: "TCS", description: "Tata Consultancy Services.", status: "Closed" },
                    ]}
                />

            case path.includes("/applications"):
                return <DemoPageBuilder
                    title="My Applications"
                    description="Track the status of your job applications."
                    type="table"
                    columns={[
                        { key: "company", label: "Company" },
                        { key: "role", label: "Role" },
                        { key: "status", label: "Status" },
                        { key: "date", label: "Applied On" },
                    ]}
                    data={[
                        { company: "Google", role: "SDE I", status: "Selected", date: "2024-02-15" },
                        { company: "Microsoft", role: "Frontend Dev", status: "Interview", date: "2024-02-10" },
                        { company: "Amazon", role: "Intern", status: "Rejected", date: "2024-01-20" },
                    ]}
                />

            case path.includes("/portfolio"):
                return <DemoPageBuilder
                    title="My Portfolio"
                    description="Showcase your projects and skills to recruiters."
                    type="grid"
                    data={[
                        { title: "E-commerce App", description: "A full-stack e-commerce application using React and Node.js." },
                        { title: "Weather Dashboard", description: "Real-time weather tracking using OpenWeatherMap API." },
                        { title: "Portfolio Website", description: "Personal portfolio website built with Next.js." },
                    ]}
                />

            case path.includes("/mock-prep"):
                return <DemoPageBuilder
                    title="Mock Interviews & Prep"
                    description="Prepare for your upcoming interviews."
                    type="grid"
                    data={[
                        { title: "DSA Mock Interview", description: "Practice Data Structures and Algorithms with AI." },
                        { title: "System Design Prep", description: "Learn how to design scalable systems." },
                        { title: "Behavioral Interview", description: "Practice answering common HR questions." },
                    ]}
                />

            case path.includes("/alumni"):
                return <DemoPageBuilder
                    title="Alumni Network"
                    description="Connect with alumni working in top companies."
                    type="table"
                    columns={[
                        { key: "name", label: "Name" },
                        { key: "company", label: "Current Company" },
                        { key: "role", label: "Role" },
                        { key: "batch", label: "Batch" },
                    ]}
                    data={[
                        { name: "Rahul Sharma", company: "Google", role: "Senior Engineer", batch: "2020" },
                        { name: "Priya Singh", company: "Microsoft", role: "Product Manager", batch: "2019" },
                        { name: "Amit Patel", company: "Amazon", role: "SDE II", batch: "2021" },
                    ]}
                />

            case path.includes("/offers"):
                return <DemoPageBuilder
                    title="My Offers"
                    description="View and manage your job offers."
                    type="grid"
                    data={[
                        { title: "Google - Software Engineer", description: "Offer Letter Received. CTC: 45 LPA", status: "Accepted" },
                    ]}
                />

            case path.includes("/interviews"):
                return <DemoPageBuilder
                    title="Scheduled Interviews"
                    description="Upcoming interview schedules."
                    type="table"
                    columns={[
                        { key: "company", label: "Company" },
                        { key: "round", label: "Round" },
                        { key: "date", label: "Date & Time" },
                        { key: "status", label: "Status" },
                    ]}
                    data={[
                        { company: "Microsoft", round: "Technical Round 2", date: "Tomorrow, 10:00 AM", status: "Upcoming" },
                        { company: "Atlassian", round: "HR Round", date: "Feb 20, 2:00 PM", status: "Upcoming" },
                    ]}
                />

            case path.includes("/profile"):
                return <DemoPageBuilder
                    title="My Profile"
                    description="Manage your personal and academic details."
                    type="grid"
                    data={[
                        { title: "Personal Details", description: "Name, Email, Contact Info" },
                        { title: "Education", description: "Degree, CGPA, University" },
                        { title: "Skills", description: "Programming Languages, Tools" },
                        { title: "Resume", description: "Uploaded Resume" },
                    ]}
                />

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
        <DemoDashboardLayout userRole="student" userName="Demo Student">
            {renderContent()}
        </DemoDashboardLayout>
    );
};

export default StudentDemoDashboard;
