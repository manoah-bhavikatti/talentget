import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    LayoutDashboard,
    Building2,
    FileText,
    Bell,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronDown,
    User,
    Briefcase,
    BarChart3,
    Users,
    Calendar,
    Trophy,
    HelpCircle,
    Shield,
    MessageSquare,
    Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DemoDashboardLayoutProps {
    children: React.ReactNode;
    userRole: 'student' | 'college' | 'company' | 'admin';
    userName?: string;
}

const roleNavItems = {
    student: [
        { icon: LayoutDashboard, label: "Overview", href: "/demo/student" },
        { icon: Building2, label: "Companies", href: "/demo/student/companies" },
        { icon: FileText, label: "My Applications", href: "/demo/student/applications" },
        { icon: Briefcase, label: "Portfolio", href: "/demo/student/portfolio" },
        { icon: Star, label: "Mock & Prep", href: "/demo/student/mock-prep" },
        { icon: Users, label: "Alumni Network", href: "/demo/student/alumni" },
        { icon: Trophy, label: "Offers", href: "/demo/student/offers" },
        { icon: Calendar, label: "Interviews", href: "/demo/student/interviews" },
        { icon: User, label: "Profile", href: "/demo/student/profile" },
    ],
    college: [
        { icon: LayoutDashboard, label: "Overview", href: "/demo/college" },
        { icon: Briefcase, label: "Placement Drives", href: "/demo/college/drives" },
        { icon: Building2, label: "Companies", href: "/demo/college/companies" },
        { icon: Users, label: "Students", href: "/demo/college/students" },
        { icon: FileText, label: "Applications", href: "/demo/college/applications" },
        { icon: Shield, label: "Placement Policy", href: "/demo/college/policy" },
        { icon: MessageSquare, label: "Messages", href: "/demo/college/messages" },
        { icon: BarChart3, label: "Analytics", href: "/demo/college/analytics" },
        { icon: Settings, label: "Settings", href: "/demo/college/settings" },
    ],
    company: [
        { icon: LayoutDashboard, label: "Overview", href: "/demo/company" },
        { icon: Briefcase, label: "Job Drives", href: "/demo/company/drives" },
        { icon: Users, label: "Candidates", href: "/demo/company/candidates" },
        { icon: Calendar, label: "Interviews", href: "/demo/company/interviews" },
        { icon: MessageSquare, label: "Messages", href: "/demo/company/messages" },
        { icon: BarChart3, label: "Analytics", href: "/demo/company/analytics" },
        { icon: Settings, label: "Settings", href: "/demo/company/settings" },
    ],
    admin: [
        { icon: LayoutDashboard, label: "Dashboard", href: "/demo/admin" },
        { icon: Building2, label: "Colleges", href: "/demo/admin/colleges" },
        { icon: Briefcase, label: "Companies", href: "/demo/admin/companies" },
        { icon: Users, label: "Users", href: "/demo/admin/users" },
        { icon: MessageSquare, label: "Contact Submissions", href: "/demo/admin/contact-submissions" },
        { icon: Settings, label: "Settings", href: "/demo/admin/settings" },
    ],
};

const DemoNotificationsDropdown = () => {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5 text-muted-foreground" />
                    <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                        3
                    </span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 shadow-xl border-border/50 backdrop-blur-xl bg-background/95">
                <DropdownMenuLabel>Notifications (Demo)</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[300px] overflow-y-auto">
                    {[1, 2, 3].map((i) => (
                        <DropdownMenuItem key={i} className="flex flex-col items-start gap-1 p-3 border-b border-border/50">
                            <span className="font-semibold text-sm text-primary">Demo Notification {i}</span>
                            <span className="text-xs text-muted-foreground">Just now</span>
                            <span className="text-xs text-muted-foreground line-clamp-2">This is a sample notification for the demo dashboard.</span>
                        </DropdownMenuItem>
                    ))}
                </div>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

const DemoDashboardLayout = ({ children, userRole, userName = "Demo User" }: DemoDashboardLayoutProps) => {
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    // Hardcoded user for demo
    const user = {
        name: userName,
        role: userRole,
    };

    const navItems = roleNavItems[userRole];

    const getRoleBadge = (role: string) => {
        const badges: any = {
            student: { color: "bg-blue-500/10 text-blue-600", label: "Student" },
            college: { color: "bg-purple-500/10 text-purple-600", label: "College Admin" },
            company: { color: "bg-green-500/10 text-green-600", label: "Company" },
            admin: { color: "bg-red-500/10 text-red-600", label: "Super Admin" },
        };
        return badges[role] || { color: "bg-gray-500/10 text-gray-600", label: "User" };
    };

    return (
        <div className="min-h-screen bg-background">
            {/* Demo Banner */}
            <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white text-center py-1 px-4 text-xs font-bold tracking-widest fixed top-0 w-full z-[60]">
                DEMO MODE - PREVIEW ONLY - NO REAL DATA
            </div>

            {/* Mobile Sidebar Overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 h-full w-64 bg-card border-r border-border transform transition-transform duration-300 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                    } pt-6`}
            >
                <div className="flex flex-col h-full">
                    <div className="flex items-center justify-between p-4 border-b border-border">
                        <Link to="/" className="flex items-center gap-3">
                            <span className="text-xl font-bold font-display">TalentGate</span>
                        </Link>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="w-5 h-5" />
                        </Button>
                    </div>

                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {navItems.map((item) => {
                            const isActive = location.pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    to={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${isActive
                                        ? "bg-primary text-primary-foreground shadow-glow"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`}
                                >
                                    <item.icon className="w-5 h-5" />
                                    <span className="font-medium">{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="p-4 border-t border-border space-y-2">
                        <Link to="/demo" className="flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all w-full">
                            <LogOut className="w-5 h-5" />
                            <span className="font-medium">Exit Demo</span>
                        </Link>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:ml-64 pt-6">
                <header className="sticky top-6 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
                    <div className="flex items-center justify-between px-4 py-3">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="lg:hidden"
                                onClick={() => setSidebarOpen(true)}
                            >
                                <Menu className="w-5 h-5" />
                            </Button>
                            <div className="hidden sm:block">
                                <h1 className="text-lg font-semibold font-display flex items-center gap-2">
                                    <span>Demo Dashboard</span>
                                </h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <DemoNotificationsDropdown />
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="flex items-center gap-2 px-2">
                                        <Avatar className="w-8 h-8">
                                            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                                                D
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="hidden md:block text-left">
                                            <p className="text-sm font-medium">{user.name}</p>
                                            <span className={`text-xs px-1.5 py-0.5 rounded ${getRoleBadge(user.role).color}`}>
                                                {getRoleBadge(user.role).label}
                                            </span>
                                        </div>
                                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>Demo Account</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem>
                                        <User className="w-4 h-4 mr-2" />
                                        <Link to={`/demo/${userRole}/profile`} className="w-full">Profile</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem>
                                        <Settings className="w-4 h-4 mr-2" />
                                        <Link to={`/demo/${userRole}/settings`} className="w-full">Settings</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem className="text-destructive">
                                        <LogOut className="w-4 h-4 mr-2" />
                                        <Link to="/demo" className="w-full">Exit Demo</Link>
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                <motion.main
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: "easeOut" }}
                    className="p-4 md:p-6 relative z-10"
                >
                    {children}
                </motion.main>
            </div>
        </div>
    );
};

export default DemoDashboardLayout;
