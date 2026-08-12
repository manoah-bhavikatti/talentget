import { useEffect, useState } from "react";
import { motion } from "framer-motion";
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
    GraduationCap
} from "lucide-react";
import { StatsCard, StatusBadge, PageHeader } from "@/components/dashboard/shared";
import { NotificationsWidget } from "@/components/dashboard/NotificationsWidget";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { useAuth } from "@/lib/auth-context";
import api from "@/lib/api";
import { format } from "date-fns";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { JobDrive, Application, Student, Broadcast, DashboardStats, ExternalApplication, JobRole } from "@/types";

interface ExtendedApplication extends Application {
    isExternal?: boolean;
    externalCompanyName?: string;
    externalRoleTitle?: string;
    companyName?: string;
}

const StudentDashboard = () => {
    const { user } = useAuth();
    const [drives, setDrives] = useState<JobDrive[]>([]);
    const [applications, setApplications] = useState<ExtendedApplication[]>([]);
    const [profile, setProfile] = useState<Student | null>(null);
    const [broadcasts, setBroadcasts] = useState<Broadcast[]>([]);
    const [loading, setLoading] = useState(true);
    const [isScannerOpen, setIsScannerOpen] = useState(false);
    const [driveCode, setDriveCode] = useState("");
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const { toast } = useToast();


    useEffect(() => {
        const fetchData = async () => {
            try {
                const [drivesRes, appsRes, profileRes, externalAppsRes] = await Promise.all([
                    api.get('/drives'),
                    api.get('/applications/my-applications'),
                    api.get('/students/profile'),
                    api.get('/external-applications')
                ]);

                if (drivesRes.data?.success) setDrives(drivesRes.data.data || []);

                let allApps: ExtendedApplication[] = [];
                if (appsRes.data?.success) {
                    allApps = [...(appsRes.data.data || [])];
                }
                if (externalAppsRes.data?.success && externalAppsRes.data.data) {
                        const external: ExtendedApplication[] = externalAppsRes.data.data.map((ea: ExternalApplication) => ({
                        id: ea.id,
                        studentId: ea.studentId,
                        student: ea.student,
                        driveId: '',
                        drive: {} as JobDrive,
                        roleId: '',
                        role: {} as JobRole,
                        status: ea.status,
                        interviewSlot: undefined,
                        feedback: ea.notes,
                        resumeUrl: undefined,
                        appliedAt: ea.appliedAt,
                        updatedAt: ea.updatedAt || ea.appliedAt,
                        externalCompanyName: ea.companyName,
                        externalRoleTitle: ea.roleTitle,
                        isExternal: true
                    }));
                    allApps = [...allApps, ...external];
                }

                // Sort by last update
                allApps.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                setApplications(allApps);

                if (profileRes.data?.success) setProfile(profileRes.data.data || null);

                // Fetch student broadcasts
                const broadcastsRes = await api.get('/broadcasts/student');
                if (broadcastsRes.data?.success) {
                    setBroadcasts(broadcastsRes.data.data || []);
                }
            } catch (error) {
                console.error("Failed to fetch dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    // Calculate stats
    const totalApplications = (applications || []).length;
    const shortlistedCount = (applications || []).filter(a => a.status === 'SHORTLISTED').length;
    const selectedCount = (applications || []).filter(a => a.status === 'SELECTED').length;
    const interviewsCount = (applications || []).filter(a => a.status === 'INTERVIEW_SCHEDULED').length;

    const recentDrives = drives.slice(0, 3);
    const recentApplications = applications.slice(0, 5);

    // Calculate profile completion
    const calculateCompletion = () => {
        if (!profile) return 0;
        const fields = [
            profile.user?.name,
            profile.user?.email,
            profile.user?.phone,
            profile.department,
            profile.year,
            profile.cgpa,
            profile.resumeUrl,
            profile.skills?.length > 0
        ];
        const filled = fields.filter(f => f).length;
        return Math.round((filled / fields.length) * 100);
    };
    const completionPercentage = calculateCompletion();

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
                        <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            Hi, {user?.name?.split(' ')[0] || 'Future Leader'}!
                        </span>
                        <span className="text-2xl animate-wave origin-[70%_70%] inline-block">👋</span>
                    </div>
                }
                description="Your career journey looks bright. Here is your daily update."
                action={
                    <div className="flex gap-3">

                        <Link to="/student/companies">
                            <Button className="shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 transition-all rounded-full px-4 sm:px-6 text-sm">
                                <Search className="w-4 h-4 mr-1 sm:mr-2" />
                                <span className="hidden sm:inline">Find Jobs</span><span className="sm:hidden">Jobs</span>
                            </Button>
                        </Link>
                    </div>
                }
            />

            <motion.div
                variants={container}
                initial="hidden"
                animate="show"
                className="space-y-4 lg:space-y-8"
            >
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-6">
                    <Link to="/student/profile" className="block col-span-2 sm:col-span-1">
                        <motion.div variants={item} className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 rounded-xl bg-indigo-500/20 text-indigo-600">
                                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                                <div className={`text-[10px] font-bold px-2 py-1 rounded-full border ${(profile?.readinessScore || 0) >= 70 ? 'bg-green-100 text-green-700 border-green-200' :
                                        (profile?.readinessScore || 0) >= 40 ? 'bg-yellow-100 text-yellow-700 border-yellow-200' :
                                            'bg-red-100 text-red-700 border-red-200'
                                    }`}>
                                    {(profile?.readinessScore || 0) >= 70 ? '🟢 STRONG' : (profile?.readinessScore || 0) >= 40 ? '🟡 FAIR' : '🔴 WEAK'}
                                </div>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-1">{profile?.readinessScore || 0}<span className="text-sm font-normal text-muted-foreground">/100</span></h3>
                            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Readiness Score</p>
                        </motion.div>
                    </Link>
                    <Link to="/student/applications" className="block">
                        <motion.div variants={item} className="bg-card/50 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 rounded-xl bg-blue-500/10 text-blue-500">
                                    <FileText className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-1">{totalApplications}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground">Applications</p>
                        </motion.div>
                    </Link>

                    <Link to="/student/applications" className="block">
                        <motion.div variants={item} className="bg-card/50 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 rounded-xl bg-yellow-500/10 text-yellow-500">
                                    <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-1">{shortlistedCount}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground">Shortlisted</p>
                        </motion.div>
                    </Link>

                    <Link to="/student/interviews" className="block">
                        <motion.div variants={item} className="bg-card/50 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 rounded-xl bg-purple-500/10 text-purple-500">
                                    <Calendar className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-1">{interviewsCount}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground">Interviews</p>
                        </motion.div>
                    </Link>

                    <Link to="/student/offers" className="block col-span-2 sm:col-span-1">
                        <motion.div variants={item} className="bg-card/50 backdrop-blur-xl border border-border/50 p-4 sm:p-6 rounded-2xl shadow-sm hover:shadow-glow hover:-translate-y-0.5 transition-all cursor-pointer">
                            <div className="flex justify-between items-start mb-3 sm:mb-4">
                                <div className="p-2 sm:p-3 rounded-xl bg-green-500/10 text-green-500">
                                    <Trophy className="w-5 h-5 sm:w-6 sm:h-6" />
                                </div>
                            </div>
                            <h3 className="text-2xl sm:text-3xl font-bold font-display mb-1">{selectedCount}</h3>
                            <p className="text-xs sm:text-sm text-muted-foreground">Offers Received</p>
                        </motion.div>
                    </Link>
                </div>

                <div className="grid lg:grid-cols-3 gap-4 lg:gap-6">
                    {/* Latest Drives */}
                    <motion.div
                        variants={item}
                        className="lg:col-span-2 bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm"
                    >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4 lg:mb-6">
                            <h3 className="text-base lg:text-lg font-semibold font-display flex items-center gap-2">
                                <Building2 className="w-5 h-5 text-primary shrink-0" />
                                Latest Campus Drives
                            </h3>
                            <Link to="/student/companies" className="self-start sm:self-auto">
                                <Button variant="ghost" size="sm" className="hover:bg-primary/5 h-8 px-2 lg:px-3">View All <ArrowRight className="w-4 h-4 ml-1 lg:ml-2" /></Button>
                            </Link>
                        </div>
                        <div className="space-y-4">
                            {recentDrives.map((drive) => (
                                <Link key={drive.id} to={`/student/companies?driveId=${drive.id}`}>
                                    <motion.div
                                        variants={item}
                                        className="group flex flex-col sm:flex-row sm:items-center p-4 bg-muted/30 hover:bg-muted/50 border border-border/50 rounded-2xl transition-all cursor-pointer relative"
                                    >
                                        <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1">
                                            <div className="w-14 h-14 shrink-0 rounded-2xl bg-white shadow-sm flex items-center justify-center p-2 mb-2 sm:mb-0">
                                                {drive.company?.logoUrl ? (
                                                    <img src={drive.company.logoUrl} alt={drive.company.companyName} className="w-full h-full object-contain" />
                                                ) : (
                                                    <Building2 className="w-8 h-8 text-muted-foreground/50" />
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-semibold text-lg truncate">{drive.company?.companyName || 'Unknown Company'}</h4>
                                                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-x-4 gap-y-2 text-sm text-muted-foreground mt-2 sm:mt-1">
                                                    <span className="flex items-center gap-1.5 whitespace-nowrap">
                                                        <Briefcase className="w-3.5 h-3.5 shrink-0" />
                                                        {drive.roles?.length || 0} Roles
                                                    </span>
                                                    <span className="flex items-center gap-1.5">
                                                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                                                        <span className="truncate max-w-[150px] sm:max-w-[200px]">{drive.location || 'Remote'}</span>
                                                    </span>
                                                    <span className="flex items-center gap-1.5 text-primary font-medium whitespace-nowrap">
                                                        <TrendingUp className="w-3.5 h-3.5 shrink-0" />
                                                        Top: ₹{Math.max(...(drive.roles?.map((r: JobRole) => r.package) || [0]))} LPA
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 mt-4 sm:mt-0 sm:border-l sm:border-border/50 sm:pl-4 min-w-[120px]">
                                            <div className="text-left sm:text-right">
                                                <p className="text-xs text-muted-foreground mb-0.5 sm:mb-0">Deadline</p>
                                                <p className="text-sm font-medium">
                                                    {drive.lastDateToApply ? format(new Date(drive.lastDateToApply), 'MMM d') : 'N/A'}
                                                </p>
                                            </div>
                                            {(() => {
                                                const hasApplied = applications.some(app => app.driveId === drive.id);
                                                const isDisabled = drive.status === 'DRAFT' || drive.status === 'COMPLETED' || drive.status === 'CANCELLED' || hasApplied;

                                                return (
                                                    <Button
                                                        size="sm"
                                                        className="w-auto rounded-xl px-4 shrink-0"
                                                        disabled={isDisabled}
                                                    >
                                                        {drive.status === 'DRAFT' ? 'Not Published' : hasApplied ? '✓ Applied' : 'Apply Now'}
                                                    </Button>
                                                );
                                            })()}
                                        </div>
                                    </motion.div>
                                </Link>
                            ))}
                            {drives.length === 0 && (
                                <div className="text-center py-10 text-muted-foreground">No active drives at the moment.</div>
                            )}
                        </div>
                    </motion.div>

                    {/* Quick Profile & Notifications */}
                    <motion.div variants={item} className="space-y-4 sm:space-y-6">
                        <div className="bg-gradient-to-br from-primary/10 to-purple-500/10 border border-primary/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 relative overflow-hidden">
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
                                <Link to="/student/profile">
                                    <Button size="sm" className="w-full bg-background hover:bg-background/80 text-foreground shadow-sm">
                                        Update Profile
                                    </Button>
                                </Link>
                            </div>
                        </div>

                        {/* Upcoming Interviews Quick View */}
                        {interviewsCount > 0 && (
                            <div className="bg-card/50 backdrop-blur-xl border border-purple-500/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm bg-purple-500/5">
                                <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                    <Clock className="w-5 h-5 text-purple-600" />
                                    Upcoming Interviews
                                </h3>
                                <div className="space-y-4">
                                    {applications.filter(a => a.status === 'INTERVIEW_SCHEDULED').slice(0, 2).map((app, i) => (
                                        <div key={i} className="bg-background/50 p-3 rounded-xl border border-border/50">
                                            <div className="flex justify-between items-start mb-1">
                                                <p className="text-sm font-bold">{app.drive?.company?.companyName}</p>
                                                <Badge variant="outline" className="text-[10px] h-5 bg-purple-100 text-purple-700 border-purple-200">
                                                    Scheduled
                                                </Badge>
                                            </div>
                                            <p className="text-xs text-muted-foreground mb-2">{app.role?.title}</p>
                                            <div className="flex items-center gap-2 text-[10px] text-purple-600 font-medium">
                                                <Calendar className="w-3 h-3" />
                                                <span>{app.interviewSlot ? format(new Date(app.interviewSlot), 'MMM d, h:mm a') : 'TBD'}</span>
                                            </div>
                                        </div>
                                    ))}
                                    <Link to="/student/interviews">
                                        <Button variant="ghost" size="sm" className="w-full text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 mt-2">
                                            View Interview Details
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        )}

                        <NotificationsWidget />

                        {/* Broadcast Announcements */}
                        {broadcasts.length > 0 && (
                             <div className="bg-card/50 backdrop-blur-xl border border-primary/20 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm bg-primary/5">
                                <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                    <Bell className="w-5 h-5 text-primary" />
                                    Drive Announcements
                                </h3>
                                <div className="space-y-4">
                                    {broadcasts.slice(0, 3).map((broadcast, i) => (
                                        <div key={i} className="space-y-1">
                                            <div className="flex justify-between items-start">
                                                <p className="text-sm font-bold text-primary">{broadcast.title}</p>
                                                <span className="text-[10px] text-muted-foreground">
                                                    {broadcast.createdAt ? format(new Date(broadcast.createdAt), 'MMM d') : ''}
                                                </span>
                                            </div>
                                            <p className="text-xs text-muted-foreground line-clamp-2">{broadcast.content}</p>
                                            <p className="text-[10px] font-medium text-purple-600 truncate">
                                                Source: {broadcast.company?.companyName || 'Campus Placement'}
                                            </p>
                                        </div>
                                    ))}
                                    {broadcasts.length > 3 && (
                                        <Link to="/student/applications" className="block text-center text-xs text-primary font-medium hover:underline pt-2">
                                            View All Announcements
                                        </Link>
                                    )}
                                </div>
                            </div>
                        )}

                        <div className="bg-card/50 backdrop-blur-xl border border-border/50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm">
                            <h3 className="text-lg font-semibold font-display mb-4 flex items-center gap-2">
                                <Bell className="w-5 h-5 text-primary" />
                                Recent Activity
                            </h3>
                            <div className="space-y-4">
                                {recentApplications.length > 0 ? recentApplications.map((app, i) => (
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
                                                <span className="text-primary">
                                                {(app as ExtendedApplication).isExternal ? (app as ExtendedApplication).externalCompanyName : ((app as ExtendedApplication).companyName || app.drive?.company?.companyName || 'Company')}
                                                </span>
                                            </p>
                                            <p className="text-xs text-muted-foreground mt-0.5">
                                                {app.updatedAt ? format(new Date(app.updatedAt), 'MMM d, h:mm a') : ''}
                                            </p>
                                        </div>
                                    </div>
                                )) : (
                                    <p className="text-sm text-muted-foreground">No recent activity.</p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </>
    );
};

export default StudentDashboard;
