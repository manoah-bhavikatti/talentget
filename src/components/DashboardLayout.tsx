import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
    GraduationCap,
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
    Megaphone,
    FileCheck,
    CheckCircle,
    PlusCircle,
    BookOpen,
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
import { useAuth } from "@/lib/auth-context";
import { UserRole } from "@/lib/types";
import api from "@/lib/api";
import { socket } from "@/lib/socket";
import { debounce } from "@/lib/utils";
import { useNotifications } from "@/hooks/useNotifications";

interface DashboardLayoutProps {
    children?: React.ReactNode;
}

const roleNavItems: Record<UserRole, Array<{ icon: any; label: string; href: string }>> = {
    student: [
        { icon: LayoutDashboard, label: "Overview", href: "/student/dashboard" },
        { icon: Building2, label: "Companies", href: "/student/companies" },
        { icon: FileText, label: "My Applications", href: "/student/applications" },
        { icon: Briefcase, label: "Portfolio", href: "/student/portfolio" },
        { icon: BookOpen, label: "Resources & Learning Hub", href: "/student/mock-prep" },
        { icon: Users, label: "Alumni Network", href: "/student/alumni" },
        { icon: Trophy, label: "Offers", href: "/student/offers" },
        { icon: Calendar, label: "Interviews", href: "/student/interviews" },
        { icon: MessageSquare, label: "Messages", href: "/student/messages" },
        { icon: Bell, label: "Notifications", href: "/student/notifications" },
        { icon: User, label: "Profile", href: "/student/profile" },
    ],
    college: [
        { icon: LayoutDashboard, label: "Overview", href: "/college/dashboard" },
        { icon: Users, label: "Alumni Network", href: "/college/alumni" },
        { icon: Briefcase, label: "Placement Drives", href: "/college/drives" },
        { icon: Building2, label: "Companies", href: "/college/companies" },
        { icon: Users, label: "Students", href: "/college/students" },
        { icon: BarChart3, label: "Student Progress", href: "/college/student-progress" },
        { icon: FileText, label: "Applications", href: "/college/applications" },
        { icon: Megaphone, label: "Bulk Notifications", href: "/college/bulk-notifications" },
        { icon: FileCheck, label: "Offer Letters", href: "/college/offer-letters" },
        { icon: BookOpen, label: "Resources & Learning Hub", href: "/college/mock-prep" },
        { icon: CheckCircle, label: "Manage Alumni Posts", href: "/college/alumni-resources" },
        { icon: Shield, label: "Placement Policy", href: "/college/policy" },
        { icon: MessageSquare, label: "Messages", href: "/college/messages" },
        { icon: Bell, label: "Notifications", href: "/college/notifications" },
        { icon: BarChart3, label: "Analytics", href: "/college/analytics" },
        { icon: Settings, label: "Settings", href: "/college/settings" },
    ],
    company: [
        { icon: LayoutDashboard, label: "Overview", href: "/company/dashboard" },
        { icon: Briefcase, label: "Job Drives", href: "/company/drives" },
        { icon: Users, label: "Candidates", href: "/company/candidates" },
        { icon: Calendar, label: "Interviews", href: "/company/interviews" },
        { icon: MessageSquare, label: "Messages", href: "/company/messages" },
        { icon: Bell, label: "Notifications", href: "/company/notifications" },
        { icon: BarChart3, label: "Analytics", href: "/company/analytics" },
        { icon: Settings, label: "Settings", href: "/company/settings" },
    ],
    alumni: [
        { icon: LayoutDashboard, label: "Overview", href: "/alumni/dashboard" },
        { icon: PlusCircle, label: "Share Content", href: "/alumni/share" },
        { icon: Users, label: "Alumni Network", href: "/alumni/network" },
        { icon: Briefcase, label: "Opportunities", href: "/alumni/opportunities" },
        { icon: MessageSquare, label: "Messages", href: "/alumni/messages" },
        { icon: Bell, label: "Notifications", href: "/alumni/notifications" },
        { icon: User, label: "Profile", href: "/alumni/profile" },
    ],
    admin: [
        { icon: LayoutDashboard, label: "Dashboard", href: "/admin/dashboard" },
        { icon: Building2, label: "Colleges", href: "/admin/colleges" },
        { icon: Briefcase, label: "Companies", href: "/admin/companies" },
        { icon: Users, label: "Users", href: "/admin/users" },
        { icon: MessageSquare, label: "Contact Submissions", href: "/admin/contact-submissions" },
        { icon: Shield, label: "System Health & Issues", href: "/admin/issues" },
        { icon: Bell, label: "Notifications", href: "/admin/notifications" },
        { icon: Settings, label: "Settings", href: "/admin/settings" },
    ],
};

const NotificationsDropdown = () => {
    const navigate = useNavigate();
    const { data } = useNotifications(5);
    const notifications = data?.notifications ?? [];
    const unreadCount = data?.unreadCount ?? 0;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="w-5 h-5 text-muted-foreground" />
                    {unreadCount > 0 && (
                        <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-destructive text-white text-[10px] font-bold rounded-full flex items-center justify-center animate-pulse">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </span>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80 shadow-xl border-border/50 backdrop-blur-xl bg-background/95">
                <DropdownMenuLabel className="flex justify-between items-center">
                    <span>Notifications</span>
                    {unreadCount > 0 && <span className="text-xs text-muted-foreground">{unreadCount} unread</span>}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-[300px] overflow-y-auto">
                    {notifications.length > 0 ? (
                        notifications.map((notif: any) => (
                            <DropdownMenuItem
                                key={notif.id}
                                className={`flex flex-col items-start gap-1 cursor-pointer p-3 border-b border-border/50 last:border-0 ${!notif.isRead ? 'bg-primary/5' : ''}`}
                                onClick={() => navigate('/notifications')}
                            >
                                <div className="flex justify-between w-full">
                                    <span className={`font-semibold text-sm ${!notif.isRead ? 'text-primary' : ''}`}>
                                        {notif.title || "New Message"}
                                    </span>
                                    <span className="text-[10px] text-muted-foreground">
                                        {new Date(notif.createdAt).toLocaleDateString()}
                                    </span>
                                </div>
                                <span className="text-xs text-muted-foreground line-clamp-2">
                                    {notif.message || notif.content}
                                </span>
                            </DropdownMenuItem>
                        ))
                    ) : (
                        <div className="py-8 text-center text-muted-foreground text-sm">
                            <Bell className="w-8 h-8 mx-auto mb-2 opacity-20" />
                            No notifications
                        </div>
                    )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                    className="text-center text-primary cursor-pointer justify-center font-medium py-3 hover:bg-primary/5 transition-colors"
                    onClick={() => navigate('/notifications')}
                >
                    View All Notifications
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

const DashboardLayout = ({ children }: DashboardLayoutProps) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user, logout, isLoading } = useAuth();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const activeItemRef = useRef<HTMLAnchorElement>(null);

    useEffect(() => {
        if (activeItemRef.current) {
            activeItemRef.current.scrollIntoView({
                behavior: 'auto', // Changed to auto for instant, non-moving stability
                block: 'nearest',
                inline: 'start'
            });
        }
    }, [location.pathname]);

    // Socket Connection Management
    useEffect(() => {
        if (user?.id) {
            socket.connect();
            socket.emit('join_user_room', user.id);

            return () => {
                socket.disconnect();
            };
        }
    }, [user?.id]);

    // Safely get nav items with multiple fallbacks
    const getUserRole = (): UserRole | null => {
        if (!user || !user.role) return null;
        const role = user.role.toLowerCase();
        if (role === 'student' || role === 'college' || role === 'company' || role === 'admin' || role === 'alumni') {
            return role as UserRole;
        }
        return null;
    };

    const userRole = getUserRole();
    const navItems = userRole ? roleNavItems[userRole] : [];

    const getEntityDetails = () => {
        if (userRole === 'college' && user?.profile) {
            return {
                type: 'College',
                name: user.profile.collegeName,
                logo: user.profile.logoUrl
            };
        }
        if (userRole === 'student' && user?.profile?.college) {
            return {
                type: 'College',
                name: user.profile.college.collegeName,
                logo: user.profile.college.logoUrl
            };
        }
        if (userRole === 'company' && user?.profile) {
            return {
                type: 'Company',
                name: user.profile.companyName,
                logo: user.profile.logoUrl
            };
        }
        if (userRole === 'alumni' && user?.profile) {
            return {
                type: 'Alumni',
                name: user.profile.company || user?.name,
                logo: user?.avatar
            };
        }
        return null;
    };

    const entityDetails = getEntityDetails();

    const getDisplayName = () => {
        if (userRole === 'company') return user?.profile?.companyName || user?.name;
        if (userRole === 'college') return user?.profile?.collegeName || user?.name;
        if (userRole === 'alumni') return user?.profile?.company || user?.name;
        return user?.name;
    };

    const getDisplayAvatar = () => {
        if (userRole === 'company') return user?.profile?.logoUrl || user?.avatar;
        if (userRole === 'college') return user?.profile?.logoUrl || user?.avatar;
        return user?.avatar;
    };

    const handleLogout = () => {
        logout();
        navigate("/");
    };

    const [badges, setBadges] = useState<{
        applications: number;
        interviews: number;
        notifications: number;
        messages: number;
        linkCounts: Record<string, number>;
    }>({
        applications: 0,
        interviews: 0,
        notifications: 0,
        messages: 0,
        linkCounts: {}
    });

    const { data: notifData } = useNotifications(5);

    useEffect(() => {
        if (!notifData) return;
        setBadges(prev => ({
            ...prev,
            notifications: notifData.unreadCount,
            linkCounts: notifData.linkCounts,
        }));
    }, [notifData]);

    const fetchAllBadges = useCallback(async () => {
        if (!userRole) return;

        try {
            const requests: Promise<unknown>[] = [
                api.get('/messages/unread-count'),
            ];

            if (userRole === 'student') {
                requests.push(api.get('/applications/badge-counts'));
            }

            const [msgRes, appBadgeRes] = await Promise.all(requests);

            const msgData = (msgRes as { data: { success: boolean; data: { unreadCount?: number } } }).data;
            const unreadMsgs = msgData.success ? (msgData.data.unreadCount || 0) : 0;

            let appCount = 0;
            let intCount = 0;
            if (userRole === 'student' && appBadgeRes) {
                const badgeData = (appBadgeRes as { data: { success: boolean; data: { applications?: number; interviews?: number } } }).data;
                if (badgeData.success) {
                    appCount = badgeData.data.applications || 0;
                    intCount = badgeData.data.interviews || 0;
                }
            }

            setBadges(prev => ({
                ...prev,
                messages: unreadMsgs,
                applications: appCount,
                interviews: intCount,
            }));
        } catch (err) {
            console.error("Failed to fetch badges", err);
        }
    }, [userRole]);

    useEffect(() => {
        if (!userRole) return;

        fetchAllBadges();

        const debouncedRefresh = debounce(fetchAllBadges, 500);
        socket.on('refresh_badges', debouncedRefresh);
        return () => {
            socket.off('refresh_badges', debouncedRefresh);
        };
    }, [userRole, fetchAllBadges]);

    const roleBadge = useMemo(() => {
        if (!userRole) return null;
        const badges: Record<UserRole, { color: string; label: string }> = {
            student: { color: "bg-blue-500/10 text-blue-600", label: "Student" },
            college: { color: "bg-purple-500/10 text-purple-600", label: "College Admin" },
            company: { color: "bg-green-500/10 text-green-600", label: "Company" },
            admin: { color: "bg-red-500/10 text-red-600", label: "Super Admin" },
            alumni: { color: "bg-amber-500/10 text-amber-600", label: "Alumni" },
        };
        return badges[userRole] || { color: "bg-gray-500/10 text-gray-600", label: "User" };
    }, [userRole]);





    return (
        <div className="min-h-screen bg-background">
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
                    }`}
            >
                <div className="flex flex-col h-full">
                    {/* Logo */}
                    <div className="flex items-center justify-between p-4 border-b border-border">
                        <Link to="/" className="flex items-center gap-3">
                            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-white shadow-md overflow-hidden p-1">
                                <img
                                    src="/logo.png"
                                    alt="TalentGate"
                                    className="h-full w-full object-contain"
                                />
                            </div>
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

                    {/* Nav Items */}
                    <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                        {isLoading ? (
                            // Loading Skeletons
                            Array(5).fill(0).map((_, i) => (
                                <div key={i} className="flex items-center gap-3 px-4 py-3 rounded-xl animate-pulse">
                                    <div className="w-5 h-5 bg-muted rounded" />
                                    <div className="h-4 w-24 bg-muted rounded" />
                                </div>
                            ))
                        ) : navItems.length > 0 ? (
                            navItems.map((item) => {
                                const isActive = location.pathname === item.href;
                                return (
                                    <Link
                                        key={item.href}
                                        to={item.href}
                                        ref={isActive ? activeItemRef : null}
                                        onClick={() => setSidebarOpen(false)}
                                        className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all relative ${isActive
                                            ? "bg-primary text-primary-foreground shadow-glow ring-2 ring-primary/20"
                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                            }`}
                                    >
                                        <item.icon className="w-5 h-5" />
                                        <span className="font-medium flex-1">{item.label}</span>
                                        {/* Activity Badges */}
                                        {item.label === "Messages" && badges.messages > 0 && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-primary' : 'bg-primary text-white shadow-glow animate-pulse'}`}>
                                                {badges.messages}
                                            </span>
                                        )}
                                        {item.label === "Notifications" && badges.notifications > 0 && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-primary' : 'bg-destructive text-white shadow-glow-red animate-pulse'}`}>
                                                {badges.notifications}
                                            </span>
                                        )}
                                        {userRole === 'student' && item.label === "My Applications" && badges.applications > 0 && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                                                {badges.applications}
                                            </span>
                                        )}
                                        {userRole === 'student' && item.label === "Interviews" && badges.interviews > 0 && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-primary' : 'bg-primary text-white'}`}>
                                                {badges.interviews}
                                            </span>
                                        )}
                                        {/* Smart Link Badges */}
                                        {item.label !== "Messages" && item.label !== "Notifications" && (badges.linkCounts[item.href] > 0) && (
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${isActive ? 'bg-white text-primary' : 'bg-destructive text-white shadow-glow-red animate-pulse'}`}>
                                                {badges.linkCounts[item.href]}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })
                        ) : (
                            <div className="px-4 py-3 text-sm text-muted-foreground">
                                No navigation items available
                            </div>
                        )}
                    </nav>

                    {/* Bottom Section */}
                    <div className="p-4 border-t border-border space-y-2">
                        <Link
                            to={userRole ? `/${userRole}/help` : "/help"}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground transition-all"
                        >
                            <HelpCircle className="w-5 h-5" />
                            <span className="font-medium">Help & Support</span>
                        </Link>
                        <button
                            onClick={handleLogout}
                            className="flex items-center gap-3 px-4 py-3 rounded-xl text-destructive hover:bg-destructive/10 transition-all w-full"
                        >
                            <LogOut className="w-5 h-5" />
                            <span className="font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <div className="lg:ml-64">
                {/* Top Header */}
                <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border">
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
                            <div>
                                <h1 className="text-base sm:text-lg font-semibold font-display flex items-center gap-2">
                                    <span className="truncate max-w-[200px] sm:max-w-none">{navItems.find((item) => item.href === location.pathname)?.label || "Dashboard"}</span>
                                </h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* Entity Badge */}
                            {entityDetails && entityDetails.name && (
                                <div className="items-center gap-2 bg-background border border-border/50 shadow-sm px-3 py-1.5 rounded-full mr-1 hidden md:flex">
                                    {entityDetails.logo ? (
                                        <img
                                            src={entityDetails.logo}
                                            alt={entityDetails.type}
                                            className="w-7 h-7 rounded-full object-contain bg-white shrink-0"
                                            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                        />
                                    ) : (
                                        <div className="w-7 h-7 rounded-full bg-primary/5 flex items-center justify-center shrink-0">
                                            <Building2 className="w-4 h-4 text-primary" />
                                        </div>
                                    )}
                                    <div className="flex flex-col justify-center min-w-0">
                                        <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider leading-none mb-0.5">{entityDetails.type}</span>
                                        <span className="text-[15px] font-semibold leading-none truncate max-w-[220px]">
                                            {entityDetails.name}
                                        </span>
                                    </div>
                                </div>
                            )}

                            {/* Notifications */}
                            <NotificationsDropdown />

                            {/* User Menu */}
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" className="flex items-center gap-2 px-2">
                                        <Avatar className="w-8 h-8">
                                            <AvatarImage src={getDisplayAvatar()} />
                                            <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                                                {getDisplayName()?.charAt(0) || "U"}
                                            </AvatarFallback>
                                        </Avatar>
                                        <div className="hidden md:block text-left max-w-[200px]">
                                            <p className="text-sm font-medium truncate">{getDisplayName()}</p>
                                            {user && roleBadge && (
                                                <span className={`text-xs px-1.5 py-0.5 rounded ${roleBadge.color}`}>
                                                    {roleBadge.label}
                                                </span>
                                            )}
                                        </div>
                                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>My Account</DropdownMenuLabel>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={() => navigate(`/${userRole}/profile`)}>
                                        <User className="w-4 h-4 mr-2" />
                                        Profile
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => navigate(`/${userRole}/settings`)}>
                                        <Settings className="w-4 h-4 mr-2" />
                                        Settings
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                                        <LogOut className="w-4 h-4 mr-2" />
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>
                </header>

                {/* Static background — avoids continuous GPU animation on every page */}
                <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden" aria-hidden="true">
                    <div className="absolute -top-[20%] -right-[10%] w-[70vw] h-[70vw] bg-purple-500/5 rounded-full blur-[100px]" />
                    <div className="absolute -bottom-[20%] -left-[10%] w-[60vw] h-[60vw] bg-blue-500/5 rounded-full blur-[100px]" />
                </div>

                {/* Page Content */}
                <main className="p-3 sm:p-4 md:p-6 relative z-10">
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
};

export default DashboardLayout;
